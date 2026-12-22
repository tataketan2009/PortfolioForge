import { aiConfigured, createRateLimit, processUpload } from "../../../lib/resume/upload.mjs";
import { createOpenAIProvider } from "../../../lib/resume/openai-provider.mjs";
import { ResumeError } from "../../../lib/resume/errors.mjs";
import { serverSupabase } from "../../../lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const allowAI = createRateLimit();
const headers = { "Cache-Control": "no-store" };

export async function POST(request) {
  const client = await serverSupabase();
  let user = null;
  if (client) {
    try { const result = await client.auth.getUser(); user = result.data?.user || null; }
    catch { /* Require a verified session. */ }
  }
  if (!user) return Response.json({ error: "UNAUTHENTICATED", message: "Sign in to use Portfolio Studio." }, { status: 401, headers });
  try {
    const enabled = aiConfigured();
    const result = await processUpload(request, {
      aiEnabled: enabled, provider: enabled ? createOpenAIProvider() : undefined, allowAI,
    });
    return Response.json(result, { headers });
  } catch (error) {
    const known = error instanceof ResumeError;
    const code = known ? error.code : "INTERNAL_ERROR";
    const status = code === "FORBIDDEN" ? 403 : code === "RATE_LIMIT" ? 429
      : code === "AI_NOT_CONFIGURED" ? 503 : code.startsWith("AI_") ? 502 : known ? 400 : 500;
    return Response.json({ error: code, message: known ? error.message : "The upload could not be processed." }, { status, headers });
  }
}
