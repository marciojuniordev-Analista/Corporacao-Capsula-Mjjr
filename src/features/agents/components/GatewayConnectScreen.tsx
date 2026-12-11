import { useMemo, useState } from "react";
import { Check, Copy, Eye, EyeOff } from "lucide-react";
import type { GatewayStatus } from "@/lib/gateway/GatewayClient";
import { isLocalGatewayUrl } from "@/lib/gateway/local-gateway";
import type { StudioGatewayAdapterType, StudioGatewaySettings } from "@/lib/studio/settings";
import { RunningAvatarLoader } from "@/features/agents/components/RunningAvatarLoader";
import { gatewayConnectPtBR } from "@/lib/i18n/pt-BR";

type GatewayConnectScreenProps = {
  gatewayUrl: string;
  token: string;
  selectedAdapterType: StudioGatewayAdapterType;
  activeAdapterType: StudioGatewayAdapterType;
  localGatewayDefaults: StudioGatewaySettings | null;
  status: GatewayStatus;
  error: string | null;
  showApprovalHint: boolean;
  onGatewayUrlChange: (value: string) => void;
  onTokenChange: (value: string) => void;
  onAdapterTypeChange: (value: StudioGatewayAdapterType) => void;
  onUseLocalDefaults: () => void;
  onConnect: () => void;
};

const resolveLocalGatewayPort = (gatewayUrl: string): number => {
  try {
    const parsed = new URL(gatewayUrl);
    const port = Number(parsed.port);
    if (Number.isFinite(port) && port > 0) return port;
  } catch {}
  return 18789;
};

export const GatewayConnectScreen = ({
  gatewayUrl,
  token,
  selectedAdapterType,
  activeAdapterType,
  localGatewayDefaults,
  status,
  error,
  showApprovalHint,
  onGatewayUrlChange,
  onTokenChange,
  onAdapterTypeChange,
  onUseLocalDefaults,
  onConnect,
}: GatewayConnectScreenProps) => {
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">("idle");
  const [showToken, setShowToken] = useState(false);
  const tokenOptional =
    selectedAdapterType === "hermes" ||
    selectedAdapterType === "demo" ||
    selectedAdapterType === "local" ||
    selectedAdapterType === "claw3d" ||
    selectedAdapterType === "custom";
  const isLocal = useMemo(() => isLocalGatewayUrl(gatewayUrl), [gatewayUrl]);
  const localPort = useMemo(() => resolveLocalGatewayPort(gatewayUrl), [gatewayUrl]);
  const localGatewayCommand = useMemo(
    () => `npx openclaw gateway run --bind loopback --port ${localPort} --verbose`,
    [localPort]
  );
  const localGatewayCommandPnpm = useMemo(
    () => `pnpm openclaw gateway run --bind loopback --port ${localPort} --verbose`,
    [localPort]
  );
  const localDemoCommand = useMemo(
    () => `npm run demo-gateway`,
    []
  );
  const useDemoPreset = () => {
    onAdapterTypeChange("demo");
  };
  const useHermesPreset = () => {
    onAdapterTypeChange("hermes");
  };
  const useOpenClawPreset = () => {
    onAdapterTypeChange("openclaw");
  };
  const useCustomPreset = () => {
    onAdapterTypeChange("custom");
  };
  const useLocalPreset = () => {
    onAdapterTypeChange("local");
  };
  const useClaw3dPreset = () => {
    onAdapterTypeChange("claw3d");
  };
  const statusCopy = useMemo(() => {
    if (status === "connecting" && isLocal) {
      return gatewayConnectPtBR.status.localGatewayConnecting(localPort);
    }
    if (status === "connecting") {
      return gatewayConnectPtBR.status.connectingRemote;
    }
    if (isLocal) {
      return gatewayConnectPtBR.status.noLocalGateway;
    }
    return gatewayConnectPtBR.status.notConnected;
  }, [isLocal, localPort, status]);
  const selectedAdapterHint = useMemo(() => {
    switch (selectedAdapterType) {
      case "openclaw":
        return gatewayConnectPtBR.adapterHint.openclaw;
      case "hermes":
        return gatewayConnectPtBR.adapterHint.hermes;
      case "demo":
        return gatewayConnectPtBR.adapterHint.demo;
      case "local":
        return gatewayConnectPtBR.adapterHint.local;
      case "claw3d":
        return gatewayConnectPtBR.adapterHint.claw3d;
      case "custom":
      default:
        return gatewayConnectPtBR.adapterHint.custom;
    }
  }, [selectedAdapterType]);
  const connectDisabled = status === "connecting";
  const connectLabel = connectDisabled
    ? gatewayConnectPtBR.connect.connecting
    : gatewayConnectPtBR.connect.connect;
  const statusDotClass =
    status === "connected"
      ? "ui-dot-status-connected"
      : status === "connecting"
        ? "ui-dot-status-connecting"
        : "ui-dot-status-disconnected";

  const copyLocalCommand = async () => {
    try {
      await navigator.clipboard.writeText(localGatewayCommand);
      setCopyStatus("copied");
      window.setTimeout(() => setCopyStatus("idle"), 1200);
    } catch {
      setCopyStatus("failed");
      window.setTimeout(() => setCopyStatus("idle"), 1800);
    }
  };

  const commandField = (
    <div className="space-y-1.5">
      <div className="ui-command-surface flex items-center gap-2 rounded-md px-3 py-2">
        <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[12px] text-[var(--command-fg)]">
          {localGatewayCommand}
        </code>
        <button
          type="button"
          className="ui-btn-icon ui-command-copy h-7 w-7 shrink-0"
          onClick={copyLocalCommand}
          aria-label={gatewayConnectPtBR.copyCommand.ariaLabel}
          title={gatewayConnectPtBR.copyCommand.title}
        >
          {copyStatus === "copied" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
        </button>
      </div>
      {copyStatus === "copied" ? (
        <p className="text-xs text-muted-foreground">{gatewayConnectPtBR.copyCommand.copied}</p>
      ) : copyStatus === "failed" ? (
        <p className="ui-text-danger text-xs">{gatewayConnectPtBR.copyCommand.failed}</p>
      ) : (
        <p className="text-xs leading-snug text-muted-foreground">
          {gatewayConnectPtBR.copyCommand.inSourceCheckout} <span className="font-mono text-foreground">{localGatewayCommandPnpm}</span>.
        </p>
      )}
    </div>
  );

  const remoteForm = (
    <div className="mt-2.5 flex flex-col gap-3">
      <label className="flex flex-col gap-1 text-[11px] font-medium text-foreground/90">
        {gatewayConnectPtBR.form.upstreamUrl}
        <input
          className="ui-input h-10 rounded-md px-4 font-sans text-sm text-foreground outline-none"
          type="text"
          value={gatewayUrl}
          onChange={(event) => onGatewayUrlChange(event.target.value)}
          placeholder="wss://your-gateway.example.com"
          spellCheck={false}
        />
      </label>

      <div className="space-y-0.5 text-xs text-muted-foreground">
        <p className="font-medium text-foreground">{gatewayConnectPtBR.form.usingTailscale}</p>
        <p>
          URL: <span className="font-mono">wss://&lt;your-tailnet-host&gt;</span>
        </p>
      </div>

      <label className="flex flex-col gap-1 text-[11px] font-medium text-foreground/90">
        {tokenOptional ? gatewayConnectPtBR.form.tokenOptional : gatewayConnectPtBR.form.tokenRequired}
        <div className="relative">
          <input
            className="ui-input h-10 w-full rounded-md px-4 pr-10 font-sans text-sm text-foreground outline-none"
            type={showToken ? "text" : "password"}
            value={token}
            onChange={(event) => onTokenChange(event.target.value)}
            placeholder={
              tokenOptional
                ? gatewayConnectPtBR.form.tokenPlaceholderOptional
                : gatewayConnectPtBR.form.tokenPlaceholderRequired
            }
            spellCheck={false}
          />
          <button
            type="button"
            className="ui-btn-icon absolute inset-y-0 right-1 my-auto h-8 w-8 border-transparent bg-transparent text-muted-foreground hover:bg-transparent hover:text-foreground"
            aria-label={showToken ? gatewayConnectPtBR.form.hideToken : gatewayConnectPtBR.form.showToken}
            onClick={() => setShowToken((prev) => !prev)}
          >
            {showToken ? (
              <EyeOff className="h-4 w-4 transition-transform duration-150" />
            ) : (
              <Eye className="h-4 w-4 transition-transform duration-150" />
            )}
          </button>
        </div>
      </label>

      <button
        type="button"
        className="ui-btn-primary mt-1 h-11 w-full px-4 text-xs font-semibold tracking-[0.05em] disabled:cursor-not-allowed disabled:opacity-60"
        onClick={onConnect}
        disabled={connectDisabled || !gatewayUrl.trim()}
      >
        {connectLabel}
      </button>

      {status === "connecting" ? (
        <div className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          <RunningAvatarLoader size={16} trackWidth={32} inline />
          {gatewayConnectPtBR.connect.connecting}
        </div>
      ) : null}
      {error ? <p className="ui-text-danger text-xs leading-snug">{error}</p> : null}
      {showApprovalHint && selectedAdapterType === "openclaw" ? (
        <div className="rounded-md border border-border bg-muted/40 px-3 py-3 text-xs text-muted-foreground">
          <p className="leading-snug">
            {gatewayConnectPtBR.form.approvalHint}
          </p>
          <code className="mt-2 block overflow-x-auto whitespace-nowrap rounded-md bg-[var(--command-bg)] px-2.5 py-2 font-mono text-[11px] text-[var(--command-fg)]">
            openclaw devices approve --latest
          </code>
        </div>
      ) : null}
    </div>
  );

  return (
    <div className="mx-auto flex min-h-0 w-full max-w-[820px] flex-1 flex-col gap-5">
      <div className="ui-card px-4 py-2">
        <div className="flex items-center gap-2">
          {status === "connecting" ? (
            <RunningAvatarLoader size={18} trackWidth={36} inline />
          ) : (
            <span
              className={`h-2.5 w-2.5 ${statusDotClass}`}
            />
          )}
          <p className="text-sm font-semibold text-foreground">{statusCopy}</p>
        </div>
      </div>

      <div className="ui-card px-4 py-5 sm:px-6">
        <div>
          <p className="font-mono text-[10px] font-medium tracking-[0.06em] text-muted-foreground">
            {gatewayConnectPtBR.remoteGateway.heading}
          </p>
          <p className="mt-2 text-sm text-foreground/90">
            {gatewayConnectPtBR.remoteGateway.chooseBackend}
          </p>
          <p className="mt-2 font-mono text-[11px] text-muted-foreground">
            {gatewayConnectPtBR.remoteGateway.selectedBackend} {selectedAdapterType} | {gatewayConnectPtBR.remoteGateway.activeBackend} {activeAdapterType}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {gatewayConnectPtBR.remoteGateway.eachBackendKeeps}
          </p>
          <p className="mt-2 text-xs leading-snug text-muted-foreground">
            {selectedAdapterHint}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              className="ui-btn-secondary px-3 py-1.5 text-[11px] font-semibold tracking-[0.05em]"
              onClick={useDemoPreset}
            >
              {gatewayConnectPtBR.backendButton.demo}
            </button>
            <button
              type="button"
              className="ui-btn-secondary px-3 py-1.5 text-[11px] font-semibold tracking-[0.05em]"
              onClick={useHermesPreset}
            >
              {gatewayConnectPtBR.backendButton.hermes}
            </button>
            <button
              type="button"
              className="ui-btn-secondary px-3 py-1.5 text-[11px] font-semibold tracking-[0.05em]"
              onClick={useLocalPreset}
            >
              {gatewayConnectPtBR.backendButton.local}
            </button>
            <button
              type="button"
              className="ui-btn-secondary px-3 py-1.5 text-[11px] font-semibold tracking-[0.05em]"
              onClick={useClaw3dPreset}
            >
              {gatewayConnectPtBR.backendButton.claw3d}
            </button>
            <button
              type="button"
              className="ui-btn-secondary px-3 py-1.5 text-[11px] font-semibold tracking-[0.05em]"
              onClick={useCustomPreset}
            >
              {gatewayConnectPtBR.backendButton.custom}
            </button>
            <button
              type="button"
              className="ui-btn-secondary px-3 py-1.5 text-[11px] font-semibold tracking-[0.05em]"
              onClick={useOpenClawPreset}
            >
              {gatewayConnectPtBR.backendButton.openclaw}
            </button>
          </div>
        </div>
        {remoteForm}
      </div>

      <div className="ui-card px-4 py-4 sm:px-6 sm:py-5">
        <div className="space-y-1.5">
          <p className="font-mono text-[10px] font-semibold tracking-[0.06em] text-muted-foreground">
            {gatewayConnectPtBR.runLocally.heading}
          </p>
          <p className="text-sm text-foreground/90">
            {gatewayConnectPtBR.runLocally.startLocal}
          </p>
        </div>
        <div className="mt-3 space-y-3">
          {commandField}
          <div className="rounded-md border border-border bg-muted/30 px-3 py-3">
            <p className="text-xs font-medium text-foreground">{gatewayConnectPtBR.runLocally.justWantOffice}</p>
            <p className="mt-1 text-xs leading-snug text-muted-foreground">
              Execute <span className="font-mono text-foreground">{localDemoCommand}</span> para
              iniciar um gateway simulado embutido com agentes de demonstração. Depois escolha{" "}
              <span className="font-mono text-foreground">Backend de demonstração</span> e conecte.
            </p>
          </div>
          <div className="rounded-md border border-border bg-muted/30 px-3 py-3">
            <p className="text-xs font-medium text-foreground">{gatewayConnectPtBR.runLocally.usingHermes}</p>
            <p className="mt-1 text-xs leading-snug text-muted-foreground">
              Execute <span className="font-mono text-foreground">npm run hermes-adapter</span> e escolha
              <span className="font-mono text-foreground"> Backend Hermes</span>. A URL local padrão é
              <span className="font-mono text-foreground"> ws://localhost:18789</span>.
            </p>
          </div>
          <div className="rounded-md border border-border bg-muted/30 px-3 py-3">
            <p className="text-xs font-medium text-foreground">{gatewayConnectPtBR.runLocally.usingLocalOrCustom}</p>
            <p className="mt-1 text-xs leading-snug text-muted-foreground">
              Escolha <span className="font-mono text-foreground">Execução local</span>,
              <span className="font-mono text-foreground"> Execução Claw3D</span> ou
              <span className="font-mono text-foreground"> Backend personalizado</span> e aponte a URL
              para o seu orquestrador ou interface de execução. Esses perfis já guardam URLs e tokens
              separados, mas a entrega de chat específica de cada transporte ainda precisa de uma
              próxima etapa.
            </p>
          </div>
          <div className="rounded-md border border-border bg-muted/30 px-3 py-3">
            <p className="text-xs font-medium text-foreground">{gatewayConnectPtBR.runLocally.openingFromAnother}</p>
            <p className="mt-1 text-xs leading-snug text-muted-foreground">
              Inicie o Studio com <span className="font-mono text-foreground">HOST=0.0.0.0</span> (ou um
              host específico de LAN/Tailscale) e defina
              <span className="font-mono text-foreground"> STUDIO_ACCESS_TOKEN</span> antes de expô-lo
              além do localhost. As configurações do gateway ficam no host do Studio, mas a aprovação de
              dispositivo do OpenClaw continua por navegador/dispositivo.
            </p>
          </div>
          {localGatewayDefaults ? (
            <div className="ui-input rounded-md px-3 py-3">
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">
                  {gatewayConnectPtBR.runLocally.useTokenFrom} <span className="font-mono">~/.openclaw/openclaw.json</span>.
                </p>
                <p className="font-mono text-[11px] text-foreground">
                  {localGatewayDefaults.url}
                </p>
                <button
                  type="button"
                  className="ui-btn-secondary h-9 w-full px-3 text-xs font-semibold tracking-[0.05em]"
                  onClick={onUseLocalDefaults}
                >
                  {gatewayConnectPtBR.runLocally.useLocalDefaults}
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
