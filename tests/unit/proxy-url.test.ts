import { describe, expect, it } from "vitest";

import { resolveStudioProxyGatewayUrl } from "@/lib/gateway/proxy-url";

describe("resolveStudioProxyGatewayUrl", () => {
  it("conecta direto em host público (ex.: a ponte no Render)", () => {
    expect(resolveStudioProxyGatewayUrl("wss://milles-bridge.onrender.com")).toBe(
      "wss://milles-bridge.onrender.com",
    );
  });

  it("conecta direto em loopback", () => {
    expect(resolveStudioProxyGatewayUrl("ws://localhost:18789")).toBe("ws://localhost:18789");
    expect(resolveStudioProxyGatewayUrl("ws://127.0.0.1:18789")).toBe("ws://127.0.0.1:18789");
  });

  it("usa o proxy do Studio para Tailscale e IP privado", () => {
    expect(resolveStudioProxyGatewayUrl("wss://meu-host.ts.net")).toContain("/api/gateway/ws");
    expect(resolveStudioProxyGatewayUrl("ws://192.168.1.10:18789")).toContain("/api/gateway/ws");
    expect(resolveStudioProxyGatewayUrl("ws://10.0.0.5:18789")).toContain("/api/gateway/ws");
  });

  it("usa o proxy do Studio sem URL ou com URL inválida", () => {
    expect(resolveStudioProxyGatewayUrl()).toContain("/api/gateway/ws");
    expect(resolveStudioProxyGatewayUrl("não-é-url")).toContain("/api/gateway/ws");
  });
});
