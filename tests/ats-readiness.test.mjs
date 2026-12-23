import test from "node:test";
import assert from "node:assert/strict";
import { evaluateAtsReadiness, extractKeywords } from "../lib/ats-readiness.mjs";
import { isValidCustomDomain, normalizeCustomDomain } from "../lib/public-links.mjs";

test("evaluateAtsReadiness scores empty draft low with actionable hints", () => {
  const result = evaluateAtsReadiness({ basics: {} });
  assert.equal(result.score, 0);
  assert.equal(result.label, "Needs polish");
  assert.equal(result.checks.length, 7);
  assert.equal(result.keywordMatch, null);
});

test("evaluateAtsReadiness scores a complete portfolio high and matches JD keywords", () => {
  const draft = {
    basics: {
      full_name: "Mira Rao",
      headline: "Full-Stack Software Engineer",
      summary: "CS graduate building reliable React, Next.js, and PostgreSQL web applications with clean tests.",
      email: "mira@example.com",
    },
    links: [{ label: "Profile", url: "https://example.com/mira" }],
    projects: [
      { name: "PortfolioForge", summary: "Built with Next.js and Supabase", url: "https://example.com/pf" },
      { name: "CampusBus", summary: "Real-time transit tracker in React", url: "https://example.com/bus" },
    ],
    education: [{ institution: "IIIT Hyderabad", degree: "B.Tech CSE" }],
    skills: [{ category: "Core", items: ["React", "Next.js", "PostgreSQL", "Node.js", "TypeScript"] }],
  };

  const result = evaluateAtsReadiness(
    draft,
    "Looking for a React and Next.js engineer experienced with PostgreSQL and Docker."
  );
  assert.equal(result.score, 100);
  assert.equal(result.label, "Ready to publish");
  assert.ok(result.keywordMatch.matched.includes("react"));
  assert.ok(result.keywordMatch.matched.includes("postgresql"));
  assert.ok(result.keywordMatch.missing.includes("docker"));
});

test("extractKeywords ignores common stopwords", () => {
  const kw = extractKeywords("We are looking for strong experience building React and Python APIs.");
  assert.ok(kw.includes("react"));
  assert.ok(kw.includes("python"));
  assert.ok(!kw.includes("looking"));
  assert.ok(!kw.includes("experience"));
});

test("normalizeCustomDomain and isValidCustomDomain validate hostnames cleanly", () => {
  assert.equal(normalizeCustomDomain("  https://Example.ORG/projects  "), "example.org");
  assert.equal(isValidCustomDomain("example.org"), true);
  assert.equal(isValidCustomDomain("portfolio.example.com"), true);
  assert.equal(isValidCustomDomain("localhost:3000"), false);
  assert.equal(isValidCustomDomain("not a domain"), false);
});
