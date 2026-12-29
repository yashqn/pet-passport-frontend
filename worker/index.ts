import vinextHandler from "vinext/server/fetch-handler";

interface WorkerEnv {
  API?: {
    fetch: (input: Request | string, init?: RequestInit) => Promise<Response>;
  };
  ASSETS?: {
    fetch: (input: Request | string, init?: RequestInit) => Promise<Response>;
  };
  [key: string]: unknown;
}

const FRONTEND_CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob: https://lh3.googleusercontent.com https://*.googleusercontent.com",
  "connect-src 'self' wss: https://challenges.cloudflare.com",
  "frame-src https://challenges.cloudflare.com",
  "media-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

function withSecurityHeaders(res: Response): Response {
  if (res.status === 101) return res;
  const headers = new Headers(res.headers);
  headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "DENY");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  );
  if (!headers.has("Content-Security-Policy")) {
    headers.set("Content-Security-Policy", FRONTEND_CSP);
  }
  const contentType = headers.get("Content-Type") ?? "";
  if (contentType.includes("text/html")) {
    headers.set("Cache-Control", "no-cache, must-revalidate");
  }
  return new Response(res.body, {
    status: res.status,
    statusText: res.statusText,
    headers,
  });
}

const worker = {
  async fetch(request: Request, env: WorkerEnv, ctx: unknown): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api" || url.pathname.startsWith("/api/") || url.pathname === "/health") {
      if (!env.API) {
        return new Response(
          JSON.stringify({ error: "Backend API Service Binding (API) is not configured." }),
          { status: 503, headers: { "Content-Type": "application/json; charset=utf-8" } },
        );
      }
      return env.API.fetch(request);
    }

    const response = await vinextHandler.fetch(request, env, ctx);
    return withSecurityHeaders(response);
  },
};

export default worker;
