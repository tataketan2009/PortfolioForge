const normalize = value => String(value || "").normalize("NFKC").replace(/\s+/g, " ").trim().toLowerCase();

// These checks flag unsupported claims for review. A matching quote alone does
// not establish that the model interpreted it correctly.
export function checkSourceEvidence(data, source) {
  const normalized = normalize(source);
  const flags = [];
  for (const section of ["education", "projects", "experience", "achievements"]) {
    data[section].forEach((item, index) => {
      const quote = normalize(item.source_quote);
      if (!quote || !normalized.includes(quote)) {
        flags.push({ path: `${section}.${index}.source_quote`, reason: "Source quote was not found in the résumé." });
      }
    });
  }
  const check = (value, path) => {
    if (value && !normalized.includes(normalize(value))) flags.push({ path, reason: "Value was not found in the résumé." });
  };
  for (const key of ["full_name", "email", "phone", "location", "linkedin", "github", "website"]) check(data.basics[key], `basics.${key}`);
  data.education.forEach((item, i) => {
    for (const key of ["institution", "degree", "field", "start_year", "end_year", "grade"]) check(item[key], `education.${i}.${key}`);
  });
  data.projects.forEach((item, i) => {
    check(item.title, `projects.${i}.title`);
    item.tech_stack.forEach((value, j) => check(value, `projects.${i}.tech_stack.${j}`));
  });
  data.experience.forEach((item, i) => {
    for (const key of ["company", "role", "start_date", "end_date"]) check(item[key], `experience.${i}.${key}`);
  });
  return flags;
}
