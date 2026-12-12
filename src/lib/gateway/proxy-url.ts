const LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "::1"]);

/**
 * Hosts que o navegador não alcança direto e que precisam do proxy do Studio
 * (/api/gateway/ws): loopback, Tailscale (.ts.net), rede local (.local) e
 * IPs privados (10/8, 172.16/12, 192.168/16).
 */
const isProxyOnlyHost = (hostname: string): boolean => {
  const host = hostname.toLowerCase();
  if (LOOPBACK_HOSTS.has(host)) return true;
  if (host.endsWith(".ts.net")) return true;
  if (host.endsWith(".local")) return true;
  if (/^10\./.test(host)) return true;
  if (/^192\.168\./.test(host)) return true;
  const m172 = /^172\.(\d+)\./.exec(host);
  if (m172) {
    const second = Number(m172[1]);
    if (second >= 16 && second <= 31) return true;
  }
  return false;
};

export const resolveStudioProxyGatewayUrl = (upstreamGatewayUrl?: string): string => {
  const raw = typeof upstreamGatewayUrl === "string" ? upstreamGatewayUrl.trim() : "";
  if (raw) {
    try {
      const parsed = new URL(raw);
      if (LOOPBACK_HOSTS.has(parsed.hostname)) {
        return raw;
      }
      if (!isProxyOnlyHost(parsed.hostname)) {
        // Host público (ex.: a ponte no Render): o navegador alcança direto.
        // O proxy do Studio (/api/gateway/ws) só existe no servidor Node
        // próprio e não roda na Vercel — sem o direto, todo gateway público
        // fecharia com 1006 em produção.
        return raw;
      }
    } catch {
      // Fall through to the Studio proxy for malformed or non-URL values.
    }
  }

  const protocol = window.location.protocol === "https:" ? "wss" : "ws";
  const host = window.location.host;
  return `${protocol}://${host}/api/gateway/ws`;
};
