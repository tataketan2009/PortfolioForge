// Run after npm run build. Add --http to also check a temporary local server.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { spawn } = require("node:child_process");
const sample = require("../data/sample-portfolio.json");
const app = path.join(".next", "server", "app");
const pages = [
  ["/sample", "sample.html", sample.basics.full_name],
  ["/sample/about", "sample/about.html", "Education"],
  ["/sample/projects", "sample/projects.html", "Work"],
  ["/sample/contact", "sample/contact.html", sample.basics.email],
  ...sample.projects.map(p => [`/sample/projects/${p.slug}`, `sample/projects/${p.slug}.html`, p.title]),
];
assert.equal(new Set(sample.projects.map(p => p.slug)).size, sample.projects.length, "Duplicate slugs");
for (const [route, file, marker] of pages) {
  const html = fs.readFileSync(path.join(app, file), "utf8");
  assert.ok(html.includes(marker), `Missing content on ${route}`);
  for (const [href] of pages.filter(([r]) => ["/sample", "/sample/about", "/sample/projects", "/sample/contact"].includes(r))) {
    assert.ok(html.includes(`href="${href}"`), `Missing navigation to ${href} on ${route}`);
  }
}
const cssDir = path.join(".next", "static", "css");
const css = fs.readdirSync(cssDir).filter(f => f.endsWith(".css"))
  .map(f => fs.readFileSync(path.join(cssDir, f), "utf8")).join("\n");
assert.ok(css.includes("640px"), "Mobile breakpoint missing from built CSS");
console.log(`Passed: ${pages.length} prerendered pages, navigation, unique slugs and mobile CSS breakpoint.`);

async function checkHttp() {
  const port = 3188;
  const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(port)], { stdio: ["ignore", "pipe", "pipe"] });
  let logs = "";
  server.stdout.on("data", b => logs += b);
  server.stderr.on("data", b => logs += b);
  try {
    let ready = false;
    for (let i = 0; i < 60; i++) {
      if (server.exitCode !== null) throw Error("Server exited: " + logs);
      try { const r = await fetch(`http://127.0.0.1:${port}/`); if (r.ok) { ready = true; break; } } catch {}
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    assert.ok(ready, "Local server unavailable: " + logs);
    for (const [route] of pages) {
      const response = await fetch(`http://127.0.0.1:${port}${route}`);
      assert.equal(response.status, 200, route);
    }
    const missing = await fetch(`http://127.0.0.1:${port}/sample/projects/no-such-project`);
    assert.equal(missing.status, 404, "Unknown project");
    console.log("Passed: HTTP routes and unknown-project 404.");
  } finally { server.kill(); }
}
if (process.argv.includes("--http")) checkHttp().catch(error => { console.error(error); process.exitCode = 1; });
