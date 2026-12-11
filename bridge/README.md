# Ponte Milles

Backend dos agentes do escritório virtual **Corporação Capsula**.
Não é um modelo de linguagem: a ponte implementa o protocolo do runtime
custom do Claw3D e enfileira as tarefas para Milles executar com subagentes.

## O que ela faz

- `GET /health` — estado da ponte (ok, nº de agentes, tarefas pendentes, se o worker está configurado).
- `GET /state` — perfil da equipe: 4 agentes (`coordenador`, `desenvolvedor`, `analista`, `pesquisador`) e o modelo `milles`.
- `GET /registry` — modelos: `milles`.
- `POST /v1/chat/completions` — corpo OpenAI (`model`, `messages`, `lane`/`role`, `conversation_id`). Cria uma tarefa enfileirada e responde com um **recibo verdadeiro** ("tarefa registrada, em execução") — nunca com trabalho fingido de concluído. A resposta inclui `task_id`.
- `GET /bridge/queue` — tarefas pendentes (só o worker, com `Authorization: Bearer <BRIDGE_TOKEN>`).
- `POST /bridge/tasks/:id/result` — o worker devolve o resultado (`{status: "done"|"failed", result: "..."}`), que entra na sessão do agente e é transmitido por evento WS.
- **Gateway WS** (mesma porta, qualquer caminho): frames `{type:"req", id, method, params}` → `{type:"res", id, ok, payload}` e eventos `{type:"event", event, payload}`. Métodos: `status`, `agents.list`, `sessions.list`, `sessions.preview`, `chat.history`, `models.list`, `agent.wait`, `wake`.

## Como rodar

```bash
cd <repo>
npm install            # a ponte usa só o pacote `ws`, já dependência do repo
PORT=18790 BRIDGE_TOKEN=<token-gerado> node bridge/server.js
```

Sem `BRIDGE_TOKEN`, a ponte aceita tarefas mas nenhum worker pode executá-las
(os endpoints do worker respondem 503 e `/health` mostra `worker_configured: false`).

Dados (fila e sessões) ficam em `bridge/data/queue.json` — nunca commitado
(ver `.gitignore`). Apagar o arquivo zera a fila.

## Como ligar no Studio

No Studio (tela de conexão, backend **Custom**), a URL do runtime é a da ponte
(`http://<host>:18790` — o Studio converte `ws://` para `http://` sozinho).
No deploy, a rota `/api/runtime/custom` do Studio só aceita o host se ele
estiver em `CUSTOM_RUNTIME_ALLOWLIST` (ou `UPSTREAM_ALLOWLIST`) no ambiente
de produção — sem a allowlist, o proxy recusa qualquer runtime.

O gateway WS do Studio aponta para a mesma ponte (`ws://<host>:18790`).

## Teste

```bash
node bridge/test/smoke.js   # sobe a ponte numa porta aleatória e exerce tudo
```

## O que ainda não existe

- A ponte precisa de um **host público com processo Node persistente**
  (VPS, Render, Railway, Fly.io etc.) — não roda como função serverless
  no Vercel, porque mantém o servidor WS e a fila em disco.
- O **worker Milles** (job agendado que lê a fila, executa com subagentes e
  devolve o resultado) está especificado em `bridge/milles-worker.md` e
  ainda não foi ativado — só faz sentido com a ponte pública no ar.
