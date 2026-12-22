// Who lives in the village, what they look like and where they stand. Their words are in copy.js.
import { arc, out, placeOf } from "./world";

const at = (id, x, z) => out(placeOf(id), x, z), face = (id) => placeOf(id).turn;
const seat = () => { const p = placeOf("fire"), q = p.turn - 2.35; return { x: p.x + Math.sin(q) * 2.62, z: p.z + Math.cos(q) * 2.62, turn: q + Math.PI }; };
const who = (id, pos, turn, voice, look, more) => ({ id, x: pos[0], z: pos[1], turn, voice, look, ...more });
/** The visitor: a small traveller in a duffle coat with a star on the satchel. */
export const HERO = { coat: "#c92f3e", trim: "#fff3dd", knit: "#f2ac2a", hat: "beanie", hatTone: "#23607a", hair: "bob", hairTone: "#8a4a26", skin: "#f7d3b2" };
export const CAST = () => { const s = seat(), skin = "#f4c9a4"; return [
  who("dom", [-1.7, 29.8], 3.1, 620, { coat: "#1f9a63", trim: "#ffe08a", knit: "#e2434f", hat: "elf", hatTone: "#1f9a63", hair: "bob", hairTone: "#c4642f", skin: "#f7d3b2", size: 0.82 }, { lantern: true, guide: true }),
  who("linh", [4.6, 29.6], 0.2, 250, { coat: "#d2303f", trim: "#f2c14e", knit: "#2b4fae", hat: "guard", hatTone: "#1f2436", hair: "short", hairTone: "#ffffff", skin, beard: "#ffffff" }),
  who("noel", [3.9, 8.7], 0.15, 150, { coat: "#d2202f", trim: "#ffffff", knit: "#ffffff", hat: "santa", hatTone: "#d2202f", hair: "short", hairTone: "#ffffff", skin: "#f3bf9d", beard: "#ffffff", size: 1.3 }),
  who("ti", [-5.4, 7.2], 0.2, 760, { coat: "#ff8a3c", trim: "#ffffff", knit: "#38b6e0", hat: "beanie", hair: "short", hairTone: "#2b1d18", skin, size: 0.74 }),
  who("gon", at("hugo-one", 0, -5.75), face("hugo-one"), 290, { coat: "#1c8590", trim: "#f6efe0", knit: "#17c9bb", hat: "beret", hatTone: "#0f5a63", hair: "short", hairTone: "#8d8a94", skin, beard: "#a9a6b0", apron: "#f6efe0" }, { room: "hugo-one" }),
  who("ke", at("hugo-story", 0, -5.75), face("hugo-story"), 520, { coat: "#6450c4", trim: "#f5e9ff", knit: "#ff9ad5", hair: "bun", hairTone: "#3b1f2b", skin: "#eab58c", glasses: true, apron: "#f5e9ff" }, { room: "hugo-story" }),
  who("lich", at("hugo-flow-plus", 0, -5.75), face("hugo-flow-plus"), 350, { coat: "#c2503a", trim: "#fff1d6", knit: "#ffb05c", hat: "top", hatTone: "#3a2430", hair: "short", hairTone: "#17131c", skin: "#c98d63", apron: "#fff1d6" }, { room: "hugo-flow-plus" }),
  who("gung", at("market", -0.6, 0.6), face("market"), 470, { ginger: true, coat: "", trim: "", knit: "", hairTone: "", skin: "" }, { roam: 1.4 }),
  who("co", at("works", 2, 1.2), face("works"), 420, { coat: "#f0b32e", trim: "#fff6e4", knit: "#7a46bb", hat: "beret", hatTone: "#7a46bb", hair: "long", hairTone: "#2b1d18", skin: "#f7d3b2", pack: "#a5522f" }, { roam: 1.2 }),
  who("luot", at("pond", 0, 0), 0, 560, { coat: "#4c9df0", trim: "#ffffff", knit: "#ffffff", hat: "muffs", hatTone: "#ff8fa8", hair: "bun", hairTone: "#5a2f1d", skin }, { skate: true }),
  who("than", [s.x, s.z], s.turn, 190, { coat: "#6b4a3a", trim: "#d9c3a0", knit: "#ff5f62", hat: "hood", hatTone: "#6b4a3a", hair: "short", hairTone: "#d8d4dc", skin: "#e2ab84", beard: "#d8d4dc" }, { sit: true }),
  who("man", at("cinema", 2.9, 2.6), face("cinema"), 400, { coat: "#3a2f6b", trim: "#ffd166", knit: "#ff9ad5", hat: "top", hatTone: "#2b2350", hair: "bun", hairTone: "#2b1d18", skin: "#f4c9a4", glasses: true }),
  who("na", [10.2, -3], -1.5, 690, { coat: "#ff6f91", trim: "#ffffff", knit: "#ffd166", hat: "beanie", hair: "long", hairTone: "#2b1d18", skin, size: 0.8 }, { ring: 1 }),
  who("bay", [-9, -5], 1.2, 330, { coat: "#2f8f86", trim: "#e9f7f0", knit: "#f2b632", hat: "scarf", hatTone: "#b63b52", hair: "short", hairTone: "#d9d5dd", skin: "#e8b48f" }, { ring: -1 }),
]; };
export const dogHome = () => { const q = arc(placeOf("fire"), 0, 1, -2.4); return [q.x, q.z]; };
