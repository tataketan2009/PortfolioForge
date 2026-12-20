import PortfolioStudio from "../../components/PortfolioStudio";
import { aiConfigured } from "../../lib/resume/upload.mjs";
import "./studio.css";
import "./workflow.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Portfolio Studio — PortfolioForge" };
export default function StudioPage() {
  return <PortfolioStudio aiAvailable={aiConfigured()} />;
}
