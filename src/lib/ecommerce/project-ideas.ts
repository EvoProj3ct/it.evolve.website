"use client";

import { savedIdeaSchema, saveIdeaSchema, type SaveIdea } from "./contracts";
import { storefrontMutate } from "./browser";

const draftKey = "evolve:shop:idea-after-login";

export function saveShopIdea(idea: SaveIdea) {
  return storefrontMutate("/projects/ideas", "POST", idea, savedIdeaSchema);
}

export function keepIdeaForLogin(idea: SaveIdea) {
  try { sessionStorage.setItem(draftKey, JSON.stringify(idea)); return true; }
  catch { return false; }
}

export async function saveIdeaAfterLogin() {
  let draft: string | null;
  try { draft = sessionStorage.getItem(draftKey); }
  catch { return; }
  if (!draft) return;
  let parsed;
  try { parsed = saveIdeaSchema.safeParse(JSON.parse(draft)); }
  catch { sessionStorage.removeItem(draftKey); return; }
  if (!parsed.success) { sessionStorage.removeItem(draftKey); return; }
  const saved = await saveShopIdea(parsed.data);
  if (sessionStorage.getItem(draftKey) === draft) sessionStorage.removeItem(draftKey);
  return saved;
}
