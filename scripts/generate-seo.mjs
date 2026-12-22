/**
 * Post-build SEO generator.
 *
 * Crawlers that do not execute JavaScript (Bing, Facebook/Zalo link preview,
 * GPTBot, PerplexityBot, ClaudeBot) only ever see dist/index.html, whose #root
 * contains nothing but the splash spinner. This writes a real static HTML file
 * per public route so those crawlers get a title, a description and actual
 * body copy. React's createRoot() wipes the static block on mount, so the
 * interactive app is unchanged.
 *
 * All copy comes from apps/web/src/i18n/locales/vi/translation.json — the author's own
 * strings (trang chủ lấy từ village/copy.js, cùng nguồn với bản đọc thường).
 *
 * Trang công khai chỉ GIỚI THIỆU (22/12/2026): không giá, không Offer trong
 * schema, không đặt mua. Đừng thêm lại khi chưa khai báo Bộ Công Thương.
 *
 * Outputs: dist/<route>/index.html, dist/sitemap.xml, dist/llms.txt
 */
import fs from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FREE_TOOLS } from "../apps/web/src/data/freeTools.js";
import { COPY as VILLAGE } from "../apps/web/src/pages/public/village/copy.js";
import { servicePackages } from "../apps/web/src/data/servicePackages.js";
import { projects } from "../apps/web/src/data/projects.js";
import { profileSkills, skillsCopy } from "../apps/web/src/data/profileSkills.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const isPortfolio = process.env.SITE_TARGET === "portfolio";
const DIST = path.join(ROOT, isPortfolio ? "apps/web/dist-portfolio" : "apps/web/dist");
const ORIGIN = isPortfolio ? "https://portfolio.hugowishpax.studio" : "https://www.hugowishpax.studio";

/** Ba gói kèm phạm vi: thời gian · số trang · bảo hành. */
const planList = (tr) =>
  servicePackages.map((pkg) => ({
    slug: pkg.slug,
    name: `${pkg.name} — ${tr.servicePkg.items[pkg.id].title}`,
    lede: tr.servicePkg.items[pkg.id].lede,
    scope: [
      tr.servicePkg.compare.cells.time?.[pkg.id],
      tr.servicePkg.compare.cells.pages?.[pkg.id],
      tr.servicePkg.stats.warrantyValue?.[pkg.id],
    ].filter(Boolean).join(" · "),
  }));


/**
 * Dựng toàn bộ trang tĩnh cho MỘT ngôn ngữ.
 *
 * Tiếng Việt ở gốc (`/services`), hai thứ tiếng còn lại có tiền tố
 * (`/en/services`, `/zh/services`). Mỗi trang mang thẻ hreflang trỏ sang hai
 * bản kia để Google hiểu đó là cùng một nội dung ở ngôn ngữ khác, chứ không
 * phải ba trang trùng lặp.
 */
const LOCALES = [
  { code: "vi", prefix: "" },
  { code: "en", prefix: "/en" },
  { code: "zh", prefix: "/zh" },
];

const OG_LOCALE = { vi: "vi_VN", en: "en_US", zh: "zh_CN" };
// x-default là trang cho người đọc không khớp ngôn ngữ nào: khách quốc tế →
// bản tiếng Anh nếu trang đó có bản tiếng Anh, nếu không thì bản gốc tiếng Việt.
const xDefault = (p) => ((publishedLocalePaths.get(p) || LOCALES).some((l) => l.code === "en") ? `/en${p}` : p);

// Filled before writing pages. A locale with untranslated copy is deliberately
// not published, so it must not appear in any hreflang cluster either.
let publishedLocalePaths = new Map();

const sourceTemplate = fs.readFileSync(path.join(DIST, "index.html"), "utf8");

// ── Guard: CSP phải cho phép đúng script nội tuyến trong index.html ──────────
// vercel.json chỉ cho chạy script nội tuyến có hash khớp. Sửa script trong
// index.html mà quên đổi hash thì trình duyệt chặn nó trong im lặng: mất chế
// độ tối lúc đầu, mất cả "gác khởi động". Dừng build ngay thay vì deploy hỏng.
{
  const csp = JSON.stringify(JSON.parse(fs.readFileSync(path.join(ROOT, isPortfolio ? "apps/web/deploy/portfolio.vercel.json" : "vercel.json"), "utf8")).headers);
  for (const [, body] of sourceTemplate.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
    const hash = `sha256-${createHash("sha256").update(body).digest("base64")}`;
    if (!csp.includes(hash)) {
      console.error(`SEO: script nội tuyến trong index.html có hash ${hash} nhưng CSP trong vercel.json chưa có. Thay hash cũ trong Content-Security-Policy (vercel.json và apps/web/deploy/portfolio.vercel.json) bằng giá trị này.`);
      process.exit(1);
    }
  }
}
const template = isPortfolio
  ? sourceTemplate.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "")
  : sourceTemplate;

// Khung SPA nguyên gốc (splash, chưa chèn nội dung tĩnh) — dist/index.html sắp
// bị ghi đè bằng trang Dịch vụ. Dùng cho trang chỉ-để-chia-sẻ, cho api/bio-og.js
// và làm đích dự phòng cho mọi đường dẫn không có HTML riêng: dán link lạ vào
// Zalo/Facebook ra thẻ Hugo Studio chung, không ra nhầm trang Dịch vụ.
if (!isPortfolio) fs.writeFileSync(path.join(DIST, "app-shell.html"), sourceTemplate);

// ── Ảnh chia sẻ theo từng trang ───────────────────────────────────────────────
// Ảnh trong public/og/ chụp từ chính mở màn của trang đó (1200×630). Dự án dùng
// ảnh bìa của nó. Kích thước khai đúng ảnh thật; không biết thì bỏ thẻ.
const ogImage = (file, type, width, height) => ({ url: `${ORIGIN}${file}`, type, width, height });
const OG = {
  default: ogImage("/og-image.png", "image/png", 1106, 672),
  services: ogImage("/og/village.jpg", "image/jpeg", 1200, 630),
  edu: ogImage("/og/edu.jpeg", "image/jpeg", 1200, 630),
};
function ogImageFor(base) {
  if (!isPortfolio && (base === "/" || base === "/services" || base.startsWith("/services/"))) return OG.services;
  if (["/member", "/login"].includes(base)) return OG.edu;
  const project = base.startsWith("/project/") && projects.find((p) => `/project/${p.id}` === base);
  const shot = project && (project.cover || project.shots?.[0]?.src);
  if (shot) return { url: `${ORIGIN}/project-screenshots/${project.id}/${shot}.webp`, type: "image/webp", width: 1600, height: 1000 };
  return OG.default;
}
function applyOgImage(html, img) {
  for (const [attr, name, value] of [
    ["property", "og:image", img.url],
    ["property", "og:image:secure_url", img.url],
    ["property", "og:image:type", img.type],
    ["name", "twitter:image", img.url],
  ]) {
    html = html.replace(new RegExp(`(<meta ${attr}="${name}" content=")[^"]*(" />)`), `$1${value}$2`);
  }
  for (const dim of ["width", "height"]) {
    const re = new RegExp(`(<meta property="og:image:${dim}" content=")[^"]*(" />)`);
    html = img[dim] ? html.replace(re, `$1${img[dim]}$2`) : html.replace(new RegExp(`\\s*${re.source}`), "");
  }
  return html;
}

function buildLocale(lang, prefix, { emit = true, only = null } = {}) {
  const t = JSON.parse(
      fs.readFileSync(path.join(ROOT, `apps/web/src/i18n/locales/${lang}/translation.json`), "utf8"),
    );

  const esc = (s) =>
    String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  /** Tên gói và phạm vi, lấy đúng nguồn mà trang /services đang hiển thị. */
  const plans = planList(t);

  const faqs = (t.faqPage.faqs || []).map(({ question, answer }) => ({ question, answer }));

  // ── Routes ────────────────────────────────────────────────────────────────────
  // `body` returns the static block injected into #root. Keep it to real copy the
  // author already wrote plus internal links — thin templated filler is what gets
  // a site classified as doorway pages.
  const village = VILLAGE[lang];
  const toolList = FREE_TOOLS.map((tool) => ({ ...tool, text: tool.about[lang] || tool.about.en }));

  const routes = [
    // Trang chủ của Hugo Studio: phần chữ của ngôi làng, để máy tìm kiếm và trợ lý AI đọc được mà không cần 3D.
    ...(isPortfolio ? [] : [{
      path: "/",
      title: village.seoTitle,
      description: village.meta,
      keywords: t.servicesPage.meta.keywords,
      body: () =>
        `<h1>Hugo Studio</h1><p>${esc(village.plainLede)}</p>` +
        `<h2>${esc(village.shops)}</h2>` + plans.map((p) => `<h3><a href="${prefix}/services/${p.slug}">${esc(p.name)}</a></h3><p>${esc(p.lede)}</p>`).join("") +
        `<h2>${esc(village.market)}</h2><ul>${toolList.map((tool) => `<li><a href="${tool.href}">${esc(tool.name)}</a>: ${esc(tool.text)}</li>`).join("")}</ul>` +
        `<h2>${esc(village.works)}</h2><ul>${projects.map((pr) => `<li><a href="${prefix}/project/${pr.id}">${esc(pr.title)}</a>: ${esc(item(pr.id, "tagline", pr.tagline))}</li>`).join("")}</ul>` +
        faqs.slice(0, 3).map((f) => `<h2>${esc(f.question)}</h2><p>${esc(f.answer)}</p>`).join("") +
        `<p>${esc(village.note)}</p>`,
      schema: () => ({
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: village.market,
        itemListElement: toolList.map((tool, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: { "@type": "WebApplication", name: tool.name, url: tool.href, description: tool.text, applicationCategory: tool.id === "education" ? "EducationalApplication" : "UtilitiesApplication", operatingSystem: "Web", isAccessibleForFree: true, publisher: { "@id": `${ORIGIN}/#organization` } },
        })),
      }),
    }]),
    {
      path: "/introduction",
      title: t.intro.cine.meta.title,
      description: t.intro.cine.meta.description,
      keywords: t.intro.cine.meta.keywords,
      body: () =>
        `<h1>${esc(t.intro.cine.heroTitle1)} ${esc(t.intro.cine.heroTitle2)}</h1>` +
        `<p>${esc(t.intro.cine.heroDesc)}</p>` +
        `<h2>${esc(t.intro.cine.work.title)}</h2><p>${esc(t.intro.cine.work.desc)}</p>` +
        `<h2>${esc(skillsCopy[lang].heading)}</h2>` + profileSkills.map((group) =>
          `<h3>${esc(group.title[lang])}</h3><p>${esc(group.lines.join(" · "))}</p><p>${esc(group.note[lang])}</p>`,
        ).join("") +
        `<p><a href="${prefix}/project">${esc(t.projectsPage.title)}</a> · <a href="/cv/index.html">CV</a></p>`,
    },
    {
      path: "/services",
      title: t.servicesPage.meta.title,
      description: t.servicesPage.meta.description,
      keywords: t.servicesPage.meta.keywords,
      body: () =>
        `<h1>${esc(h1of(t.servicesPage.meta.title))}</h1>` +
        `<p>${esc(t.servicesPage.meta.description)}</p>` +
        plans.map((p) => `<h2><a href="${prefix}/services/${p.slug}">${esc(p.name)}</a></h2><p>${esc(p.lede)}</p><p>${esc(p.scope)}</p>`).join("") +
        `<h2>${esc(t.servicePkg.page.processTitle)}</h2><ol>${t.servicePkg.page.process.map((s) => `<li><strong>${esc(s.title)}</strong> ${esc(s.body)}</li>`).join("")}</ol>`,
      schema: () => ({
        "@context": "https://schema.org",
        "@type": "Service",
        name: t.servicePkg.page.schemaName,
        serviceType: t.servicePkg.page.schemaName,
        provider: { "@id": `${ORIGIN}/#organization` },
        areaServed: { "@type": "Country", name: "Vietnam" },
        availableLanguage: ["vi", "en", "zh"],
        url: `${ORIGIN}${prefix}/services`,
      }),
    },
    {
      path: "/faq",
      title: t.faqPage.meta.title,
      description: t.faqPage.meta.description,
      body: () =>
        `<h1>${esc(t.faqPage.header.title1)} ${esc(t.faqPage.header.title2)}</h1>` +
        `<p>${esc(t.faqPage.header.desc)}</p>` +
        faqs.map((f) => `<h2>${esc(f.question)}</h2><p>${esc(f.answer)}</p>`).join(""),
      schema: () => ({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer },
        })),
      }),
    },
    {
      path: "/privacy-policy",
      title: "Chính Sách Bảo Mật | Hugo Studio",
      description:
        "Hugo Studio thu dữ liệu nào, để làm gì, chia sẻ với ai và quyền của bạn theo Nghị định 13/2023.",
      body: () =>
        `<h1>Chính sách bảo mật</h1>` +
        `<p>${esc("Tài liệu trình bày dữ liệu được xử lý, quyền của người dùng và các biện pháp bảo vệ tài khoản.")}</p>`,
    },
    {
      path: "/terms",
      title: "Điều Khoản Sử Dụng | Hugo Studio",
      description:
        "Điều kiện sử dụng Hugo Studio: tài khoản và độ tuổi, điểm JOY, nội dung bạn đăng, ủng hộ và giới hạn trách nhiệm.",
      body: () =>
        `<h1>Điều khoản sử dụng</h1>` +
        `<p>${esc("Phạm vi dịch vụ, quyền với nội dung người dùng đăng tải, quy trình báo cáo vi phạm bản quyền, quy định về JOY và thanh toán.")}</p>`,
    },
  ];

  // Trang dự án: một trang chỉ mục + một trang cho mỗi dự án. Danh sách lấy
  // từ apps/web/src/data/projects.js, cùng nguồn với trang React — thêm dự án ở đó là
  // đủ, tệp này không phải sửa.
  routes.push({
    path: "/project",
    title: t.projectsPage.metaTitle,
    description: t.projectsPage.metaDescription,
    priority: "0.8",
    body: () =>
      `<h1>${esc(t.projectsPage.title)}</h1>` +
      projects
        .map(
          (pr) =>
            `<h2><a href="${prefix}/project/${pr.id}">${esc(pr.title)}</a></h2><p>${esc(item(pr.id, "tagline", pr.tagline))}</p>`,
        )
        .join(""),
    schema: () => ({
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: t.projectsPage.metaTitle,
      url: `${ORIGIN}${prefix}/project`,
      hasPart: projects.map((pr) => ({
        "@type": "CreativeWork",
        name: pr.title,
        abstract: item(pr.id, "tagline", pr.tagline),
        url: `${ORIGIN}${prefix}/project/${pr.id}`,
      })),
    }),
  });

  // `kind` là MÃ ("personal" | "client" | "live") và `period` chứa chỗ trống
  // `{now}` — cả hai chỉ thành chữ đọc được khi qua i18n. Trang tĩnh này không
  // chạy React nên phải tự dịch, nếu không Google đọc được đúng chữ "personal"
  // và "{now}" trong thẻ mô tả.
  // Thẻ mô tả bị Google cắt quanh mốc 200 — tóm tắt dự án dài hơn thế, nên
  // lấy trọn số câu vừa khít thay vì cắt cụt giữa câu bằng dấu ba chấm.
  const clampSentences = (text, max = 195) => {
    if (text.length <= max) return text;
    let out = "";
    for (const piece of text.split(/(?<=[.!?。！？])\s+/)) {
      if ((out + (out ? " " : "") + piece).length > max) break;
      out += (out ? " " : "") + piece;
    }
    // Một câu đầu quá ngắn thì thẻ mô tả rơi xuống dưới ngưỡng 70: thà cắt ở
    // ranh giới từ cho đủ dài, vì Google cũng cắt tiếp theo bề rộng.
    if (out.length >= 70) return out;
    return text.slice(0, max).replace(/\s+\S*$/, "");
  };
  const item = (id, key, fallback) => t.projectsPage?.items?.[id]?.[key] ?? fallback;
  const kindLabel = (code) => t.projectsPage?.kinds?.[code] || code;
  const periodText = (period) => String(period).replace("{now}", t.projectsPage?.periodNow || "nay");

  for (const pr of projects) {
    routes.push({
      path: `/project/${pr.id}`,
      title: `${pr.title} — ${t.projectsPage.kicker} · Hugo Studio`,
      description: clampSentences(item(pr.id, "summary", pr.summary)),
      priority: "0.6",
      body: () =>
        `<h1>${esc(pr.title)}</h1><p>${esc(item(pr.id, "summary", pr.summary))}</p>` +
        `<p>${esc(kindLabel(pr.kind))} · ${esc(item(pr.id, "role", pr.role))} · ${esc(periodText(pr.period))}</p>` +
        item(pr.id, "highlights", pr.highlights)
          .map((h) => `<h2>${esc(h.title)}</h2><p>${esc(h.body)}</p>`)
          .join(""),
      schema: () => ({
        "@context": "https://schema.org",
        "@type": "CreativeWork",
        name: pr.title,
        abstract: item(pr.id, "tagline", pr.tagline),
        description: item(pr.id, "summary", pr.summary),
        url: `${ORIGIN}/project/${pr.id}`,
        ...(pr.url ? { sameAs: [pr.url] } : {}),
        author: { "@type": "Person", name: "Hugo Wishpax" },
      }),
    });
  }

  // Trang từng gói trả phí: trước đây chỉ có bản SPA, nên Google và bot AI đọc
  // được đúng cái khung rỗng. Chữ lấy từ cùng servicePkg.* mà trang thật render.
  for (const pkg of servicePackages) {
    const it = t.servicePkg.items[pkg.id];
    const cells = t.servicePkg.compare.cells;
    const facts = [
      [t.servicePkg.stats.time, cells.time[pkg.id]],
      [t.servicePkg.stats.pages, cells.pages[pkg.id]],
      [t.servicePkg.stats.warranty, t.servicePkg.stats.warrantyValue[pkg.id]],
    ];
    const includes = [t.servicePkg.handCoded, ...it.includes, ...t.servicePkg.includesTail];
    routes.push({
      path: `/services/${pkg.slug}`,
      title: it.seo?.title || `${pkg.name} — ${it.title} | Hugo Studio`,
      description: it.seo?.description || it.lede,
      keywords: it.seo?.keywords || `${pkg.name}, ${t.servicesPage.meta.keywords}`,
      body: () =>
        `<h1>${esc(pkg.name)} — ${esc(it.title)}</h1><p>${esc(it.lede)}</p>` +
        `<ul>${facts.map(([k, v]) => `<li>${esc(k)}: ${esc(v)}</li>`).join("")}</ul>` +
        `<h2>${esc(t.servicePkg.detail.includesTitle)}</h2>` +
        `<ul>${includes.map((x) => `<li><strong>${esc(x.title)}</strong> ${esc(x.body)}</li>`).join("")}</ul>` +
        `<h2>${esc(t.servicePkg.detail.excludesTitle)}</h2>` +
        `<ul>${t.servicePkg.excludes.map((x) => `<li><strong>${esc(x.title)}</strong> ${esc(x.body)}</li>`).join("")}</ul>` +
        `<h2>${esc(t.servicePkg.warrantyTerms.title)}</h2>` +
        `<ul>${t.servicePkg.warrantyTerms.lines.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>` +
        `<h2>${esc(t.servicePkg.warrantyExclusions.title)}</h2>` +
        `<ul>${t.servicePkg.warrantyExclusions.lines.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>` +
        (it.faq || []).map((f) => `<h2>${esc(f.question)}</h2><p>${esc(f.answer)}</p>`).join("") +
        `<p><a href="${prefix}/services">${esc(t.servicePkg.detail.backToAll)}</a></p>`,
      schema: () => ({
        "@context": "https://schema.org",
        "@type": "Service",
        name: `${pkg.name} — ${it.title}`,
        description: it.lede,
        provider: { "@id": `${ORIGIN}/#organization` },
        url: `${ORIGIN}${prefix}/services/${pkg.slug}`,
      }),
      extraSchema: () => (it.faq?.length
        ? [{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: it.faq.map((f) => ({
              "@type": "Question",
              name: f.question,
              acceptedAnswer: { "@type": "Answer", text: f.answer },
            })),
          }]
        : []),
    });
  }

  // ── Per-route static HTML ─────────────────────────────────────────────────────
  const navLabels = {
    vi: ["Giới thiệu", "Dịch vụ", "Câu hỏi thường gặp", "Dự án", "Bảo mật"],
    en: ["About", "Services", "FAQ", "Projects", "Privacy"],
    zh: ["介绍", "服务", "常见问题", "项目", "隐私"],
  }[lang];
  const NAV = isPortfolio
    ? `<nav><a href="${prefix}/">Hugo Wishpax</a> · <a href="${prefix}/project">${esc(t.projectsPage.title)}</a> · <a href="/cv/index.html">CV</a> · <a href="https://www.hugowishpax.studio/">${navLabels[1]}</a></nav>`
    : `<nav style="margin-top:2.5rem;display:flex;flex-wrap:wrap;gap:1rem;font-size:0.9rem"><a href="${prefix}/">Hugo Studio</a><a href="${prefix}/services">${navLabels[1]}</a><a href="${prefix}/project">${navLabels[3]}</a><a href="${prefix}/faq">${navLabels[2]}</a><a href="https://portfolio.hugowishpax.studio${prefix}/">${navLabels[0]}</a><a href="/privacy-policy">${navLabels[4]}</a></nav>`;

  // Scoped so it cannot leak into the React tree that replaces this block.
  const BLOCK_CSS =
    `<style>#seo-static h1{font-size:clamp(1.75rem,5vw,2.75rem);font-weight:800;letter-spacing:-.02em;margin:0 0 1rem}` +
    `#seo-static h2{font-size:1.1rem;font-weight:700;margin:1.75rem 0 .5rem}` +
    `#seo-static p{margin:0 0 1rem;opacity:.85}` +
    `#seo-static ul{margin:1rem 0;padding-left:1.25rem}#seo-static li{margin:.35rem 0}` +
    `#seo-static a{color:inherit;text-decoration:underline;text-underline-offset:3px}</style>`;

  /** Page titles carry a " | Hugo Studio" suffix for SERPs; an <h1> should not. */
  const h1of = (title) => title.split("|")[0].trim();

  const replaceTag = (html, re, next) => {
    if (!re.test(html)) throw new Error(`SEO template no longer contains ${re}`);
    return html.replace(re, next);
  };

  const siteRoutes = routes
    .filter((r) => isPortfolio
      ? r.path === "/introduction" || r.path === "/project" || r.path.startsWith("/project/")
      : r.path !== "/introduction")
    .map((r) => ({ ...r, path: isPortfolio && r.path === "/introduction" ? "/" : r.path }));
  for (const r of (emit ? siteRoutes : []).filter((r) => !only || only.has(r.path))) {
    const url = ORIGIN + prefix + r.path;
    let html = template.replace(/<html lang="[^"]*"/, `<html lang="${lang}"`);

    // hreflang: ba bản của cùng một trang chỉ vào nhau, bản tiếng Việt là mặc
    // định. Thiếu khối này, Google coi ba trang là nội dung trùng lặp và chỉ
    // giữ lại một.
    const alternates = (publishedLocalePaths.get(r.path) || LOCALES)
      .map(({ code, prefix: p }) => `<link rel="alternate" hreflang="${code}" href="${ORIGIN}${p}${r.path}" />`)
      .join("\n    ") + `\n    <link rel="alternate" hreflang="x-default" href="${ORIGIN}${xDefault(r.path)}" />`;

    html = replaceTag(html, /<title>[\s\S]*?<\/title>/, `<title>${esc(r.title)}</title>`);
    // og:locale theo đúng ngôn ngữ trang — trước đây mọi bản đều khai vi_VN.
    html = replaceTag(html, /<meta property="og:locale" content="[^"]*" \/>/, `<meta property="og:locale" content="${OG_LOCALE[lang]}" />`);
    html = replaceTag(
      html,
      /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/,
      `<meta name="description" content="${esc(r.description)}" />`,
    );
    if (r.keywords) {
      html = replaceTag(
        html,
        /<meta\s+name="keywords"\s+content="[\s\S]*?"\s*\/>/,
        `<meta name="keywords" content="${esc(r.keywords)}" />`,
      );
    }
    html = replaceTag(
      html,
      /<link rel="canonical" href="[^"]*" \/>/,
      `<link rel="canonical" href="${url}" />\n    ${alternates}`,
    );
    for (const [prop, val] of [
      ["og:title", r.title],
      ["og:description", r.description],
      ["og:url", url],
      ["og:image:alt", r.title],
    ]) {
      html = replaceTag(
        html,
        new RegExp(`<meta property="${prop}" content="[\\s\\S]*?" />`),
        `<meta property="${prop}" content="${esc(val)}" />`,
      );
    }
    for (const [name, val] of [
      ["twitter:title", r.title],
      ["twitter:description", r.description],
      ["twitter:image:alt", r.title],
    ]) {
      html = replaceTag(
        html,
        new RegExp(`<meta name="${name}" content="[\\s\\S]*?" />`),
        `<meta name="${name}" content="${esc(val)}" />`,
      );
    }
    html = applyOgImage(html, ogImageFor(r.path));
    const pageSchema = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebPage",
          "@id": `${url}#webpage`,
          url,
          name: r.title,
          description: r.description,
          inLanguage: lang,
          isPartOf: { "@id": `${ORIGIN}/#website` },
          about: { "@id": `${ORIGIN}/#${isPortfolio ? "hugo" : "organization"}` },
          author: {
            "@type": "Person",
            "@id": `${ORIGIN}/#hugo`,
            name: "Hugo Wishpax",
            ...(lang === "en" ? { jobTitle: "Freelance Web Developer" } : {}),
          },
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Hugo Studio",
              item: `${ORIGIN}${prefix}/`,
            },
            ...(r.path === "/"
              ? []
              : [
                  {
                    "@type": "ListItem",
                    position: 2,
                    name: h1of(r.title),
                    item: url,
                  },
                ]),
          ],
        },
      ],
    };
    html = html.replace(
      "</head>",
      `<script type="application/ld+json">${JSON.stringify(pageSchema)}</script>\n</head>`,
    );
    for (const schema of [r.schema?.(), ...(r.extraSchema?.() ?? [])].filter(Boolean)) {
      html = html.replace(
        "</head>",
        `<script type="application/ld+json">${JSON.stringify(schema)}</script>\n</head>`,
      );
    }

    // Replace the splash spinner with visible static copy. The splash paints fast
    // but is not content, so LCP waited ~4.3s for React to mount and render the
    // then swaps in the interactive version via createRoot(). Crawlers that never
    // run JS get the same copy. dist/index.html keeps the splash — it is the SPA
    // fallback for /member/*, where there is no static copy to show.
    const block =
      `<div id="seo-static" style="max-width:52rem;margin:0 auto;padding:clamp(1.5rem,6vw,4rem) 1.25rem;font-family:'Plus Jakarta Sans',system-ui,sans-serif;line-height:1.6">` +
      `${r.body()}${NAV}</div>${BLOCK_CSS}`;
    html = replaceTag(
      html,
      /<div id="root">[\s\S]*?<!-- Main Module script entry point -->/,
      `<div id="root">${block}</div>\n\n    <!-- Main Module script entry point -->`,
    );

    const out = path.join(DIST, (prefix + r.path).replace(/^\//, ""));
    fs.mkdirSync(out, { recursive: true });
    fs.writeFileSync(path.join(out, "index.html"), html);
  }

  return siteRoutes;
}

// ── Trang chỉ-để-chia-sẻ ──────────────────────────────────────────────────────
// /member, /login… là app sau đăng nhập: không lên sitemap (header Vercel đã đặt
// noindex), nhưng dán link vào Zalo/Facebook vẫn phải ra đúng trang đó thay vì
// trang Dịch vụ. Giữ nguyên splash — React dựng app thật ngay sau.
const SHARE_PAGES = {
  "/member": {
    title: "Hugo Studio Member — Không gian của thành viên",
    description: "Một tài khoản cho cả hệ sinh thái Hugo Studio: trang Bio mang tên chính mình, giờ tập trung có nhạc và trò chơi không quảng cáo. Cài lên màn hình chính như một ứng dụng.",
  },
  "/login": {
    title: "Đăng nhập Hugo Studio",
    description: "Đăng nhập bằng Google để mở trang Bio, ví JOY, giờ tập trung và các ứng dụng thành viên của Hugo Studio. Người học xác minh email trường được dùng miễn phí 365 ngày.",
  },
  // Không được liên kết từ đâu; donate.hugowishpax.studio chuyển hướng về đây.
  "/pay/donate": {
    title: "Ủng hộ Hugo Studio",
    description: "Ủng hộ tự nguyện cho Hugo Studio, dự án vận hành theo hướng phi lợi nhuận. Chọn số tiền từ 20.000 VNĐ, chuyển khoản qua VietQR, hệ thống tự xác nhận.",
  },
  "/support-request": {
    title: "Yêu cầu hỗ trợ | Hugo Studio",
    description: "Gửi yêu cầu hỗ trợ kỹ thuật hoặc báo sự cố cho Hugo Studio. Dành cho thành viên đã đăng nhập; yêu cầu đi thẳng tới Hugo kèm số liên lạc để được gọi lại.",
  },
};
// Đường dẫn con dùng chung thẻ chia sẻ với trang mẹ; /bio/:slug đi qua hàm
// api/bio-og.js để thẻ mang tên và ảnh của đúng người.
const SHARE_REWRITES = isPortfolio ? [] : [
  { source: "/member/:path*", destination: "/member/index.html" },
  { source: "/bio/:slug", destination: "/api/bio-og?slug=:slug" },
  { source: "/b/:slug", destination: "/api/bio-og?slug=:slug" },
];
const escAttr = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const sharePaths = [];
for (const [route, meta] of Object.entries(isPortfolio ? {} : SHARE_PAGES)) {
  const url = ORIGIN + route;
  let html = sourceTemplate
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escAttr(meta.title)}</title>`)
    .replace(/<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/, `<meta name="description" content="${escAttr(meta.description)}" />`)
    .replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />`);
  for (const [attr, name, value] of [
    ["property", "og:title", meta.title], ["property", "og:description", meta.description],
    ["property", "og:url", url], ["property", "og:image:alt", meta.title],
    ["name", "twitter:title", meta.title], ["name", "twitter:description", meta.description],
    ["name", "twitter:image:alt", meta.title],
  ]) {
    html = html.replace(new RegExp(`<meta ${attr}="${name}" content="[\\s\\S]*?" />`), `<meta ${attr}="${name}" content="${escAttr(value)}" />`);
  }
  html = applyOgImage(html, ogImageFor(route));
  const out = path.join(DIST, route.replace(/^\//, ""));
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, "index.html"), html);
  sharePaths.push(route);
}

// ── sitemap.xml ───────────────────────────────────────────────────────────────
// Chỉ xuất bản một trang ở ngôn ngữ khác khi nội dung THẬT SỰ khác bản tiếng
// Việt. Trang chưa dịch mà vẫn đẻ ra /en/... thì đó là nội dung trùng lặp:
// Google gộp lại và có khi bỏ qua cả hai, còn người đọc bấm vào "English" lại
// thấy tiếng Việt.
const drafts = LOCALES.map(({ code, prefix }) => ({
  code,
  prefix,
  routes: buildLocale(code, prefix, { emit: false }),
}));
const viRoutes = drafts.find(({ code }) => code === "vi").routes;
const viCopy = new Map(viRoutes.map((r) => [r.path, `${r.title}|${r.description}`]));
const perLocale = drafts.map(({ code, prefix, routes: localeRoutes }) => ({
  code,
  prefix,
  routes: code === "vi"
    ? localeRoutes
    : localeRoutes.filter((r) => viCopy.get(r.path) !== `${r.title}|${r.description}`),
}));
publishedLocalePaths = new Map(
  viRoutes.map((r) => [
    r.path,
    perLocale.filter(({ routes: localeRoutes }) => localeRoutes.some((candidate) => candidate.path === r.path)),
  ]),
);
for (const { code, prefix, routes: localeRoutes } of perLocale) {
  buildLocale(code, prefix, { only: new Set(localeRoutes.map((r) => r.path)) });
}
const routes = perLocale[0].routes;
// Sitemap liệt kê cả ba bản; mỗi mục kèm hreflang để Google nhóm chúng lại.
const urls = perLocale
  .flatMap(({ prefix, routes: rs }) => rs.map((r) => ({ ...r, path: prefix + r.path, base: r.path })))
  .sort((a, b) => a.path.localeCompare(b.path));
fs.writeFileSync(
  path.join(DIST, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
    urls
      .map((u) =>
        `  <url>\n    <loc>${ORIGIN}${u.path}</loc>\n` +
        (publishedLocalePaths.get(u.base) || LOCALES).map(({ code, prefix }) =>
          `    <xhtml:link rel="alternate" hreflang="${code}" href="${ORIGIN}${prefix}${u.base}"/>`).join("\n") +
        `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${ORIGIN}${xDefault(u.base)}"/>` +
        `\n  </url>`)
      .join("\n") +
    `\n</urlset>\n`,
);

// ── llms.txt ──────────────────────────────────────────────────────────────────
// Plain-text summary for AI answer engines. Same authored strings, no spin.
// Keep the personal portfolio and Hugo Studio explicitly connected: one is the
// engineer; the other is the product lab and portfolio behind the work.
// `plans`/`faqs` sống trong buildLocale nên phải dựng lại ở đây.
const tVI = JSON.parse(
  fs.readFileSync(path.join(ROOT, "apps/web/src/i18n/locales/vi/translation.json"), "utf8"),
);
const plans = planList(tVI);
const faqs = (tVI.faqPage.faqs || []).map(({ question, answer }) => ({ question, answer }));
// Bản tiếng Anh cho trợ lý AI khi khách quốc tế hỏi, cùng nguồn trang /en.
const tEN = JSON.parse(fs.readFileSync(path.join(ROOT, "apps/web/src/i18n/locales/en/translation.json"), "utf8"));
const enPlans = planList(tEN);
const bullets = (rows) => rows.map((r) => `- ${r}`).join("\n");
fs.writeFileSync(
  path.join(DIST, "llms.txt"),
  `# Hugo Studio\n\n` +
    `> Hugo Studio is a personal, nonprofit project by Hugo Wishpax, a software engineer in Saigon, Vietnam. It introduces hand-coded website design and three free tools: Education, QR Hugo and Kairo. The site only introduces: it sells nothing and takes no payment.\n\n` +
    `## Start here\n\n- [Home](${ORIGIN}/en/)\n- [Services](${ORIGIN}/en/services)\n- [Projects](${ORIGIN}/en/project)\n- [Questions and answers](${ORIGIN}/en/faq)\n- [Portfolio and CV of Hugo Wishpax](https://portfolio.hugowishpax.studio/en/)\n\n` +
    `## Free tools\n\n${bullets(FREE_TOOLS.map((tool) => `[${tool.name}](${tool.href}): ${tool.about.en}`))}\n\n` +
    `## Website services\n\n${bullets(enPlans.map((p) => `[${p.name}](${ORIGIN}/en/services/${p.slug}): ${p.lede} (${p.scope})`))}\n\n` +
    `## Questions\n\n${tEN.faqPage.faqs.map((f) => `### ${f.question}\n${f.answer}`).join("\n\n")}\n\n` +
    `## Tiện ích miễn phí\n\n${bullets(FREE_TOOLS.map((tool) => `[${tool.name}](${tool.href}): ${tool.about.vi}`))}\n\n` +
    `## Dịch vụ làm website\n\n${bullets(plans.map((p) => `[${p.name}](${ORIGIN}/services/${p.slug}): ${p.lede} (${p.scope})`))}\n\n` +
    `## Trang\n\n${routes.map((r) => `- [${r.title}](${ORIGIN}${r.path}): ${r.description}`).join("\n")}\n\n` +
    `## Câu hỏi thường gặp\n\n${faqs.map((f) => `### ${f.question}\n${f.answer}`).join("\n\n")}\n`,
);

// ── vercel.json: mỗi trang tĩnh cần một rewrite trỏ tới HTML của nó ──────────
// Trước đây phải thêm tay, nên thêm một dự án là quên một rewrite và trang mới
// rơi vào bản SPA rỗng (Google đọc được đúng cái khung). Giờ danh sách này sinh
// ra từ chính các trang vừa dựng; những rewrite khác (/api, /pay…) giữ nguyên.
const vercelPath = path.join(ROOT, isPortfolio ? "apps/web/deploy/portfolio.vercel.json" : "vercel.json");
const vercel = JSON.parse(fs.readFileSync(vercelPath, "utf8"));
const generated = [
  ...perLocale.flatMap(({ prefix, routes: list }) =>
    list.map((r) => ({ source: `${prefix}${r.path}`, destination: `${prefix}${r.path === "/" ? "" : r.path}/index.html` })),
  ),
  ...sharePaths.map((route) => ({ source: route, destination: `${route}/index.html` })),
  ...SHARE_REWRITES,
];
const generatedSources = new Set(generated.map((r) => r.source));
// Bỏ các quy tắc trang tĩnh do CHÍNH script này sinh ra ở lần chạy trước — nhận
// ra chúng bằng dấu hiệu `destination === source + "/index.html"`.
//
// LỖI ĐÃ SỬA 2026-09-23: bộ lọc cũ bỏ MỌI quy tắc có destination kết thúc bằng
// "/index.html", nên nó nuốt luôn quy tắc DỰ PHÒNG SPA (`→ /index.html`). Mỗi
// lần build là quy tắc đó biến mất, và mọi đường dẫn phía client — /admin/…,
// /member/… — mở trực tiếp hoặc tải lại trang sẽ không khớp quy tắc nào.
const isGeneratedPageRule = (r) => r.destination === `${r.source === "/" ? "" : r.source.replace(/\/$/, "")}/index.html`;
const kept = vercel.rewrites.filter(
  (r) => r.has || (!generatedSources.has(r.source) && !isGeneratedPageRule(r)),
);
// Vercel lấy quy tắc KHỚP ĐẦU TIÊN, nên chèn trước quy tắc bắt-tất-cả.
// Nhận theo MẪU nguồn "/((?!…" chứ đừng theo đích: đích đã đổi từ /index.html
// sang /app-shell.html (26/10/2026), so đích là để lọt và rewrite bị chèn SAU nó.
const catchAll = kept.findIndex((r) => r.source.startsWith("/((?!") || r.destination === "/index.html");
const at = catchAll === -1 ? kept.length : catchAll;
const next = [...kept.slice(0, at), ...generated, ...kept.slice(at)];
if (JSON.stringify(vercel.rewrites) !== JSON.stringify(next)) {
  vercel.rewrites = next;
  fs.writeFileSync(vercelPath, JSON.stringify(vercel, null, 2) + "\n");
  console.log(`SEO: vercel.json cập nhật ${generated.length} rewrite trang tĩnh.`);
}

// ── Guard: trang công khai chỉ giới thiệu, không được lọt giá ra ngoài ────────
const priced = isPortfolio ? [] : perLocale.flatMap(({ prefix, routes: list }) => list.map((r) => prefix + r.path)).filter((p) =>
  /\d\s?₫|₫\s?\d|"@type":"Offer"/.test(fs.readFileSync(path.join(DIST, p.replace(/^\//, ""), "index.html"), "utf8")));

console.log(
  `SEO: ${routes.length} trang × ${LOCALES.length} ngôn ngữ = ${urls.length} URL trong sitemap, llms.txt đã ghi.`,
);
if (priced.length) {
  console.error(`SEO: trang công khai còn ghi giá: ${priced.join(", ")}`);
  process.exit(1);
}

// Each deployment advertises only its own sitemap and purpose.
fs.writeFileSync(path.join(DIST, "robots.txt"),
  fs.readFileSync(path.join(ROOT, "apps/web/public/robots.txt"), "utf8")
    .replace(/Sitemap: .*/g, `Sitemap: ${ORIGIN}/sitemap.xml`));
if (isPortfolio) {
  fs.writeFileSync(path.join(DIST, "llms.txt"),
    `# Hugo Wishpax — Portfolio\n\n${tVI.intro.cine.meta.description}\n\n` +
    `- [Portfolio](${ORIGIN}/)\n- [Projects](${ORIGIN}/project)\n- [CV](${ORIGIN}/cv/index.html)\n` +
    `- [Services](https://www.hugowishpax.studio/)\n`);
}
