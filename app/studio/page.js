import PortfolioStudio from "../../components/PortfolioStudio";
import { aiConfigured } from "../../lib/resume/upload.mjs";
import { serverSupabase } from "../../lib/supabase/server";
import { redirect } from "next/navigation";
import "./studio.css";
import "./workflow.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Portfolio Studio — PortfolioForge" };
export default async function StudioPage() {
  const client = await serverSupabase();
  let user = null;
  if (client) {
    try { const result = await client.auth.getUser(); user = result.data?.user || null; }
    catch { /* Require sign-in when the session cannot be verified. */ }
  }
  if (!user) redirect("/");
  return <PortfolioStudio aiAvailable={aiConfigured()} />;
}
