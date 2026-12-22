import { notFound } from "next/navigation";
import SamplePortfolio from "../../../../components/SamplePortfolio";
import sample from "../../../../data/sample-portfolio.json";
import { projectSlug } from "../../../../templates/editorial-001";

export function generateStaticParams() {
  return (sample.projects || []).map((project) => ({ slug: projectSlug(project) }));
}

export default async function SampleProjectPage({ params }) {
  const { slug } = await params;
  const project = sample.projects?.find((item) => projectSlug(item) === slug);
  if (!project) notFound();
  return <SamplePortfolio page="ProjectDetail" project={project} />;
}
