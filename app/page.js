import { redirect } from "next/navigation";
import { serverSupabase } from "../lib/supabase/server";
import LoginLanding from "../components/LoginLanding";
import "./login.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sign in — PortfolioForge" };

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
