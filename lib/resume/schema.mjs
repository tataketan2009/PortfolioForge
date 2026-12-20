import { z } from "zod";

const text = z.string().max(4000);
const list = (item, max = 50) => z.array(item).max(max);
const object = (shape) => z.object(shape).strict();

export const portfolioSchema = object({
  basics: object({
    full_name: text, headline: text, email: text, phone: text, location: text,
    linkedin: text, github: text, website: text, summary: text,
  }),
  education: list(object({
    institution: text, degree: text, field: text, start_year: text,
    end_year: text, grade: text, source_quote: text,
  })),
  skills: list(object({ category: text, items: list(text) })),
  projects: list(object({
    title: text, description: text, tech_stack: list(text), role: text,
    highlights: list(text), links: object({ github: text, live: text }), source_quote: text,
  })),
  experience: list(object({
    company: text, role: text, start_date: text, end_date: text,
    highlights: list(text), source_quote: text,
  })),
  achievements: list(object({ text, source_quote: text })),
  extraction_notes: list(text),
});

export function validatePortfolio(value) {
  return portfolioSchema.parse(value);
}
