// The opening film: plays by itself on the first visit, can be skipped from the first second, comes back from the friend's menu.
const SEEN = "hugo-film-seen", T = {
  vi: { skip: "Bỏ qua", on: "Bật tiếng", off: "Tắt tiếng", name: "Phim mở đầu", by: "Giọng đọc" },
  en: { skip: "Skip", on: "Sound on", off: "Mute", name: "Opening film", by: "Voices" },
  zh: { skip: "跳过", on: "打开声音", off: "静音", name: "开场短片", by: "配音" },
};
// [from, to, line]; the voices are Vietnamese, every language gets its own subtitles.
const STORY = [
  [1.0, 4.9, { vi: "Ngày xưa… trên trời có mười hai chòm sao.", en: "Once upon a time, there were twelve constellations.", zh: "很久以前，天上有十二个星座。" }],
  [5.4, 8.8, { vi: "Gần nhau lắm… mà chưa một lần gặp mặt.", en: "So close together… yet they had never met.", zh: "离得那么近……却从未见过面。" }],
  [11.2, 15.3, { vi: "Ơ… sáng rồi hả? Mọi người ơi, ra coi nè!", en: "Oh… is it morning? Everyone, come and look!", zh: "咦……天亮了吗？大家快来看！" }],
  [15.6, 17.9, { vi: "Khoan! Khoan! Đợi tui với!", en: "Wait! Wait! Wait for me!", zh: "等等！等等！等等我！" }],
  [19.2, 20.4, { vi: "Oa!", en: "Whoa!", zh: "哇！" }],
  [20.8, 22.6, { vi: "Tui mang chìa khoá nè!", en: "I brought the keys!", zh: "我带了钥匙！" }],
  [22.9, 24.5, { vi: "Mình có nước mát nè!", en: "I've got cool water!", zh: "我带了清凉的水！" }],
  [24.8, 27.0, { vi: "Còn mình có một cuốn sách!", en: "And I've got a book!", zh: "我呢，有一本书！" }],
  [27.8, 30.5, { vi: "Ưm… ngủ thêm chút nữa đi mà…", en: "Mmm… just a little more sleep…", zh: "嗯……再睡一会儿嘛……" }],
  [30.5, 32.4, { vi: "Nhìn nè! Đẹp trai chưa?", en: "Look at me! Handsome, right?", zh: "看我！帅不帅？" }],
  [32.4, 33.7, { vi: "Cảm động quá à!", en: "I'm so touched!", zh: "太感动了！" }],
  [33.7, 36.1, { vi: "Hề hề hề… tui có cái này hay lắm!", en: "Heh heh heh… I've got something good!", zh: "嘿嘿嘿……我有个好东西！" }],
  [36.1, 37.4, { vi: "Ủa? Trái hay phải ta?", en: "Huh? Left or right?", zh: "咦？左边还是右边？" }],
  [37.4, 39.0, { vi: "Trễ năm phút rồi đó nha!", en: "You're five minutes late!", zh: "迟到五分钟了哦！" }],
  [39.0, 40.2, { vi: "Dễ thương quá đi!", en: "How adorable!", zh: "太可爱啦！" }],
  [40.2, 41.6, { vi: "Bay thôi!", en: "Let's fly!", zh: "飞吧！" }],
  [42.8, 44.8, { vi: "Mỗi người một chút sáng.", en: "Each of them, a little light.", zh: "每个人都有一点光。" }],
  [45.0, 48.4, { vi: "Đứng cạnh nhau… là thành cả bầu trời.", en: "Side by side… a whole sky.", zh: "站在一起……就是整片天空。" }],
];
const ENDING = {
  studio: { vi: "Chào mừng bạn đến Hugo Studio! Từ giờ, tụi mình đi cùng bạn nha!", en: "Welcome to Hugo Studio! From now on, we go with you!", zh: "欢迎来到 Hugo Studio！从现在起，我们陪着你！" },
  lab: { vi: "Đây là Hugo Lab! Có gì hay, tụi mình chia sẻ với bạn hết!", en: "This is Hugo Lab! Anything good we find, we share with you!", zh: "这里是 Hugo Lab！有什么好东西，我们都和你分享！" },
  qr: { vi: "Đây là QR Hugo! Bạn đưa đường link, phần đẹp để tụi mình lo!", en: "This is QR Hugo! You bring the link, we make it pretty!", zh: "这里是 QR Hugo！你给链接，好看交给我们！" },
  portfolio: { vi: "Đây là nhà của Hugo! Vào chơi đi, tụi mình dẫn đường cho!", en: "This is Hugo's place! Come in, we'll show you around!", zh: "这里是 Hugo 的家！进来玩吧，我们带路！" },
};
const CSS = `:host{all:initial}dialog{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;overflow:hidden;background:#0a0f2e;color:#fff;font:600 16px/1.4 ui-rounded,"SF Pro Rounded",system-ui,sans-serif;transition:opacity .6s}dialog.out{opacity:0}dialog::backdrop{background:#0a0f2e}
video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.end{position:absolute;inset:auto 0 0;height:38%;background:linear-gradient(transparent,rgb(6 9 30/.72));pointer-events:none}
p{position:absolute;left:50%;bottom:calc(max(20px,env(safe-area-inset-bottom)) + 72px);width:min(720px,88vw);margin:0;translate:-50% 0;text-align:center;font-size:clamp(18px,2.4vw,26px);text-wrap:balance;text-shadow:0 2px 12px rgb(0 0 0/.65)}
.row{position:absolute;right:max(16px,env(safe-area-inset-right));left:max(16px,env(safe-area-inset-left));bottom:max(20px,env(safe-area-inset-bottom));display:flex;justify-content:space-between;gap:12px}
small{position:absolute;top:max(14px,env(safe-area-inset-top));right:max(18px,env(safe-area-inset-right));font-size:13px;opacity:.75;text-shadow:0 1px 6px rgb(0 0 0/.7)}
button{min-height:48px;padding:0 22px;border:0;border-radius:999px;background:rgb(10 15 46/.62);color:#fff;font:inherit;cursor:pointer}button:hover{background:rgb(10 15 46/.85)}button:focus-visible{outline:3px solid #ffd479;outline-offset:2px}button.call{background:#ffd479;color:#1b1440}
i{position:absolute;inset:auto 0 0;height:3px;background:#ffd479;transform-origin:0 0;transform:scaleX(0)}`;

export const pageLang = () => { const l = (document.documentElement.lang || navigator.language || "vi").slice(0, 2).toLowerCase(); return T[l] ? l : "en"; };
const seen = () => { try { return localStorage.getItem(SEEN) === "1"; } catch { return true; } };   // storage blocked: never nag
const remember = () => { try { localStorage.setItem(SEEN, "1"); } catch { /* storage blocked */ } };

/** Should the film open by itself now? Not for people who asked for less motion or less data. */
export function filmWanted() {
  const net = navigator.connection; return !seen() && !navigator.webdriver && !matchMedia("(prefers-reduced-motion: reduce)").matches && !net?.saveData && !/2g|3g/.test(net?.effectiveType || "");
}

let playing = null;
export function playFilm(site) {
  playing ||= new Promise((done) => {
    const lang = pageLang(), t = T[lang], lines = [...STORY, [50.9, 56.2, ENDING[site]]], back = document.activeElement;
    const host = document.createElement("div"), root = host.attachShadow({ mode: "open" }), shape = innerHeight > innerWidth ? "tall" : "wide";
    root.innerHTML = `<style>${CSS}</style><dialog aria-label="${t.name} · elevenlabs.io"><video playsinline preload="auto" poster="/mascots/film-${shape}.jpg" src="/mascots/film-${shape}.mp4"></video><div class="end"></div><small>${t.by}: elevenlabs.io</small><p aria-live="off"></p><div class="row"><button type="button" class="sound"></button><button type="button" class="skip" autofocus>${t.skip}</button></div><i></i></dialog>`;
    document.body.append(host);
    ["pointerdown", "pointerup", "click", "keydown"].forEach((k) => host.addEventListener(k, (e) => e.stopPropagation()));   // the page behind must not start its own music
    const box = root.querySelector("dialog"), film = root.querySelector("video"), words = root.querySelector("p"), sound = root.querySelector(".sound"), bar = root.querySelector("i"); let over = false, raf = 0;
    const label = () => { sound.textContent = film.muted ? t.on : t.off; sound.classList.toggle("call", film.muted); };
    const finish = (watched = true) => {
      if (over) return; over = true; if (watched) remember(); cancelAnimationFrame(raf); clearTimeout(slow); box.classList.add("out"); film.pause();
      setTimeout(() => { box.close(); film.removeAttribute("src"); film.load(); host.remove(); document.documentElement.style.overflow = ""; playing = null; back?.focus?.({ preventScroll: true }); done(); }, 600);
    };
    const tick = () => { raf = requestAnimationFrame(tick); const at = film.currentTime, line = lines.find(([a, b]) => at >= a && at < b)?.[2][lang] || ""; if (words.textContent !== line) words.textContent = line; bar.style.transform = `scaleX(${at / (film.duration || 58.5)})`; };
    // Nothing on screen after eight seconds: let people in, and try again another day.
    const slow = setTimeout(() => finish(false), 8000);
    film.addEventListener("playing", () => clearTimeout(slow)); film.addEventListener("ended", () => finish()); film.addEventListener("error", () => finish(false));
    root.querySelector(".skip").addEventListener("click", () => finish()); box.addEventListener("cancel", (e) => { e.preventDefault(); finish(); });
    sound.addEventListener("click", () => { film.muted = !film.muted; if (!film.muted && film.currentTime < 9) film.currentTime = 0; film.play().catch(() => {}); label(); });
    document.documentElement.style.overflow = "hidden"; box.showModal(); film.volume = 0.9; label(); tick();
    // Browsers only allow sound after a touch: start silent there and offer the sound button.
    film.play().catch((e) => { if (e.name !== "NotAllowedError") return; film.muted = true; label(); film.play().catch(() => finish(false)); });
  });
  return playing;
}
