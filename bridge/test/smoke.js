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
    assert.strictEqual(health.version, "0.3.1");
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

  // Chat sem Authorization: 401 e nenhuma tarefa entra na fila. Com token
  // errado, idem.
  const chatBody = JSON.stringify({
    model: "milles",
    stream: false,
    lane: "analista",
    messages: [{ role: "user", content: "Tentativa sem autenticação" }],
  });
  const chatNoAuth = await fetch(`http://127.0.0.1:18791/v1/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: chatBody,
  });
  assert.strictEqual(chatNoAuth.status, 401);
  const chatWrongAuth = await fetch(`http://127.0.0.1:18791/v1/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer token-errado" },
    body: chatBody,
  });
  assert.strictEqual(chatWrongAuth.status, 401);
  console.log("ok POST /v1/chat/completions sem auth ou token errado -> 401");

  // Chat autenticado: vira tarefa enfileirada, resposta é recibo verdadeiro
  // (não trabalho).
  const chatRes = await fetch(`http://127.0.0.1:18791/v1/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${TOKEN}` },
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

  // Gateway WS autenticado: status, agents.list, chat.history.
  const openWs = async () => {
    const socket = new WebSocket(`ws://127.0.0.1:18791/`);
    await new Promise((resolve, reject) => {
      socket.on("open", resolve);
      socket.on("error", reject);
    });
    return socket;
  };
  const makeAsk = (socket) => (id, method, params) =>
    new Promise((resolve, reject) => {
      const onMsg = (raw) => {
        const frame = JSON.parse(String(raw));
        if (frame.type === "res" && frame.id === id) {
          socket.off("message", onMsg);
          resolve(frame);
        }
      };
      socket.on("message", onMsg);
      socket.send(JSON.stringify({ type: "req", id, method, params: params || {} }));
      setTimeout(() => reject(new Error(`sem resposta WS para ${method}`)), 5000);
    });
  const waitClose = (socket) =>
    new Promise((resolve, reject) => {
      socket.on("close", (code) => resolve(code));
      setTimeout(() => reject(new Error("socket não fechou")), 5000);
    });

  // Método antes de autenticar: recusado, sem leitura nem ação.
  const wsPreAuth = await openWs();
  const askPreAuth = makeAsk(wsPreAuth);
  const preAuthRes = await askPreAuth("pre", "chat.history", { sessionKey: "agent:analista:main" });
  assert.strictEqual(preAuthRes.ok, false);
  assert.strictEqual(preAuthRes.error.code, "unauthorized");
  console.log("ok WS método antes de autenticar -> erro unauthorized");

  // Connect sem token: recusado e socket fechado com 4401.
  const noTokenClose = waitClose(wsPreAuth);
  const noTokenRes = await askPreAuth("pre2", "connect", { minProtocol: 3, maxProtocol: 4 });
  assert.strictEqual(noTokenRes.ok, false);
  assert.strictEqual(noTokenRes.error.code, "unauthorized");
  assert.strictEqual(await noTokenClose, 4401);
  console.log("ok WS connect sem token -> unauthorized e socket fechado (4401)");

  // Connect com token errado: recusado e socket fechado com 4401.
  const wsWrong = await openWs();
  const askWrong = makeAsk(wsWrong);
  const wrongClose = waitClose(wsWrong);
  const wrongRes = await askWrong("w", "connect", {
    minProtocol: 3,
    maxProtocol: 4,
    auth: { token: "token-errado" },
  });
  assert.strictEqual(wrongRes.ok, false);
  assert.strictEqual(wrongRes.error.code, "unauthorized");
  assert.strictEqual(await wrongClose, 4401);
  console.log("ok WS connect com token errado -> unauthorized e socket fechado (4401)");

  const ws = await openWs();
  const ask = makeAsk(ws);

  // Handshake do GatewayBrowserClient: method "connect" precisa responder
  // hello-ok, senão o Studio fecha com 4008 e a tela mostra erro.
  const helloRes = await ask("0", "connect", {
    minProtocol: 3,
    maxProtocol: 4,
    client: { id: "control-ui", version: "dev", platform: "web", mode: "webchat" },
    role: "operator",
    scopes: ["operator.read", "operator.admin"],
    auth: { token: TOKEN },
  });
  assert.strictEqual(helloRes.ok, true);
  assert.strictEqual(helloRes.payload.type, "hello-ok");
  assert.strictEqual(helloRes.payload.protocol, 4);
  assert.strictEqual(helloRes.payload.adapterType, "openclaw");
  // Sem deviceToken: o cliente continua enviando o token digitado, sem
  // guardar um token novo no navegador.
  assert.strictEqual(helloRes.payload.auth, undefined);
  console.log("ok WS connect com token certo: hello-ok protocol 4, sem deviceToken");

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

  // config.get: o Studio lê a config junto do skills.status (Promise.all);
  // sem ela o Kanban não abre. Padrão: 4 agentes, sem allowlist de skills.
  const configRes = await ask("15", "config.get", {});
  assert.strictEqual(configRes.ok, true);
  assert.strictEqual(configRes.payload.exists, true);
  assert.ok(typeof configRes.payload.hash === "string" && configRes.payload.hash.length > 0);
  assert.deepStrictEqual(
    configRes.payload.config.agents.list.map((a) => a.id),
    ["coordenador", "desenvolvedor", "analista", "pesquisador"]
  );
  assert.strictEqual(configRes.payload.config.agents.list[0].default, true);
  assert.strictEqual(configRes.payload.config.agents.list[0].skills, undefined);
  console.log("ok WS config.get: snapshot com 4 agentes, hash e sem allowlist");

  // config.set com baseHash errado: conflito claro para o Studio reler.
  const conflictRes = await ask("16", "config.set", {
    raw: JSON.stringify(configRes.payload.config),
    baseHash: "hash-errado",
  });
  assert.strictEqual(conflictRes.ok, false);
  assert.strictEqual(conflictRes.error.code, "config_conflict");
  console.log("ok WS config.set baseHash errado -> erro config_conflict");

  // config.set válido persiste e o próximo config.get devolve o salvo.
  const nextConfig = { ...configRes.payload.config, bridgeSmoke: true };
  const setRes = await ask("17", "config.set", {
    raw: JSON.stringify(nextConfig),
    baseHash: configRes.payload.hash,
  });
  assert.strictEqual(setRes.ok, true);
  assert.ok(setRes.payload.hash && setRes.payload.hash !== configRes.payload.hash);
  const configAfter = await ask("18", "config.get", {});
  assert.strictEqual(configAfter.payload.config.bridgeSmoke, true);
  assert.strictEqual(configAfter.payload.hash, setRes.payload.hash);
  console.log("ok WS config.set: config persistida, hash novo confere no config.get");

  // tasks.list: as tarefas da fila aparecem no quadro (done e todo).
  const listRes = await ask("19", "tasks.list", { includeArchived: true });
  assert.strictEqual(listRes.ok, true);
  assert.strictEqual(listRes.payload.tasks.length, 2);
  const doneCard = listRes.payload.tasks.find((t) => t.id === chat.task_id);
  assert.ok(doneCard, "tasks.list precisa trazer a tarefa concluída");
  assert.strictEqual(doneCard.status, "done");
  assert.match(doneCard.title, /Teste: liste as demandas/);
  assert.strictEqual(doneCard.assignedAgentId, "analista");
  assert.ok(doneCard.notes.some((n) => /Resultado de teste/.test(n)), "resultado precisa aparecer nas notas");
  const todoCard = listRes.payload.tasks.find((t) => t.id === sendRes.payload.taskId);
  assert.strictEqual(todoCard.status, "todo");
  console.log("ok WS tasks.list: fila mapeada para o quadro (done + todo, resultado nas notas)");

  // tasks.create: card manual vira tarefa real da ponte.
  const createRes = await ask("20", "tasks.create", {
    title: "Card manual de teste",
    description: "Descrição do card manual",
    status: "todo",
    assignedAgentId: "pesquisador",
    notes: ["nota inicial"],
    source: "claw3d_manual",
  });
  assert.strictEqual(createRes.ok, true);
  assert.ok(createRes.payload.id, "tasks.create precisa devolver o registro com id");
  assert.strictEqual(createRes.payload.title, "Card manual de teste");
  assert.strictEqual(createRes.payload.status, "todo");
  assert.strictEqual(createRes.payload.assignedAgentId, "pesquisador");
  assert.deepStrictEqual(createRes.payload.notes, ["nota inicial"]);
  console.log(`ok WS tasks.create: card #${createRes.payload.id} criado como tarefa da ponte`);

  // tasks.update reenfileirando tarefa concluída: id novo (o worker não
  // reexecutaria o mesmo id).
  const requeueRes = await ask("21", "tasks.update", { id: chat.task_id, status: "todo" });
  assert.strictEqual(requeueRes.ok, true);
  assert.strictEqual(requeueRes.payload.status, "todo");
  assert.notStrictEqual(requeueRes.payload.id, chat.task_id);
  console.log(`ok WS tasks.update requeue: done -> todo com id novo #${requeueRes.payload.id}`);

  // tasks.update de campos: título e status do card manual.
  const updateCardRes = await ask("22", "tasks.update", {
    id: createRes.payload.id,
    title: "Card manual editado",
    status: "in_progress",
  });
  assert.strictEqual(updateCardRes.ok, true);
  assert.strictEqual(updateCardRes.payload.title, "Card manual editado");
  assert.strictEqual(updateCardRes.payload.status, "in_progress");
  console.log("ok WS tasks.update: título e status atualizados");

  // tasks.delete remove; apagar de novo erra com not_found.
  const deleteRes = await ask("23", "tasks.delete", { id: createRes.payload.id });
  assert.strictEqual(deleteRes.ok, true);
  assert.strictEqual(deleteRes.payload.removed, true);
  const deleteAgain = await ask("24", "tasks.delete", { id: createRes.payload.id });
  assert.strictEqual(deleteAgain.ok, false);
  assert.strictEqual(deleteAgain.error.code, "not_found");
  const listAfterDelete = await ask("25", "tasks.list", { includeArchived: true });
  assert.strictEqual(listAfterDelete.payload.tasks.length, 2);
  console.log("ok WS tasks.delete: card removido, segunda remoção -> not_found");

  // cron.list: a ponte não tem cron jobs (o worker é externo).
  const cronRes = await ask("26", "cron.list", { includeDisabled: true });
  assert.strictEqual(cronRes.ok, true);
  assert.deepStrictEqual(cronRes.payload.jobs, []);
  console.log("ok WS cron.list: lista vazia, sem erro");

  // Broadcast só para autenticados: um socket que nunca fez connect não
  // recebe o evento de atualização do quadro.
  const wsListener = await openWs();
  const heardFrames = [];
  wsListener.on("message", (raw) => heardFrames.push(String(raw)));
  const broadcastTrigger = await ask("27a", "tasks.update", {
    id: requeueRes.payload.id,
    title: "Teste: liste as demandas de hoje",
  });
  assert.strictEqual(broadcastTrigger.ok, true);
  await sleep(500);
  assert.strictEqual(heardFrames.length, 0);
  wsListener.close();
  console.log("ok WS broadcast: conexão não autenticada não recebe eventos");

  // Devolutiva ao vivo no chat do agente: o resultado do worker precisa
  // virar evento "chat" (final/error) para o Studio exibir na conversa sem
  // recarregar — agent.activity/task.completed são ignorados pelo cliente.
  const chatEvents = [];
  ws.on("message", (raw) => {
    const frame = JSON.parse(String(raw));
    if (frame.type === "event" && frame.event === "chat") chatEvents.push(frame.payload);
  });
  const waitChatEvent = (runId) =>
    waitFor(async () => {
      const found = chatEvents.find((e) => e.runId === runId);
      assert.ok(found, `evento chat da tarefa ${runId} ainda não chegou`);
      return found;
    }, 5000, `evento chat ${runId}`);
  const postResult = async (taskId, status, result) => {
    const r = await fetch(`http://127.0.0.1:18791/bridge/tasks/${taskId}/result`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${TOKEN}` },
      body: JSON.stringify({ status, result }),
    });
    assert.strictEqual(r.status, 200);
    return r.json();
  };

  // Card do Kanban tem sessionKey do agente: a devolutiva cai no chat dele.
  const cardRes = await ask("27b", "tasks.create", {
    title: "Card para devolutiva",
    status: "todo",
    assignedAgentId: "pesquisador",
    source: "claw3d_manual",
  });
  assert.strictEqual(cardRes.ok, true);
  await postResult(cardRes.payload.id, "done", "Devolutiva de teste: pesquisa pronta.");
  const doneEvent = await waitChatEvent(cardRes.payload.id);
  assert.strictEqual(doneEvent.state, "final");
  assert.strictEqual(doneEvent.sessionKey, "agent:pesquisador:main");
  assert.strictEqual(doneEvent.message.role, "assistant");
  assert.strictEqual(doneEvent.message.content, "Devolutiva de teste: pesquisa pronta.");
  assert.strictEqual(doneEvent.errorMessage, undefined);
  console.log("ok devolutiva done: evento chat final no chat do agente (card do Kanban incluso)");

  // Failed: evento chat error com o motivo e o desfecho explícito no texto.
  const wsListener2 = await openWs();
  const heardFrames2 = [];
  wsListener2.on("message", (raw) => heardFrames2.push(String(raw)));
  await postResult(requeueRes.payload.id, "failed", "Motivo de teste: precisa de aprovação do Junior.");
  const failedEvent = await waitChatEvent(requeueRes.payload.id);
  assert.strictEqual(failedEvent.state, "error");
  assert.strictEqual(failedEvent.sessionKey, "agent:analista:main");
  assert.match(failedEvent.message.content, /não foi executada/);
  assert.match(failedEvent.message.content, /Motivo de teste/);
  // No estado error o Studio exibe só o errorMessage: ele carrega o texto todo.
  assert.strictEqual(failedEvent.errorMessage, failedEvent.message.content);
  console.log("ok devolutiva failed: evento chat error com motivo e desfecho explícito");

  // A devolutiva também não vaza para conexão não autenticada.
  await sleep(500);
  assert.strictEqual(heardFrames2.length, 0);
  wsListener2.close();
  console.log("ok devolutiva: conexão não autenticada não recebe o evento chat");

  const unknownRes = await ask("27", "metodo.inexistente");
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
