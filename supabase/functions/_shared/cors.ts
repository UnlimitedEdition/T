/**
 * Shared CORS helper for edge functions.
 *
 * Set `ALLOWED_ORIGINS` as a Supabase function secret — comma-separated list
 * of origins that are allowed to call the function. Example:
 *   supabase secrets set ALLOWED_ORIGINS="https://your-site.com,http://localhost:8080"
 */
export function buildCorsHeaders(req: Request): HeadersInit {
  const allowed = (Deno.env.get("ALLOWED_ORIGINS") ?? "*")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const origin = req.headers.get("Origin") ?? "";
  const allowOrigin =
    allowed.includes("*") || allowed.includes(origin) ? origin || "*" : allowed[0] ?? "";

  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

export function jsonResponse(
  body: unknown,
  init: ResponseInit & { req: Request },
): Response {
  const { req, ...rest } = init;
  return new Response(JSON.stringify(body), {
    ...rest,
    headers: {
      ...buildCorsHeaders(req),
      "Content-Type": "application/json",
      ...(rest.headers ?? {}),
    },
  });
}
