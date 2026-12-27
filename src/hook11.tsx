import React, { createContext, useContext, useId } from "react";
import { AbsoluteFill, Audio, Composition, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Enter, SceneWrap } from "./Composition";
import { BEATS11 } from "./beats11";
import { ENV11 } from "./env11";
import { Polish } from "./hook2";
import { clamp, ease, TITLE, useFonts } from "./hook6";
import { Defs } from "./hook7";
import { BigHand, Bg, Defs9, HE, SHE, Tear } from "./hook9";
import { Cam, Kan, Lightning, Neon, Rain3, Speed, Streaks, Wet } from "./hook10";
import { Man, ManSide, Woman, WomanSide } from "./rig";

// "Mất Kết Nối" — 2:00 to the end. Losing each other in a wired world: their love lived in a chat thread; now every
// message fails, her hologram breaks into pixels, the city's signal dies tower by tower. Motif: the Wi-Fi icon —
// full bars in memories, dropping to zero, and one last bar that still flickers at the very end (the longing stays).
const FPS = 30;
const W = 1080;
const H = 1920;
const T = 12;
const START = 120.0;
const END = 207.5;
const fr = (t: number) => Math.round(t * FPS);
const A = (t: number) => t - START;
const UI = TITLE;
const MONO = "'DejaVu Sans Mono', monospace";

const AtCtx = createContext(0);
const useAbs = () => useContext(AtCtx) + useCurrentFrame();
const useLvl = () => ENV11[Math.min(ENV11.length - 1, useAbs())] ?? 0;
const rnd = (n: number) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };

// ---------- cast: one look each for the whole video ----------
const HE11 = { ...HE, jacket: "#252b40", jacketShade: "#1b2032", shirt: "#dfe6f2", pants: "#1a1e2a" };
const SHE11 = { ...SHE, dress: "#c9d6ff", shoe: "#7a8ac8" };
const K = 0.95;
const CYAN = { filter: "drop-shadow(0 0 12px rgba(80,220,255,0.65))" };
const PINK = { filter: "drop-shadow(0 0 12px rgba(255,90,200,0.6))" };
const Him: React.FC<{ x: number; y: number; s: number; pose?: object; back?: boolean; quiet?: boolean; rim?: object }> = ({ x, y, s, pose = {}, back, quiet, rim = CYAN }) => {
  const lvl = useLvl();
  return <g style={rim}><Man x={x} y={y} s={s} outfit={HE11} back={back} pose={pose} sing={!quiet && lvl > 0.08 ? lvl : undefined} /></g>;
};
const She: React.FC<{ x: number; y: number; s: number; pose?: object; smile?: number; back?: boolean; rim?: object }> = ({ x, y, s, pose = {}, smile = 0.2, back, rim = PINK }) =>
  <g style={rim}><Woman x={x} y={y} s={s * K} outfit={SHE11} back={back} pose={pose} smile={smile} /></g>;
const heWalk = (step: number, s: number, x: number, y: number, dir: 1 | -1 = 1) => <g style={CYAN}><ManSide x={x} y={y} s={s} dir={dir} step={step} outfit={HE11} /></g>;
const sheWalk = (step: number, s: number, x: number, y: number, dir: 1 | -1 = 1) => <g style={PINK}><WomanSide x={x} y={y} s={s * K} dir={dir} step={step} outfit={SHE11} /></g>;
// small phone for a hand (rHold)
const Cell: React.FC<{ on?: number }> = ({ on = 1 }) => <g><rect x={-20} y={-38} width={40} height={72} rx={7} fill="#0a0c14" /><rect x={-16} y={-32} width={32} height={58} rx={4} fill="#9fe6ff" opacity={on} /></g>;

// ---------- tech kit ----------
const Defs11 = () => <defs>
  <pattern id="scan11" width={4} height={6} patternUnits="userSpaceOnUse"><rect width={4} height={2} fill="#000" opacity={0.35} /></pattern>
  <radialGradient id="cy11"><stop offset="0" stopColor="#7fe6ff" stopOpacity={0.7} /><stop offset="1" stopColor="#7fe6ff" stopOpacity={0} /></radialGradient>
  <radialGradient id="pk11"><stop offset="0" stopColor="#ff6fd8" stopOpacity={0.6} /><stop offset="1" stopColor="#ff6fd8" stopOpacity={0} /></radialGradient>
  <linearGradient id="fog11" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5a3a8a" stopOpacity={0} /><stop offset="0.5" stopColor="#5a3a8a" stopOpacity={0.35} /><stop offset="1" stopColor="#5a3a8a" stopOpacity={0} /></linearGradient>
  <linearGradient id="led11" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b06aff" stopOpacity={0.35} /><stop offset="1" stopColor="#b06aff" stopOpacity={0} /></linearGradient>
  <linearGradient id="beam11" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#7fe6ff" stopOpacity={0.55} /><stop offset="1" stopColor="#7fe6ff" stopOpacity={0} /></linearGradient>
</defs>;
const Scan: React.FC<{ o?: number }> = ({ o = 0.5 }) => <rect width={W} height={H} fill="url(#scan11)" opacity={o} />;
const Sky: React.FC<{ top?: string; bot?: string }> = ({ top = "#04051a", bot = "#1c0f3e" }) => <Bg top={top} bot={bot} />;
// synthwave floor grid rolling toward the viewer
const Grid: React.FC<{ y: number; c?: string; sp?: number }> = ({ y, c = "#ff2fd0", sp = 1 }) => {
  const f = useCurrentFrame();
  return <g><rect y={y} width={W} height={H - y} fill="#07031a" />
    {Array.from({ length: 23 }).map((_, i) => { const x = (i - 11) * 160; return <line key={i} x1={540 + x * 0.08} y1={y} x2={540 + x * 2.4} y2={H} stroke={c} strokeWidth={2} opacity={0.55} />; })}
    {Array.from({ length: 14 }).map((_, k) => { const t = (k + ((f * sp * 0.03) % 1)) / 14, yy = y + (H - y) * t * t; return <line key={`h${k}`} x1={0} y1={yy} x2={W} y2={yy} stroke={c} strokeWidth={1 + t * 3} opacity={0.15 + t * 0.6} />; })}
    <rect y={y - 3} width={W} height={6} fill={c} opacity={0.9} /><rect y={y - 60} width={W} height={60} fill={c} opacity={0.08} /></g>;
};
// falling binary columns
const DigiRain: React.FC<{ o?: number; c?: string }> = ({ o = 0.4, c = "#4fffc8" }) => {
  const f = useCurrentFrame();
  return <g opacity={o} fontFamily={MONO} fontSize={30} fill={c}>{Array.from({ length: 18 }).map((_, i) => {
    const y0 = ((f * (8 + rnd(i) * 14) + rnd(i * 7) * 2000) % 2600) - 300;
    return <g key={i}>{Array.from({ length: 12 }).map((_, k) => <text key={k} x={30 + i * 60} y={y0 - k * 34} opacity={1 - k / 12}>{rnd(i * 31 + k + Math.floor(f / 4)) > 0.5 ? "1" : "0"}</text>)}</g>; })}</g>;
};
// RGB-split + horizontal slice displacement on glitch frames
const Glitch: React.FC<{ on: boolean; k?: number; children: React.ReactNode }> = ({ on, k = 1, children }) => {
  const f = useCurrentFrame();
  const id = useId().replace(/:/g, "");
  if (!on) return <>{children}</>;
  return <g style={{ filter: "drop-shadow(7px 0 0 rgba(255,0,90,0.75)) drop-shadow(-7px 0 0 rgba(0,240,255,0.75))" }}>{children}
    {Array.from({ length: 5 }).map((_, i) => { const y0 = rnd(f * 7 + i) * H, h = 40 + rnd(f + i * 3) * 220;
      return <g key={i}><clipPath id={`${id}g${i}`}><rect y={y0} width={W} height={h} /></clipPath><g clipPath={`url(#${id}g${i})`} transform={`translate(${(rnd(f * 13 + i) - 0.5) * 90 * k},0)`}>{children}</g></g>; })}</g>;
};
// glitch on a few hit frames plus rare random flickers
const useGl = (hits: number[] = [], rate = 0.06) => { const f = useCurrentFrame(); return hits.some((h) => f >= h && f < h + 5) || rnd(Math.floor(f / 2) * 1.7 + 3) < rate; };
// hologram look: cyan monochrome, flicker, scanlines on top
const Holo: React.FC<{ children: React.ReactNode; o?: number }> = ({ children, o = 1 }) => {
  const f = useCurrentFrame();
  return <g opacity={o * (0.72 + 0.12 * Math.sin(f / 2) + (rnd(f) < 0.08 ? -0.3 : 0))} style={{ filter: "grayscale(1) sepia(1) hue-rotate(150deg) saturate(4) brightness(1.15) drop-shadow(0 0 18px #4fe0ff)" }}>{children}</g>;
};
// break a region into pixels: cells vanish (mask) and fly upward as particles; p 0→1
const Dissolve: React.FC<{ p: number; x: number; y: number; w: number; h: number; c?: string[]; children: React.ReactNode }> = ({ p, x, y, w, h, c = ["#4fe0ff", "#c9d6ff", "#ff6fd8"], children }) => {
  const id = useId().replace(/:/g, "");
  if (p <= 0) return <>{children}</>;
  const sz = 30, cols = Math.ceil(w / sz), rows = Math.ceil(h / sz);
  const cells = Array.from({ length: cols * rows }).map((_, i) => ({ cx: x + (i % cols) * sz, cy: y + Math.floor(i / cols) * sz, th: rnd(i + 5) * 0.7 + (Math.floor(i / cols) / rows) * 0.3 }));
  return <g><mask id={`${id}m`}><rect width={W} height={H} fill="#fff" />{cells.filter((q) => q.th < p).map((q, i) => <rect key={i} x={q.cx} y={q.cy} width={sz + 1} height={sz + 1} fill="#000" />)}</mask>
    <g mask={`url(#${id}m)`}>{children}</g>
    {cells.filter((q) => q.th < p && q.th > p - 0.35).map((q, i) => { const t = (p - q.th) / 0.35; return <rect key={`p${i}`} x={q.cx + (rnd(i) - 0.5) * 120 * t} y={q.cy - t * 420} width={sz * (1 - t * 0.6)} height={sz * (1 - t * 0.6)} fill={c[i % c.length]} opacity={1 - t} />; })}</g>;
};
// Wi-Fi icon, the motif
const Wifi: React.FC<{ x: number; y: number; s?: number; bars: number; c?: string; cross?: boolean }> = ({ x, y, s = 1, bars, c = "#7fe6ff", cross }) =>
  <g transform={`translate(${x},${y}) scale(${s})`} style={{ filter: `drop-shadow(0 0 14px ${c})` }}>{[0, 1, 2].map((i) => { const r = 48 + i * 44;
    return <path key={i} d={`M${-r * 0.707},${-r * 0.707} A${r},${r} 0 0 1 ${r * 0.707},${-r * 0.707}`} stroke={i < bars ? c : "#2c3050"} strokeWidth={20} fill="none" strokeLinecap="round" />; })}
    <circle r={14} fill={bars > 0 ? c : "#2c3050"} />{cross && <path d="M80,-150 L-80,20" stroke="#ff3a5a" strokeWidth={18} strokeLinecap="round" />}</g>;
// phone, screen coords x -205..205, y -420..420
const Phone: React.FC<{ x: number; y: number; s?: number; r?: number; glow?: string; children?: React.ReactNode }> = ({ x, y, s = 1, r = 0, glow = "rgba(120,220,255,0.7)", children }) => {
  const id = useId().replace(/:/g, "");
  return <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}><rect x={-232} y={-462} width={464} height={924} rx={62} fill="#0a0c14" stroke="#3a3f55" strokeWidth={6} style={{ filter: `drop-shadow(0 0 50px ${glow})` }} />
    <clipPath id={`${id}s`}><rect x={-205} y={-420} width={410} height={840} rx={34} /></clipPath><g clipPath={`url(#${id}s)`}><rect x={-205} y={-420} width={410} height={840} fill="#0e1226" />{children}</g>
    <rect x={-60} y={-446} width={120} height={14} rx={7} fill="#1a1e2e" /></g>;
};
const ChatHead: React.FC<{ st?: string }> = ({ st = "Hoạt động 3 giờ trước" }) => <g><rect x={-205} y={-420} width={410} height={120} fill="#161a33" /><circle cx={-140} cy={-350} r={34} fill="#c9d6ff" /><circle cx={-140} cy={-362} r={14} fill="#4a2a26" />
  <text x={-92} y={-356} fontFamily={UI} fontSize={36} fontWeight={700} fill="#fff">Em</text><text x={-92} y={-320} fontFamily={UI} fontSize={22} fill="#8a90b8">{st}</text></g>;
const Bubble: React.FC<{ y: number; t: string; me?: boolean; st?: string; err?: boolean; o?: number; s?: number }> = ({ y, t, me, st, err, o = 1, s = 1 }) => {
  const w = Math.min(340, 44 + t.length * 17);
  const x = me ? 185 - w : -185;
  return <g opacity={o} transform={`translate(${me ? 185 : -185},${y}) scale(${s}) translate(${me ? -185 : 185},${-y})`}><rect x={x} y={y - 34} width={w} height={64} rx={30} fill={me ? (err ? "#3a3f60" : "#3a7bff") : "#2a2e48"} />
    <text x={x + 22} y={y + 9} fontFamily={UI} fontSize={28} fill="#fff">{t}</text>
    {st && <text x={me ? 185 : -185} y={y + 62} textAnchor={me ? "end" : "start"} fontFamily={UI} fontSize={20} fill={err ? "#ff5a7a" : "#8a90b8"}>{st}</text>}
    {err && <g transform={`translate(${x - 30},${y})`}><circle r={18} fill="#ff3a5a" /><text y={9} textAnchor="middle" fontFamily={UI} fontWeight={800} fontSize={26} fill="#fff">!</text></g>}</g>;
};
const Toast: React.FC<{ x: number; y: number; t: string; c?: string; s?: number; r?: number; o?: number }> = ({ x, y, t, c = "#7fe6ff", s = 1, r = 0, o = 1 }) =>
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`} opacity={o}><rect x={-200} y={-46} width={400} height={92} rx={22} fill="#101428" stroke={c} strokeWidth={3} opacity={0.92} />
    <circle cx={-150} cy={0} r={22} fill={c} /><text x={-110} y={10} fontFamily={UI} fontSize={28} fill="#fff">{t}</text></g>;
// signal tower with pulsing rings; alive 0..1 kills lights top-down
const Tower: React.FC<{ x: number; y: number; s?: number; alive?: number }> = ({ x, y, s = 1, alive = 1 }) => {
  const f = useCurrentFrame();
  return <g transform={`translate(${x},${y}) scale(${s})`}><path d="M-120,0 L0,-700 L120,0 M-90,-150 L90,-150 M-60,-330 L60,-330 M-35,-500 L35,-500 M-90,-150 L60,-330 M90,-150 L-60,-330 M-60,-330 L35,-500 M60,-330 L-35,-500" stroke="#3a4060" strokeWidth={10} fill="none" />
    {[-700, -500, -330, -150].map((ly, i) => { const on = alive * 4 > 3 - i; return <circle key={i} cx={0} cy={ly} r={14} fill={on ? "#ff3a5a" : "#2a2030"} opacity={on ? 0.6 + 0.4 * Math.sin(f / 4 + i) : 1} />; })}
    {alive > 0.6 && [0, 1, 2].map((k) => { const t = ((f + k * 20) % 60) / 60; return <circle key={`r${k}`} cx={0} cy={-700} r={40 + t * 420} fill="none" stroke="#7fe6ff" strokeWidth={6} opacity={(1 - t) * 0.6} />; })}</g>;
};
// glitchy title text
const GTitle: React.FC<{ t: string; y: number; s?: number; o?: number }> = ({ t, y, s = 130, o = 1 }) => {
  const f = useCurrentFrame();
  const g = rnd(Math.floor(f / 3)) < 0.25;
  return <g opacity={o} fontFamily={UI} fontWeight={800} fontSize={s} textAnchor="middle">
    <text x={540 + (g ? 8 : 3)} y={y} fill="#ff2f8a" opacity={0.8}>{t}</text><text x={540 - (g ? 8 : 3)} y={y} fill="#2fe6ff" opacity={0.8}>{t}</text><text x={540} y={y} fill="#fff">{t}</text>
    {g && <rect x={0} y={y - s * (0.2 + rnd(f) * 0.5)} width={W} height={10} fill="#07031a" />}</g>;
};
const Noise: React.FC<{ x?: number; y?: number; w?: number; h?: number; o?: number }> = ({ x = 0, y = 0, w = W, h = H, o = 1 }) => {
  const f = useCurrentFrame();
  return <g opacity={o}>{Array.from({ length: 90 }).map((_, i) => <rect key={i} x={x + rnd(i * 3 + f * 11) * w} y={y + rnd(i * 5 + f * 7) * h} width={20 + rnd(i + f) * 120} height={4 + rnd(i * 9 + f) * 10} fill={["#fff", "#7fe6ff", "#ff6fd8", "#555"][i % 4]} opacity={0.6} />)}</g>;
};

// ---------- v2 sets: every scene stands in a real place with depth ----------
// cyber city in 4 layers: spires with blinking antennas, neon blocks, an elevated maglev, flying cars, a holo billboard, fog
const Cyber: React.FC<{ cam?: number; dim?: number; pink?: boolean; rail?: boolean }> = ({ cam = 0, dim = 1, pink, rail = true }) => {
  const f = useCurrentFrame();
  const tx = ((f * 26) % 3400) - 1700;
  return <g style={pink ? { filter: "hue-rotate(-70deg) saturate(1.2)" } : undefined}>
    <g transform={`translate(${-cam * 0.1},0)`}>{Array.from({ length: 9 }).map((_, i) => { const x = i * 140 - 40, h = 900 + ((i * 271) % 500);
      return <g key={i}><path d={`M${x},1400 L${x},${1400 - h} L${x + 40},${1400 - h - 80} L${x + 80},${1400 - h} L${x + 80},1400 Z`} fill="#0e1130" /><line x1={x + 40} y1={1400 - h - 80} x2={x + 40} y2={1400 - h - 200} stroke="#1e2240" strokeWidth={4} />
        <circle cx={x + 40} cy={1400 - h - 200} r={7} fill="#ff3a5a" opacity={(f + i * 7) % 40 < 20 ? 1 : 0.2} /></g>; })}</g>
    <rect y={600} width={W} height={500} fill="url(#fog11)" />
    <g transform={`translate(${-cam * 0.3 % 300},0)`}><g transform="translate(700,780) scale(0.7)"><rect x={0} y={0} width={360} height={220} rx={10} fill="#ff4fd0" opacity={0.12 * dim} stroke="#ff8fe0" strokeWidth={3} strokeOpacity={0.6 * dim} />
      <text x={180} y={90} textAnchor="middle" fontFamily={UI} fontWeight={800} fontSize={54} fill="#ffb8f0" opacity={0.85 * dim}>KẾT NỐI</text><text x={180} y={160} textAnchor="middle" fontFamily={UI} fontWeight={800} fontSize={54} fill="#9ff0ff" opacity={(0.5 + 0.4 * Math.sin(f / 5)) * dim}>24/7</text></g></g>
    <Neon y={1350} cam={cam} dim={dim} />
    {[0, 1, 2, 3].map((i) => { const x = ((f * (4 + i * 2) + i * 500) % 1500) - 200, y = 360 + i * 120; return <g key={`car${i}`}><rect x={x - 160} y={y + 4} width={160} height={4} fill={i % 2 ? "#ff4a5a" : "#9ff0ff"} opacity={0.5} /><rect x={x} y={y - 8} width={60} height={20} rx={10} fill="#2a2e48" /><circle cx={x + 58} cy={y + 2} r={5} fill="#fff6d0" /></g>; })}
    {rail && <g><rect y={1130} width={W} height={34} fill="#1a1d36" /><rect y={1126} width={W} height={4} fill="#4fd8ff" opacity={0.6} />{[120, 520, 920].map((x) => <rect key={x} x={x} y={1164} width={30} height={300} fill="#151830" />)}
      <g transform={`translate(${tx},1060)`}><rect width={900} height={70} rx={35} fill="#d8e0f0" /><rect y={40} width={900} height={8} fill="#ff4fd0" />{Array.from({ length: 8 }).map((_, k) => <rect key={k} x={40 + k * 105} y={14} width={70} height={22} rx={6} fill="#ffe9a8" opacity={0.9} />)}</g></g>}
    <rect y={1250} width={W} height={260} fill="url(#fog11)" opacity={0.8} />
  </g>;
};
// rooftop: wet floor with reflections, AC units with turning fans, water tank, antenna, sagging cables, railing
const Roof: React.FC<{ y?: number }> = ({ y = 1560 }) => {
  const f = useCurrentFrame();
  return <g><Wet y={y} c="#0c0e1c" lights={[[220, "#ff5fa2"], [840, "#4fd8ff"]]} /><rect y={y - 70} width={W} height={10} fill="#2a2e48" />{Array.from({ length: 18 }).map((_, i) => <rect key={i} x={i * 64} y={y - 70} width={7} height={70} fill="#2a2e48" />)}
    {[[60, 1], [880, -1]].map(([x, d], i) => <g key={i} transform={`translate(${x},${y - 20})`}><rect width={150} height={130} rx={8} fill="#22263c" /><circle cx={75} cy={60} r={44} fill="#14172a" />
      <g transform={`translate(75,60) rotate(${f * 12 * d})`}>{[0, 120, 240].map((a) => <rect key={a} x={-5} y={-40} width={10} height={40} rx={5} fill="#3a3f5a" transform={`rotate(${a})`} />)}</g></g>)}
    <g transform={`translate(780,${y - 360})`}><rect width={200} height={240} rx={20} fill="#1a1d30" /><path d="M0,0 Q100,-60 200,0" fill="#22263c" />{[30, 170].map((x) => <rect key={x} x={x} y={240} width={12} height={120} fill="#1a1d30" />)}</g>
    <line x1={140} y1={y - 520} x2={140} y2={y - 70} stroke="#2a2e48" strokeWidth={10} /><circle cx={140} cy={y - 520} r={9} fill="#ff3a5a" opacity={f % 30 < 15 ? 1 : 0.2} />
    <path d={`M140,${y - 430} Q460,${y - 330} 780,${y - 300}`} stroke="#14172a" strokeWidth={5} fill="none" /><path d={`M140,${y - 380} Q460,${y - 260} 900,${y - 330}`} stroke="#14172a" strokeWidth={4} fill="none" /></g>;
};
// his room at night: violet LED strip, window on the rain city, bed, shelf with a plant, monitor glow
const Room: React.FC<{ win?: boolean }> = ({ win = true }) => {
  const f = useCurrentFrame();
  return <g><rect width={W} height={H} fill="#0a0a18" /><rect y={200} width={W} height={10} fill="#b06aff" style={{ filter: "drop-shadow(0 0 30px #b06aff)" }} /><rect y={210} width={W} height={300} fill="url(#led11)" />
    {win && <g><clipPath id="rw11"><rect x={560} y={300} width={440} height={720} /></clipPath><g clipPath="url(#rw11)"><rect x={560} y={300} width={440} height={720} fill="#0c1030" /><g transform="translate(0,-330)"><Neon y={1300} cam={f * 0.5} dim={0.8} /></g><Rain3 o={0.4} lens={false} /></g>
      <rect x={560} y={300} width={440} height={720} fill="none" stroke="#1e2238" strokeWidth={26} /><line x1={780} y1={300} x2={780} y2={1020} stroke="#1e2238" strokeWidth={14} /></g>}
    <rect x={60} y={420} width={300} height={14} fill="#2a2440" /><path d="M120,420 Q100,330 150,300 Q140,360 170,420 Z M190,420 Q220,320 260,330 Q220,370 220,420 Z" fill="#1e3a2a" /><rect x={130} y={380} width={70} height={40} fill="#3a2e48" />
    <rect x={90} y={560} width={220} height={300} fill="#1a1630" /><rect x={110} y={580} width={180} height={260} fill="#2a1e40" opacity={0.8} /><text x={200} y={730} textAnchor="middle" fontFamily={UI} fontWeight={800} fontSize={40} fill="#6a4a9a">CITY</text>
    <rect y={1040} width={W} height={880} fill="#0c0b18" /><path d="M560,1500 L1080,1460 L1080,1920 L520,1920 Z" fill="#161428" /><rect x={600} y={1430} width={480} height={60} rx={20} fill="#2a2440" />
    <circle cx={110} cy={1180} r={200} fill="url(#cy11)" opacity={0.25} /></g>;
};
// server hall corridor receding to a vanishing point, LEDs blinking, ceiling light strips
const Servers: React.FC<{ c?: string; y?: number }> = ({ c = "#2fe6ff", y = 1500 }) => {
  const f = useCurrentFrame();
  const vx = 540, vy = 820;
  return <g><rect width={W} height={H} fill="#04051a" />
    {[-1, 1].map((sd) => Array.from({ length: 7 }).map((_, i) => { const t0 = i / 7, t1 = (i + 1) / 7, ease2 = (t: number) => t * t;
      const xo = (t: number) => vx + sd * (60 + ease2(t) * 900), yt = (t: number) => vy - 40 - ease2(t) * 900, yb = (t: number) => vy + 40 + ease2(t) * (y - vy);
      return <g key={`${sd}${i}`}><path d={`M${xo(t0)},${yt(t0)} L${xo(t1)},${yt(t1)} L${xo(t1)},${yb(t1)} L${xo(t0)},${yb(t0)} Z`} fill={i % 2 ? "#1a1f48" : "#222858"} stroke="#3a4280" strokeWidth={2} />
        {Array.from({ length: 6 }).map((_, k) => { const tt = (t0 + t1) / 2, yy = yt(tt) + (yb(tt) - yt(tt)) * (0.15 + k * 0.13); return <circle key={k} cx={xo(tt)} cy={yy} r={3 + ease2(tt) * 10} fill={(f + k * 7 + i * 13) % 24 < 12 ? c : "#ff3a8a"} opacity={0.95} />; })}</g>; }))}
    {Array.from({ length: 6 }).map((_, i) => { const t = (i + 1) / 7, yy = vy - 40 - t * t * 900; return <rect key={i} x={vx - 30 - t * t * 300} y={yy - 4} width={60 + t * t * 600} height={6 + t * 10} fill={c} opacity={0.35} />; })}
    <Grid y={vy + 40} c={c} sp={0.3} /><rect y={vy - 200} width={W} height={400} fill="url(#fog11)" opacity={0.6} /></g>;
};
// street props: neon lamp posts, a glowing vending machine, steam from a vent, crossing light
const Street: React.FC<{ y?: number }> = ({ y = 1500 }) => {
  const f = useCurrentFrame();
  return <g>{[70, 1010].map((x, i) => <g key={x}><rect x={x - 8} y={y - 620} width={16} height={620} fill="#1a1d30" /><rect x={x - 10} y={y - 620} width={20} height={160} rx={10} fill={i ? "#4fd8ff" : "#ff5fd0"} style={{ filter: `drop-shadow(0 0 20px ${i ? "#4fd8ff" : "#ff5fd0"})` }} /></g>)}
    <g transform={`translate(820,${y - 330})`}><rect width={150} height={330} rx={8} fill="#1e2440" /><rect x={12} y={14} width={126} height={190} fill="#9ff0ff" opacity={0.75} />{Array.from({ length: 9 }).map((_, k) => <rect key={k} x={22 + (k % 3) * 38} y={26 + Math.floor(k / 3) * 60} width={26} height={44} rx={6} fill={["#ff5fa2", "#ffd166", "#5aff9a"][k % 3]} />)}<rect x={30} y={230} width={90} height={30} fill="#0a0c18" /></g>
    {[0, 1, 2, 3].map((i) => { const t = ((f + i * 15) % 60) / 60; return <circle key={i} cx={300 + Math.sin(t * 6 + i) * 30} cy={y - t * 380} r={30 + t * 70} fill="#c8d0f0" opacity={(1 - t) * 0.18} />; })}
    <g transform={`translate(230,${y - 520})`}><rect x={-6} y={0} width={12} height={520} fill="#1a1d30" /><rect x={-34} y={-10} width={68} height={130} rx={12} fill="#0a0c18" /><circle cy={25} r={20} fill="#ff3a3a" /><circle cy={85} r={20} fill="#2a2030" /></g></g>;
};
// blurred bedroom behind a phone close-up: depth of field
const PhoneBg = () => <g><g style={{ filter: "blur(16px) brightness(0.7)" }}><Room /></g>
  {Array.from({ length: 12 }).map((_, i) => <circle key={i} cx={rnd(i * 3) * W} cy={200 + rnd(i * 7) * 900} r={30 + rnd(i) * 60} fill={["#b06aff", "#4fd8ff", "#ff5fd0"][i % 3]} opacity={0.12} />)}</g>;

// ---------- scenes ----------
// 1 "…trong đêm thật dài": rooftop over the cyber city, he looks at the phone; title glitches in
const S1 = () => {
  const f = useCurrentFrame();
  return <Cam from={[0, -60, 1.12]} to={[0, 0, 1]}><Sky /><Cyber cam={f} /><DigiRain o={0.12} /><Roof y={1600} />
    <Him x={540} y={1880} s={1.15} back quiet pose={{ rA1: -20, rA2: 100 }} /><circle cx={600} cy={1380} r={90} fill="url(#cy11)" opacity={0.6} />
    <GTitle t="MẤT KẾT NỐI" y={430} o={ease(f, 10, 30)} /><Wifi x={540} y={720} s={0.7} bars={3} /><Rain3 o={0.35} lens={false} /></Cam>;
};
// 2 "thêm lý do để…": the chat at 02:47 — his message sits there, she types… then stops
const S2 = () => {
  const f = useCurrentFrame();
  const dots = f > 30 && f < 70;
  return <Cam from={[0, 40, 1.08]} to={[0, 0, 1]}><PhoneBg /><Phone x={540} y={980} s={1.6}>
    <ChatHead /><text x={0} y={-250} textAnchor="middle" fontFamily={UI} fontSize={22} fill="#6a70a0">02:47</text>
    <Bubble y={-180} t="Ngủ ngon nhé" /><Bubble y={-90} t="Anh nhớ em" me /><Bubble y={0} t="Em ngủ chưa?" me st={f > 20 ? "Đã xem" : "Đã gửi"} />
    {dots && <g><rect x={-185} y={90} width={120} height={60} rx={30} fill="#2a2e48" />{[0, 1, 2].map((i) => <circle key={i} cx={-150 + i * 26} cy={120 - Math.max(0, Math.sin(f / 3 - i)) * 8} r={8} fill="#aab" />)}</g>}
  </Phone><BigHand x={760} y={1760} rot={-20} s={0.9} sleeve="#252b40" /><Scan o={0.25} /></Cam>;
};
// 3 "để lại trong bao nỗi…": alone in the dark room, the only light is the screen on his face
const S3 = () => {
  return <Cam from={[0, 0, 1]} to={[0, -80, 1.12]}><Room /><Him x={380} y={1900} s={1.35} pose={{ rA1: -30, rA2: 120, rHold: <Cell />, head: 6 }} />
    <circle cx={420} cy={1180} r={260} fill="url(#cy11)" opacity={0.4} /><Scan o={0.2} /></Cam>;
};
// 4 "lời thì thầm lẫn nhau bên tay" (memory): the two of them, sharing earbuds, replayed as a hologram above the phone
const S4 = () => {
  const f = useCurrentFrame();
  return <g><Servers />
    <path d="M540,1620 L180,700 L900,700 Z" fill="url(#beam11)" /><Phone x={540} y={1700} s={0.45} r={0} />
    <Holo><Him x={440} y={1480} s={0.95} quiet pose={{ head: 6, rA1: -20 }} /><She x={650} y={1480} s={0.95} smile={1} pose={{ head: -10 }} />
      <path d="M470,980 Q545,1060 620,995" stroke="#fff" strokeWidth={5} fill="none" /></Holo>
    <Wifi x={540} y={500} s={0.6} bars={3} /><Scan o={0.4} /><text x={540} y={1840} textAnchor="middle" fontFamily={MONO} fontSize={30} fill="#7fe6ff" opacity={0.7}>memory_0214.holo  ▶ {String(Math.floor(f / 3) % 60).padStart(2, "0")}s</text></g>;
};
// 5 "ta mất nhau thật rồi": her hologram alone — red alert, she breaks into pixels
const S5 = () => {
  const f = useCurrentFrame();
  const p = ease(f, 15, 75);
  return <Glitch on={useGl([0, 14, 40], 0.1)}><Servers c="#ff2f6a" />
    <path d="M540,1620 L220,700 L860,700 Z" fill="url(#beam11)" opacity={1 - p} />
    <Dissolve p={p} x={330} y={700} w={420} h={900}><Holo><She x={540} y={1540} s={1.1} smile={0} pose={{ head: 4 }} /></Holo></Dissolve>
    <g opacity={0.6 + 0.4 * Math.sin(f / 2)}><rect x={90} y={280} width={900} height={120} rx={16} fill="#ff2f5a" opacity={0.9} /><text x={540} y={360} textAnchor="middle" fontFamily={UI} fontSize={52} fontWeight={800} fill="#fff">KẾT NỐI BỊ GIÁN ĐOẠN</text></g>
    <Scan o={0.45} /></Glitch>;
};
// 6 "em ơi": his hand reaches into the cloud of pixels — they slip through his fingers
const S6 = () => {
  const f = useCurrentFrame();
  return <g><Sky top="#06041a" bot="#1a0a30" />{Array.from({ length: 60 }).map((_, i) => { const t = ((f * 0.02 + rnd(i)) % 1); return <rect key={i} x={200 + rnd(i * 3) * 700 + Math.sin(f / 10 + i) * 30} y={1400 - t * 1300} width={22} height={22} fill={["#4fe0ff", "#c9d6ff", "#ff6fd8"][i % 3]} opacity={(1 - t) * 0.9} />; })}
    <BigHand x={540} y={1900} rot={-8 + Math.sin(f / 12) * 3} s={1.5} curl={ease(f, 20, 50) * 0.5} sleeve="#252b40" /><Scan o={0.3} /></g>;
};
// 7 "ta … chia đôi": split screen — him in a blue city, her in a pink one; the frame tears apart
const S7 = () => {
  const f = useCurrentFrame();
  const g = ease(f, 40, 90, 0, 120, Easing.in(Easing.cubic));
  return <g><rect width={W} height={H} fill="#07031a" /><Noise x={540 - g} w={g * 2} o={g > 4 ? 1 : 0} />
    <clipPath id="l7"><path d="M0,0 L560,0 L500,700 L580,1200 L520,1920 L0,1920 Z" /></clipPath><clipPath id="r7"><path d="M560,0 L1080,0 L1080,1920 L520,1920 L580,1200 L500,700 Z" /></clipPath>
    <g transform={`translate(${-g},0)`} clipPath="url(#l7)"><Sky top="#04081e" bot="#123060" /><Cyber cam={f} dim={0.7} rail={false} /><Wet y={1450} lights={[[200, "#4fd8ff"]]} /><Street y={1450} /><Him x={300} y={1860} s={1.25} pose={{ rA1: -30, rA2: 120, rHold: <Cell />, head: 6 }} /></g>
    <g transform={`translate(${g},0)`} clipPath="url(#r7)"><Sky top="#1e0420" bot="#6a1a4a" /><Cyber cam={-f} dim={0.7} pink rail={false} /><Wet y={1450} c="#2a0e24" lights={[[860, "#ff5fa2"]]} /><She x={800} y={1860} s={1.25} pose={{ rA1: -30, rA2: 120, rHold: <Cell />, head: -6 }} /></g>
    <path d="M560,0 L500,700 L580,1200 L520,1920" stroke="#fff" strokeWidth={6} fill="none" opacity={g < 4 ? 0.9 : 0} /><Rain3 o={0.3} /></g>;
};
// 8 "anh sẽ luôn ghi nhớ em trong từng tin…": he stands in a void of their old messages floating like stars
const MSGS = ["Về đến nhà chưa?", "Nhớ anh", "Mai gặp nhé", "Ngủ ngon", "Yêu anh", "Đợi em chút", "Hôm nay mưa", "Anh ăn chưa?", "Em đến rồi", "Ừ"];
const S8 = () => {
  const f = useCurrentFrame();
  return <Cam from={[0, 0, 1.1]} to={[0, 0, 1]}><Sky top="#03041a" bot="#180c3a" /><Grid y={1450} sp={0.4} />
    {MSGS.map((t, i) => { const x = 120 + rnd(i * 3) * 820, y = 250 + rnd(i * 7) * 1050 + Math.sin(f / 20 + i) * 20, me = i % 2 === 1, w = 40 + t.length * 18;
      return <g key={i} opacity={0.5 + 0.5 * Math.sin(f / 15 + i)} style={{ filter: `drop-shadow(0 0 10px ${me ? "#3a7bff" : "#ff6fd8"})` }}><rect x={x - w / 2} y={y - 32} width={w} height={60} rx={28} fill={me ? "#3a7bff" : "#3a2e58"} /><text x={x} y={y + 9} textAnchor="middle" fontFamily={UI} fontSize={28} fill="#fff">{t}</text></g>; })}
    <Him x={540} y={1800} s={1.0} back quiet pose={{ head: -6 }} /><Scan o={0.25} /></Cam>;
};
// 9 "dừng lại như thế, xa": sending… stuck at 99% — failed
const S9 = () => {
  const f = useCurrentFrame();
  const p = Math.min(0.99, ease(f, 0, 35, 0, 1.2));
  const fail = f > 42;
  return <Glitch on={useGl([42], 0)}><PhoneBg /><Phone x={540} y={960} s={1.6} glow={fail ? "rgba(255,60,90,0.6)" : undefined}>
    <ChatHead /><Bubble y={-150} t="Mình nói chuyện chút nhé?" me err={fail} st={fail ? "Không gửi được" : "Đang gửi…"} />
    <rect x={-160} y={60} width={320} height={22} rx={11} fill="#22263e" /><rect x={-160} y={60} width={320 * p} height={22} rx={11} fill={fail ? "#ff3a5a" : "#3a7bff"} />
    <text x={0} y={130} textAnchor="middle" fontFamily={MONO} fontSize={30} fill={fail ? "#ff5a7a" : "#9fb0ff"}>{fail ? "Gửi thất bại" : `${Math.round(p * 100)}%`}</text></Phone><Scan o={0.25} /></Glitch>;
};
// 10 instrumental: flying over the cyber city, binary rain, the Wi-Fi bars in the sky drop one by one
const S10 = () => {
  const f = useCurrentFrame();
  const bars = 3 - Math.min(3, Math.floor(f / 30));
  return <Cam from={[0, 0, 1]} to={[0, 60, 1.1]} rot={-2}><Sky /><Cyber cam={f * 4} /><Wet y={1500} lights={[[260, "#4fd8ff"], [800, "#ff5fa2"]]} /><DigiRain o={0.4} />
    {[0, 1, 2].map((i) => <g key={i} transform={`translate(${((f * (3 + i) + i * 400) % 1400) - 200},${600 + i * 180})`}><rect x={-40} y={-8} width={80} height={16} rx={8} fill="#2a2e48" /><circle cx={-40} cy={-8} r={6} fill={i % 2 ? "#ff3a5a" : "#7fe6ff"} /><circle cx={40} cy={-8} r={6} fill="#7fe6ff" /></g>)}
    <Wifi x={540} y={520} s={1.1} bars={bars} cross={bars === 0} /><Rain3 o={0.4} /></Cam>;
};
// 11 "anh hay là trong em…": the night metro — her hologram only exists in the window's reflection
const S11 = () => {
  const f = useCurrentFrame();
  return <g><rect width={W} height={H} fill="#141828" /><rect x={0} y={360} width={W} height={760} fill="#060818" /><g clipPath="url(#win11)"><clipPath id="win11"><rect x={0} y={360} width={W} height={760} /></clipPath>
      <g transform="translate(0,-400)"><Neon y={1450} cam={f * 30} dim={0.7} /></g>{Array.from({ length: 6 }).map((_, i) => <rect key={i} x={((-f * 80 + i * 400) % 1600) + 1080} y={420 + i * 110} width={300} height={6} fill="#fff4d0" opacity={0.6} />)}
      <Holo o={0.5}><She x={780} y={1300} s={0.9} smile={0.4} pose={{ head: -6 }} /></Holo></g>
    {[0, 360, 720].map((x) => <rect key={x} x={x - 20} y={360} width={40} height={760} fill="#2a3048" />)}<rect y={1120} width={W} height={800} fill="#2a3048" /><rect y={300} width={W} height={60} fill="#3a4060" />
    <rect x={150} y={230} width={10} height={300} fill="#8a90b0" /><Him x={330} y={1900} s={1.35} pose={{ lA1: 150, lA2: 10, head: -10 }} /><Scan o={0.2} /></g>;
};
// 12 "bao nhiêu suy nghĩ, yêu thương nay còn đâu": notifications swirl around his head
const NOTES: [string, string][] = [["Em đã xem", "#7fe6ff"], ["1 tin nhắn mới", "#ff6fd8"], ["Không có mạng", "#ff5a7a"], ["Đã xóa ảnh", "#ffd166"], ["Đang kết nối…", "#7fe6ff"]];
const S12 = () => {
  const f = useCurrentFrame();
  return <g><g style={{ filter: "blur(6px) brightness(0.8)" }}><Room /></g><DigiRain o={0.12} c="#ff6fd8" /><Him x={540} y={2500} s={2.6} pose={{ head: -4 }} />
    {NOTES.map(([t, c], i) => { const a = f / 30 + (i / NOTES.length) * Math.PI * 2; return <Toast key={i} x={540 + Math.cos(a) * 300} y={760 + Math.sin(a) * 420} t={t} c={c} s={0.8 + 0.2 * Math.sin(a)} r={Math.cos(a) * 6} o={0.55 + 0.45 * Math.sin(a)} />; })}
    <Scan o={0.25} /></g>;
};
// 13 "tình yêu nghe hơi vô lý": a pixel heart cracks down the middle and glitches out
const PIX = ["01100110", "11111111", "11111111", "11111111", "01111110", "00111100", "00011000"];
const S13 = () => {
  const f = useCurrentFrame();
  const c = ease(f, 15, 45, 0, 1);
  return <Glitch on={useGl([15, 30], 0.12)}><Servers c="#ff2fd0" />
    {PIX.flatMap((row, r) => row.split("").map((v, k) => v === "1" && <rect key={`${r}-${k}`} x={540 - 360 + k * 90 + (k < 4 ? -1 : 1) * c * 90} y={520 + r * 90 + c * (k < 4 ? 30 : -10) + (r > 4 ? c * c * 200 : 0)} width={84} height={84} fill={(r + k) % 3 === 0 ? "#ff6fa0" : "#ff2f6a"} opacity={1 - c * 0.3} transform={`rotate(${(k < 4 ? -1 : 1) * c * 8},540,900)`} />))}
    <Scan o={0.4} /></Glitch>;
};
// 14 chorus "ta mất kết nối thật rồi": a giant billboard shouts it over the rain street
const S14 = () => {
  const f = useCurrentFrame();
  return <Glitch on={useGl([0, 25], 0.08)}><Sky /><Cyber cam={f * 2} dim={0.5} rail={false} /><Wet y={1500} lights={[[540, "#ff3a5a"], [200, "#4fd8ff"]]} /><Street />
    <rect x={120} y={260} width={840} height={760} rx={16} fill="#0a0612" stroke="#ff3a5a" strokeWidth={8} style={{ filter: "drop-shadow(0 0 40px #ff3a5a)" }} />
    <Wifi x={540} y={720} s={1.5} bars={0} c="#ff3a5a" cross /><GTitle t="MẤT KẾT NỐI" y={900} s={100} /><Noise x={130} y={270} w={820} h={740} o={0.25} />
    <Him x={540} y={1820} s={0.9} back quiet /><Rain3 /><Scan o={0.3} /></Glitch>;
};
// 15 "đã mất kết nối thật rồi": the storm — the signal tower dies light by light
const S15 = () => {
  const f = useCurrentFrame();
  return <g><Sky top="#05051a" bot="#2a2a48" /><Lightning at={[6, 34]} /><path d="M-100,1500 Q540,1250 1180,1500 L1180,1920 L-100,1920 Z" fill="#0c0e1c" />
    <Tower x={600} y={1360} s={1.1} alive={1 - ease(f, 8, 45)} /><Him x={300} y={1520} s={0.45} back quiet /><Rain3 wind={14} /></g>;
};
// 16 "em ơi" (held): on the rooftop he raises the phone to the sky searching for any signal — no bars
const S16 = () => {
  const f = useCurrentFrame();
  return <Cam from={[0, 80, 1.15]} to={[0, 0, 1]}><Sky top="#04051a" bot="#1a1438" /><Cyber cam={f} dim={0.6} /><Roof y={1620} />
    <Speed o={0.35} y={900} r0={420} c="#9fe6ff" /><Him x={520} y={1880} s={1.3} pose={{ rA1: -158, rA2: -6, rHold: <Cell />, head: -12 }} />
    <Wifi x={680} y={520} s={0.6} bars={f % 20 < 3 ? 1 : 0} cross={f % 20 >= 3} /><Rain3 /></Cam>;
};
// 17 (her city): "Cuộc gọi nhỡ (3)" — she holds the phone to her chest and doesn't answer
const S17 = () => {
  const f = useCurrentFrame();
  return <g><Sky top="#1e0420" bot="#5a1a48" /><Cyber cam={-f} dim={0.6} pink /><rect y={1500} width={W} height={420} fill="#1a0a1c" /><rect y={1440} width={W} height={14} fill="#5a3a5a" />{Array.from({ length: 18 }).map((_, i) => <rect key={i} x={i * 64} y={1450} width={8} height={70} fill="#5a3a5a" />)}
    <She x={560} y={1880} s={1.35} smile={0} pose={{ lA1: -30, lA2: -110, rA1: 30, rA2: 110, head: 8, nod: 0.4 }} />
    <Toast x={540} y={420} t="Cuộc gọi nhỡ (3)" c="#ff6fd8" o={ease(f, 5, 15)} /><Rain3 o={0.4} /><Scan o={0.2} /></g>;
};
// 18 "trong anh hay là trong em đã đổi thay": on the neon crosswalk they pass each other — the frame glitches as they cross
const S18 = () => {
  const f = useCurrentFrame();
  return <Glitch on={useGl([40, 46], 0)}><Sky /><g transform="translate(0,-120)"><Cyber cam={f * 0.5} dim={0.6} /></g><Wet y={1300} c="#12142a" lights={[[200, "#ff5fa2"], [880, "#4fd8ff"]]} /><Street y={1320} />
    {Array.from({ length: 7 }).map((_, i) => <rect key={i} x={i * 160} y={1560} width={100} height={260} fill="#e8eaf6" opacity={0.6} transform="skewX(-10)" />)}
    {heWalk(f * 1.3, 1.1, 1000 - f * 5, 1760, -1)}{sheWalk(f * 1.3, 1.1, 80 + f * 5, 1720, 1)}<Rain3 o={0.4} /></Glitch>;
};
// 19 "bao nhiêu suy nghĩ…": "Anh nhớ em" — failed, retry, failed, retry, failed
const S19 = () => {
  const f = useCurrentFrame();
  const n = Math.min(3, 1 + Math.floor(f / 22));
  return <g><PhoneBg /><Phone x={540} y={960} s={1.6} glow="rgba(255,60,90,0.5)"><ChatHead st="Không hoạt động" />
    {Array.from({ length: n }).map((_, i) => <Bubble key={i} y={-150 + i * 140} t="Anh nhớ em" me err st="Không gửi được. Nhấn để thử lại" s={ease(f - i * 22, 0, 8, 0.6, 1, Easing.out(Easing.back(2)))} />)}</Phone>
    <BigHand x={760} y={1760} rot={-20} s={0.9} sleeve="#252b40" /><Scan o={0.25} /></g>;
};
// 20 "anh còn yêu…": extreme close-up, the blue light of the screen on his face, one tear
const S20 = () => {
  const f = useCurrentFrame();
  return <g><Sky top="#04051a" bot="#0a1030" /><Him x={540} y={4060} s={5.4} pose={{ head: 3 }} /><Tear x={410} y={1150} s={1.6} p={ease(f, 10, 60)} />
    <rect width={W} height={H} fill="#3a9fff" opacity={0.1 + 0.04 * Math.sin(f / 3)} /><Scan o={0.3} /></g>;
};
// 21 "mất kết nối thật rồi": walking the neon street, the words slam onto the screen
const S21 = () => {
  const f = useCurrentFrame();
  return <Glitch on={useGl([0, 8], 0.05)}><Sky /><Cyber cam={f * 3} /><Wet y={1500} lights={[[300, "#ff5fa2"], [800, "#4fd8ff"]]} /><Street /><Streaks o={0.3} dir={-1} c="#9fe6ff" />
    {heWalk(f * 1.6, 1.15, 540, 1860)}<Kan t="MẤT KẾT NỐI" y={420} at={2} c="#7fe6ff" s={130} /><Rain3 /></Glitch>;
};
// 22 "đã mất kết nối thật rồi": her full hologram scatters upward; he reaches too late
const S22 = () => {
  const f = useCurrentFrame();
  const p = ease(f, 10, 80);
  return <g><Servers y={1650} />
    <Dissolve p={p} x={540} y={600} w={440} h={1150}><Holo><She x={760} y={1700} s={1.3} smile={0.1} pose={{ head: -6, lA1: 20 }} /></Holo></Dissolve>
    <Him x={300} y={1880} s={1.35} back quiet pose={{ rA1: -100, rA2: -10 }} /><Scan o={0.35} /></g>;
};
// 23 instrumental: a data tunnel rushing past
const S23 = () => {
  const f = useCurrentFrame();
  return <g><rect width={W} height={H} fill="#03020c" />{Array.from({ length: 14 }).map((_, i) => { const t = ((i / 14 + f * 0.012) % 1), s = 0.05 + t * t * 3;
    return <rect key={i} x={540 - 400 * s} y={960 - 700 * s} width={800 * s} height={1400 * s} rx={60 * s} fill="none" stroke={i % 2 ? "#ff2fd0" : "#2fe6ff"} strokeWidth={2 + t * 10} opacity={t} />; })}
    <Speed o={0.4} r0={200} c="#9fe6ff" /><Streaks o={0.3} c="#ff6fd8" /><DigiRain o={0.25} /><Wifi x={540} y={1000} s={0.4} bars={0} cross c="#ff3a5a" /></g>;
};
// 24 instrumental: from his window, the city goes dark block by block — one window far away stays lit
const S24 = () => {
  const f = useCurrentFrame();
  const off = ease(f, 0, 70);
  return <g><Sky top="#03041a" bot="#10102a" />{Array.from({ length: 9 }).map((_, i) => { const h = 400 + ((i * 211) % 500), x = i * 125 - 20;
      return <g key={i}><rect x={x} y={1400 - h} width={115} height={h + 200} fill="#10132a" />{Array.from({ length: Math.floor(h / 70) * 3 }).map((_, k) => { const keep = i === 6 && k === 4, lit = keep || rnd(i * 50 + k) > off;
        return <rect key={k} x={x + 14 + (k % 3) * 34} y={1400 - h + 24 + Math.floor(k / 3) * 70} width={22} height={34} fill={keep ? "#ff9ad8" : "#ffd98a"} opacity={lit ? (keep ? 0.7 + 0.3 * Math.sin(f / 5) : (k * 5 + i) % 3 === 0 ? 0.8 : 0.15) : 0.03} style={keep ? { filter: "drop-shadow(0 0 12px #ff6fd8)" } : undefined} />; })}</g>; })}
    <rect x={0} y={0} width={W} height={H} fill="none" stroke="#151829" strokeWidth={120} /><rect x={0} y={1380} width={W} height={540} fill="#0a0b16" />
    <Him x={360} y={2050} s={1.5} back quiet pose={{ head: 6 }} /><Rain3 o={0.25} lens={false} /></g>;
};
// 25 "…nhau thật rồi, em ơi": holographic photos of their days glitch into static, one by one
const PHOTO = (k: number) => [<g key="u"><rect width={260} height={200} fill="#3a4a7a" /><path d="M60,110 Q130,40 200,110 Z" fill="#e8607a" /><rect x={128} y={110} width={4} height={60} fill="#ddd" /><circle cx={105} cy={140} r={14} fill="#f1d2b4" /><circle cx={155} cy={140} r={14} fill="#f1d2b4" /></g>,
  <g key="s"><rect width={260} height={200} fill="#f6a07a" /><circle cx={130} cy={110} r={40} fill="#ffd27a" /><rect y={120} width={260} height={80} fill="#3a5aa0" /></g>,
  <g key="h"><rect width={260} height={200} fill="#ffe0ec" /><path d="M130,150 C70,110 80,60 110,60 C122,60 130,72 130,80 C130,72 138,60 150,60 C180,60 190,110 130,150 Z" fill="#e8607a" /></g>,
  <g key="c"><rect width={260} height={200} fill="#2a2e48" /><circle cx={80} cy={70} r={30} fill="#ffd98a" /><rect x={40} y={130} width={180} height={50} fill="#4a3a5a" /></g>][k];
const S25 = () => {
  const f = useCurrentFrame();
  return <Cam from={[0, 0, 1.06]} to={[0, 0, 1]}><g opacity={0.8}><Servers c="#b06aff" /></g>
    {[0, 1, 2, 3].map((k) => { const dead = f > 20 + k * 22, x = [150, 600, 200, 640][k], y = [380, 520, 900, 1080][k] + Math.sin(f / 18 + k) * 14;
      return <g key={k} transform={`translate(${x},${y}) rotate(${[-6, 5, 4, -4][k]})`}><rect x={-14} y={-14} width={288} height={260} fill="#e8eef8" opacity={0.85} />
        {dead ? <g><rect width={260} height={200} fill="#111" /><Noise w={260} h={200} /></g> : <Holo>{PHOTO(k)}</Holo>}</g>; })}
    <Him x={540} y={1860} s={1.1} pose={{ head: 8 }} /><Scan o={0.35} /></Cam>;
};
// 26 "ta … chia đôi": the earbud pair, one in his palm, one in hers, two cities apart
const Bud = () => <g><ellipse rx={30} ry={22} fill="#f4f6fa" /><rect x={-8} y={10} width={16} height={60} rx={8} fill="#f4f6fa" /><circle cx={-6} cy={-4} r={8} fill="#c8ccd8" /></g>;
const S26 = () => {
  const f = useCurrentFrame();
  const a = ease(f, 0, 70, 0, 60);
  return <g><clipPath id="l26"><rect width={540} height={H} /></clipPath><clipPath id="r26"><rect x={540} width={540} height={H} /></clipPath>
    <g clipPath="url(#l26)"><Sky top="#04081e" bot="#123060" /><Rain3 o={0.4} lens={false} /><BigHand x={300 - a} y={1500} rot={18} s={1.1} curl={0.3} sleeve="#252b40" /><g transform={`translate(${300 - a},1290)`}><Bud /></g></g>
    <g clipPath="url(#r26)"><Sky top="#1e0420" bot="#6a1a4a" /><Rain3 o={0.3} lens={false} /><BigHand x={780 + a} y={1500} rot={-18} s={1.0} curl={0.3} sleeve="#c9d6ff" skin="#f3d6bd" /><g transform={`translate(${780 + a},1290) scale(-1,1)`}><Bud /></g></g>
    <rect x={536} width={8} height={H} fill="#fff" opacity={0.8} />
    <g transform="translate(540,560)"><circle r={90} fill="#07031a" stroke="#7fe6ff" strokeWidth={6} /><path d="M-30,-40 L30,20 L0,50 L0,-50 L30,-20 L-30,40" stroke="#7fe6ff" strokeWidth={10} fill="none" strokeLinejoin="round" /><path d="M-80,80 L80,-80" stroke="#ff3a5a" strokeWidth={12} strokeLinecap="round" opacity={ease(f, 20, 30)} /></g>
    <Scan o={0.2} /></g>;
};
// 27 "anh sẽ luôn ghi nhớ em trong từng tin…": a long message typed under the bus-stop neon — saved as a draft, never sent
const DRAFT = ["Anh vẫn nhớ em", "trong từng tin nhắn,", "từng đêm mất ngủ…", "Nếu có một ngày", "em kết nối lại…"];
const S27 = () => {
  const f = useCurrentFrame();
  const n = Math.floor(f * 1.1);
  let left = n;
  return <g><PhoneBg /><Phone x={540} y={940} s={1.6}><ChatHead st="Không hoạt động" />
    <rect x={-185} y={-250} width={370} height={400} rx={20} fill="#1a1e38" />{DRAFT.map((l, i) => { const t = l.slice(0, Math.max(0, left)); left -= l.length; return <text key={i} x={-160} y={-190 + i * 64} fontFamily={UI} fontSize={30} fill="#e8ecff">{t}{left < 0 && left > -l.length - 1 && f % 16 < 8 ? "|" : ""}</text>; })}
    <g opacity={ease(f, 90, 100)}><rect x={-120} y={200} width={240} height={64} rx={32} fill="#2a2e48" /><text x={0} y={242} textAnchor="middle" fontFamily={UI} fontSize={28} fill="#9fb0ff">Đã lưu nháp</text></g></Phone>
    <BigHand x={760} y={1740} rot={-20} s={0.9} sleeve="#252b40" /><Scan o={0.25} /></g>;
};
// 28 "vậy mà dừng lại như thế, xa": he walks away down the endless grid; one Wi-Fi bar flickers at the horizon
const S28 = () => {
  const f = useCurrentFrame();
  const p = ease(f, 0, 120, 0, 1);
  return <g><Sky top="#04041a" bot="#3a0f4a" /><circle cx={540} cy={1050} r={260} fill="#ff6fa0" opacity={0.25} /><circle cx={540} cy={1050} r={180} fill="#ff9ac0" opacity={0.35} /><Grid y={1100} sp={1} />
    <Him x={540} y={1860 - p * 700} s={1.3 - p * 1.0} back quiet pose={{ lLift: Math.max(0, Math.sin(f / 4)), rLift: Math.max(0, -Math.sin(f / 4)) }} />
    <Wifi x={540} y={900} s={0.45} bars={f % 24 < 12 ? 1 : 0} /><Rain3 o={0.25} lens={false} /><Scan o={0.25} /></g>;
};
// 29 outro: rooftop, the whole city — far away a single pink window still lit
const S29 = () => {
  const f = useCurrentFrame();
  return <Cam from={[0, 0, 1]} to={[60, -40, 1.12]}><Sky top="#03041a" bot="#14102e" /><Cyber cam={f * 0.3} dim={0.25} /><circle cx={900} cy={1040} r={60} fill="url(#pk11)" /><rect x={890} y={1030} width={20} height={26} fill="#ff9ad8" opacity={0.7 + 0.3 * Math.sin(f / 6)} />
    <Roof y={1620} /><Him x={360} y={1880} s={1.2} back quiet pose={{ head: 10 }} /><DigiRain o={0.12} /><Rain3 o={0.3} lens={false} /></Cam>;
};
// 30 outro: the phone in the dark — "Đang kết nối lại…" forever; one bar lights once, then the title
const S30 = () => {
  const f = useCurrentFrame();
  const t = ease(f, 120, 150);
  return <g><rect width={W} height={H} fill="#020208" /><Phone x={540} y={980} s={1.3} glow="rgba(120,220,255,0.35)">
    <Wifi x={0} y={-40} s={0.9} bars={f > 95 && f < 115 ? 1 : 0} cross={!(f > 95 && f < 115)} />
    <g transform={`translate(0,130) rotate(${f * 8})`}>{Array.from({ length: 8 }).map((_, i) => <circle key={i} cx={Math.cos((i / 8) * Math.PI * 2) * 40} cy={Math.sin((i / 8) * Math.PI * 2) * 40} r={8} fill="#7fe6ff" opacity={(i + 1) / 8} />)}</g>
    <text x={0} y={250} textAnchor="middle" fontFamily={UI} fontSize={34} fill="#9fb0ff">Đang kết nối lại…</text></Phone>
    <g opacity={t}><GTitle t="Mất Kết Nối" y={330} s={120} /></g><Scan o={0.3} /></g>;
};

// cut times are song seconds, on the sung phrase starts
const CUTS: [React.FC, number, Enter][] = [
  [S1, 120.0, "fade"], [S2, 122.3, "zoom"], [S3, 125.4, "fade"], [S4, 128.9, "fade"],
  [S5, 132.5, "flash"], [S6, 135.1, "cut"], [S7, 136.8, "slide"], [S8, 139.8, "fade"], [S9, 144.0, "zoom"],
  [S10, 145.8, "whip"], [S11, 149.3, "fade"], [S12, 151.8, "zoom"], [S13, 154.3, "cut"],
  [S14, 156.0, "flash"], [S15, 157.8, "whip"], [S16, 159.5, "zoom"], [S17, 161.6, "fade"], [S18, 163.5, "slide"], [S19, 166.4, "cut"],
  [S20, 168.6, "fade"], [S21, 170.8, "flash"], [S22, 172.3, "fade"], [S23, 175.0, "zoom"], [S24, 177.6, "fade"],
  [S25, 179.9, "fade"], [S26, 183.6, "slide"], [S27, 187.0, "fade"], [S28, 190.8, "fade"], [S29, 195.5, "fade"], [S30, 200.5, "fade"],
];
const SCENES = CUTS.map(([C, at, enter], i) => ({ C, at: A(at), enter, zoom: (i % 2 ? [1, 1.04] : [1.04, 1]) as [number, number] }));

const usePunch = () => {
  const t = useCurrentFrame() / FPS;
  let last = -9;
  for (const b of BEATS11) { if (b <= t) last = b; else break; }
  const chorus = (t > A(156) && t < A(175)) || (t > A(132.5) && t < A(139.8));
  return 1 + (chorus ? 0.01 : 0.004) * Math.exp(-(t - last) * 9);
};

const Hook11: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const end = fr(A(END));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${usePunch()})` }}>
        {SCENES.map((s, i) => {
          const from = fr(s.at);
          const to = i + 1 < SCENES.length ? fr(SCENES[i + 1].at) + T : end;
          return (
            <Sequence key={i} from={from} durationInFrames={to - from}>
              <AtCtx.Provider value={from}>
                <SceneWrap enter={s.enter} zoom={s.zoom}><Defs /><Defs9 /><Defs11 /><s.C /></SceneWrap>
              </AtCtx.Provider>
            </Sequence>
          );
        })}
      </AbsoluteFill>
      <Polish />
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [end - 45, end], [0, 1], clamp) }} />
      <Audio src={staticFile("song10.mp3")} trimBefore={fr(START)} volume={(v) => interpolate(v, [0, 15, end - 60, end], [0, 1, 1, 0], clamp)} />
    </AbsoluteFill>
  );
};

export const Hook11Composition = () => (
  <Composition id="MatKetNoi" component={Hook11} durationInFrames={fr(A(END))} fps={FPS} width={W} height={H} />
);
