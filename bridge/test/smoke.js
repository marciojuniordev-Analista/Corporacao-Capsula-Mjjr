"use strict";

/**
 * Teste de fumaça da Ponte Milles. Sobe o servidor numa porta aleatória com
 * diretório de dados temporário e exerce: /health, /state, /registry,
 * POST /v1/chat/completions (vira tarefa enfileirada), os endpoints do
 * worker (fila + resultado) e o gateway WS (status, agents.list, chat.history).
 * Sai com 0 se tudo passar, 1 se alguma verificação falhar.
 *
 * Uso: node bridge/test/smoke.mjs   (a partir da raiz do repositório)
 */

const assert = require("node:assert");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawn } = require("node:child_process");
const WebSocket = require("ws");

const REPO_ROOT = path.resolve(__dirname, "..", "..");
const SERVER_PATH = path.join(__dirname, "..", "server.js");
const TOKEN = "teste-token-local";

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function waitFor(fn, timeoutMs, label) {
  const start = Date.now();
  for (;;) {
    try {
      return await fn();
    } catch (err) {
      if (Date.now() - start > timeoutMs) throw new Error(`timeout esperando ${label}: ${err.message}`);
      await sleep(200);
    }
  }
}

async function main() {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "milles-bridge-test-"));
  const port = 18791;
  const base = `http://127.0.0.1:${port}`;

  const child = spawn(process.execPath, [SERVER_PATH], {
    cwd: REPO_ROOT,
    env: { ...process.env, PORT: String(port), BRIDGE_DATA_DIR: dataDir, BRIDGE_TOKEN: TOKEN },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let logs = "";
  child.stdout.on("data", (d) => (logs += d));
  child.stderr.on("data", (d) => (logs += d));

  const stop = () => {
    try {
      child.kill("SIGTERM");
    } catch {}
  };
  process.on("exit", stop);

  try {
    const health = await waitFor(async () => {
      const r = await fetch(`${base}/health`);
      assert.strictEqual(r.status, 200);
      return r.json();
    }, 10000, "/health");
    assert.strictEqual(health.ok, true);
    assert.strictEqual(health.agents, 4);
    assert.strictEqual(health.worker_configured, true);
    console.log("ok /health:", JSON.stringify(health));

    const stateRes = await fetch(`${base}/state`);
    assert.strictEqual(stateRes.status, 200);
    const st = await stateRes.json();
    assert.strictEqual(st.runtime.name, "Milles");
    assert.strictEqual(st.identity.model_id, "milles");
    assert.deepStrictEqual(Object.keys(st.active).sort(), ["analista", "coordenador", "desenvolvedor", "pesquisador"]);
    console.log("ok /state: 4 agentes ativos, modelo milles");

    const regRes = await fetch(`${base}/registry`);
    assert.strictEqual(regRes.status, 200);
    const reg = await regRes.json();
    assert.ok(reg.models.milles, "registry precisa listar o modelo milles");
    console.log("ok /registry: modelo milles listado");

    // Sem Authorization, o endpoint do worker nega (401). Sem BRIDGE_TOKEN
    // configurado no servidor, negaria com 503 — aqui o servidor tem token.
    const noAuth = await fetch(`${base}/bridge/queue`);
    assert.strictEqual(noAuth.status, 401);
    console.log("ok /bridge/queue sem auth -> 401");
  } catch (err) {
    stop();
    throw err;
  }

  // Chat: vira tarefa enfileirada, resposta é recibo verdadeiro (não trabalho).
  const chatRes = await fetch(`http://127.0.0.1:18791/v1/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "milles",
      stream: false,
      lane: "analista",
      conversation_id: "agent:analista:main",
      messages: [{ role: "user", content: "Teste: liste as demandas de hoje" }],
    }),
  });
  assert.strictEqual(chatRes.status, 200);
  const chat = await chatRes.json();
  assert.ok(chat.task_id, "resposta precisa trazer task_id");
  const receipt = chat.choices[0].message.content;
  assert.match(receipt, /tarefa #/);
  assert.match(receipt, /Analista/);
  assert.doesNotMatch(receipt, /conclu[ií]d/);
  console.log(`ok POST /v1/chat/completions: tarefa #${chat.task_id} enfileirada, recibo honesto`);

  // Fila com token mostra a tarefa pendente.
  const queueRes = await fetch(`http://127.0.0.1:18791/bridge/queue`, {
    headers: { Authorization: `Bearer ${TOKEN}` },
  });
  assert.strictEqual(queueRes.status, 200);
  const queue = await queueRes.json();
  assert.strictEqual(queue.tasks.length, 1);
  assert.strictEqual(queue.tasks[0].status, "queued");
  assert.strictEqual(queue.tasks[0].agentId, "analista");
  console.log("ok /bridge/queue com token: 1 tarefa pendente (analista)");

  // Worker devolve o resultado; a sessão passa a conter o resultado.
  const resultRes = await fetch(`http://127.0.0.1:18791/bridge/tasks/${chat.task_id}/result`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${TOKEN}` },
    body: JSON.stringify({ status: "done", result: "Resultado de teste: 3 demandas listadas." }),
  });
  assert.strictEqual(resultRes.status, 200);
  const done = await resultRes.json();
  assert.strictEqual(done.task.status, "done");
  console.log("ok POST /bridge/tasks/:id/result: tarefa marcada como done");

  // Persistência em disco.
  const queueFile = JSON.parse(fs.readFileSync(path.join(dataDir, "queue.json"), "utf8"));
  assert.strictEqual(queueFile.tasks[0].status, "done");
  assert.strictEqual(queueFile.sessions["agent:analista:main"].messages.length, 3); // user + recibo + resultado
  console.log("ok persistência: queue.json com tarefa done e 3 mensagens na sessão");

  // Gateway WS: status, agents.list, chat.history.
  const ws = new WebSocket(`ws://127.0.0.1:18791/`);
  await new Promise((resolve, reject) => {
    ws.on("open", resolve);
    ws.on("error", reject);
  });
  const ask = (id, method, params) =>
    new Promise((resolve, reject) => {
      const onMsg = (raw) => {
        const frame = JSON.parse(String(raw));
        if (frame.type === "res" && frame.id === id) {
          ws.off("message", onMsg);
          resolve(frame);
        }
      };
      ws.on("message", onMsg);
      ws.send(JSON.stringify({ type: "req", id, method, params: params || {} }));
      setTimeout(() => reject(new Error(`sem resposta WS para ${method}`)), 5000);
    });

  // Handshake do GatewayBrowserClient: method "connect" precisa responder
  // hello-ok, senão o Studio fecha com 4008 e a tela mostra erro.
  const helloRes = await ask("0", "connect", {
    minProtocol: 3,
    maxProtocol: 4,
    client: { id: "control-ui", version: "dev", platform: "web", mode: "webchat" },
    role: "operator",
    scopes: ["operator.read", "operator.admin"],
    auth: { token: "token-de-teste" },
  });
  assert.strictEqual(helloRes.ok, true);
  assert.strictEqual(helloRes.payload.type, "hello-ok");
  assert.strictEqual(helloRes.payload.protocol, 4);
  assert.strictEqual(helloRes.payload.adapterType, "openclaw");
  console.log("ok WS connect: hello-ok protocol 4, adapterType openclaw");

  const statusRes = await ask("1", "status");
  assert.strictEqual(statusRes.ok, true);
  assert.strictEqual(statusRes.payload.agents.length, 4);
  console.log("ok WS status: 4 agentes");

  const agentsRes = await ask("2", "agents.list");
  assert.strictEqual(agentsRes.ok, true);
  assert.deepStrictEqual(agentsRes.payload.agents.map((a) => a.id), ["coordenador", "desenvolvedor", "analista", "pesquisador"]);
  console.log("ok WS agents.list: coordenador, desenvolvedor, analista, pesquisador");

  const histRes = await ask("3", "chat.history", { sessionKey: "agent:analista:main" });
  assert.strictEqual(histRes.ok, true);
  assert.strictEqual(histRes.payload.messages.length, 3);
  assert.match(histRes.payload.messages[2].content, /Resultado de teste/);
  console.log("ok WS chat.history: sessão com user + recibo + resultado");

  // sessions.patch: o Studio sincroniza as configurações antes do primeiro
  // envio; sem ele o chat falha com "Método desconhecido: sessions.patch".
  const patchRes = await ask("4", "sessions.patch", {
    key: "agent:analista:main",
    model: "milles",
    thinkingLevel: "High",
    execSecurity: "allowlist",
  });
  assert.strictEqual(patchRes.ok, true);
  assert.strictEqual(patchRes.payload.key, "agent:analista:main");
  assert.strictEqual(patchRes.payload.entry.thinkingLevel, "High");
  console.log("ok WS sessions.patch: configurações guardadas e confirmadas");

  // chat.send: vira tarefa enfileirada e responde com o recibo verdadeiro.
  const sendRes = await ask("5", "chat.send", {
    sessionKey: "agent:analista:main",
    message: "Teste via WS: resumo do dia",
    deliver: false,
    idempotencyKey: "smoke-1",
  });
  assert.strictEqual(sendRes.ok, true);
  assert.match(sendRes.payload.text, /tarefa #/);
  assert.strictEqual(sendRes.payload.status, "done");
  assert.ok(sendRes.payload.taskId, "chat.send precisa trazer taskId");
  console.log(`ok WS chat.send: tarefa #${sendRes.payload.taskId} enfileirada, recibo devolvido`);

  // Reenvio com a mesma idempotencyKey não duplica a tarefa.
  const dupRes = await ask("6", "chat.send", {
    sessionKey: "agent:analista:main",
    message: "Teste via WS: resumo do dia",
    deliver: false,
    idempotencyKey: "smoke-1",
  });
  assert.strictEqual(dupRes.ok, true);
  assert.strictEqual(dupRes.payload.duplicate, true);
  assert.strictEqual(dupRes.payload.taskId, sendRes.payload.taskId);
  console.log("ok WS chat.send idempotente: mesmo taskId, sem duplicar");

  // sessions.reset limpa a sessão; chat.abort responde ok (nada em streaming).
  const resetRes = await ask("7", "sessions.reset", { key: "agent:analista:main" });
  assert.strictEqual(resetRes.ok, true);
  const histAfterReset = await ask("8", "chat.history", { sessionKey: "agent:analista:main" });
  assert.strictEqual(histAfterReset.ok, true);
  assert.strictEqual(histAfterReset.payload.messages.length, 0);
  console.log("ok WS sessions.reset: sessão limpa");

  const abortRes = await ask("9", "chat.abort", { sessionKey: "agent:analista:main" });
  assert.strictEqual(abortRes.ok, true);
  assert.strictEqual(abortRes.payload.aborted, false);
  console.log("ok WS chat.abort: ok, aborted false (sem streaming na ponte)");

  // skills.status: o Kanban só abre quando task-manager volta elegível.
  const skillsRes = await ask("10", "skills.status", { agentId: "analista" });
  assert.strictEqual(skillsRes.ok, true);
  assert.strictEqual(skillsRes.payload.skills.length, 3);
  const taskManager = skillsRes.payload.skills.find((s) => s.skillKey === "task-manager");
  assert.ok(taskManager, "skills.status precisa listar task-manager");
  assert.strictEqual(taskManager.eligible, true);
  assert.strictEqual(taskManager.disabled, false);
  const soundclaw = skillsRes.payload.skills.find((s) => s.skillKey === "soundclaw");
  assert.strictEqual(soundclaw.eligible, false);
  console.log("ok WS skills.status: task-manager elegível, soundclaw não");

  // skills.install: task-manager já vem embutida; skill desconhecida erra.
  const installRes = await ask("11", "skills.install", { name: "task-manager", installId: "builtin" });
  assert.strictEqual(installRes.ok, true);
  assert.strictEqual(installRes.payload.code, 0);
  console.log("ok WS skills.install task-manager: ok, sem download");

  const installUnknown = await ask("12", "skills.install", { name: "skill-que-nao-existe", installId: "x" });
  assert.strictEqual(installUnknown.ok, false);
  assert.strictEqual(installUnknown.error.code, "unknown_skill");
  console.log("ok WS skills.install desconhecida -> erro unknown_skill");

  // skills.update guarda o estado; o status continua elegível (capacidade).
  const updateRes = await ask("13", "skills.update", { skillKey: "task-manager", enabled: false });
  assert.strictEqual(updateRes.ok, true);
  assert.strictEqual(updateRes.payload.config.enabled, false);
  const skillsAfter = await ask("14", "skills.status", { agentId: "analista" });
  assert.strictEqual(skillsAfter.payload.skills.find((s) => s.skillKey === "task-manager").eligible, true);
  console.log("ok WS skills.update: estado guardado, task-manager segue elegível");

  const unknownRes = await ask("15", "metodo.inexistente");
  assert.strictEqual(unknownRes.ok, false);
  assert.strictEqual(unknownRes.error.code, "unknown_method");
  console.log("ok WS método desconhecido -> erro unknown_method");

  ws.close();
  stop();
  await sleep(300);
  console.log("\nSMOKE OK — Ponte Milles: HTTP + WS + fila + worker funcionando.");
}

main().catch((err) => {
  console.error("SMOKE FALHOU:", err.message);
  process.exit(1);
});
