// A friend who lives in the corner of every page: breathes, looks at you, strolls, waves, dozes off when nobody is there.
import * as THREE from "three";
import { createFriend, FEELINGS, FRIENDS, jump, kick, perform, spoken } from "./actor.js";
import { pageLang, playFilm } from "./film.js";

const LEAD = { studio: "geminus", lab: "geminus", qr: "aries", portfolio: "aries" }, WHO = "hugo-buddy", REST = "hugo-buddy-rest";
const NAME = { aries: "Bạch Dương", taurus: "Kim Ngưu", geminus: "Song Tử", cancer: "Cự Giải", leo: "Sư Tử", virgo: "Xử Nữ", libra: "Thiên Bình", scorpius: "Bọ Cạp", sagittarius: "Nhân Mã", capricornus: "Ma Kết", aquarius: "Bảo Bình", pisces: "Song Ngư" };
const NAME_EN = { aries: "Aries", taurus: "Taurus", geminus: "Gemini", cancer: "Cancer", leo: "Leo", virgo: "Virgo", libra: "Libra", scorpius: "Scorpio", sagittarius: "Sagittarius", capricornus: "Capricorn", aquarius: "Aquarius", pisces: "Pisces" };
const NAME_ZH = { aries: "白羊", taurus: "金牛", geminus: "双子", cancer: "巨蟹", leo: "狮子", virgo: "处女", libra: "天秤", scorpius: "天蝎", sagittarius: "射手", capricornus: "摩羯", aquarius: "水瓶", pisces: "双鱼" };
const UI = {
  vi: { me: (n) => `Mình là ${n}, mình đi cùng bạn nha!`, swap: "Bạn khác", film: "Xem phim", rest: "Nghỉ chút", call: "Gọi bạn đồng hành", talk: (n) => `Trò chuyện với ${n}`, bye: "Khi nào cần thì gọi mình nha!" },
  en: { me: (n) => `I'm ${n}. I'll walk with you!`, swap: "Someone else", film: "Watch film", rest: "Take a break", call: "Call your companion", talk: (n) => `Talk to ${n}`, bye: "Call me whenever you need me!" },
  zh: { me: (n) => `我是${n}，我陪你一起逛！`, swap: "换一位", film: "看短片", rest: "休息一下", call: "叫回小伙伴", talk: (n) => `和${n}聊聊`, bye: "需要我就叫我哦！" },
};
const SAY = {
  studio: { vi: ["Bạn cứ xem thong thả, mình ở ngay đây.", "Có ý tưởng gì chưa? Kể cho tụi mình nghe với!", "Cuộn xuống nữa đi, còn nhiều thứ hay lắm!"], en: ["Take your time, I'm right here.", "Got an idea? Tell us about it!", "Keep scrolling, there's more to see!"], zh: ["慢慢看，我就在这里。", "有什么想法？告诉我们吧！", "再往下看看，还有好多呢！"] },
  lab: { vi: ["Hôm nay mình chia sẻ với bạn một điều nhỏ nha!", "Bí chỗ nào thì mình gỡ cùng nhau.", "Thử một chút thôi cũng vui rồi!"], en: ["Let me share one small thing with you today!", "Stuck? We'll untangle it together.", "Even a little try is fun!"], zh: ["今天和你分享一件小事！", "卡住了？我们一起解开。", "试一点点也很有趣！"] },
  qr: { vi: ["Dán đường link vào, mình lo phần đẹp!", "Đổi màu thử đi, coi hợp không nè.", "Nhớ quét thử trước khi in nha!"], en: ["Paste a link, I'll make it pretty!", "Try another colour, see if it fits.", "Test the scan before you print!"], zh: ["贴上链接，好看交给我！", "换个颜色试试吧。", "打印前记得先扫一扫！"] },
  portfolio: { vi: ["Nhà của Hugo đó, bạn cứ tự nhiên nha!", "Ghé Hành trình chưa? Có bản đồ vui lắm!", "Thích dự án nào thì bấm vào coi thử nha."], en: ["This is Hugo's place, make yourself at home!", "Been to the Journey page? The map is fun!", "Like a project? Open it and have a look."], zh: ["这里是 Hugo 的家，随便逛！", "去过旅程页面吗？地图很好玩！", "喜欢哪个项目就点开看看。"] },
};
const CSS = `:host{all:initial;position:fixed;z-index:60;left:0;bottom:0;width:0;height:0;font:600 15px/1.4 ui-rounded,"SF Pro Rounded",system-ui,sans-serif}:host([hidden]){display:none}
.me{position:absolute;left:0;bottom:0;width:var(--w);height:var(--h);transition:translate .45s cubic-bezier(.3,1.4,.5,1)}.me.duck{translate:0 62%}.me[hidden]{display:none}.me::before{position:absolute;right:20%;bottom:5px;left:20%;height:9px;border-radius:50%;background:radial-gradient(closest-side,rgb(10 14 50/.34),transparent);content:""}
canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.hit{position:absolute;right:18%;bottom:4%;left:18%;height:62%;padding:0;border:0;border-radius:40%;background:none;cursor:pointer;touch-action:manipulation}.me.walk .hit{pointer-events:none}
button:focus-visible{outline:3px solid #ffb938;outline-offset:2px}
.say{position:absolute;bottom:calc(var(--h) + 2px);left:14px;width:max-content;max-width:min(390px,calc(100vw - 28px));padding:15px 16px;border-radius:28px;transform-origin:24px 100%;animation:in .3s cubic-bezier(.3,1.5,.5,1)}.say.right{right:14px;left:auto;transform-origin:calc(100% - 24px) 100%}.say[hidden]{display:none}.say p{margin:0;text-wrap:balance}
.acts{display:flex;flex-wrap:wrap;margin:12px -5px -4px;gap:7px}.acts[hidden]{display:none}.acts button{min-height:44px;flex:1 0 auto;padding:0 14px;white-space:nowrap;border:0;border-radius:999px;background:var(--chip);box-shadow:inset 0 1px 0 var(--rim),inset 0 0 0 .5px var(--rim);color:inherit;font:inherit;font-size:14px;cursor:pointer;transition:scale .2s,background .2s}.acts button:hover{background:var(--chip-on)}.acts button:active{scale:.95}
.call{position:absolute;left:10px;bottom:10px;display:grid;width:48px;height:48px;padding:0;border:0;border-radius:50%;cursor:pointer;place-items:center}.call[hidden]{display:none}.call svg{width:26px}
/* Kính lỏng: nền mờ, viền sáng ở mép, vệt loáng phía trên. Độ đục đủ để chữ luôn đọc được trên mọi nền. */
.glass{--tint:rgb(255 255 255/.6);--ink:#12173d;--rim:rgb(255 255 255/.85);--chip:rgb(255 255 255/.5);--chip-on:rgb(255 255 255/.8);background:linear-gradient(155deg,rgb(255 255 255/.45),transparent 42%,rgb(255 255 255/.14)),var(--tint);-webkit-backdrop-filter:blur(18px) saturate(190%) brightness(1.06);backdrop-filter:blur(18px) saturate(190%) brightness(1.06);color:var(--ink);box-shadow:0 14px 40px rgb(8 11 40/.24),0 2px 6px rgb(8 11 40/.1),inset 0 1.5px 1px var(--rim),inset 1.5px 0 1px -0.5px var(--rim),inset 0 -1px 1px rgb(255 255 255/.4),inset 0 -12px 22px -14px rgb(120 140 255/.4)}
.glass.dark{--tint:rgb(26 30 58/.62);--ink:#fff;--rim:rgb(255 255 255/.34);--chip:rgb(255 255 255/.14);--chip-on:rgb(255 255 255/.26);background:linear-gradient(155deg,rgb(255 255 255/.2),transparent 42%,rgb(255 255 255/.05)),var(--tint)}
@media(prefers-reduced-transparency:reduce){.glass{--tint:#fff}.glass.dark{--tint:#1a1e3a}}
@keyframes in{from{opacity:0;scale:.6}}@media(prefers-reduced-motion:reduce){.me,.say{transition:none;animation:none}}@media print{:host{display:none}}`;
const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch { /* storage blocked */ } };

export function startBuddy(site, { greet = false } = {}) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, host = Object.assign(document.createElement("div"), { id: "hugo-buddy" }), root = host.attachShadow({ mode: "open" });
  root.innerHTML = `<style>${CSS}</style><div class="me"><canvas aria-hidden="true"></canvas><button type="button" class="hit" aria-expanded="false"></button><div class="say glass" role="status" hidden><p></p><div class="acts" hidden><button type="button" data-do="swap"></button><button type="button" data-do="film"></button><button type="button" data-do="rest"></button></div></div></div><button type="button" class="call glass" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#5b7cf0" d="M12 2c3 4.6 6.6 7.6 6.6 12.1a6.6 6.6 0 0 1-13.2 0C5.4 9.6 9 6.6 12 2z"/><circle cx="9.7" cy="14" r="1.2" fill="#fff"/><circle cx="14.3" cy="14" r="1.2" fill="#fff"/></svg></button>`;
  const $ = (q) => root.querySelector(q), me = $(".me"), canvas = $("canvas"), hit = $(".hit"), say = $(".say"), text = $(".say p"), acts = $(".acts"), call = $(".call");
  let gl; try { gl = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" }); } catch { return null; }
  document.body.append(host);

  const scene = new THREE.Scene(), eye = new THREE.PerspectiveCamera(22, 1, 0.1, 30), sun = new THREE.DirectionalLight("#fff2dc", 2.3), back = new THREE.DirectionalLight("#9a8bff", 1.2);
  sun.position.set(1.6, 3, 4); back.position.set(-2.5, 2, -2); scene.add(new THREE.HemisphereLight("#dfe8ff", "#8a7cc0", 1.5), sun, back); eye.position.set(0, 1.0, 5.4); eye.lookAt(0, 0.78, 0);
  let W = 0, H = 0, x = 0, goal = 0, side = site === "portfolio" ? 0 : 1, lift = 0, id = FRIENDS.includes(get(WHO)) ? get(WHO) : LEAD[site], m = null, face = 0.25, pose = {}, until = 0, last = 0, awake = performance.now(), raf = 0, trip = awake + 26000, shut = 0, line = 0, words = "", crouch = false;
  const gaze = { x: 0, y: 0 }, look = { x: 0, y: 0 }, small = () => innerWidth < 760, spot = (s) => (s ? innerWidth - W - 6 : 6);
  const names = () => ({ vi: NAME, en: NAME_EN, zh: NAME_ZH }[pageLang()]), ui = () => UI[pageLang()];
  const act = (p, ms = 2200) => { pose = p; until = performance.now() + ms; go(); };
  const place = () => { host.style.transform = `translate3d(${Math.round(x)}px,${-lift}px,0)`; };
  const size = () => { W = small() ? 88 : 128; H = small() ? 104 : 150; host.style.setProperty("--w", `${W}px`); host.style.setProperty("--h", `${H}px`); gl.setPixelRatio(Math.min(2, devicePixelRatio || 1)); gl.setSize(W, H, false); eye.aspect = W / H; eye.updateProjectionMatrix(); x = goal = spot(side); place(); go(); };
  // Stand on top of whatever bar or card the page keeps at the bottom of this corner.
  const floor = () => {
    let top = innerHeight; const at = goal + W / 2;
    for (const e of document.elementsFromPoint(at, innerHeight - 12).concat(document.elementsFromPoint(at, innerHeight - 60))) for (let n = e; n && n !== document.body && n !== host; n = n.parentElement) if (getComputedStyle(n).position === "fixed") { const r = n.getBoundingClientRect(); if (r.height < innerHeight * 0.5 && r.height > 8 && r.bottom > innerHeight - 90 && r.left <= at && r.right >= at) top = Math.min(top, r.top); break; }
    const next = Math.max(0, Math.round(innerHeight - top)); if (next !== lift) { lift = next; place(); }
  };
  // Never stand on something people may want to press: walk to the free side, or else crouch and only peek out.
  const busy = (s) => { const x0 = spot(s) + W * 0.2, y0 = innerHeight - lift; return [0, 0.5, 1].some((i) => [0.12, 0.38, 0.6].some((k) => document.elementsFromPoint(x0 + W * 0.6 * i, y0 - H * k).some((e) => !host.contains(e) && e !== host && e.closest("a,button,input,select,textarea,label,summary,[role=button],[role=tab]")))); };
  const manners = () => { if (Math.abs(goal - x) > 3 || !say.hidden) return; let shy = busy(side); if (shy && !busy(1 - side)) { shy = false; side = 1 - side; goal = spot(side); if (still) { x = goal; place(); } go(); } crouch = shy; if (!rested) me.classList.toggle("duck", crouch); };
  // Kính trong hay kính tối là theo màu nền trang ở đúng chỗ khung thoại hiện ra.
  const shade = () => { let dark = document.documentElement.classList.contains("dark"); const at = Math.max(20, Math.min(innerWidth - 20, x + (x > innerWidth / 2 ? -40 : 120))); for (let n = document.elementsFromPoint(at, innerHeight - lift - H - 50).find((e) => e !== host); n; n = n.parentElement) { const v = getComputedStyle(n).backgroundColor.match(/^rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)/); if (v && (v[4] === undefined || +v[4] > 0.6)) { dark = v[1] * 0.3 + v[2] * 0.59 + v[3] * 0.11 < 128; break; } } say.classList.toggle("dark", dark); call.classList.toggle("dark", dark); };
  const hush = () => { say.hidden = true; acts.hidden = true; me.classList.toggle("duck", crouch); hit.setAttribute("aria-expanded", "false"); clearTimeout(shut); };
  const speak = (line_, { menu = false, ms = Math.max(4200, spoken(line_) * 1000 + 1800) } = {}) => {
    const c = ui(); words = line_; text.textContent = line_; acts.hidden = !menu; hit.setAttribute("aria-expanded", String(menu)); acts.querySelectorAll("button").forEach((b) => { b.textContent = c[b.dataset.do]; });
    shade(); say.classList.toggle("right", x > innerWidth / 2); say.hidden = false; me.classList.remove("duck"); clearTimeout(shut); if (!menu) shut = setTimeout(hush, ms);
  };
  const cast = (who) => { m?.removeFromParent(); id = who; m = createFriend(id); scene.add(m); hit.setAttribute("aria-label", ui().talk(names()[id])); m.userData.ready.then(() => { if (!still) jump(m, 0.45); act({ gesture: "wave", mood: "joy" }, 2600); }).catch(() => {}); return m.userData.ready; };

  const draw = (now) => {
    raf = 0; if (document.hidden || host.hidden || me.hidden || !host.getClientRects().length) return;
    if (now - last < 31) { raf = requestAnimationFrame(draw); return; }
    const dt = Math.min(0.05, (now - last) / 1000 || 0.03), idle = now - awake; last = now;
    const gap = goal - x, walking = !still && Math.abs(gap) > 3; if (walking) { x += Math.sign(gap) * Math.min(Math.abs(gap), 95 * dt); place(); } me.classList.toggle("walk", walking);
    const nap = !still && idle > 40000 && !walking && say.hidden, next_ = walking ? { walk: 0.7 } : now < until ? pose : nap ? { mood: "asleep", pitch: 0.12 } : {};
    look.x += (gaze.x - look.x) * 0.16; look.y += (gaze.y - look.y) * 0.16; const turn = walking ? Math.sign(gap) * 1.15 : (x > innerWidth / 2 ? -0.2 : 0.2) + (nap ? 0 : look.x * 0.4); face += (turn - face) * (1 - Math.exp(-8 * dt)); if (m) m.rotation.y = still ? 0.2 : face;
    // Small steps keep the springs steady at thirty frames a second.
    if (m) for (let i = 0; i < 2; i += 1) perform(m, still ? 1 : now / 1000, dt / 2, { gaze: nap ? undefined : look, talk: say.hidden || !words ? null : words, ...next_ });
    gl.render(scene, eye);
    if (!still && !walking && now > trip && idle < 30000 && !small() && say.hidden) { trip = now + 45000 + Math.random() * 30000; if (!busy(1 - side)) { side = 1 - side; goal = spot(side); floor(); } }
    // Asleep or motionless: stop drawing until something happens.
    if (idle < 46000 || walking || now < until + 400 || (!still && !say.hidden)) { if (!still || now < until + 400) raf = requestAnimationFrame(draw); }
  };
  function go() { if (!raf) { last = performance.now() - 32; raf = requestAnimationFrame(draw); } }
  const stir = () => { const now = performance.now(); if (now - awake > 40000 && m) { kick(m, 3); act({ mood: "wow" }, 900); } awake = now; go(); };

  let rested = 0; const onScroll = () => { stir(); if (!small() || !acts.hidden) return; me.classList.add("duck"); clearTimeout(rested); rested = setTimeout(() => { rested = 0; me.classList.toggle("duck", crouch); manners(); }, 900); };
  addEventListener("pointermove", (e) => { const r = host.getBoundingClientRect(); gaze.x = Math.max(-1, Math.min(1, (e.clientX - r.left - W / 2) / 420)); gaze.y = Math.max(-1, Math.min(1, (r.bottom - H * 0.55 - e.clientY) / 320)); stir(); }, { passive: true });
  addEventListener("scroll", onScroll, { passive: true, capture: true }); addEventListener("keydown", stir); addEventListener("pointerdown", (e) => { stir(); if (!acts.hidden && !e.composedPath().includes(host)) hush(); }, { passive: true });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !acts.hidden) hush(); }); addEventListener("resize", size); document.addEventListener("visibilitychange", () => !document.hidden && go());
  // The keyboard is up on a phone: leave the room to the person typing.
  addEventListener("focusin", (e) => { if (small() && e.target.matches?.("input,textarea,select,[contenteditable]")) host.hidden = true; }); addEventListener("focusout", () => { host.hidden = false; go(); });
  setInterval(() => { if (!document.hidden && performance.now() - awake < 5000) { floor(); manners(); } }, 1500);

  hit.addEventListener("click", () => { if (!acts.hidden) { hush(); return; } if (m && !still) jump(m, 0.4); act({ gesture: ["wave", "cheer", "point", "shrug"][line % 4], mood: FEELINGS[(line * 7 + 2) % FEELINGS.length] }, 2600); const list = SAY[site][pageLang()]; speak(list[line++ % list.length], { menu: true }); });
  acts.addEventListener("click", ({ target }) => {
    const job = target.dataset?.do; if (!job) return; if (job === "swap") { const next = FRIENDS[(FRIENDS.indexOf(id) + 1) % FRIENDS.length]; set(WHO, next); cast(next); speak(ui().me(names()[next]), { menu: true }); }
    if (job === "film") { hush(); playFilm(site).then(() => act({ gesture: "cheer", mood: "joy" })); }
    if (job === "rest") { act({ gesture: "wave", mood: "calm" }, 1800); speak(ui().bye); setTimeout(() => { hush(); set(REST, "1"); away(true); call.focus({ preventScroll: true }); }, 1700); }
  });
  const away = (gone) => { me.hidden = gone; call.hidden = !gone; shade(); call.setAttribute("aria-label", ui().call); if (gone) { lift = 0; x = goal = 0; place(); } else go(); };
  call.addEventListener("click", () => { set(REST, ""); x = goal = spot(side); place(); floor(); away(false); if (!m) cast(id); act({ gesture: "wave", mood: "joy" }, 2600); speak(ui().me(names()[id])); hit.focus({ preventScroll: true }); });

  size(); floor(); manners(); if (get(REST)) away(true); else cast(id).then(() => { if (greet) setTimeout(() => speak(ui().me(names()[id])), 700); }).catch(() => { host.hidden = true; });
  // For the page: react to what the person does, e.g. hugoBuddy.cheer("Đẹp quá!").
  return { act, cheer: (words) => { if (me.hidden) return; stir(); if (m && !still) jump(m, 0.5); act({ gesture: "cheer", mood: "joy" }, 2400); if (words) speak(words, { ms: 3200 }); } };
}
