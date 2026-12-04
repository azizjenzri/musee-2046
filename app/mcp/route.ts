import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { buildMcpServer } from "@/lib/mcp";
import { recordSecurity } from "@/lib/museum";
import { authenticate, rateLimit } from "@/lib/security";

export const maxDuration = 30;

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, Mcp-Session-Id, Mcp-Protocol-Version, Last-Event-ID",
  "Access-Control-Expose-Headers": "Mcp-Session-Id, Mcp-Protocol-Version",
};

const jsonError = (status: number, message: string) =>
  new Response(JSON.stringify({ jsonrpc: "2.0", error: { code: -32001, message }, id: null }), {
    status,
    headers: { "Content-Type": "application/json", ...CORS },
  });

function baseUrl(req: Request) {
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "localhost:3000";
  const proto = req.headers.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

async function handle(req: Request): Promise<Response> {
  const ctx = authenticate(req);
  if ("error" in ctx) {
    await recordSecurity("cle_invalide", "inconnu", "Connexion MCP refusée : clé API invalide");
    return jsonError(401, ctx.error);
  }
  if (!(await rateLimit(ctx.rateKey))) {
    await recordSecurity("limite_debit", ctx.agent, "Plus de 60 requêtes par minute");
    return jsonError(429, "Trop de requêtes : 60 par minute maximum.");
  }

  // Stateless: one server + transport per request — fits Vercel serverless functions.
  const server = buildMcpServer(ctx, baseUrl(req));
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
    maxRequestBodySize: 64 * 1024,
  });
  await server.connect(transport);
  const res = await transport.handleRequest(req);
  const headers = new Headers(res.headers);
  for (const [k, v] of Object.entries(CORS)) headers.set(k, v);
  return new Response(res.body, { status: res.status, headers });
}

export const POST = handle;
export const GET = handle;
export const DELETE = handle;
export const OPTIONS = () => new Response(null, { status: 204, headers: CORS });
