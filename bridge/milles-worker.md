# Worker Milles — como as tarefas da ponte são executadas

Este arquivo especifica o lado Milles da ponte. Não é código que roda
sozinho: o worker é um **job agendado de Milles** (cron) que lê a fila da
ponte, executa cada tarefa com subagentes e devolve o resultado.

## Pré-requisitos (todos pendentes de decisão do Junior)

1. A ponte pública no ar (`http(s)://<host>:<porta>`), num host com processo
   Node persistente — ver `bridge/README.md`.
2. `BRIDGE_TOKEN` definido na ponte **e** guardado fora do repositório
   (nunca no chat, no front-end nem commitado). É o token que autentica
   o worker nos endpoints `/bridge/*`.
3. A URL pública da ponte registrada aqui quando existir (hoje: nenhuma).

## O job (a criar quando a ponte estiver pública)

- **Frequência:** a cada 2 minutos (ajustável; tarefas não são em tempo real).
- **Passo 1 — ler a fila:** `GET <ponte>/bridge/queue` com
  `Authorization: Bearer <BRIDGE_TOKEN>`. Resposta: `{tasks: [...]}` com
  tarefas `queued` ou `working`.
- **Passo 2 — executar:** para cada tarefa pendente, abrir um subagente
  com a tarefa completa (mensagens, agente, critérios quando houver).
  O subagente trabalha com as ferramentas reais (arquivos, GitHub, web,
  conectores) — nunca inventa resultado.
- **Passo 3 — devolver:** `POST <ponte>/bridge/tasks/:id/result` com
  `Authorization: Bearer <BRIDGE_TOKEN>` e corpo
  `{status: "done"|"failed", result: "<texto do resultado>"}`.
  Em falha, `status: "failed"` e o motivo em `result` — sem fingir sucesso.
- **Passo 4 — registrar:** anotar no arquivo de demandas/atividades o que
  foi executado, para o Junior acompanhar.

## Mapeamento agente → instrução do subagente

| Agente (`agentId`) | Papel | Instrução-base do subagente |
|---|---|---|
| `coordenador` | Milles, central | Recebe a demanda, divide em passos, delega aos outros agentes e consolida a resposta. |
| `desenvolvedor` | Dev | Executa tarefas de código no fork `Corporacao-Capsula-Mjjr` (ou outro repo indicado na tarefa), com testes antes de afirmar que está pronto. |
| `analista` | Dados | Painéis, indicadores e leitura de dados; apresenta números com fonte e período. |
| `pesquisador` | Pesquisa | Mapeia fontes e ferramentas na web e resume com links. |

As instruções detalhadas de cada agente (tom, limites, o que nunca fazer)
ficam com Milles e evoluem com o uso — não vão para o repositório.

## Limites honestos

- **Latência de minutos, não segundos.** Uma tarefa leva o tempo do ciclo
  do job (até 2 min para começar) + a execução. O chat do Studio responde
  na hora só com o recibo; o resultado chega por evento e na sessão.
- **Sem streaming.** O protocolo do runtime custom é `stream: false`.
- **Uma tarefa por vez por agente** no v0 (o job processa a fila em ordem;
  paralelismo é evolução futura, não promessa atual).
- **Sem acesso ao que a ponte não expõe.** O worker só vê a fila e as
  sessões da ponte; não lê o estado interno do Studio.
