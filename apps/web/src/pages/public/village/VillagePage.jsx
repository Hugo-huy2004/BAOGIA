import { lazy, Suspense, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useHeadMeta } from "../../../hooks/useHeadMeta";
import { useServicesFonts } from "../../../hooks/useServicesFonts";
import { COPY } from "./copy";
import Tour from "./Tour";
import "./village.css";

// Trang chủ. Máy tính vào thẳng trò chơi; điện thoại, máy tính bảng và người chọn giảm chuyển động có bản cuộn.
const Game = lazy(() => import("./Game"));

export default function VillagePage() {
  const { i18n } = useTranslation(), lang = (i18n.resolvedLanguage || "vi").slice(0, 2), c = COPY[lang] || COPY.en;
  const [canPlay, setCanPlay] = useState(() => window.matchMedia("(min-width: 821px) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches);
  // Có neo (/#web, /#faq…) là đang đọc; không có neo thì máy tính vào trò chơi
  const { hash } = useLocation(), navigate = useNavigate();
  useServicesFonts();
  useHeadMeta({ title: c.seoTitle, description: c.meta, canonicalUrl: "https://www.hugowishpax.studio/" });
  if (!canPlay || hash.length > 1) return <Tour c={c} lang={lang} onPlay={canPlay ? () => navigate("/") : null} />;
  return <Suspense fallback={<div className="vl is-game" />}><Game c={c} lang={lang} onRead={() => navigate("/#hello")} onBroken={() => setCanPlay(false)} /></Suspense>;
}
