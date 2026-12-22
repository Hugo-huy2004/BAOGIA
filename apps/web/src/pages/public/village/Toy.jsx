// Ba kiểu website, ba món đồ chơi nhỏ: tờ giấy cuộn mở dần, bốn tấm thiệp xoè, tờ lịch chạm được.
import { useState } from "react";
import { Check, ScrollText } from "lucide-react";
import "./toy.css";

function Paper({ c }) {
  const [n, setN] = useState(1), done = n === c.paper.length;
  return <button type="button" className="ty ty-paper" onClick={() => setN(done ? 1 : n + 1)} aria-label={`${c.unroll}: ${c.paper.slice(0, n).join(", ")}`}>
    {c.paper.slice(0, n).map((x, i) => <span key={x} style={{ "--w": `${[58, 88, 74, 92, 66, 80, 50][i]}%` }}><b>{x}</b></span>)}
    <em><ScrollText size={17} aria-hidden="true" />{done ? c.reroll : c.unroll}</em>
  </button>;
}

function Fan({ c }) {
  const [on, setOn] = useState(0);
  return <div className="ty ty-fan">{c.fan.map(([name, line], i) => <button key={name} type="button" aria-pressed={i === on} style={{ "--i": i - 1.5, "--o": on === i ? 1 : 0 }} onClick={() => setOn(i)}><b>{name}</b><span>{line}</span></button>)}</div>;
}

function Days({ c, lang }) {
  const [day, setDay] = useState(null), start = new Date(2027, 0, 4), name = new Intl.DateTimeFormat(lang, { weekday: "short" });
  const days = Array.from({ length: 14 }, (_, i) => new Date(2027, 0, start.getDate() + i));
  return <div className="ty ty-days"><div>{days.map((d, i) => <button key={i} type="button" disabled={i % 7 === 6 || i === 3} aria-pressed={i === day} onClick={() => setDay(i === day ? null : i)}><small>{name.format(d)}</small>{i === day ? <Check size={20} strokeWidth={3} aria-hidden="true" /> : <b>{d.getDate()}</b>}</button>)}</div><p role="status">{day === null ? c.pickDay : c.gotDay}</p></div>;
}

const TOYS = { "hugo-one": Paper, "hugo-story": Fan, "hugo-flow-plus": Days };
export default function Toy({ id, c, lang }) { const Kind = TOYS[id]; return <Kind c={c} lang={lang} />; }
