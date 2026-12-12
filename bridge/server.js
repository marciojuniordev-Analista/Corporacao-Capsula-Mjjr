"use strict";

/**
 * Ponte Milles — backend dos agentes do escritório virtual Corporação Capsula.
 *
 * O QUE ISTO É (honesto):
 * - Implementa o protocolo do runtime custom do Claw3D: GET /health, /state,
 *   /registry e POST /v1/chat/completions (formato OpenAI, sem streaming).
 * - Implementa um gateway WS mínimo com o protocolo de frames do Claw3D
 *   ({type:"req"} -> {type:"res"} e {type:"event"}), para o Studio mostrar
 *   conectado e receber a atividade dos agentes.
 * - NÃO é um modelo de linguagem. Não há endpoint público da Milles para
 *   plugar aqui: quando uma mensagem chega, ela vira uma TAREFA enfileirada
 *   (data/queue.json). Milles executa a tarefa com subagentes (via job
 *   agendado, ver bridge/milles-worker.md) e devolve o resultado por
 *   POST /bridge/tasks/:id/result. O chat responde na hora apenas com um
 *   recibo verdadeiro ("tarefa registrada, em execução") — nunca com uma
 *   resposta fingida de trabalho concluído.
 *
 * Execução: `node bridge/server.js` (a partir da raiz do repositório).
 * Variáveis de ambiente:
 *   PORT (padrão 18790), BRIDGE_DATA_DIR (padrão bridge/data),
 *   BRIDGE_TOKEN (obrigatório para os endpoints do worker; sem ele, os
 *   endpoints do worker respondem 503 e a ponte aceita tarefas mas ninguém
 *   as executa — o estado fica visível em /health).
 */

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { randomUUID } = require("node:crypto");
const { WebSocketServer } = require("ws");

const PORT = parseInt(process.env.PORT || "18790", 10);
const DATA_DIR = process.env.BRIDGE_DATA_DIR
  ? path.resolve(process.env.BRIDGE_DATA_DIR)
  : path.join(__dirname, "data");
const QUEUE_FILE = path.join(DATA_DIR, "queue.json");
const BRIDGE_TOKEN = (process.env.BRIDGE_TOKEN || "").trim();
const VERSION = "0.1.0";

// ---------------------------------------------------------------------------
// Equipe de agentes. Cada agente é um "lane" executado por Milles com um
// subagente próprio e instruções em pt-BR (ver bridge/milles-worker.md).
// ---------------------------------------------------------------------------
const AGENTS = [
  { id: "coordenador", name: "Milles", role: "Coordenador", description: "Central: recebe, divide e acompanha as demandas." },
  { id: "desenvolvedor", name: "Dev", role: "Desenvolvedor", description: "Escreve e revisa código, testes e deploys." },
  { id: "analista", name: "Analista", role: "Analista de dados", description: "Painéis, indicadores e leitura de dados." },
  { id: "pesquisador", name: "Pesquisador", role: "Pesquisador", description: "Mapeia fontes, ferramentas e referências." },
];
const AGENT_IDS = new Set(AGENTS.map((a) => a.id));
const MODEL_ID = "milles";

// ---------------------------------------------------------------------------
// Persistência (arquivo JSON, sem banco). Estado: { tasks: [], sessions: {},
// sessionSettings: {}, skills: {} }
// sessions: { "agent:<id>:main": { messages: [{role, text, timestamp}] } }
// sessionSettings: { "agent:<id>:main": { model, thinkingLevel, execHost,
//   execSecurity, execAsk } } — o que o Studio sincroniza via sessions.patch.
// skills: { "<skillKey>": { enabled: boolean } } — estado de skills.update.
// ---------------------------------------------------------------------------
function loadState() {
  try {
    const raw = fs.readFileSync(QUEUE_FILE, "utf8");
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.tasks) && parsed.sessions && typeof parsed.sessions === "object") {
      if (!parsed.sessionSettings || typeof parsed.sessionSettings !== "object") {
        parsed.sessionSettings = {};
      }
      if (!parsed.skills || typeof parsed.skills !== "object") {
        parsed.skills = {};
      }
      return parsed;
    }
  } catch {
    // arquivo ausente ou inválido: começa vazio
  }
  return { tasks: [], sessions: {}, sessionSettings: {}, skills: {} };
}

function saveState(state) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(QUEUE_FILE, JSON.stringify(state, null, 2), "utf8");
}

const state = loadState();
let eventSeq = 0;
const wsClients = new Set();

function broadcastEvent(event, payload) {
  const frame = JSON.stringify({ type: "event", event, payload: payload ?? {}, seq: ++eventSeq });
  for (const ws of wsClients) {
    try {
      ws.send(frame);
    } catch {
      // cliente desconectado: ignora
    }
  }
}

function sessionKeyFor(agentId) {
  return `agent:${agentId}:main`;
}

function appendSessionMessage(sessionKey, role, text) {
  if (!state.sessions[sessionKey]) state.sessions[sessionKey] = { messages: [] };
  state.sessions[sessionKey].messages.push({ role, text, timestamp: Date.now() });
}

// ---------------------------------------------------------------------------
// HTTP
// ---------------------------------------------------------------------------
function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8");
      if (!raw.trim()) return resolve(null);
      try {
        resolve(JSON.parse(raw));
      } catch (err) {
        reject(new Error("JSON inválido no corpo da requisição."));
      }
    });
    req.on("error", reject);
  });
}

function workerAuth(req, res) {
  if (!BRIDGE_TOKEN) {
    sendJson(res, 503, {
      ok: false,
      error: { code: "worker_not_configured", message: "BRIDGE_TOKEN não configurado: nenhum worker pode executar tarefas." },
    });
    return false;
  }
  const auth = String(req.headers.authorization || "");
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (token !== BRIDGE_TOKEN) {
    sendJson(res, 401, { ok: false, error: { code: "unauthorized", message: "Token do worker inválido." } });
    return false;
  }
  return true;
}

function statePayload() {
  return {
    profileName: "Corporação Capsula",
    identity: { name: "Milles", role: "Coordenador", lane: "main", model_id: MODEL_ID },
    runtime: { name: "Milles", version: VERSION, vendor: "Milles", status: "ok", active_model: MODEL_ID, governance: "human-in-the-loop" },
    active: Object.fromEntries(AGENTS.map((a) => [a.id, [MODEL_ID]])),
  };
}

function registryPayload() {
  return {
    models: {
      [MODEL_ID]: { id: MODEL_ID, name: "Milles", provider: "milles", description: "Equipe de agentes coordenada por Milles (execução assíncrona, com subagentes)." },
    },
  };
}

function queueTask(agentId, sessionKey, userText, idempotencyKey, messages) {
  const agent = AGENTS.find((a) => a.id === agentId) || AGENTS[0];
  const task = {
    id: randomUUID().replace(/-/g, "").slice(0, 12),
    agentId: agent.id,
    sessionKey,
    status: "queued",
    messages: Array.isArray(messages) && messages.length > 0
      ? messages.map((m) => ({ role: m.role, content: String(m.content ?? "") }))
      : [{ role: "user", content: userText }],
    result: null,
    receipt: null,
    idempotencyKey: typeof idempotencyKey === "string" && idempotencyKey.trim() ? idempotencyKey.trim() : null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  const receipt =
    `Anotado. Registrei sua mensagem como tarefa #${task.id} para ${agent.name} (${agent.role}). ` +
    `A execução é assíncrona: assim que terminar, o resultado aparece no painel do escritório.`;
  task.receipt = receipt;
  state.tasks.push(task);
  appendSessionMessage(sessionKey, "user", userText);
  appendSessionMessage(sessionKey, "assistant", receipt);
  saveState(state);
  broadcastEvent("agent.activity", { agentId: agent.id, status: "working", taskId: task.id, text: `Tarefa #${task.id} registrada para ${agent.name}.` });
  return { task, receipt };
}

function handleChatCompletions(body) {
  const messages = Array.isArray(body?.messages) ? body.messages : [];
  const lastUser = [...messages].reverse().find((m) => m && m.role === "user" && typeof m.content === "string" && m.content.trim());
  if (!lastUser) {
    return { status: 400, payload: { error: { code: "bad_request", message: "messages precisa ter ao menos uma mensagem de usuário com texto." } } };
  }
  const lane = typeof body?.lane === "string" ? body.lane.trim() : "";
  const role = typeof body?.role === "string" ? body.role.trim() : "";
  const agentId = AGENT_IDS.has(lane) ? lane : AGENT_IDS.has(role) ? role : "coordenador";
  const sessionKey =
    typeof body?.conversation_id === "string" && body.conversation_id.startsWith("agent:")
      ? body.conversation_id
      : typeof body?.session_id === "string" && body.session_id.startsWith("agent:")
        ? body.session_id
        : sessionKeyFor(agentId);

  const { task, receipt } = queueTask(agentId, sessionKey, lastUser.content.trim(), null, messages);

  return {
    status: 200,
    payload: {
      id: `chatcmpl-${task.id}`,
      object: "chat.completion",
      created: Math.floor(Date.now() / 1000),
      model: MODEL_ID,
      task_id: task.id,
      choices: [{ index: 0, message: { role: "assistant", content: receipt }, finish_reason: "stop" }],
    },
  };
}

// ---------------------------------------------------------------------------
// Skills. O Studio só abre o Kanban quando skills.status traz a skill
// task-manager como elegível (pronta). A ponte não baixa pacotes OpenClaw:
// o gerenciamento de tarefas dela É o task-manager — chat.send captura
// pedidos como tarefas persistentes e os eventos agent.activity mantêm o
// quadro Kanban sincronizado. Por isso task-manager nasce elegível aqui,
// embutida na ponte; todo-board e soundclaw não existem na ponte e voltam
// como não elegíveis, honestamente.
// ---------------------------------------------------------------------------
const EMPTY_REQUIREMENTS = { bins: [], anyBins: [], env: [], config: [], os: [] };

const BRIDGE_SKILLS = [
  {
    skillKey: "task-manager",
    name: "task-manager",
    description: "Capture actionable requests as persistent tasks and keep a shared Kanban task store in sync.",
    eligible: true,
  },
  {
    skillKey: "todo-board",
    name: "todo",
    description: "Maintain a shared workspace TODO list with blocked tasks.",
    eligible: false,
  },
  {
    skillKey: "soundclaw",
    name: "soundclaw",
    description: "Control Spotify playback, search music, and return shareable music links.",
    eligible: false,
  },
];

function skillStatusEntry(def) {
  const stored = state.skills[def.skillKey] || {};
  return {
    name: def.name,
    description: def.description,
    source: "milles-builtin",
    bundled: def.skillKey === "task-manager",
    filePath: "",
    baseDir: "",
    skillKey: def.skillKey,
    always: false,
    disabled: false,
    blockedByAllowlist: false,
    eligible: def.eligible,
    requirements: { ...EMPTY_REQUIREMENTS },
    missing: { ...EMPTY_REQUIREMENTS },
    configChecks: [],
    install: [],
    ...(stored.enabled !== undefined ? { enabled: stored.enabled } : {}),
  };
}

function skillsStatusPayload() {
  return {
    workspaceDir: "/capsula",
    managedSkillsDir: "/capsula/skills",
    skills: BRIDGE_SKILLS.map(skillStatusEntry),
  };
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", "http://localhost");
  const pathname = url.pathname;

  try {
    if (req.method === "GET" && pathname === "/health") {
      const queued = state.tasks.filter((t) => t.status === "queued" || t.status === "working").length;
      return sendJson(res, 200, {
        ok: true,
        status: "ok",
        version: VERSION,
        agents: AGENTS.length,
        pending_tasks: queued,
        worker_configured: Boolean(BRIDGE_TOKEN),
      });
    }
    if (req.method === "GET" && pathname === "/state") return sendJson(res, 200, statePayload());
    if (req.method === "GET" && pathname === "/registry") return sendJson(res, 200, registryPayload());

    if (req.method === "POST" && pathname === "/v1/chat/completions") {
      const body = await readBody(req);
      const out = handleChatCompletions(body || {});
      return sendJson(res, out.status, out.payload);
    }

    if (req.method === "GET" && pathname === "/bridge/queue") {
      if (!workerAuth(req, res)) return;
      return sendJson(res, 200, { tasks: state.tasks.filter((t) => t.status === "queued" || t.status === "working") });
    }

    const resultMatch = pathname.match(/^\/bridge\/tasks\/([A-Za-z0-9_-]+)\/result$/);
    if (req.method === "POST" && resultMatch) {
      if (!workerAuth(req, res)) return;
      const task = state.tasks.find((t) => t.id === resultMatch[1]);
      if (!task) return sendJson(res, 404, { ok: false, error: { code: "not_found", message: "Tarefa não encontrada." } });
      const body = await readBody(req);
      const status = body?.status === "failed" ? "failed" : "done";
      const result = typeof body?.result === "string" ? body.result : "";
      if (!result.trim()) return sendJson(res, 400, { ok: false, error: { code: "bad_request", message: "result precisa ter texto." } });
      task.status = status;
      task.result = result;
      task.updatedAt = new Date().toISOString();
      appendSessionMessage(task.sessionKey, "assistant", result);
      saveState(state);
      broadcastEvent("agent.activity", { agentId: task.agentId, status: status === "done" ? "idle" : "error", taskId: task.id, text: `Tarefa #${task.id} ${status === "done" ? "concluída" : "falhou"}.` });
      broadcastEvent("task.completed", { taskId: task.id, agentId: task.agentId, status });
      return sendJson(res, 200, { ok: true, task: { id: task.id, status: task.status } });
    }

    return sendJson(res, 404, { ok: false, error: { code: "not_found", message: `Rota desconhecida: ${req.method} ${pathname}` } });
  } catch (err) {
    return sendJson(res, 400, { ok: false, error: { code: "bad_request", message: err instanceof Error ? err.message : String(err) } });
  }
});

// ---------------------------------------------------------------------------
// Gateway WS mínimo (protocolo de frames do Claw3D).
// Métodos: connect, status, agents.list, sessions.list, sessions.preview,
// chat.history, models.list, agent.wait, wake, sessions.patch, chat.send,
// sessions.reset, chat.abort, skills.status, skills.install, skills.update.
// ---------------------------------------------------------------------------
const wss = new WebSocketServer({ server });

function resOk(id, payload) {
  return { type: "res", id, ok: true, payload: payload ?? {} };
}
function resErr(id, code, message) {
  return { type: "res", id, ok: false, error: { code, message } };
}

function handleGatewayReq(frame) {
  const { id, method, params } = frame;
  const p = params && typeof params === "object" ? params : {};
  switch (method) {
    case "connect":
      // Handshake do GatewayBrowserClient: ele envia method "connect" com
      // minProtocol 3 / maxProtocol 4 e só considera a conexão estabelecida
      // quando recebe o payload hello-ok. Sem este case o cliente recebia
      // unknown_method, fechava com 4008 e a tela mostrava erro.
      // O token e a assinatura do dispositivo (params.auth / params.device)
      // não são validados pela ponte no v0; o BRIDGE_TOKEN autentica só
      // os endpoints HTTP do worker (/bridge/*).
      return resOk(id, {
        type: "hello-ok",
        protocol: 4,
        adapterType: "openclaw",
        features: {
          methods: [
            "connect",
            "status",
            "agents.list",
            "sessions.list",
            "sessions.preview",
            "sessions.patch",
            "sessions.reset",
            "chat.send",
            "chat.history",
            "chat.abort",
            "skills.status",
            "skills.install",
            "skills.update",
            "models.list",
            "agent.wait",
            "wake",
          ],
          events: [],
        },
      });
    case "status":
      return resOk(id, {
        agents: AGENTS.map((a) => ({ id: a.id, name: a.name, role: a.role })),
        sessions: Object.keys(state.sessions).length,
        pendingTasks: state.tasks.filter((t) => t.status === "queued" || t.status === "working").length,
      });
    case "agents.list":
      return resOk(id, {
        agents: AGENTS.map((a) => ({ id: a.id, name: a.name, role: a.role, workspace: `/capsula/${a.id}`, identity: { name: a.name, emoji: "🤖" } })),
      });
    case "sessions.list": {
      const agentId = typeof p.agentId === "string" ? p.agentId : "";
      const keys = Object.keys(state.sessions).filter((k) => !agentId || k === sessionKeyFor(agentId));
      return resOk(id, {
        sessions: keys.map((key) => ({ key, displayName: key, origin: { label: "Milles", provider: "milles" } })),
      });
    }
    case "sessions.preview": {
      const keys = Array.isArray(p.keys) ? p.keys.filter((k) => typeof k === "string") : [];
      return resOk(id, {
        ts: Date.now(),
        previews: keys.map((key) => {
          const items = (state.sessions[key]?.messages ?? []).slice(-8).map((m) => ({ role: m.role, text: m.text, timestamp: m.timestamp }));
          return { key, status: items.length > 0 ? "ok" : "empty", items };
        }),
      });
    }
    case "chat.history": {
      const sessionKey = typeof p.sessionKey === "string" ? p.sessionKey : "";
      const messages = (state.sessions[sessionKey]?.messages ?? []).map((m) => ({ role: m.role, content: m.text, timestamp: m.timestamp }));
      return resOk(id, { sessionKey, messages });
    }
    case "models.list":
      return resOk(id, { models: [{ id: MODEL_ID, name: "Milles", provider: "milles" }] });
    case "agent.wait": {
      const runId = typeof p.runId === "string" ? p.runId : "";
      const running = runId ? state.tasks.some((t) => t.id === runId && (t.status === "queued" || t.status === "working")) : false;
      return resOk(id, { status: running ? "running" : "done" });
    }
    case "sessions.patch": {
      // O Studio sincroniza as configurações da sessão antes do primeiro
      // envio (modelo, thinkingLevel, execHost, execSecurity, execAsk).
      // Guarda de verdade em state.sessionSettings e confirma.
      const key = typeof p.key === "string" ? p.key.trim() : "";
      if (!key) return resErr(id, "bad_request", "sessions.patch precisa de key.");
      const prev = state.sessionSettings[key] || {};
      const next = { ...prev };
      for (const field of ["model", "thinkingLevel", "execHost", "execSecurity", "execAsk"]) {
        if (p[field] !== undefined) next[field] = p[field];
      }
      state.sessionSettings[key] = next;
      saveState(state);
      return resOk(id, {
        ok: true,
        key,
        entry: { thinkingLevel: next.thinkingLevel ?? null },
        resolved: next.model ? { model: next.model } : undefined,
      });
    }
    case "chat.send": {
      // Envio de mensagem do chat do Studio: vira tarefa enfileirada (o
      // mesmo caminho do POST /v1/chat/completions) e responde na hora com
      // o recibo verdadeiro — o Studio o exibe como resposta imediata.
      const sessionKey = typeof p.sessionKey === "string" ? p.sessionKey.trim() : "";
      if (!sessionKey) return resErr(id, "bad_request", "chat.send precisa de sessionKey.");
      const rawMessage = p.message;
      let userText = "";
      if (typeof rawMessage === "string") userText = rawMessage.trim();
      else if (rawMessage && typeof rawMessage === "object") {
        for (const field of ["text", "content", "message"]) {
          if (typeof rawMessage[field] === "string" && rawMessage[field].trim()) {
            userText = rawMessage[field].trim();
            break;
          }
        }
      }
      if (!userText) return resErr(id, "bad_request", "chat.send precisa de message com texto.");
      const agentMatch = /^agent:([^:]+):/.exec(sessionKey);
      const agentId = agentMatch && AGENT_IDS.has(agentMatch[1]) ? agentMatch[1] : "coordenador";
      const idempotencyKey = typeof p.idempotencyKey === "string" ? p.idempotencyKey.trim() : "";
      if (idempotencyKey) {
        const existing = state.tasks.find((t) => t.idempotencyKey === idempotencyKey);
        if (existing) {
          // Reenvio com a mesma chave: não duplica a tarefa, devolve o
          // recibo da primeira.
          return resOk(id, {
            text: existing.receipt || "",
            status: "done",
            runId: existing.id,
            taskId: existing.id,
            sessionKey,
            duplicate: true,
          });
        }
      }
      const { task, receipt } = queueTask(agentId, sessionKey, userText, idempotencyKey || null);
      return resOk(id, {
        text: receipt,
        status: "done",
        runId: task.id,
        taskId: task.id,
        sessionKey,
      });
    }
    case "sessions.reset": {
      const key = typeof p.key === "string" ? p.key.trim() : "";
      if (!key) return resErr(id, "bad_request", "sessions.reset precisa de key.");
      delete state.sessions[key];
      saveState(state);
      return resOk(id, { ok: true, key });
    }
    case "chat.abort": {
      // A ponte não tem execução por streaming: não há nada em andamento
      // para interromper. Responde ok com aborted:false, honestamente.
      const sessionKey = typeof p.sessionKey === "string" ? p.sessionKey.trim() : "";
      return resOk(id, { ok: true, aborted: false, sessionKey });
    }
    case "skills.status": {
      return resOk(id, skillsStatusPayload());
    }
    case "skills.install": {
      const name = typeof p.name === "string" ? p.name.trim().toLowerCase() : "";
      if (name === "task-manager") {
        // Já embutida na ponte: não há nada para baixar. Registra como
        // habilitada e confirma, para o fluxo de instalação não travar.
        state.skills["task-manager"] = { ...(state.skills["task-manager"] || {}), enabled: true };
        saveState(state);
        return resOk(id, {
          ok: true,
          message: "task-manager já vem embutida na ponte Milles: nenhum download necessário.",
          stdout: "",
          stderr: "",
          code: 0,
        });
      }
      return resErr(id, "unknown_skill", `Skill desconhecida na ponte: ${String(p.name || "")}`);
    }
    case "skills.update": {
      const skillKey = typeof p.skillKey === "string" ? p.skillKey.trim() : "";
      if (!skillKey) return resErr(id, "bad_request", "skills.update precisa de skillKey.");
      const enabled = p.enabled === undefined ? true : Boolean(p.enabled);
      state.skills[skillKey] = { ...(state.skills[skillKey] || {}), enabled };
      saveState(state);
      return resOk(id, { ok: true, skillKey, config: { enabled } });
    }
    case "wake":
      return resOk(id, { ok: true });
    default:
      return resErr(id, "unknown_method", `Método desconhecido do gateway: ${String(method)}`);
  }
}

wss.on("connection", (ws) => {
  wsClients.add(ws);
  ws.on("message", (raw) => {
    let frame = null;
    try {
      frame = JSON.parse(String(raw));
    } catch {
      return;
    }
    if (!frame || frame.type !== "req" || typeof frame.method !== "string") return;
    try {
      ws.send(JSON.stringify(handleGatewayReq(frame)));
    } catch {
      // envio falhou: ignora
    }
  });
  ws.on("close", () => wsClients.delete(ws));
  ws.on("error", () => wsClients.delete(ws));
});

server.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.info(`Ponte Milles ouvindo em http://localhost:${PORT} (WS no mesmo endereço). Worker configurado: ${BRIDGE_TOKEN ? "sim" : "não — defina BRIDGE_TOKEN"}.`);
});

module.exports = { server };
