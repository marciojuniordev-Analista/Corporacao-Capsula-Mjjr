// Tradução pt-BR da tela de conexão do gateway (Claw3D).
// Tradução frase por frase, sem tradutor automático.
// Nomes próprios ficam em inglês: Claw3D, OpenClaw, Hermes, Discord,
// GitHub, Jira, Spotify, Tailscale. "Kanban" fica como está.
import type { StandupPhase, StandupSourceKind } from "@/lib/office/standup/types";
import type { StudioGatewayAdapterType } from "@/lib/studio/settings";

export const gatewayConnectPtBR = {
  status: {
    localGatewayConnecting: (port: number) =>
      `Gateway local detectado na porta ${port}. Conectando…`,
    connectingRemote: "Conectando ao gateway remoto…",
    noLocalGateway: "Nenhum gateway local encontrado.",
    notConnected: "Não conectado a um gateway.",
  },
  adapterHint: {
    openclaw:
      "O OpenClaw é o caminho do gateway com vários provedores. Use quando quiser que o roteamento de modelos e provedores seja gerenciado pelo próprio OpenClaw.",
    hermes:
      "O Hermes é o caminho de execução de agentes, com seu próprio fluxo de provedor e conta atrás do gateway.",
    demo: "A demonstração pode usar um agente principal local pré-configurado ou conectar ao gateway simulado incluído para respostas em streaming.",
    local: "A execução local espera uma interface HTTP direta de execução/orquestrador, não um catálogo de provedores.",
    claw3d:
      "A execução Claw3D preserva as convenções de transcrição do Claw3D na interface direta de execução.",
    custom:
      "Personalizado é a interface direta genérica de execução. Use para orquestradores compatíveis, não para fluxos de autenticação específicos de um provedor.",
  } satisfies Record<StudioGatewayAdapterType, string>,
  connect: {
    connecting: "Conectando…",
    connect: "Conectar",
  },
  copyCommand: {
    ariaLabel: "Copiar comando do gateway local",
    title: "Copiar comando",
    copied: "Copiado",
    failed: "Não foi possível copiar o comando.",
    inSourceCheckout: "Em uma cópia do código-fonte, use",
  },
  form: {
    upstreamUrl: "URL de origem",
    usingTailscale: "Usando Tailscale?",
    tokenOptional: "Token de origem (opcional)",
    tokenRequired: "Token de origem",
    tokenPlaceholderOptional: "token opcional",
    tokenPlaceholderRequired: "token do gateway",
    hideToken: "Ocultar token",
    showToken: "Mostrar token",
    approvalHint:
      "Se a primeira tentativa de conexão não funcionou, vá ao computador com o OpenClaw e aprove este dispositivo:",
  },
  remoteGateway: {
    heading: "Gateway remoto (recomendado)",
    chooseBackend: "Escolha um backend e conecte à URL do gateway.",
    selectedBackend: "Backend selecionado:",
    activeBackend: "Backend ativo:",
    eachBackendKeeps: "Cada backend guarda sua própria URL e token salvos.",
  },
  backendButton: {
    demo: "Backend de demonstração",
    hermes: "Backend Hermes",
    local: "Execução local",
    claw3d: "Execução Claw3D",
    custom: "Backend personalizado",
    openclaw: "Backend OpenClaw",
  },
  runLocally: {
    heading: "Executar localmente (opcional)",
    startLocal: "Inicie um processo de gateway local nesta máquina e conecte.",
    justWantOffice: "Quer só ver o escritório?",
    usingHermes: "Usando o Hermes localmente?",
    usingLocalOrCustom: "Usando uma execução local ou personalizada?",
    openingFromAnother: "Abrindo o Claw3D de outra máquina?",
    useTokenFrom: "Usar o token de ",
    useLocalDefaults: "Usar padrões locais",
  },
};

// Passo 4b (2026-12-11) — ConnectStep do assistente de integração (tela que pede URL + token do gateway).
// Nomes próprios ficam em inglês: Tailscale.
export const connectStepPtBR = {
  connected: "Conectado!",
  connectedHint: "Seu gateway está ativo. Clique em Próximo para continuar.",
  notConnected: "Não conectado",
  gatewayUrl: "URL do gateway",
  gatewayToken: "Token do gateway",
  urlPlaceholder: "ws://localhost:18789 ou wss://seu-host",
  tokenPlaceholder: "seu-token-de-gateway",
  connect: "Conectar",
  connecting: "Conectando…",
  hideToken: "Ocultar token",
  showToken: "Mostrar token",
  hints: {
    local: "Local?",
    use: "Use",
    tailscale: "Tailscale?",
    ssh: "Túnel SSH?",
    sshText: "Encaminhe a porta 18789 primeiro e depois use localhost.",
  },
};

export const taskBoardPtBR = {
  statusLabels: {
    todo: "A fazer",
    in_progress: "Em andamento",
    blocked: "Bloqueado",
    review: "Revisão",
    done: "Concluído",
  },
  relativeTime: {
    noActivity: "Sem atividade",
    justNow: "Agora mesmo",
    minutesAgo: (n: number) => `há ${n}m`,
    hoursAgo: (n: number) => `há ${n}h`,
    daysAgo: (n: number) => `há ${n}d`,
  },
  refresh: "Atualizar",
  newTask: "Nova tarefa",
  captureDebug: "Depuração de captura",
  status: "Status:",
  visibleCards: "Cartões visíveis:",
  trackedCards: "Cartões acompanhados:",
  detected: "Detectados:",
  lastRequest: "Último pedido:",
  noneYet: "Nenhum ainda.",
  lastTaskId: "ID da última tarefa:",
  sessionThread: "Sessão/conversa:",
  lastUpdate: "Última atualização:",
  sharedStore: "Armazenamento compartilhado:",
  syncing: "Sincronizando.",
  available: "Disponível.",
  unavailable: "Indisponível.",
  note: "Observação:",
  waitingInbound: "Aguardando detecção de pedido recebido.",
  storeError: "Erro no armazenamento:",
  dropCardHere: "Solte um cartão aqui.",
  arrowKeysHint: "Setas para mover entre colunas.",
  unassigned: "Sem responsável",
  runLinked: "Execução vinculada.",
  playbookLinked: "Playbook vinculado.",
  taskDetails: "Detalhes da tarefa",
  close: "Fechar",
  title: "Título",
  description: "Descrição",
  statusLabel: "Status",
  assignedAgent: "Agente responsável",
  linkedActiveRun: "Execução ativa vinculada",
  noLinkedRun: "Nenhuma execução vinculada",
  linkedPlaybook: "Playbook vinculado",
  noLinkedPlaybook: "Nenhum playbook vinculado",
  channel: "Canal",
  notes: "Observações",
  source: "Origem:",
  created: "Criada:",
  updated: "Atualizada:",
  deleteTask: "Excluir tarefa",
  panelSubtitle: "Tarefas manuais, pedidos inferidos e playbooks agendados.",
};

export const playbooksPtBR = {
  subtitle: "Lance agendas reutilizáveis para toda a sede.",
  refresh: "Atualizar",
  runtimeNoPlaybooks: "Este ambiente não expõe playbooks agendados.",
  failedLoad: "Falha ao carregar os playbooks.",
  pickAgentBeforeLaunch: "Escolha um agente antes de lançar um playbook.",
  failedCreate: "Falha ao criar o playbook.",
  created: (name: string) => `Criado "${name}".`,
  triggered: "Playbook acionado.",
  triggerFailed: "Falha ao acionar o playbook.",
  failedRun: "Falha ao executar o playbook.",
  removed: "Playbook removido.",
  notRemoved: "O playbook não foi removido.",
  failedDelete: "Falha ao excluir o playbook.",
  standupSaved: "Configurações do standup salvas.",
  failedSaveStandup: "Falha ao salvar as configurações do standup.",
  pickAgentBeforeNotes: "Escolha um agente antes de salvar as notas do standup.",
  notesSaved: "Notas do standup salvas.",
  failedSaveNotes: "Falha ao salvar as notas do standup.",
  unknown: "Desconhecido",
  activeJobs: "Trabalhos ativos",
  loadingJobs: "Carregando agendamentos.",
  noActivePlaybooks: "Nenhum playbook ativo ainda.",
  ready: "pronto",
  nextRun: "Próxima execução:",
  lastRun: "Última execução:",
  runNow: "Executar agora",
  running: "Executando",
  delete: "Excluir",
  deleting: "Excluindo",
  automatedStandup: "Standup automatizado",
  standupDescription: "Configure a reunião diária, a fonte Jira e o quadro de notas manuais.",
  startNow: "Começar agora",
  enableScheduledStandup: "Ativar standup agendado.",
  cronExpression: "Expressão cron",
  timezone: "Fuso horário",
  secondsPerSpeaker: "Segundos por participante",
  autoOpenBoard: "Abrir o quadro do standup automaticamente quando uma reunião começar.",
  enableJiraSource: "Ativar fonte Jira.",
  jiraBaseUrl: "URL base do Jira",
  jiraEmail: "E-mail do Jira",
  jiraApiToken: "Token da API do Jira",
  tokenStoredHint: "Armazenado no host do Studio. Digite para substituir.",
  tokenAlreadyStored: "Um token da API do Jira já está armazenado no host do Studio.",
  jiraProjectKey: "Chave do projeto Jira",
  jiraJqlOverride: "Substituição de JQL do Jira",
  saveStandupSettings: "Salvar configurações do standup",
  savingStandupSettings: "Salvando configurações do standup",
  manualBoardInput: "Entrada manual do quadro",
  agent: "Agente",
  selectAgent: "Selecione um agente",
  jiraAssigneeHint: "Sugestão de responsável no Jira",
  currentTask: "Tarefa atual",
  blockers: "Bloqueios",
  manualNote: "Nota manual",
  saveManualNotes: "Salvar notas manuais",
  meetingPhase: "Fase da reunião:",
  participants: "Participantes:",
  currentSpeaker: "Participante atual:",
  waiting: "Aguardando",
  templates: "Modelos",
  nameOverride: "Substituir nome",
  launchPlaybook: "Lançar playbook",
  creatingPlaybook: "Criando playbook",
  templatesById: {
    "daily-briefing": {
      name: "Briefing matinal diário",
      description: "Todo dia às 9h. Resume prioridades, bloqueios e o que mudou durante a noite.",
      message:
        "Crie um briefing matinal conciso para a sede. Resuma as prioridades atuais, o trabalho bloqueado, as mudanças recentes mais relevantes e as próximas ações recomendadas.",
    },
    "nightly-code-review": {
      name: "Resumo noturno de revisão de código",
      description: "Toda noite à meia-noite. Revise o dia e resuma mudanças arriscadas ou regressões.",
      message:
        "Revise o trabalho mais recente disponível para você e produza um resumo das mudanças arriscadas, das perguntas sem resposta e das recomendações de acompanhamento para a equipe.",
    },
    "hourly-health-check": {
      name: "Checagem de saúde por hora",
      description: "A cada 60 minutos. Relate a saúde do ambiente, falhas e tudo que precisa de intervenção.",
      message:
        "Faça uma checagem de saúde. Resuma seu status atual, erros, tarefas bloqueadas, aprovações pendentes e se um humano precisa intervir.",
    },
    "weekly-progress-report": {
      name: "Relatório semanal de progresso",
      description: "Toda segunda às 8h. Reúna conquistas, trabalho inacabado e próximos passos.",
      message:
        "Escreva um relatório semanal de progresso para a sede. Inclua o trabalho concluído, o trabalho inacabado, os riscos e os próximos passos mais importantes.",
    },
    "continuous-monitor": {
      name: "Monitoramento contínuo",
      description: "A cada 15 minutos. Observe desvios, falhas silenciosas ou qualquer coisa incomum.",
      message:
        "Monitore seu contexto atual e relate apenas se detectar comportamento incomum, progresso bloqueado, falhas repetidas ou oportunidades que precisam de atenção.",
    },
  } as Record<string, { name: string; description: string; message: string }>,
};

export const kanbanImmersivePtBR = {
  ariaLabel: "Quadro Kanban",
  closeAriaLabel: "Fechar quadro Kanban",
  title: "Quadro Kanban",
  subtitle: "Roteamento, agendamento e revisão das tarefas da sede.",
};

export const standupBoardPtBR = {
  title: "Quadro de standup",
  phaseMessage: (phase: StandupPhase) =>
    phase === "gathering"
      ? "Todos estão indo para a sala de reunião."
      : phase === "in_progress"
        ? "Atualizações da equipe estão sendo apresentadas."
        : "Último resumo do standup.",
  close: "Fechar",
  phaseLabel: "Fase:",
  phaseLabels: {
    scheduled: "Agendado",
    gathering: "Reunindo",
    in_progress: "Em andamento",
    complete: "Concluído",
  } satisfies Record<StandupPhase, string>,
  speakerLabel: "Participante atual:",
  waiting: "Aguardando",
  progressLabel: "Progresso:",
  arrived: (arrived: number, total: number) => `${arrived}/${total} chegaram`,
  participant: "Participante",
  speaking: "Falando",
  currentTask: "Tarefa atual",
  recentCommits: "Commits recentes",
  noRecentGithub: "Sem atividade recente no GitHub.",
  activeTickets: "Tickets ativos",
  noActiveJira: "Sem tickets ativos no Jira.",
  blockers: "Bloqueios",
  noBlockers: "Nenhum bloqueio relatado.",
  manualNotes: "Notas manuais",
  sources: "Fontes",
  sourceLabels: {
    github: "GitHub",
    jira: "Jira",
    manual: "Manual",
  } satisfies Record<StandupSourceKind, string>,
  staleSuffix: " · desatualizado",
};

// Passo 3 (2026-12-11) — Painel Analytics.
export const analyticsPtBR = {
  title: "Análises",
  subtitle: "Uso real, gastos e métricas de confiança dos agentes da sede.",
  notAvailable: "n/d",
  openCalendar: (label: string) => `Abrir o calendário de ${label.toLowerCase()}`,
  start: "Início",
  end: "Fim",
  lastRefresh: (time: string) => `Última atualização ${time}`,
  noSnapshotYet: "Nenhum instantâneo de análises ainda.",
  refresh: "Atualizar",
  budgetsWithinThreshold: "Os orçamentos estão dentro do limite.",
  totalSpend: "Gasto total",
  selectedRange: "Intervalo selecionado.",
  totalTokens: "Total de tokens",
  tokensHint: "Entrada + saída + cache.",
  successRate: "Taxa de sucesso",
  completedRunsOnly: "Somente execuções concluídas.",
  avgRuntime: "Tempo médio de execução",
  sessionRunHistory: "Histórico de execuções da sessão.",
  budgetLimits: "Limites de orçamento",
  dailyUsd: "USD diário",
  monthlyUsd: "USD mensal",
  perAgentUsd: "USD por agente",
  alertThreshold: "Limiar de alerta %",
  noLimit: "Sem limite",
  softLimit: "Limite flexível",
  dailyCost: "Custo diário",
  loadingUsage: "Carregando dados de uso.",
  noCostData: "Sem dados de custo no intervalo selecionado.",
  shortDate: (isoDate: string) =>
    /^\d{4}-\d{2}-\d{2}/.test(isoDate)
      ? `${isoDate.slice(8, 10)}/${isoDate.slice(5, 7)}`
      : isoDate,
  costBreakdown: "Detalhamento de custos",
  input: "Entrada:",
  output: "Saída:",
  cacheRead: "Leitura de cache:",
  cacheWrite: "Escrita de cache:",
  topAgentsBySpend: "Agentes com maior gasto",
  noAgentSpend: "Ainda não há dados de gasto por agente.",
  modelBreakdown: "Detalhamento por modelo",
  unknown: "desconhecido",
  noModelUsage: "Ainda não há dados de uso por modelo.",
  performance: "Desempenho",
  approvals: "Aprovações",
  sessionApprovals: "Solicitações de aprovação da sessão.",
  interventionRate: "Taxa de intervenção",
  approvalsPerRun: "Aprovações por execução observada.",
  toolCalls: "Chamadas de ferramenta",
  currentTranscript: "Estado atual da transcrição.",
  completedRuns: "Execuções concluídas",
  inMemoryRunLog: "Registro de execuções do escritório em memória.",
  runs: (n: number) => (n === 1 ? "1 execução" : `${n} execuções`),
  success: "Sucesso:",
  avgRuntimeShort: "Tempo médio:",
  noPerformanceData: "Ainda não há dados de desempenho disponíveis.",
};

// Passo 3 (2026-12-11) — Painéis Inbox, History e KanbanDisabled.
export const inboxPtBR = {
  title: "Central de resultados",
  subtitle: "Saída mais recente dos assistentes de cada mesa.",
  noAgents: "Nenhum agente conectado ainda.",
  noOutputYet: "Sem saída ainda",
  noCompletedOutput: "Nenhuma saída concluída do assistente ainda.",
  newBadge: "Novo",
  justNow: "Agora mesmo",
  minutesAgo: (n: number) => `há ${n}m`,
  hoursAgo: (n: number) => `há ${n}h`,
  daysAgo: (n: number) => `há ${n}d`,
};

export const historyPtBR = {
  title: "Registro de auditoria",
  subtitle: "Somente desta sessão. Eventos de ciclo de vida são capturados ao vivo da sede.",
  agent: "Agente",
  allAgents: "Todos os agentes",
  trigger: "Gatilho",
  allTriggers: "Todos os gatilhos",
  triggerOptions: {
    user: "Usuário",
    // "Heartbeat" e "Cron" são termos técnicos e ficam em inglês.
    heartbeat: "Heartbeat",
    cron: "Cron",
  },
  // Rótulos do selo: códigos em maiúsculas derivados dos valores do enum
  // RunTriggerKind; ficam em inglês por serem identificadores.
  triggerLabels: {
    user: "USER",
    heartbeat: "HEARTBEAT",
    cron: "CRON",
  },
  noRuns: "Nenhum registro de execução nesta sessão ainda.",
  started: "Início",
  duration: "Duração",
  outcome: "Resultado",
  running: "Em execução",
  error: "Erro",
  completed: "Concluído",
  runningDuration: (seconds: number) => `${Math.max(1, seconds)}s em execução`,
};

export const kanbanDisabledPtBR = {
  taskManager: "Gerenciador de tarefas",
  // "Skill" é termo técnico do OpenClaw e fica em inglês.
  heading: "Skill Kanban não instalada",
  installPromptPrefix: "Instale a skill ",
  installPromptSuffix:
    " para que seus agentes registrem o trabalho como tarefas e abram a mesa Kanban.",
  installing: "Instalando",
  installingSkillDefault: "Instalando a skill task-manager.",
  refreshNote: "Depois de instalada, o Claw3D atualizará o estado do task-manager.",
  installSkill: "Instalar a skill TASK-MANAGER",
  installingSkill: "Instalando a skill TASK-MANAGER…",
  dismiss: "Dispensar",
};

// Passo 3 (2026-12-11) — Painel Settings.
export const settingsPtBR = {
  studioTitle: {
    heading: "Título do Studio",
    description: "Personalize o banner exibido no topo do escritório.",
    ready: "Pronto",
    loading: "Carregando",
    hint: "Usado no cabeçalho da cena do escritório.",
  },
  gateway: {
    heading: "Gateway",
    description:
      "Troque o backend ativo e atualize os detalhes salvos do endpoint.",
    status: {
      connected: "Conectado",
      connecting: "Conectando",
      disconnected: "Desconectado",
      error: "Erro",
      unknown: "Desconhecido",
    },
    adapters: {
      demo: "Demonstração",
      hermes: "Hermes",
      local: "Local",
      claw3d: "Claw3D",
      custom: "Personalizado",
      openclaw: "OpenClaw",
    },
    upstreamUrl: "URL de origem",
    tokenOptional: "Token de origem (opcional)",
    tokenRequired: "Token de origem",
    tokenPlaceholderOptional: "token opcional",
    tokenPlaceholderRequired: "token do gateway",
    selectedBackend: "Backend selecionado:",
    activeBackend: "Backend ativo:",
    eachBackendKeeps: "Cada backend guarda sua própria URL e token salvos.",
    connectHint:
      "Conecte para aplicar o backend selecionado, ou desconecte para voltar à tela de conexão.",
    connecting: "Conectando…",
    connect: "Conectar",
    disconnectGateway: "Desconectar gateway",
  },
  remoteOffice: {
    heading: "Escritório remoto",
    description:
      "Anexe um segundo escritório somente leitura de outro Claw3D ou de um gateway OpenClaw remoto.",
    enabled: "Ativado",
    disabled: "Desativado",
    ariaLabel: "Escritório remoto",
    showSecondOffice: "Mostrar segundo escritório",
    showSecondOfficeHint:
      "Os agentes remotos continuam visíveis, mas não interativos.",
    tokenSet: "Token configurado",
    noToken: "Sem token",
    sourceType: "Tipo de fonte",
    sourceOptions: {
      presenceEndpoint: "Endpoint de presença do Claw3D remoto",
      openclawGateway: "Gateway OpenClaw remoto",
    },
    sourceHint:
      "Use um endpoint de presença quando a outra máquina executa o Claw3D. Use o modo gateway quando a outra máquina executa apenas o OpenClaw.",
    label: "Rótulo",
    labelPlaceholder: "Escritório remoto",
    presenceUrl: "URL de presença",
    presenceHint:
      "O Studio consulta este endpoint no servidor quando a outra máquina também executa o Claw3D.",
    optionalToken: "Token opcional",
    tokenPlaceholderConfigured:
      "Token configurado. Digite um novo para substituí-lo.",
    tokenPlaceholderEmpty: "Digite o token",
    save: "Salvar",
    clear: "Limpar",
    gatewayUrl: "URL do gateway",
    gatewayHint:
      "O Claw3D conecta do navegador diretamente ao gateway OpenClaw remoto e gera um instantâneo de presença somente leitura.",
    sharedGatewayToken: "Token compartilhado do gateway",
    sharedTokenHint:
      "Opcional. A presença remota e as mensagens pelo navegador podem funcionar sem ele quando o gateway remoto já permite a origem da sua Control UI.",
  },
  onboarding: {
    heading: "Integração",
    description:
      "Reabra o assistente de integração para testar o fluxo de novo usuário.",
    launchWizard: "Abrir assistente",
  },
  voiceReplies: {
    ariaLabel: "Respostas por voz",
    heading: "Respostas por voz",
    description:
      "Reproduza as respostas finalizadas do assistente com uma voz natural.",
    on: "Ativado",
    off: "Desativado",
    loading: "Carregando",
  },
  voice: {
    heading: "Voz",
    description: "Escolha a voz usada nas respostas faladas dos agentes.",
  },
  speed: {
    heading: "Velocidade",
    description: "Ajuste a velocidade da fala da voz selecionada.",
    slower: "Mais lento",
    faster: "Mais rápido",
  },
};

// Passo 3 (2026-12-11) — HQSidebar, OfficeBuilderPanel e RemoteAgentChatPanel.
export const hqSidebarPtBR = {
  tabLabels: {
    inbox: "Caixa de entrada",
    history: "Histórico",
    kanban: "Kanban",
    playbooks: "Playbooks",
    analytics: "Análises",
  },
  toggle: {
    collapseAriaLabel: "Recolher a barra lateral da sede",
    openAriaLabel: "Abrir a barra lateral da sede",
    collapseLabel: "RECOLHER SEDE",
    openLabel: "ABRIR SEDE",
  },
  marketplace: {
    label: "MARKETPLACE",
    ariaLabel: "Abrir marketplace",
  },
  analytics: {
    label: "ANÁLISES",
    ariaLabel: "Abrir a barra lateral de análises",
  },
  header: {
    analytics: "ANÁLISES",
    headquarters: "SEDE",
    analyticsSubtitle: "Custo, orçamentos e inteligência de desempenho.",
    headquartersSubtitle: "Monitore saídas, execuções e agendas.",
  },
  addAgent: "Adicionar agente",
  buildCompany: "Criar empresa",
  backToHq: "Voltar para a sede",
  panelsAriaLabel: "Painéis da sede",
  unread: (n: number) => `${n} não lidas`,
};

export const officeBuilderPtBR = {
  controls: "Controles do construtor",
  undo: "Desfazer",
  redo: "Refazer",
  rotateSelected: "Girar seleção",
  flipSelectedX: "Espelhar seleção em x",
  flipSelectedY: "Espelhar seleção em y",
  addLight: "Adicionar luz",
  addEmitter: "Adicionar emissor",
  addInteractionPoint: "Adicionar ponto de interação",
  saveVersion: "Salvar versão",
  publishActive: "Publicar versão ativa",
  simulationToggles: "Controles de simulação",
  debug: "Depuração",
  lighting: "Iluminação",
  ambience: "Ambiente",
  thoughtBubbles: "Balões de pensamento",
  selected: (n: number) => `${n} selecionado${n === 1 ? "" : "s"}`,
  saveFailed: "Falha ao salvar",
  saved: (versionId: string) => `Versão ${versionId} salva`,
  publishFailed: "Falha ao publicar",
  published: "Publicado",
};

export const remoteAgentChatPtBR = {
  title: "Agente remoto",
  helper: {
    forwarding: "Encaminhando sua mensagem para o gateway remoto.",
    interval:
      "Conversa por intervalo. Use para coordenação contínua e pontos de verificação.",
    direct:
      "Retransmissão direta. As respostas remotas ainda não são espelhadas aqui.",
  },
  emptyState: "Envie uma nota em texto simples para este agente remoto.",
  modeLabels: {
    direct: "Direta",
    interval: "Intervalo",
  },
  messagePlaceholder: "Envie uma mensagem ao agente remoto.",
  handoffContextPlaceholder: "Contexto da transferência",
  handoffDeliverablesPlaceholder: "Entregáveis, separados por vírgula",
  handoffAcceptancePlaceholder: "Critérios de aceitação",
  enterHint: "Enter envia. Shift+Enter adiciona uma linha.",
  handingOff: "Transferindo…",
  handoff: "Transferir",
  sending: "Enviando…",
  send: "Enviar",
};

// Passo 3 (2026-12-11) — OfficeFloorNav.
export const officeFloorNavPtBR = {
  providerLabels: {
    demo: "Demonstração",
    openclaw: "OpenClaw",
    hermes: "Hermes",
    paperclip: "Paperclip",
    custom: "Personalizado",
    local: "Local",
    claw3d: "Claw3D",
  },
  selectFloor: (label: string) => `Selecionar ${label}`,
  zoneLabels: {
    outside: "Destino",
    building: "Andar",
  },
  locked: "Bloqueado",
  roster: "equipe",
  rosterStatus: (status: string) =>
    status === "idle"
      ? "ocioso"
      : status === "loaded"
        ? "carregado"
        : status === "error"
          ? "erro"
          : status,
  buildingDirectory: "Diretório do prédio",
  expandDirectory: "Expandir diretório do prédio",
  collapseDirectory: "Recolher diretório do prédio",
  previousFloor: "Ir para o andar anterior disponível",
  nextFloor: "Ir para o próximo andar disponível",
  prev: "Anterior",
  next: "Próximo",
  building: "Prédio",
  outside: "Externo",
  currentFloor: "Andar atual",
};

// Passo 3 (2026-12-11) — Skills Marketplace (painel e modal).
export const skillsMarketplacePtBR = {
  title: "Mercado de Skills",
  subtitle: "Navegue pelas skills do gateway como em uma loja de plugins selecionados.",
  refresh: "Atualizar",
  scopeNotice:
    "As instalações de skills empacotadas vão para o workspace do agente selecionado. As ações de configuração global ainda afetam todo o gateway. Os controles de acesso abaixo valem apenas para o agente selecionado.",
  agentContext: "Contexto do agente",
  noAgentSelected: "Nenhum agente selecionado",
  accessMode: "Modo de acesso:",
  accessModeLabels: {
    all: "Todas",
    none: "Nenhuma",
    selected: "Skills selecionadas",
  },
  noAgentsAvailable: "Nenhum agente disponível",
  focusChat: "Focar no chat",
  settings: "Configurações",
  searchPlaceholder: "Buscar skills, categorias ou fontes",
  searchAriaLabel: "Buscar skills no mercado",
  filterLabels: {
    claw3d: "Claw3D",
    all: "Todas",
    featured: "Em destaque",
    installed: "Instaladas",
    "setup-required": "Precisa de configuração",
    "built-in": "Integradas",
    workspace: "Workspace",
    extra: "Comunidade",
    other: "Outras",
  },
  readinessLabels: {
    ready: "Pronta",
    "needs-setup": "Precisa de configuração",
    unavailable: "Indisponível",
    "disabled-globally": "Desativada no gateway",
  },
  installedSkillHint:
    "Confira o filtro `CLAW3D` abaixo para encontrar a skill instalada rapidamente.",
  loadingInventory: "Carregando o inventário do mercado…",
  featuredShelf: "Prateleira em destaque",
  featuredBadge: "Em destaque",
  installs: "instalações",
  poweredBy: "Oferecido por",
  noMatchingSkills: "Nenhuma skill correspondente encontrada para este gateway.",
  primaryActions: {
    installSkill: "Instalar skill",
    installDeps: "Instalar dependências",
    enableGateway: "Ativar no gateway",
    openSettings: "Abrir configurações",
  },
  enableForAgent: "Ativar para o agente",
  disableForAgent: "Desativar para o agente",
  removeForAllAgents: "Remover para todos os agentes",
  details: "Detalhes",
  enabledForAgent: "Esta skill está ativada para o agente selecionado.",
  disabledForAgent: "Esta skill está desativada para o agente selecionado.",
  removeWarning: "Remover do gateway exclui a skill instalada para todos os agentes.",
  skillDetail: "Detalhe da skill",
  closeDetailAriaLabel: "Fechar detalhe do mercado",
  rating: "Avaliação",
  installsLabel: "Instalações",
  source: "Origem",
  capabilities: "Capacidades",
  setupNotes: "Notas de configuração",
  detailNotice:
    "As instalações empacotadas vão para o workspace selecionado. As mudanças de configuração do gateway ainda valem para todos os agentes, e a ativação para um agente depende da allowlist do agente selecionado.",
  installDependencies: "Instalar dependências",
  enableForGateway: "Ativar para o gateway",
  manageInSettings: "Gerenciar nas configurações",
  homepage: "Página inicial",
  footerNote:
    "`Ativar/Desativar para o agente` só muda o acesso do agente selecionado. `Remover para todos os agentes` exclui a skill instalada do workspace do gateway.",
};

export const skillsMarketplaceModalPtBR = {
  title: "Mercado de Skills",
  subtitle: "Descubra, instale e ative skills do gateway em um workspace mais amplo.",
  close: "Fechar",
  ariaLabel: "Mercado de skills",
};

// Passo 3 (2026-12-11) — PhoneBooth, SmsBooth e FileDiffModal.
export const phoneBoothPtBR = {
  status: {
    dialing: "Discando",
    ringing: "Aguardando resposta",
    speaking: "Conectado",
    reply: "Na linha",
    complete: "Chamada concluída",
  },
  title: "Chamada da cabine telefônica",
  callingFromBooth: "Ligando da cabine",
  elevenLabsReady: "ElevenLabs pronto",
  textFallback: "Texto alternativo",
  readyToCall: "Pronto para ligar",
  calling: "Ligando",
  cellularRelay: "Retransmissão celular",
  agent: "Agente",
  typing: (digits: string) => `Digitando ${digits}.`,
  pressedCallWaiting: (callee: string) =>
    `Chamada iniciada, aguardando ${callee} atender.`,
  preparingLine: "Preparando a linha.",
  lineQuiet: "A linha está silenciosa.",
};

export const smsBoothPtBR = {
  status: {
    selecting_contact: "Selecionando contato",
    composing: "Escrevendo",
    sending: "Enviando",
    delivered: "Entregue",
    reply: "Resposta recebida",
    complete: "Mensagem concluída",
  },
  title: "Cabine de mensagens",
  typingFromBooth: "Digitando da cabine",
  iPhoneRelay: "Retransmissão do iPhone",
  waitingFirstCharacters: "Aguardando os primeiros caracteres.",
  active: "Ativo",
  drafting: "Escrevendo rascunho",
  messages: "Mensagens",
  startingDraft: "Começando o rascunho.",
  deliveredSentence: "Entregue.",
  agent: "Agente",
  openingConversation: "Abrindo conversa",
  recentThread: "Conversa recente",
  spaceKey: "espaço",
  returnKey: "retornar",
};

export const fileDiffPtBR = {
  submittingInlineComment: "Enviando comentário em linha…",
  inlineCommentSubmitted: "Comentário em linha enviado.",
  unableToSubmitInlineComment:
    "Não foi possível enviar o comentário em linha.",
  title: "Diff do arquivo",
  renamedFrom: (path: string) => `Renomeado de ${path}`,
  closeAriaLabel: "Fechar diff do arquivo",
  patch: "Patch",
  commentOnLine: (side: string, line: number | null) =>
    `Comentar na linha ${line} do lado ${side}`,
  side: {
    LEFT: "esquerdo",
    RIGHT: "direito",
  },
  commentPlaceholder: "Adicione um comentário em linha.",
  postsDirectlyToGitHub:
    "Isto é publicado diretamente no GitHub na linha do diff selecionada.",
  cancel: "Cancelar",
  submitting: "Enviando…",
  addComment: "Adicionar comentário",
};

// Passo 3 (2026-12-11) — Telas imersivas GitHub e Atm.
export const githubImmersivePtBR = {
  codeReviewRoom: "Sala de revisão de código",
  skillSetup: {
    required: "É preciso configurar a skill do GitHub.",
    accessNotReady: "O acesso ao GitHub não está pronto para este agente.",
    disabledForGateway: "O GitHub está desativado para este gateway.",
    cannotUseYet: "Este agente ainda não pode usar a skill do GitHub.",
    stillNeedsSetup: "A skill do GitHub ainda precisa ser configurada.",
    openSkillsPanel:
      "Abra o painel Skills para instalar ou ativar a skill do GitHub incluída, para que os agentes possam vir até aqui e revisar pull requests pelo OpenClaw.",
    enableForAgent:
      "Ative a skill do GitHub para o agente selecionado e volte à sala de revisão de código.",
    openSkillsSetup: "Abrir configuração de Skills",
  },
  header: {
    reviewing: (agentName: string) => `${agentName} está revisando o GitHub.`,
    reviewStation: "Estação de revisão do GitHub.",
    refresh: "Atualizar",
  },
  errors: {
    loadDashboard: "Não foi possível carregar o painel do GitHub.",
    loadDetails: "Não foi possível carregar os detalhes do pull request.",
    submitReview: "Não foi possível enviar a revisão do GitHub.",
    submitInlineComment:
      "Não foi possível enviar o comentário em linha do GitHub.",
  },
  reviewSubmitted: "Revisão enviada.",
  loading: {
    github: "Carregando GitHub",
    fetchingQueue: "Buscando sua fila de revisão.",
    loadingDetails:
      "Pull requests, metadados do repositório e detalhes da revisão estão carregando.",
    pullRequests: "Carregando pull requests.",
    pullRequestDetails: "Carregando detalhes do pull request.",
  },
  queue: {
    myQueue: "Minha fila",
    currentRepo: "Repositório atual",
    noGitRemote: "Nenhum remote git",
    noQueueEntries:
      "Nenhum pedido de revisão ou pull request criado por você foi encontrado.",
    noRepoEntries:
      "Nenhum pull request aberto encontrado neste repositório.",
    draft: "Rascunho",
  },
  detail: {
    openPr: "Abrir PR",
    checks: "Verificações",
    filesChanged: "Arquivos alterados",
    reviews: "Revisões",
    reviewActions: "Ações de revisão",
    reviewActionsHint: "Envie a revisão direto da sala de servidores.",
    approve: "Aprovar",
    approving: "Aprovando…",
    requestChanges: "Solicitar alterações",
    requesting: "Solicitando…",
    comment: "Comentar",
    sending: "Enviando…",
    reviewPlaceholder:
      "Adicione uma nota de aprovação ou um resumo do pedido de alterações.",
    summary: "Resumo",
    browserPreview: "Prévia no navegador",
    description: "Descrição",
    noDescription: "Sem descrição no pull request.",
    diffPreview: "Prévia do diff",
    fullDiffPreview: "Prévia completa do diff do pull request.",
    diffUnavailable: "Prévia do diff indisponível.",
    diffTruncated: "Prévia do diff truncada por desempenho.",
    browserPreviewDisabled:
      "A prévia no navegador está temporariamente desativada para que a gravação de tela não revele o nome de usuário real do GitHub.",
    capturingPreview: "Capturando a prévia do GitHub.",
    browserPreviewUnavailable:
      "Prévia no navegador indisponível nesta configuração.",
    previewAlt: (url: string) => `Prévia de ${url}`,
    noStatus: "Sem status",
    noChecks: "Nenhuma verificação relatada.",
    files: "Arquivos",
    recentReviews: "Revisões recentes",
    noReviews: "Ainda não há revisões.",
    selectPr:
      "Selecione um pull request para inspecionar suas verificações, seu diff e suas ações de revisão.",
  },
};

export const atmImmersivePtBR = {
  pin: {
    createAccessPin: "CRIAR PIN DE ACESSO",
    enterPinCode: "DIGITAR CÓDIGO PIN",
    setupHint: "Defina um código seguro para o seu livro-caixa",
    verifyHint: "É preciso autenticar para ver o livro-caixa",
    tooShort: "O PIN precisa ter pelo menos 4 dígitos",
    incorrect: "PIN incorreto",
    clear: "Limpar",
  },
  header: {
    tokenUsageLedger: "Livro-caixa de uso de tokens",
    totalTokensUsed: "Total de tokens usados",
    usdEquivalent: (value: string) => `Equivalente em USD ${value}`,
    accountSummary: "Resumo da conta",
    input: "Entrada",
    output: "Saída",
    cacheRead: "Leitura de cache",
    cacheWrite: "Escrita em cache",
    lastRefresh: (time: string) => `Última atualização ${time}`,
    awaitingSnapshot: "Aguardando a primeira captura de uso",
    loadingPreferences: "Carregando preferências da conta",
  },
  ranges: {
    custom: "Personalizado",
  },
  refresh: "Atualizar",
  overview: {
    title: "Visão geral do uso",
    subtitle:
      "Dados ampliados de gastos do OpenClaw para o período selecionado.",
    totalSpend: "Gasto total",
    totalTokens: "Total de tokens",
    sessions: "Sessões",
    messages: "Mensagens",
    toolCalls: "Chamadas de ferramentas",
    uniqueTools: "Ferramentas únicas",
    errors: "Erros",
    avgSessionCost: "Custo médio por sessão",
  },
  dailyWithdrawals: {
    title: "Saques diários",
    subtitle: "Movimentação recente de custos nos últimos sete dias.",
    loading: "Carregando o livro-caixa do ATM.",
    noSpend: "Nenhum gasto de tokens registrado no período atual.",
  },
  activityByDay: {
    title: "Atividade por dia",
    subtitle:
      "Tokens, custo, mensagens, chamadas de ferramentas e erros por dia.",
    noRows: "Ainda não há linhas de atividade diária.",
    costAndTokens: (cost: string, tokens: string) =>
      `${cost} · ${tokens} tokens`,
    counts: (messages: string, toolCalls: string, errors: string) =>
      `${messages} mensagens · ${toolCalls} chamadas de ferramentas · ${errors} erros`,
  },
  budgetAlerts: {
    title: "Alertas de orçamento",
    subtitle: "Avisos de limite para gastos diários, mensais e por agente.",
    healthy:
      "Os limites de orçamento estão saudáveis no período atual do ATM.",
  },
  agentExpenses: {
    title: "Gastos por agente",
    subtitle: "Todos os agentes ordenados por gasto total.",
    noActivity: "Ainda não há atividade de tokens de agentes.",
    accountLabel: (num: string, name: string) => `Conta ${num} · ${name}`,
    tokens: (tokens: string) => `${tokens} tokens`,
  },
  modelExpenses: {
    title: "Gastos por modelo",
    subtitle: "Detalhamento de gastos por provedor e modelo.",
    noRoutes: "Ainda não há rotas de custo por modelo registradas.",
    routeLabel: (num: string, provider: string, model: string) =>
      `Rota ${num} · ${provider} / ${model}`,
    tokens: (tokens: string) => `${tokens} tokens`,
  },
  toolUsage: {
    title: "Uso de ferramentas",
    subtitle: "Todas as ferramentas observadas nas sessões selecionadas.",
    toolLabel: (num: string, name: string) => `Ferramenta ${num} · ${name}`,
    totalInvocations: "invocações no total",
    noUsage: "Ainda não há uso de ferramentas registrado.",
  },
  messageTotals: {
    title: "Totais de mensagens",
    subtitle: "Atividade de conversas em todas as sessões selecionadas.",
    allMessages: "Todas as mensagens",
    user: "Usuário",
    assistant: "Assistente",
    toolResults: "Resultados de ferramentas",
  },
  recentSessions: {
    title: "Sessões recentes",
    subtitle: "Sessões mais recentes com totais de custo e tokens.",
    noSessions: "Nenhuma sessão disponível no período selecionado.",
    costAndTokens: (cost: string, tokens: string) =>
      `${cost} · ${tokens} tokens`,
    providerAndDate: (provider: string, model: string, dateLabel: string) =>
      `${provider} / ${model} · ${dateLabel}`,
    noTimestamp: "sem data/hora",
  },
  unknown: "desconhecido",
};

// Tradução pt-BR da tela principal do escritório (OfficeScreen.tsx, linhas 1–2900):
// wizards de criação de agentes, company builder, toasts e mensagens de erro.
// Tradução frase por frase, sem tradutor automático.
// Nomes próprios ficam em inglês: Claw3D, OpenClaw, Discord, GitHub, Jira,
// Spotify, Kanban, Tailscale, ElevenLabs, iPhone.
export const officeScreenPtBR = {
  mutationGuard: {
    notConnected:
      "Conecte-se ao gateway antes de alterar a frota do escritório.",
    createBlockActive:
      "Termine a criação do agente em andamento antes de iniciar outra alteração na frota.",
    renameBlockActive:
      "Termine a renomeação em andamento antes de alterar a frota do escritório.",
    deleteBlockActive:
      "Termine a exclusão em andamento antes de alterar a frota do escritório.",
    busy: "A frota do escritório está ocupada no momento.",
  },
  companyBuilder: {
    connectRuntimeFirst:
      "Conecte-se a um runtime antes de usar o construtor de empresa.",
    needAgentFirst:
      "Crie ou carregue pelo menos um agente antes de usar as sugestões de IA.",
    improvingBrief:
      "Melhorando o resumo da sua empresa com o runtime conectado.",
    failedImproveBrief: "Não foi possível melhorar o resumo da empresa.",
    generatingPlan:
      "Gerando a estrutura da sua empresa de IA com o runtime conectado.",
    failedGeneratePlan: "Não foi possível gerar o plano da empresa.",
    connectRuntimeBeforeCreate:
      "Conecte-se a um runtime antes de criar a empresa.",
    failedCreateCompany: "Não foi possível criar a empresa.",
  },
  agentStatus: {
    waitingToCreate:
      "Aguardando o término das execuções ativas antes de criar o novo agente.",
    creating: (agentName: string) => `Criando ${agentName}.`,
    waitingToDelete: (agentName: string) =>
      `Aguardando o término das execuções ativas antes de excluir ${agentName}.`,
    deleting: (agentName: string) => `Excluindo ${agentName}.`,
  },
  agentCreation: {
    failedApplyPermissions: "Não foi possível aplicar as permissões padrão.",
    createdButPermissionsFailed: (message: string) =>
      `Agente criado, mas não foi possível aplicar as permissões padrão: ${message}`,
    savedButRenameFailed:
      "Os arquivos do assistente foram salvos, mas não foi possível renomear o agente ativo.",
    failedFinish: "Não foi possível concluir a criação do agente.",
    timedOut: "A criação do agente expirou.",
  },
  deleteAgent: {
    confirm: (name: string) =>
      `Excluir ${name}? Isso remove o registro do agente do OpenClaw e limpa suas automações agendadas. O Claw3D não vai tocar nos arquivos do workspace.`,
    label: (name: string) => `Excluir ${name}`,
  },
  feed: {
    agentFallback: "Agente",
    startedWorking: "começou a trabalhar",
    wentIdle: "ficou ocioso",
  },
};

// Passo 3 (2026-12-11) — Mensagens do gateway voltadas ao usuário (GatewayClient.ts, errors.ts).
// As mensagens vindas do próprio gateway/servidor (${message}) ficam em inglês:
// são texto do servidor, não da interface.
export const gatewayPtBR = {
  urlRequired: "A URL do gateway é obrigatória.",
  alreadyConnected: "O gateway já está conectado ou conectando.",
  connectTimeout:
    "Tempo esgotado ao conectar ao gateway. Verifique se ele está em execução ou altere o endereço do gateway e tente novamente.",
  connectTimeoutHint:
    "Verifique se o gateway está acessível na URL configurada, se a origem e as credenciais atendem aos requisitos do gateway e (se estiver testando localmente com um gateway compilado por você) considere `npm run demo-gateway` para isolar o problema.",
  methodRequired: "O método do gateway é obrigatório.",
  notConnected: "O gateway não está conectado.",
  sessionKeyRequired: "A chave da sessão é obrigatória.",
  sessionSettingRequired:
    "É preciso informar ao menos uma configuração de sessão.",
  loadSettingsFailed: "Falha ao carregar as configurações do gateway.",
  unknownError: "Erro desconhecido do gateway.",
  requestFailed: "Falha na solicitação ao gateway.",
  errorPrefix: (code: string, message: string) =>
    `Erro do gateway (${code}): ${message}`,
  hints: {
    doctorFix:
      "Execute `npx openclaw doctor --fix` no host do gateway (ou `pnpm openclaw doctor --fix` em uma cópia do código-fonte).",
    protocolMismatch:
      "Este gateway parece antigo demais para o protocolo v3 do Claw3D. Atualize o OpenClaw, use o adaptador Hermes ou execute `npm run demo-gateway` para uma demonstração do escritório sem framework.",
    tailscale:
      "Se este for um gateway OpenClaw/Tailscale remoto, confirme se o host do Studio consegue acessar o endereço `wss://...` e aprove o primeiro pareamento de dispositivo no host do gateway com `openclaw devices approve --latest`.",
    pairingRequired:
      "Este gateway está pedindo a aprovação do dispositivo pela primeira vez. Execute `openclaw devices approve --latest` no host do gateway, reinicie o Claw3D e reconecte a partir deste navegador.",
    requiresDeviceIdentity:
      "Este gateway rejeitou o cliente como interface de controle sem identidade de dispositivo. Para conexões remotas OpenClaw/Tailscale, atualize para a versão mais recente do Claw3D e aprove o pareamento do dispositivo no host do gateway.",
  },
};

// Passo 3 (2026-12-11) — Linha de transcrição do manipulador de eventos do gateway.
export const gatewayRuntimeEventPtBR = {
  runAborted: "Execução interrompida.",
};

// Passo 3 (2026-12-11) — Hook useOfficeSkillsMarketplace (mensagens de erro/toast).
export const skillsMarketplaceHookPtBR = {
  loadFailed: "Falha ao carregar os dados do mercado de skills.",
  runtimeNoSkillManagement:
    "Este ambiente não expõe o gerenciamento de skills.",
  selectAgentBeforeManaging:
    "Selecione um agente antes de gerenciar as skills do mercado.",
  updateFailed: "Falha ao atualizar a skill.",
  selectedAgentFallback: "o agente selecionado",
  mainAgentFallback: "o agente principal",
  enabledForAgent: (skillName: string, agentName: string) =>
    `${skillName} ativada para ${agentName}.`,
  removedFromAgent: (skillName: string, agentName: string) =>
    `${skillName} removida de ${agentName}.`,
  noGuidedInstall: (skillName: string) =>
    `Nenhuma instalação guiada está disponível para ${skillName}.`,
  dependenciesInstalled: (skillName: string) =>
    `Dependências de ${skillName} instaladas.`,
  noPackagedSkill: (skillKey: string) =>
    `Nenhuma skill empacotada do mercado foi encontrada para ${skillKey}.`,
  thatEntryFallback: "essa entrada",
  packagedInstalled: (skillName: string) =>
    `${skillName} instalada no workspace selecionado. Ative-a para o agente na aba CLAW3D.`,
  selectAgentBeforeInstalling:
    "Selecione um agente antes de instalar skills do mercado.",
  installFailed: "Falha ao instalar e ativar a skill.",
  progress: {
    preparing: "Preparando a instalação da skill no workspace.",
    installingTaskManager: "Instalando o task-manager no workspace.",
    enablingForGateway: "Ativando o task-manager neste gateway.",
    enablingForMainAgent: "Ativando o task-manager para o agente principal.",
    refreshing: "Atualizando o estado das skills no Claw3D.",
    installedAndEnabled: "Task-manager instalado e ativado.",
  },
  installedAndEnabledFor: (skillName: string, agentName: string) =>
    `${skillName} instalada e ativada para ${agentName}.`,
  skillEnabledForGateway: "Skill ativada neste gateway.",
  skillDisabledForGateway: "Skill desativada neste gateway.",
  removedFromGatewayFiles: (skillName: string) =>
    `${skillName} removida dos arquivos do gateway.`,
};

// Passo 3 (2026-12-11) — Rótulos das coleções do mercado de skills.
// "Skill" é termo técnico do OpenClaw e fica em inglês.
export const marketplaceLabelsPtBR = {
  featured: "Em destaque",
  claw3d: "Claw3D",
  installed: "Instaladas",
  "setup-required": "Precisa de configuração",
  "built-in": "Skills integradas",
  workspace: "Skills do workspace",
  extra: "Skills extras",
  other: "Outras skills",
} as const;

// Passo 3 (2026-12-11) — formatRelativeTime da tela GitHub imersiva.
export const githubUtilsPtBR = {
  unknownUpdate: "Atualização desconhecida",
  justNow: "Atualizado agora mesmo",
  minutesAgo: (n: number) => `Atualizado há ${n}m`,
  hoursAgo: (n: number) => `Atualizado há ${n}h`,
  daysAgo: (n: number) => `Atualizado há ${n}d`,
};

// Passo 3 (2026-12-11) — Descrições do catálogo de vozes ElevenLabs.
// Os nomes das vozes (Rachel, Bella, Elli, Antoni, Josh, Adam) são nomes
// próprios e ficam em inglês; os IDs de voz nunca mudam.
export const voicesPtBR = {
  rachel: "Equilibrada e coloquial.",
  bella: "Acolhedora e simpática.",
  elli: "Clara e animada.",
  antoni: "Calma e profissional.",
  josh: "Firme e confiante.",
  adam: "Profunda e autoritária.",
} as const;

// Passo 3 (2026-12-11) — OfficeScreen, segunda metade (linhas 2900–5753).
export const officeScreenPtBR2 = {
  remoteMessage: {
    failedToDeliver: "Falha ao entregar a mensagem ao escritório remoto.",
    delivered: "Entregue ao agente remoto.",
    deliveryFailed: (message: string) => `Falha na entrega: ${message}`,
  },
  remoteHandoff: {
    failedToDeliver: "Falha ao entregar a transferência remota.",
    delivered: "Transferência entregue ao agente remoto.",
    failed: (message: string) => `Falha na transferência: ${message}`,
    tooLong: (max: string) =>
      `A transferência remota deve ter no máximo ${max} caracteres.`,
  },
  voice: {
    failedToTranscribe: "Falha ao transcrever a entrada de voz.",
    emptyTranscript: "O OpenClaw retornou uma transcrição vazia.",
    targetAgentNotFound: "Agente de destino não encontrado.",
    selectAgentFirst: "Selecione um agente antes de usar o push-to-talk.",
    mainAgentNotFound: "Agente principal não encontrado.",
    mainAgentLabel: "Agente principal",
    listening: "Ouvindo. Solte Option para enviar.",
    transcribing: "Transcrevendo sua mensagem de voz.",
    requestingMic: "Solicitando acesso ao microfone.",
    shortcutsUnsupported:
      "Atalhos de voz não são suportados neste navegador.",
    shortcutReady: "Atalho de voz pronto.",
  },
  debugConsole: {
    liveStateHeader: "== ESTADO AO VIVO DO OPENCLAW ==",
    noAgentsLoaded: "Nenhum agente carregado ainda.",
    agentFallback: "Agente",
    title: "depuração do escritório",
    noData: "Ainda não há dados de depuração.",
  },
  remoteOffice: {
    disabled: "Escritório remoto desativado.",
    loading: "Carregando escritório remoto.",
    agentsVisible: (count: string) => `${count} agentes visíveis.`,
    connectedNoAgents:
      "Conectado ao gateway remoto. Nenhum agente visível ainda.",
    connectedTokenNoAgents: "Conectado. Nenhum agente visível ainda.",
    noAgentsVisible: "Nenhum agente visível ainda.",
    messagingOnlyGateway:
      "A mensagem remota atualmente funciona apenas com a fonte do gateway remoto.",
    messagingRequiresUrl:
      "A mensagem remota requer uma URL de gateway remoto nas configurações do escritório.",
    messagingUnavailable:
      "A mensagem remota está indisponível até que o gateway remoto seja configurado.",
  },
  emptyFleet: {
    message:
      "Conectado ao gateway, mas nenhum agente foi carregado no escritório.",
    title: "Status da frota do escritório",
    addAgent: "Adicionar agente",
    buildCompany: "Criar empresa",
    retry: "Tentar novamente",
    mutationTitle: "Alteração na frota",
  },
  connecting: {
    ariaLabel: "Conectando ao runtime",
    label: "Conectando ao seu runtime...",
  },
  taskManagerInstall: {
    starting: "Iniciando a instalação do task-manager.",
    refreshing: "Atualizando o estado do task-manager no Claw3D.",
    failed: "Falha ao instalar o task-manager.",
  },
  eventConsole: {
    title: "Console de eventos dos agentes",
    agentsLabel: "agentes",
    eventsLabel: "eventos",
    copied: "Copiado",
    copyFailed: "Falha ao copiar",
    copyJson: "Copiar JSON",
    downloadJson: "Baixar JSON",
    clear: "Limpar",
    expand: "Expandir",
    minimize: "Minimizar",
    searchPlaceholder:
      "Pesquisar registros, payloads, raciocínio, texto do usuário.",
    reset: "Redefinir",
    liveStateTitle: "Estado ao vivo do OpenClaw",
    liveStateNoMatch:
      "O estado ao vivo do OpenClaw não corresponde à pesquisa atual.",
    rawEventsTitle: "Eventos brutos do gateway OpenClaw",
    noEventsYet: "Ainda não há eventos do gateway OpenClaw recebidos.",
    noEventsMatch:
      "Nenhum evento do OpenClaw corresponde à pesquisa atual.",
  },
  chatRoster: {
    expandList: "Expandir lista de agentes",
    collapseList: "Recolher lista de agentes",
    noAgents: "Nenhum agente.",
    remoteBadge: "Remoto",
    remoteAgent: "Agente remoto",
    localAgent: "Agente local",
  },
  chatToggle: {
    hideChat: "OCULTAR CHAT",
    chat: "CHAT",
  },
  suggestedAgentName: (index: string) => `Agente ${index}`,
};
