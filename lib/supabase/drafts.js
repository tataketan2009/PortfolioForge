import { browserSupabase } from "./browser";
import { ownedImagePath, parseSavedPayload } from "./draft-format.mjs";
import { SAMPLE_PORTRAIT } from "../portfolio-draft.mjs";

const bucket = "portfolio-draft-images";
const extensions = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
export async function currentUser() {
  const client = browserSupabase();
  if (!client) return null;
  const { data, error } = await client.auth.getUser();
  if (error && error.name !== "AuthSessionMissingError") throw Error(error.message);
  return data.user;
}
export async function saveDraft(snapshot, draftId, imagePaths) {
  const client = browserSupabase();
  const user = await currentUser();
  if (!client || !user) throw Error("Sign in to save your draft.");
  async function persistImage(url) {
    if (!url || url === SAMPLE_PORTRAIT) return url || "";
    if (imagePaths.has(url)) {
      const path = imagePaths.get(url);
      if (!ownedImagePath(path, user.id)) throw Error("Image belongs to another account.");
      return path;
    }
    if (!url.startsWith("blob:")) throw Error("Choose the image again before saving.");
    const response = await fetch(url);
    if (!response.ok) throw Error("Could not read the selected image.");
    const blob = await response.blob();
    const ext = extensions[blob.type];
    if (!ext || blob.size > 5242880) throw Error("Choose a JPG, PNG or WebP image up to 5 MB.");
    const path = user.id + "/" + crypto.randomUUID() + "." + ext;
    const { error } = await client.storage.from(bucket).upload(path, blob, { contentType: blob.type, upsert: false });
    if (error) throw Error(error.message);
    imagePaths.set(url, path);
    return path;
  }
  const portrait = await persistImage(snapshot.portrait);
  const projects = [];
  for (const project of snapshot.draft.projects) {
    const { image, ...rest } = project;
    projects.push(image ? { ...rest, image: await persistImage(image) } : rest);
  }
  const payload = parseSavedPayload({ ...snapshot, version: 1, portrait, draft: { ...snapshot.draft, projects } }, user.id);
  if (new TextEncoder().encode(JSON.stringify(payload)).length > 1000000) throw Error("This draft is too large to save.");
  const title = (payload.draft.basics.full_name.trim() || "Untitled draft").slice(0, 200);
  const row = { user_id: user.id, title, payload, updated_at: new Date().toISOString() };
  const query = draftId
    ? client.from("portfolio_drafts").update(row).eq("id", draftId).eq("user_id", user.id)
    : client.from("portfolio_drafts").insert(row);
  const { data, error } = await query.select("id").single();
  if (error) throw Error(error.message);
  return data.id;
}
export async function loadDraft(id, imagePaths) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id || "")) throw Error("Invalid draft link.");
  const client = browserSupabase();
  const user = await currentUser();
  if (!client || !user) throw Error("Sign in to open this draft.");
  const { data, error } = await client.from("portfolio_drafts").select("payload").eq("id", id).eq("user_id", user.id).single();
  if (error) throw Error("Could not open this draft.");
  const payload = parseSavedPayload(data.payload, user.id);
  async function resolve(path) {
    if (!path || path === SAMPLE_PORTRAIT) return path || "";
    const { data, error } = await client.storage.from(bucket).createSignedUrl(path, 3600);
    if (error) throw Error("Could not load a saved image.");
    imagePaths.set(data.signedUrl, path);
    return data.signedUrl;
  }
  const portrait = await resolve(payload.portrait);
  const projects = [];
  for (const project of payload.draft.projects) {
    projects.push(project.image ? { ...project, image: await resolve(project.image) } : project);
  }
  return { ...payload, portrait, draft: { ...payload.draft, projects } };
}
