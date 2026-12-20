import { SAMPLE_PORTRAIT } from "../lib/portfolio-draft.mjs";
import sample from "../data/sample-portfolio.json";
import { getTemplate } from "../templates";

export default function SamplePortfolio({ page = "Home", project }) {
  const template = getTemplate("editorial-001");
  const Page = template[page];
  const active = page === "ProjectDetail" ? "projects" : page.toLowerCase();
  return <template.PortfolioShell data={sample} active={active}>
    <Page data={sample} project={project} portrait={SAMPLE_PORTRAIT} />
  </template.PortfolioShell>;
}
