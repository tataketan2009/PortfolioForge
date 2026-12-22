// Run after npm run build. Uses only the fictional fixtures.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { spawn } from "node:child_process";
import { createServerClient } from "@supabase/ssr";

const port = 3191;
const base = `http://127.0.0.1:${port}`;
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(port)], {
  env: { ...process.env, PORTFOLIOFORGE_ENABLE_AI: "false" }, stdio: ["ignore", "pipe", "pipe"],
});
let logs = "";
let cookie = "";
server.stdout.on("data", b => logs += b);
server.stderr.on("data", b => logs += b);
async function upload(extension, mode = "manual", origin = base) {
  const form = new FormData();
  form.set("file", new Blob([await readFile(`tests/fixtures/fictional-resume.${extension}`)]), `resume.${extension}`);
  form.set("mode", mode);
  return fetch(base + "/api/resume", { method: "POST", body: form, headers: { origin, ...(cookie ? { cookie } : {}) } });
}
try {
  let ready = false;
  for (let i = 0; i < 60; i++) {
    if (server.exitCode !== null) throw Error("Server exited: " + logs);
    try { if ((await fetch(base + "/studio")).ok) { ready = true; break; } } catch {}
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  assert.ok(ready, "Server failed to start: " + logs);
  const locked = await fetch(base + "/studio", { redirect: "manual" });
  assert.ok([307, 308].includes(locked.status));
  assert.equal(new URL(locked.headers.get("location") || "", base).pathname, "/");
  assert.equal((await upload("pdf")).status, 401);
  if (!process.env.PORTFOLIOFORGE_TEST_EMAIL || !process.env.PORTFOLIOFORGE_TEST_PASSWORD) {
    console.log("Passed: signed-out Studio and upload are protected. Set test credentials to check signed-in uploads.");
    process.exitCode = 0;
  } else {
  const jar = new Map();
  const client = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
    cookies: { getAll: () => [...jar].map(([name, value]) => ({ name, value })),
      setAll: values => values.forEach(({ name, value }) => jar.set(name, value)) },
  });
  const { error } = await client.auth.signInWithPassword({ email: process.env.PORTFOLIOFORGE_TEST_EMAIL, password: process.env.PORTFOLIOFORGE_TEST_PASSWORD });
  if (error) throw Error("Test account sign-in failed.");
  cookie = [...jar].map(([name, value]) => `${name}=${value}`).join("; ");
  const studio = await (await fetch(base + "/studio", { headers: { cookie } })).text();
  assert.ok(studio.includes("Portfolio Studio"));
  for (const extension of ["pdf", "docx"]) {
    const response = await upload(extension);
    const body = await response.json();
    assert.equal(response.status, 200, JSON.stringify(body));
    assert.match(body.text, /Mira Rao/);
    assert.equal(body.data.basics.full_name, "Mira Rao");
    assert.equal(body.mode, "manual");
    assert.equal(response.headers.get("cache-control"), "no-store");
  }
  assert.equal((await upload("pdf", "manual", "https://other.example")).status, 403);
  assert.equal((await upload("pdf", "ai")).status, 503);
  console.log("Passed: studio page, PDF/DOCX uploads, cross-origin rejection and disabled AI.");
  }
} finally { server.kill(); }
