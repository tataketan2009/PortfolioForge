import { redirect } from "next/navigation";
import { serverSupabase } from "../lib/supabase/server";
import LoginLanding from "../components/LoginLanding";
import "./login.css";
import "./landing.css";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "PortfolioForge — Turn your résumé into a real portfolio and styled PDF",
  description: "Upload a PDF or DOCX résumé, pick from 12 layouts and 15 styles, check ATS readiness, publish a 6-month live link, and export a clickable vector PDF.",
};

export default async function HomePage({ searchParams }) {
  const params = await searchParams;
  const client = await serverSupabase();
  let user = null;
  if (client) {
    try { const result = await client.auth.getUser(); user = result.data?.user || null; }
    catch { /* Show the sign-in page when the session cannot be verified. */ }
  }
  if (user) redirect("/studio");
  return <LoginLanding confirmationFailed={params?.confirmation === "failed"} />;
}
