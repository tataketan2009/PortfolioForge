import Link from "next/link";
import SamplePortfolio from "../components/SamplePortfolio";
export default function HomePage() {
  return <><div className="studio-entry"><span>PortfolioForge · Template sample</span><Link className="work-link" href="/studio">Open Portfolio Studio ↗</Link></div><SamplePortfolio /></>;
}
