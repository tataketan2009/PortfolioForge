import { SAMPLE_PORTRAIT } from "../lib/portfolio-draft.mjs";
import sample from "../data/sample-portfolio.json";
import { getTemplate } from "../templates";

export default function SamplePortfolio({ page = "Home", project, basePath = "/sample" }) {
  const template = getTemplate("editorial-001");
  const Page = template[page];
  const active = page === "ProjectDetail" ? "projects" : page.toLowerCase();
  // The sample site deliberately stays on the original Editorial / 001 look, not the new defaults.
  return <template.PortfolioShell data={sample} active={active} basePath={basePath} theme="cobalt" presentation={{ portfolioLayout: "editorial-001" }}>
    <Page data={sample} project={project} portrait={SAMPLE_PORTRAIT} basePath={basePath} />
  </template.PortfolioShell>;
}
