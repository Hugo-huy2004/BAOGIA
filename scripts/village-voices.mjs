#!/usr/bin/env node
/**
 * Reads the short lines of the Christmas characters aloud (ElevenLabs) and stores them as mp3.
 *   node scripts/village-voices.mjs          shows what would be made and what it costs
 *   node scripts/village-voices.mjs --make   makes it
 * A line that has not changed is never paid for twice (lines.json keeps its fingerprint). The key stays in ~/.elevenlabs-key.
 */
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CAST, FOLK, THANKS_BY } from "../apps/web/src/pages/public/village/city/folk.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), OUT = path.join(ROOT, "apps/web/public/village/voice"), LIST = path.join(ROOT, "apps/web/src/pages/public/village/city/lines.json");
const MODEL = "eleven_flash_v2_5", RATE = 0.5, CAP = Number(process.env.CAP || 5000), API = "https://api.elevenlabs.io/v1"; // half a credit a letter; never more than CAP credits in one run
const known = fs.existsSync(LIST) ? JSON.parse(fs.readFileSync(LIST, "utf8")) : {}, jobs = [];
for (const [lang, f] of Object.entries(FOLK)) {
  const add = (id, who, text) => { const mark = createHash("sha1").update([MODEL, CAST[who][0], lang, text].join("|")).digest("hex").slice(0, 8), file = `${lang}-${id}.mp3`; if (known[`${lang}-${id}`] !== mark || !fs.existsSync(path.join(OUT, file))) jobs.push({ key: `${lang}-${id}`, file, voice: CAST[who][0], lang, text, mark }); };
  for (const who of Object.keys(f.hi)) add(`${who}-hi`, who, f.hi[who][0]);
  for (const who of Object.keys(f.help)) { add(`${who}-ask`, who, f.help[who][0]); add(`${who}-thanks`, THANKS_BY[who] || who, f.help[who][2]); }
  for (const who of Object.keys(f.host)) add(`${who}-hi`, who, f.host[who]);
}
const cost = Math.ceil(jobs.reduce((n, j) => n + [...j.text].length, 0) * RATE); console.log(`${jobs.length} lines, about ${cost} credits (cap ${CAP})`);
if (!process.argv.includes("--make") || !jobs.length) process.exit(0);
if (cost > CAP) { console.error("Over the cap: nothing made."); process.exit(1); }
const key = fs.readFileSync(path.join(os.homedir(), ".elevenlabs-key"), "utf8").trim(), headers = { "xi-api-key": key, "content-type": "application/json" };
const left = async () => { const r = await fetch(`${API}/user/subscription`, { headers }); if (!r.ok) return null; const s = await r.json(); return s.character_limit - s.character_count; };
const before = await left(); if (before !== null && before < cost) { console.error(`Only ${before} credits left: nothing made.`); process.exit(1); }
fs.mkdirSync(OUT, { recursive: true }); const queue = [...jobs]; let failed = 0;
const work = async () => { for (let j = queue.shift(); j && !failed; j = queue.shift()) {
  const r = await fetch(`${API}/text-to-speech/${j.voice}?output_format=mp3_44100_64`, { method: "POST", headers, body: JSON.stringify({ text: j.text, model_id: MODEL, language_code: j.lang, voice_settings: { stability: 0.4, similarity_boost: 0.75, style: 0.35 } }) });
  if (!r.ok) { failed += 1; console.error(j.key, r.status, (await r.text()).slice(0, 200)); return; }
  fs.writeFileSync(path.join(OUT, j.file), Buffer.from(await r.arrayBuffer())); known[j.key] = j.mark; fs.writeFileSync(LIST, `${JSON.stringify(Object.fromEntries(Object.entries(known).sort()), null, 1)}\n`); } };
await Promise.all([work(), work()]); console.log(`made ${jobs.length - queue.length - failed}, failed ${failed}, credits left ${await left()}`); process.exit(failed ? 1 : 0);
