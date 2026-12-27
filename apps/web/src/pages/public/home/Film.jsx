// Phim cuộn: một ngày trong hẻm. Cuộn tới đâu, máy quay đi tới đó. Vẽ bằng SVG và transform, không có tệp phim nào.
// Đơn vị "u" = 1/900 chiều cao màn hình, nên cảnh vừa cả điện thoại dọc lẫn màn hình ngang.
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowRight, MapPin, MessageCircle, TreePine } from "lucide-react";
import { christmasOpen } from "../../../data/season";
import "./film.css";

const SHOP = 900, FLAT = 1560;
/** Nhà hàng xóm: [x, rộng, cao, màu tường, màu cửa]. Quán ở 720–1080, chung cư ở 1330–1790. */
const HOUSES = [
  [-1100, 260, 390, "#86b3cf", "#2f5d73"], [-840, 220, 470, "#e79a86", "#7c3b32"], [-620, 300, 340, "#efe2c4", "#6b7d4b"], [-320, 240, 500, "#8cc7b1", "#24594a"], [-80, 280, 380, "#f2c14e", "#8a4b1f"], [200, 250, 450, "#d9785f", "#5c2a25"], [450, 262, 350, "#b9cfd6", "#35617a"],
  [1088, 234, 400, "#e9a5a0", "#73343d"], [1798, 250, 360, "#f2c14e", "#7a4a1c"], [2048, 230, 460, "#7fb7c9", "#27546a"], [2278, 290, 380, "#efe2c4", "#8a3b32"], [2568, 240, 480, "#8cc7b1", "#24594a"], [2808, 280, 350, "#d9785f", "#5c2a25"], [3088, 260, 440, "#b9cfd6", "#35617a"],
];
const ROOMS = Array.from({ length: 12 }, (_, i) => [1364 + (i % 4) * 104, 352 + Math.floor(i / 4) * 116]);
const u = (n) => `calc(${n} * var(--u))`;
const box = (x, y, w, h) => ({ left: u(x), top: u(y), width: u(w), height: u(h) });

function House({ x, w, h, wall, door, i }) {
  const top = 810 - h, n = w > 255 ? 3 : 2, gap = w / n;
  return <svg className="fm-abs" style={box(x, top - 60, w, h + 60)} viewBox={`0 0 ${w} ${h + 60}`} aria-hidden="true">
    {i % 3 === 0 && <><path d={`M${w * .58} 60V26h52v34`} fill="#8a93a5" /><rect x={w * .56} y="8" width="62" height="24" rx="10" fill="#b9c1cf" /></>}
    {i % 3 === 1 && <path d={`M${w * .3} 60V12m-18 8h36m-28 12h20`} stroke="#4b4f63" strokeWidth="4" fill="none" />}
    <rect y="60" width={w} height={h} fill={wall} /><rect y="60" width={w} height="16" fill="#0002" /><rect x={w - 14} y="60" width="14" height={h} fill="#0001" />
    {h > 420 && <g>{Array.from({ length: n }, (_, k) => <rect key={k} x={k * gap + gap / 2 - 26} y={h - 356} width="52" height="66" rx="4" fill={door} />)}</g>}
    {Array.from({ length: n }, (_, k) => <g key={k}><rect x={k * gap + gap / 2 - 26} y={h - 236} width="52" height="80" rx="4" fill={door} /><path d={`M${k * gap + gap / 2} ${h - 236}v80`} stroke="#fff3" strokeWidth="3" /></g>)}
    <path d={`M10 ${h - 150}h${w - 20}M10 ${h - 176}h${w - 20}` + Array.from({ length: Math.floor((w - 20) / 16) + 1 }, (_, k) => `M${10 + k * 16} ${h - 176}v26`).join("")} stroke="#3b3f55" strokeWidth="4" />
    <g fill="#3f7d58"><circle cx="34" cy={h - 184} r="13" /><circle cx="52" cy={h - 188} r="16" /><circle cx={w - 44} cy={h - 184} r="14" /></g>
    <rect x="18" y={h - 102} width={w - 36} height="162" fill="#59607a" /><path d={Array.from({ length: 11 }, (_, k) => `M18 ${h - 90 + k * 14}h${w - 36}`).join("")} stroke="#0002" strokeWidth="3" />
    <path d={`M6 ${h - 104}h${w - 12}l12 34H-6z`} fill={i % 2 ? "#c4573c" : "#2f7d74"} />
  </svg>;
}

/** Diễn viên là 12 mascot chính thức, kết xuất từ mô hình 3D trong /mascots thành một tấm 6 cột (ô 240×264). Không vẽ nhân vật nào khác. */
const Cast = ({ n, ...at }) => <svg {...at} viewBox={`${(n % 6) * 240} ${Math.floor(n / 6) * 264} 240 264`} aria-hidden="true"><image href="/home-cast.webp" width="1440" height="1056" /></svg>;

/** Quán của khách. `open` chỉ dùng cho hình nhỏ trong điện thoại, nơi cửa luôn mở. */
const Shop = ({ open }) => <svg viewBox="0 0 360 430" aria-hidden="true">
  <rect y="20" width="360" height="410" fill="#f7e3b5" /><rect y="8" width="360" height="22" rx="4" fill="#c4573c" />
  {[52, 206].map((x) => <g key={x}><rect x={x} y="52" width="102" height="76" rx="4" fill="#2f7d74" /><path d={`M${x + 51} 52v76M${x + 8} 66h36m-36 14h36m-36 14h36m-36 14h36m14-42h36m-36 14h36m-36 14h36m-36 14h36`} stroke="#8fd0c2" strokeWidth="4" /></g>)}
  <rect x="24" y="236" width="312" height="194" fill="#3a2a2a" /><rect x="24" y="236" width="312" height="194" fill="#ffce7a" opacity=".85" />
  <path d="M40 270h130M40 310h130" stroke="#7a4a2a" strokeWidth="7" /><g fill="#c4573c"><rect x="50" y="244" width="18" height="24" rx="3" /><rect x="102" y="284" width="20" height="24" rx="3" /></g><g fill="#2f7d74"><rect x="76" y="248" width="16" height="20" rx="3" /><rect x="134" y="282" width="16" height="26" rx="3" /></g><g fill="#fff4dc"><rect x="108" y="250" width="28" height="18" rx="3" /><circle cx="70" cy="298" r="11" /></g>
  <path d="M196 236v34M262 236v34" stroke="#3a2a2a" strokeWidth="4" /><path d="M176 286q20-34 40 0zM242 286q20-34 40 0z" fill="#fff4dc" />
  <Cast n={12} x="162" y="234" width="146" height="160" />
  <rect x="150" y="372" width="180" height="58" fill="#9c5a34" /><rect x="142" y="364" width="196" height="12" rx="3" fill="#6b3b20" />
  {open && <path d="M0 150h360v70H0z" fill="#b72a39" />}
</svg>;

/** Nhân Mã lái, Bạch Dương ngồi sau. */
const Bike = () => <svg viewBox="0 0 280 250" aria-hidden="true"><Cast n={14} x="6" y="16" width="146" height="160" /><Cast n={13} x="92" y="28" width="146" height="160" /><g fill="none" stroke="#1d2036" strokeWidth="11"><circle cx="66" cy="218" r="23" fill="#c9cfdd" /><circle cx="226" cy="218" r="23" fill="#c9cfdd" /></g><path d="M22 176q2-22 26-22h84q12 0 14 14l3 18h36q8 0 10-9l13-66q2-9 11-8t8 10l-11 72q-4 25-28 25h-88a37 37 0 0 0-72 0H34q-15 0-12-34z" fill="#f4b63c" /><path d="M30 158q0-12 14-12h84q12 0 14 12z" fill="#7a3b2c" /><path d="M192 218a35 35 0 0 1 66-12l-12 5a24 24 0 0 0-42 7z" fill="#f4b63c" /><path d="M226 110l-24-8" stroke="#1d2036" strokeWidth="8" strokeLinecap="round" /><circle cx="236" cy="122" r="8" fill="#fff2c2" /></svg>;

/** Nội suy theo mốc [vị trí, giá trị], có vào chậm ra chậm giữa hai mốc. */
export function key(p, stops) {
  if (p <= stops[0][0]) return stops[0][1];
  for (let i = 1; i < stops.length; i += 1) if (p < stops[i][0]) { const [a, x] = stops[i - 1], [b, y] = stops[i], t = (p - a) / (b - a); return x + (y - x) * t * t * (3 - 2 * t); }
  return stops[stops.length - 1][1];
}
/** Đèn Giáng Sinh trên dây điện: nét đứt dài 0, đầu tròn, nên mỗi "nét" là một bóng. */
const WIRE = "M-200 130Q400 230 780 122T1700 122T2400 126T3300 122T4600 126";
/** Khách ghé quán lúc chiều tối: [ô đầu trong tấm hình, từ x, tới x, từ lúc, tới lúc]. Mỗi bạn có hai nhịp bước. */
const WALKERS = [[16, 1530, 1130, .57, .82], [18, 340, 545, .59, .84], [20, 1530, 1236, .64, .88]];
/** Ai đã xuống đường thì không còn ở cửa sổ nữa: [căn, lúc rời nhà]. Căn 0 là của chủ quán, đang ở quán. */
const OUT = { 2: .82, 3: .62, 5: .55, 6: .57, 10: .57, 11: .57 };
/** Lúc mỗi lời thoại hiện ra và biến đi. */
const CUES = [[-1, -.5, .11, .17], [.17, .22, .32, .37], [.38, .43, .52, .57], [.58, .64, .76, .81], [.85, .91, 2, 3]];

export default function Film({ h }) {
  const f = h.film, xmas = christmasOpen(), root = useRef(null), [name, setName] = useState(""), [mine, setMine] = useState(false);
  const shown = name.trim() || f.names[0], size = Math.min(52, 322 / ([...shown].reduce((n, ch) => n + (ch.charCodeAt(0) > 0x2e80 ? 1.05 : .73), 0)));

  // Tự viết thử vài cái tên cho khách xem, tới khi khách chạm vào bảng hiệu.
  useEffect(() => {
    if (mine) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { const once = setTimeout(() => setName(f.names[0]), 0); return () => clearTimeout(once); }
    let i = 0, n = 0; const timer = setInterval(() => { if (window.scrollY > 80) { setName(f.names[i]); n = f.names[i].length; return; } n += 1; if (n > f.names[i].length + 24) { i = (i + 1) % f.names.length; n = 1; } setName(f.names[i].slice(0, n)); }, 110);
    return () => clearInterval(timer);
  }, [mine, f]);

  useEffect(() => {
    const el = root.current, stage = el.firstElementChild, $ = (x) => [...stage.querySelectorAll(x)], still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const [far, street, lit, night, rain, sun, stars, shutter, glow, phone, inner, bike, cat, friends] = ["far", "street", "lit", "night", "rain", "sun", "stars", "shutter", "glow", "phone", "inner", "bike", "cat", "friends"].map((x) => $(`.fm-${x}`)[0]);
    const skies = $(".fm-sky"), lines = $(".fm-line"), rooms = $(".fm-room"), windows = $(".fm-window"), walkers = $(".fm-walker"), homes = $(".fm-home");
    let now = -1, raf = 0, W = 0, H = 0, tall = 0, unit = 1;
    const fade = (node, o) => { node.style.opacity = o; node.style.visibility = o < .01 ? "hidden" : "visible"; };
    const draw = (p) => {
      const narrow = W / unit < 900;
      const cx = still ? SHOP : key(p, [[.3, SHOP], [.46, FLAT], [.74, FLAT], [.9, narrow ? 930 : 1080]]), zoom = still ? 1 : key(p, [[0, narrow ? 1.04 : 1.12], [.2, 1], [.74, 1], [.92, narrow ? .66 : .74]]);
      const move = `translate3d(${W / 2 - cx * unit * zoom}px,0,0) scale(${zoom})`;
      street.style.transform = move; lit.style.transform = move;
      far.style.transform = `translate3d(${-cx * unit * .16}px,0,0) scale(${1 + (zoom - 1) * .35})`;
      sun.style.transform = `translate3d(${key(p, [[0, W * .16], [.4, W * .74]])}px,${key(p, [[0, H * .5], [.22, H * .2], [.4, H * .1]])}px,0)`; fade(sun, key(p, [[.32, 1], [.4, 0]]));
      // bình minh, ban ngày, mưa, chiều tà, đêm
      [1, key(p, [[.12, 0], [.24, 1]]), key(p, [[.36, 0], [.44, 1]]), key(p, [[.55, 0], [.64, 1]]), key(p, [[.76, 0], [.88, 1]])].forEach((o, i) => fade(skies[i], o));
      fade(night, key(p, [[0, .1], [.12, 0], [.36, 0], [.44, .34], [.56, .34], [.66, .36], [.88, .56]])); fade(stars, key(p, [[.78, 0], [.9, 1]]));
      fade(rain, still ? 0 : key(p, [[.37, 0], [.43, 1], [.53, 1], [.58, 0]]));
      shutter.style.transform = `scaleY(${key(p, [[.17, 1], [.3, .06], [.8, .06], [.92, 1]])})`; fade(glow, key(p, [[.56, 0], [.66, 1], [.8, 1], [.9, .25]]));
      rooms.forEach((node, i) => fade(node, key(p, [[.36 + ((i * 5) % 12) * .009, 0], [.4 + ((i * 5) % 12) * .009, 1]]))); windows.forEach((node, i) => fade(node, key(p, [[.6 + (i % 7) * .03, 0], [.64 + (i % 7) * .03, 1]])));
      const rise = key(p, [[.57, 0], [.67, 1]]), away = key(p, [[.8, 0], [.91, 1]]);
      phone.style.transform = `translate3d(calc(-50% + ${(SHOP - cx) * unit * zoom * away}px),${(1 - rise) * H * .9 + away * (171 - 210 * zoom) * unit}px,0) scale(${1 - away * .76}) rotate(${(1 - rise) * 9}deg)`; fade(phone, rise);
      inner.style.transform = `translate3d(0,${key(p, [[.68, 0], [.78, -34]])}%,0)`;
      bike.style.transform = `translate3d(${key(p, [[.14, 0], [.4, 2700]]) * unit}px,0,0)`; fade(bike, key(p, [[.38, 1], [.4, 0]])); fade(cat, key(p, [[.82, 0], [.86, 1]])); fade(friends, key(p, [[.33, 1], [.36, 0], [.57, 0], [.6, 1]]));
      homes.forEach((node, i) => { const at = OUT[i + 1]; if (at) fade(node, key(p, [[at - .02, 1], [at, 0]])); });
      walkers.forEach((node, i) => { const [, from, to, a, b] = WALKERS[i], x = key(p, [[a, from], [b, to]]), hop = Math.floor(Math.abs(x - from) / 30) % 2; node.style.transform = `translate3d(${x * unit}px,${hop * -3 * unit}px,0)`; fade(node, key(p, [[a - .03, 0], [a, 1]])); node.firstChild.style.opacity = hop ? 0 : 1; node.lastChild.style.opacity = hop; });
      lines.forEach((node, i) => { const [a, b, c, d] = CUES[i], o = Math.min(key(p, [[a, 0], [b, 1]]), key(p, [[c, 1], [d, 0]])); fade(node, o); node.style.transform = `translate3d(0,${still ? 0 : (key(p, [[a, 34], [b, 0]]) - key(p, [[c, 0], [d, 34]]))}px,0)`; });
    };
    const want = () => Math.min(1, Math.max(0, -el.getBoundingClientRect().top / tall));
    const tick = () => { const to = want(), gap = to - now; now = still || now < 0 || Math.abs(gap) < .0004 ? to : now + gap * .16; draw(now); raf = now === to ? 0 : requestAnimationFrame(tick); };
    const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const measure = () => { W = stage.clientWidth; H = stage.clientHeight; unit = H / 900; tall = Math.max(1, el.offsetHeight - H); stage.style.setProperty("--u", `${unit}px`); wake(); };
    const size = new ResizeObserver(measure); size.observe(stage); measure();
    // Ra khỏi phim thì mọi chuyển động nền cũng nghỉ.
    const seen = new IntersectionObserver(([x]) => { stage.toggleAttribute("data-off", !x.isIntersecting); }); seen.observe(el);
    window.addEventListener("scroll", wake, { passive: true });
    return () => { cancelAnimationFrame(raf); size.disconnect(); seen.disconnect(); window.removeEventListener("scroll", wake); };
  }, []);

  return <header ref={root} className="fm"><div className="fm-stage">
    {["dawn", "day", "wet", "dusk", "dark"].map((x) => <i key={x} className={`fm-sky is-${x}`} />)}<i className="fm-stars" /><i className="fm-sun" />
    <svg className="fm-far" viewBox="0 0 2600 420" preserveAspectRatio="none" aria-hidden="true"><path d="M0 420V260h90v-60h70v90h60V170h90v110h80v-70h60v60h110V120h50V60h36v60h44v150h90v-70h80v100h70V190h100v80h70V90h60V20h20v70h50v190h110v-90h70v70h90V160h80v130h90v-80h70v60h100V130h90v150h80v-60h70v80h110V190h90v90h80V150h70v270z" /></svg>
    <div className="fm-street">
      {HOUSES.map(([x, w, tallness, wall, door], i) => <House key={x} x={x} w={w} h={tallness} wall={wall} door={door} i={i} />)}
      <svg className="fm-abs" style={box(1330, 320, 460, 490)} viewBox="0 0 460 490" aria-hidden="true"><path d="M0 0h460v490H0z" fill="#c9b79c" /><path d="M0 0h460v14H0z" fill="#8d7a60" />{[136, 252, 368].map((y) => <path key={y} d={`M0 ${y}h460v9H0z`} fill="#a8957a" />)}{ROOMS.map(([x, y]) => <rect key={`${x}${y}`} x={x - 1330} y={y - 320} width="80" height="84" rx="4" fill="#46506b" />)}<path d="M180 400h100v90H180z" fill="#5c4a3a" /><path d="M30 400h110v90H30zM320 400h110v90H320z" fill="#59607a" /></svg>
      <div className="fm-abs" style={box(720, 380, 360, 430)}><Shop /><div className="fm-shutter" /></div>
      <svg className="fm-abs" style={box(-1100, 250, 4460, 650)} viewBox="0 0 4460 650" aria-hidden="true"><g fill="none" stroke="#23263d" strokeWidth="3.5">{[0, 14, 30].map((d) => <path key={d} d={`M-200 ${100 + d}Q400 ${200 + d} 780 ${92 + d}T1700 ${92 + d}T2400 ${96 + d}T3300 ${92 + d}T4600 ${96 + d}`} />)}</g>{[780, 2210, 3300].map((x) => <g key={x} fill="#5b5e73"><path d={`M${x - 8} 60h16v520h-16z`} /><path d={`M${x - 44} 86h88v10h-88z`} /><circle cx={x + 24} cy="140" r="17" fill="none" stroke="#23263d" strokeWidth="6" /></g>)}<path d="M0 560h4460v18H0z" fill="#b8b2a8" /><path d="M0 578h4460v72H0z" fill="#4a4d62" /><path d="M0 612h4460" stroke="#8b8ea3" strokeWidth="5" strokeDasharray="70 60" /></svg>
      <div className="fm-abs fm-friends" style={box(0, 706, 1, 1)}><Cast n={23} className="fm-abs" style={box(652, 0, 134, 147)} /><Cast n={22} className="fm-abs" style={box(1008, 0, 134, 147)} /></div>
      {WALKERS.map(([n]) => <div key={n} className="fm-abs fm-walker" style={box(0, 710, 134, 147)}><Cast n={n} className="fm-abs" /><Cast n={n + 1} className="fm-abs" /></div>)}
      <div className="fm-abs fm-bike" style={box(40, 656, 230, 205)}><Bike /></div>
    </div>
    <i className="fm-night" />
    <div className="fm-lit">
      {xmas && <svg className="fm-abs fm-bulbs" style={box(-1100, 256, 4460, 650)} viewBox="0 0 4460 650" aria-hidden="true">{["#ffd34d", "#ff5a5f", "#5fe0a0", "#6fc3ff"].map((color, i) => <path key={color} d={WIRE} fill="none" stroke={color} strokeWidth="15" strokeLinecap="round" strokeDasharray="0 176" strokeDashoffset={-44 * i} />)}</svg>}
      {HOUSES.map(([x, w, tallness], i) => <i key={x} className="fm-abs fm-window" style={box(x + (w > 255 ? w / 6 : w / 4) - 26 + (i % 2 ? (w > 255 ? w / 3 : w / 2) : 0), tallness > 420 && i % 3 ? 394 : 514, 52, tallness > 420 && i % 3 ? 66 : 80)} />)}
      {ROOMS.map(([x, y], i) => <svg key={i} className="fm-abs fm-room" style={box(x, y, 80, 84)} viewBox="0 0 80 84" aria-hidden="true"><rect width="80" height="84" rx="4" fill={i % 3 ? "#ffd58a" : "#ffe7b8"} /><path d="M2 84v-9q0-3 3-3h8q3 0 3 3v9z" fill="#c4573c" /><circle cx="9" cy="65" r="8" fill="#3f7d58" />{i > 0 && <g className="fm-home"><Cast n={i} x="-3" y="-6" width="92" height="101" /><g transform="rotate(-10 20 66)"><rect x="13" y="55" width="13" height="21" rx="2.5" fill="#1d2036" /><rect x="14.5" y="57" width="10" height="17" rx="1.5" fill="#dff4ff" /></g></g>}</svg>)}
      <i className="fm-abs fm-glow" style={box(640, 560, 520, 330)} />
      <div className="fm-abs fm-sign" style={box(708, 522, 384, 84)}><input value={name} maxLength={22} aria-label={f.sign} autoComplete="off" spellCheck={false} enterKeyHint="done" style={{ "--size": u(size) }} onFocus={() => { if (!mine) { setMine(true); setName(""); } }} onChange={(e) => { setMine(true); setName(e.target.value); }} onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }} placeholder={f.sign} /></div>
      <div className="fm-abs fm-cat" style={box(742, 282, 120, 132)}><Cast n={15} /></div>
    </div>
    <i className="fm-rain" />
    <div className="fm-phone" aria-hidden="true"><div><div className="fm-inner" translate="no"><small>{f.page[0]}</small><b>{shown}</b><div className="fm-mini"><Shop open /></div><p><MapPin size={16} />{f.page[1]}</p><span>{f.page[2]}</span><span className="is-soft"><MessageCircle size={15} />{f.page[3]}</span><strong>{f.page[4]}</strong><div className="fm-menu"><i /><i /><i /><i /></div></div></div></div>
    <div className="fm-line is-first"><h1>{h.h1.map((x) => <span key={x}>{x} </span>)}</h1><p>{h.lede}</p>{xmas && <Link className="fm-xmas" to="/christmas"><TreePine size={19} aria-hidden="true" />{h.season[0]}<ArrowRight size={17} aria-hidden="true" /></Link>}</div>
    {f.scenes.map(([time, big, small], i) => <div key={time} className={`fm-line is-${i}`}><time>{time}</time><h2>{big}</h2><p>{small}</p>{i === 3 && <div className="fm-go"><Link to="/#contact">{h.talk}</Link><Link to="/#web">{h.see}</Link>{xmas && <Link className="fm-xmas" to="/christmas"><TreePine size={19} aria-hidden="true" />{h.season[1]}</Link>}</div>}</div>)}
    <ArrowDown className="fm-down" size={26} aria-hidden="true" />
  </div></header>;
}
