import React, { createContext, useContext, useId } from "react";
import { AbsoluteFill, Audio, Composition, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Enter, SceneWrap } from "./Composition";
import { BEATS12 } from "./beats12";
import { ENV12 } from "./env12";
import { ENV12V } from "./env12v";
import { Polaroid, Polish } from "./hook2";
import { clamp, ease, HAND, Petals, TITLE, useFonts } from "./hook6";
import { Defs, Heart, Hearts, Spin, Stars } from "./hook7";
import { Clock, LampOn } from "./hook8";
import { BigHand, Bg, Defs9, GY, HE, SHE, ST } from "./hook9";
import { Cam, Kan, Kira, Neon, Speed, Streaks, Trails } from "./hook10";
import { Man, ManSide, Outfit, Pose, Woman, WomanSide } from "./rig";

// "Rồi Ta Sẽ Ngắm Pháo Hoa Cùng Nhau" — 0:37 to 2:29. The last night of the year: a torn calendar page (31/12),
// a promise to watch fireworks from a rooftop across the river, the countdown 10→1 and "2027" in the sky.
// Verse 2: sparklers, her fear of one day drifting apart, his kiss on her cheek. Chorus 2 is the next Tết on that
// rooftop: a ring under the fireworks, and many years later the same two (grey-haired) still watching together.
// Motif: the fireworks + the calendar page (years flipping = "sau vài cái Tết").
const FPS = 30;
const W = 1080;
const H = 1920;
const T = 12;
const START = 37.0;
const S45 = 82.8;
const END = 149.6;
const fr = (t: number) => Math.round(t * FPS);
const A = (t: number) => t - START;

const AtCtx = createContext(0);
const EnvCtx = createContext<number[]>(ENV12);
const useAbs = () => useContext(AtCtx) + useCurrentFrame();
const useLvl = () => { const e = useContext(EnvCtx); return e[Math.min(e.length - 1, useAbs())] ?? 0; };
const rnd = (n: number) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };

// ---------- cast: one look each for the whole video (winter coats, her in Tết red) ----------
const HE12: Outfit = { ...HE, jacket: "#2d3d66", jacketShade: "#22305a", shirt: "#f3ead8", pants: "#262b3a", shoe: "#1a1d28" };
const SHE12: Outfit = { ...SHE, dress: "#e0394f", shoe: "#8a2a3a" };
const OLD_HE: Outfit = { ...HE12, hairM: "#c9c9d2", hairMHi: "#eeeef4" };
const OLD_SHE: Outfit = { ...SHE12, hairF: "#cfc8cf", hairFHi: "#efe9ee" };
const K = 0.95;
const WARM = { filter: "drop-shadow(0 0 14px rgba(255,190,120,0.55))" };
const GOLD = "#ffd166";
type P = Pose;
const Him: React.FC<{ x: number; y: number; s: number; pose?: P; back?: boolean; o?: Outfit }> = ({ x, y, s, pose = {}, back, o = HE12 }) =>
  <g style={WARM}><Man x={x} y={y} s={s} outfit={o} back={back} pose={pose} /></g>;
// the singer is her: she lip-syncs unless quiet
const She: React.FC<{ x: number; y: number; s: number; pose?: P; smile?: number; back?: boolean; quiet?: boolean; o?: Outfit }> = ({ x, y, s, pose = {}, smile = 0.4, back, quiet, o = SHE12 }) => {
  const lvl = useLvl();
  return <g style={WARM}><Woman x={x} y={y} s={s * K} outfit={o} back={back} pose={pose} smile={smile} sing={!quiet && !back && lvl > 0.08 ? lvl : undefined} /></g>;
};
const heWalk = (step: number | undefined, s: number, x: number, y: number, dir: 1 | -1 = 1, o = HE12) => <g style={WARM}><ManSide x={x} y={y} s={s} dir={dir} step={step} outfit={o} /></g>;
const sheWalk = (step: number | undefined, s: number, x: number, y: number, dir: 1 | -1 = 1, o = SHE12, hold?: React.ReactNode) => <g style={WARM}><WomanSide x={x} y={y} s={s * K} dir={dir} step={step} outfit={o} hold={hold} /></g>;

// ---------- fireworks ----------
const PAIRS: [string, string][] = [["#ffd166", "#ff6b3d"], ["#ff4d8d", "#ffd1e8"], ["#7ae7ff", "#ffffff"], ["#c77dff", "#ff9bf0"], ["#80ffb0", "#ffe680"], ["#ff4d4d", "#ffd166"]];
type Kind = "peony" | "willow" | "ring" | "heart";
const heartDir = (u: number) => { const t = u * Math.PI * 2; return [Math.sin(t) ** 3, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16 + 0.25]; };
// one shell: a rocket rises from `base` to (x,y) in 22 frames, then bursts into trailing stars that slow, fall and twinkle out
const Firework: React.FC<{ x: number; y: number; at: number; c?: string; c2?: string; r?: number; kind?: Kind; base?: number; n?: number; w?: number }> = ({ x, y, at, c = GOLD, c2 = "#ff6b3d", r = 260, kind = "peony", base = H, n = 40, w = 1 }) => {
  const t = useCurrentFrame() - at;
  const RISE = 22, LIFE = kind === "willow" ? 80 : 58;
  if (t < 0 || t > RISE + LIFE) return null;
  if (t < RISE) {
    const p = 1 - (1 - t / RISE) ** 2, yy = base + (y - base) * p, wob = Math.sin(t * 1.3) * 4;
    return <g><line x1={x + wob} y1={yy} x2={x} y2={yy + 110 * (1 - p * 0.5)} stroke={c} strokeWidth={5 * w} strokeLinecap="round" opacity={0.6} /><circle cx={x + wob} cy={yy} r={6 * w} fill="#fff" /></g>;
  }
  const b = t - RISE, fade = Math.min(1, 1.6 * (1 - b / LIFE)), g = kind === "willow" ? 0.12 : 0.05;
  const shells: [number, string, string, number][] = kind === "peony" ? [[r, c, c2, n], [r * 0.5, c2, "#fff", Math.round(n / 2)]] : [[r, c, c2, n]];
  const pos = (i: number, nn: number, rr: number, bb: number) => {
    let dx: number, dy: number;
    if (kind === "heart") [dx, dy] = heartDir(i / nn);
    else { const a = (i / nn) * Math.PI * 2 + rnd(i + at) * 0.25, v = kind === "ring" ? 1 : 0.6 + 0.4 * rnd(i * 7 + at); dx = Math.cos(a) * v; dy = Math.sin(a) * v; }
    const k = 1 - Math.exp(-bb / 7);
    return [x + dx * rr * k, y + dy * rr * k + g * bb * bb * 0.5];
  };
  return <g>
    {b < 14 && <circle cx={x} cy={y} r={r * 1.1} fill={c} opacity={0.18 * (1 - b / 14)} />}
    {b < 6 && <circle cx={x} cy={y} r={46 * w} fill="#fff" opacity={1 - b / 6} />}
    {shells.map(([rr, ca, cb, nn], s) => Array.from({ length: nn }).map((_, i) => {
      const [x1, y1] = pos(i, nn, rr, b), [x0, y0] = pos(i, nn, rr, Math.max(0, b - (kind === "willow" ? 10 : 5)));
      const tw = b > LIFE * 0.55 ? (rnd(i * 3 + t + s) > 0.45 ? 1 : 0.15) : 1;
      const col = i % 2 ? ca : cb;
      return <g key={`${s}-${i}`} opacity={fade * tw}><line x1={x0} y1={y0} x2={x1} y2={y1} stroke={col} strokeWidth={4 * w} strokeLinecap="round" /><circle cx={x1} cy={y1} r={4.5 * w} fill={b < 22 ? "#fff" : col} /></g>;
    }))}
  </g>;
};
const KINDS: Kind[] = ["peony", "willow", "ring", "peony", "heart", "peony", "willow"];
// an endless show: one shell every `every` frames at seeded spots (some already blooming at frame 0)
const Show: React.FC<{ seed?: number; every?: number; x0?: number; x1?: number; y0?: number; y1?: number; base?: number; s?: number; hearts?: boolean }> = ({ seed = 1, every = 16, x0 = 120, x1 = 960, y0 = 200, y1 = 720, base = 1250, s = 1, hearts = true }) => {
  const f = useCurrentFrame();
  const out: React.ReactNode[] = [];
  for (let k = Math.floor((f - 110) / every); k <= Math.floor((f + 30) / every); k++) {
    const q = seed * 101 + k * 7.3;
    let kind = KINDS[Math.floor(rnd(q * 3) * KINDS.length)];
    if (kind === "heart" && !hearts) kind = "ring";
    const [c, c2] = PAIRS[Math.floor(rnd(q * 5) * PAIRS.length)];
    out.push(<Firework key={k} x={x0 + rnd(q) * (x1 - x0)} y={y0 + rnd(q * 2) * (y1 - y0)} at={k * every - 30} c={c} c2={c2} kind={kind} r={(170 + rnd(q * 9) * 150) * s} base={base} w={s} />);
  }
  return <g>{out}</g>;
};
// coloured light the bursts throw on everything below
const Glow: React.FC<{ o?: number }> = ({ o = 1 }) => {
  const f = useCurrentFrame();
  const c = PAIRS[Math.floor(f / 16) % PAIRS.length][0];
  return <rect width={W} height={H} fill={c} opacity={o * (0.05 + 0.05 * Math.max(0, Math.sin((f % 16) / 16 * Math.PI)))} />;
};

// ---------- sets ----------
const Sky: React.FC<{ top?: string; bot?: string; stars?: number }> = ({ top = "#060726", bot = "#2a1650", stars = 70 }) => <g><Bg top={top} bot={bot} /><Stars n={stars} moon={false} /></g>;
const BLD = Array.from({ length: 17 }).map((_, i) => ({ x: i * 68 - 40 + rnd(i) * 16, w: 56 + rnd(i * 3) * 46, h: 150 + rnd(i * 7) * 330 }));
// city across the river: far blocks, a generic needle tower, lit window grids, a cable bridge strung with lights
const Skyline: React.FC<{ y: number; cam?: number; bridge?: boolean }> = ({ y, cam = 0, bridge = true }) => {
  const f = useCurrentFrame();
  return <g>
    <g transform={`translate(${-cam * 0.04},0)`}>{BLD.map((b, i) => <rect key={i} x={b.x + 34} y={y - b.h * 0.75 - 90} width={b.w} height={b.h * 0.75 + 90} fill="#221a4c" />)}</g>
    <g transform={`translate(${760 - cam * 0.07},${y})`}><path d="M-40,0 L-14,-600 L14,-600 L40,0 Z" fill="#2a2058" /><ellipse cy={-600} rx={54} ry={18} fill="#3a2c74" /><rect x={-4} y={-800} width={8} height={200} fill="#3a2c74" />
      {[-150, -300, -450].map((ly) => <rect key={ly} x={-30} y={ly} width={60} height={6} fill="#ffc46a" opacity={0.7} />)}
      <circle cy={-800} r={9} fill="#ff4d6d" opacity={f % 30 < 15 ? 1 : 0.25} /><ellipse cy={-600} rx={54} ry={5} fill="#9fe8ff" opacity={0.7} /></g>
    <g transform={`translate(${-cam * 0.1},0)`}>{BLD.map((b, i) => {
      const cols = Math.floor(b.w / 17), rows = Math.floor(b.h / 26);
      return <g key={i}><rect x={b.x} y={y - b.h} width={b.w} height={b.h} fill="#130e30" />
        {i % 3 === 1 && <g><line x1={b.x + b.w / 2} y1={y - b.h} x2={b.x + b.w / 2} y2={y - b.h - 70} stroke="#2a2250" strokeWidth={4} /><circle cx={b.x + b.w / 2} cy={y - b.h - 70} r={5} fill="#ff4d6d" opacity={(f + i * 9) % 36 < 18 ? 1 : 0.2} /></g>}
        {(i === 4 || i === 12) && <g opacity={0.75 + 0.25 * Math.sin(f / 4 + i)}><rect x={b.x + 4} y={y - b.h + 30} width={b.w - 8} height={40} rx={6} fill="none" stroke={i === 4 ? "#ff6fd8" : "#7ae7ff"} strokeWidth={3} /><text x={b.x + b.w / 2} y={y - b.h + 60} textAnchor="middle" fontFamily={TITLE} fontWeight={800} fontSize={26} fill={i === 4 ? "#ffb8f0" : "#bff4ff"}>{i === 4 ? "TẾT" : "2027"}</text></g>}
        {Array.from({ length: cols * rows }).map((_, k) => { const q = rnd(i * 97 + k); if (q < 0.55 || ((i === 4 || i === 12) && k < cols * 3)) return null;
          return <rect key={k} x={b.x + 5 + (k % cols) * 17} y={y - b.h + 8 + Math.floor(k / cols) * 26} width={9} height={13} fill={q > 0.85 ? "#9fe0ff" : "#ffcf7a"} opacity={0.55 + 0.4 * rnd(k + Math.floor(f / 40) * 3 + i)} />; })}</g>; })}</g>
    {bridge && <g transform={`translate(${-cam * 0.12},0)`}><rect x={-200} y={y - 46} width={W + 400} height={16} fill="#0e0a24" />
      {[250, 830].map((px) => <g key={px}><path d={`M${px - 12},${y - 30} L${px - 6},${y - 280} L${px + 6},${y - 280} L${px + 12},${y - 30} Z`} fill="#0e0a24" />
        {Array.from({ length: 9 }).map((_, k) => <line key={k} x1={px} y1={y - 270} x2={px + (k - 4) * 70} y2={y - 44} stroke="#2a2250" strokeWidth={3} />)}<circle cx={px} cy={y - 284} r={7} fill="#ff4d6d" /></g>)}
      {Array.from({ length: 34 }).map((_, k) => <circle key={k} cx={-200 + k * 44} cy={y - 50} r={5} fill={k % 3 ? "#ffe1a0" : "#ff8fb8"} opacity={0.7 + 0.3 * Math.sin(f / 5 + k)} />)}</g>}
  </g>;
};
// river below `y`: reflects `children` (flipped about the waterline) with shimmering light streaks
const River: React.FC<{ y: number; children?: React.ReactNode; o?: number }> = ({ y, children, o = 0.38 }) => {
  const f = useCurrentFrame();
  const id = useId().replace(/:/g, "");
  return <g><defs><clipPath id={`${id}w`}><rect y={y} width={W} height={H - y} /></clipPath><linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a1440" /><stop offset="1" stopColor="#05041a" /></linearGradient></defs>
    <rect y={y} width={W} height={H - y} fill={`url(#${id}g)`} />
    <g clipPath={`url(#${id}w)`}><g transform={`translate(0,${2 * y}) scale(1,-1)`} opacity={o}>{children}</g>
      {Array.from({ length: 40 }).map((_, i) => { const yy = y + 10 + rnd(i) * (H - y) * 0.7, x = (rnd(i * 3) * W + f * (1 + rnd(i) * 2)) % W;
        return <rect key={i} x={x} y={yy} width={40 + rnd(i * 5) * 90} height={3} rx={2} fill={["#ffcf7a", "#ff8fb8", "#9fe0ff"][i % 3]} opacity={0.25 + 0.25 * Math.sin(f / 6 + i)} />; })}</g>
    <rect y={y - 2} width={W} height={4} fill="#ffcf7a" opacity={0.25} /></g>;
};
// string of warm bulbs hanging between two points
const Fairy: React.FC<{ x0: number; y0: number; x1: number; y1: number; sag?: number; n?: number }> = ({ x0, y0, x1, y1, sag = 80, n = 16 }) => {
  const f = useCurrentFrame();
  const pt = (u: number) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + sag * 4 * u * (1 - u)];
  return <g><path d={`M${x0},${y0} Q${(x0 + x1) / 2},${(y0 + y1) / 2 + sag * 2} ${x1},${y1}`} stroke="#1a1428" strokeWidth={3} fill="none" />
    {Array.from({ length: n }).map((_, i) => { const [x, y] = pt((i + 0.5) / n), on = 0.75 + 0.25 * Math.sin(f / 7 + i * 2);
      return <g key={i}><circle cx={x} cy={y + 8} r={20} fill="#ffcf7a" opacity={0.18 * on} /><circle cx={x} cy={y + 8} r={7} fill={i % 4 ? "#ffe6a8" : "#ff9ec4"} opacity={on} /></g>; })}</g>;
};
// rooftop: tiled floor from `y`, a low railing, bulbs along it, potted plants, a water tank
const Roof: React.FC<{ y: number; rail?: boolean }> = ({ y, rail = true }) => <g>
  <rect y={y} width={W} height={H - y} fill="#1d1832" />
  {Array.from({ length: 9 }).map((_, i) => <line key={i} x1={540 + (i - 4) * 60} y1={y} x2={540 + (i - 4) * 420} y2={H} stroke="#2c2648" strokeWidth={3} />)}
  {[0.12, 0.3, 0.55, 0.85].map((t) => <line key={t} x1={0} y1={y + (H - y) * t} x2={W} y2={y + (H - y) * t} stroke="#2c2648" strokeWidth={3} />)}
  {rail && <g><rect y={y - 120} width={W} height={10} fill="#3a3358" />{Array.from({ length: 19 }).map((_, i) => <rect key={i} x={i * 60} y={y - 120} width={6} height={120} fill="#3a3358" />)}<rect y={y - 60} width={W} height={5} fill="#3a3358" />
    <Fairy x0={-20} y0={y - 120} x1={540} y1={y - 120} sag={18} n={10} /><Fairy x0={540} y0={y - 120} x1={1100} y1={y - 120} sag={18} n={10} /></g>}
  <g transform={`translate(90,${y + 120})`}><rect x={-50} y={-70} width={100} height={70} rx={8} fill="#5a3a2a" />{[-40, 0, 40, -20, 20].map((dx, i) => <ellipse key={i} cx={dx} cy={-110 - (i % 2) * 40} rx={36} ry={60} fill={i % 2 ? "#2f6a4a" : "#3c8a5a"} transform={`rotate(${dx / 2},${dx},-80)`} />)}</g>
  <Quat x={985} y={y + 190} s={0.8} />
  {rail && <g><rect x={20} y={y - 520} width={10} height={420} fill="#2a2440" /><rect x={1050} y={y - 520} width={10} height={420} fill="#2a2440" /><Fairy x0={25} y0={y - 520} x1={1055} y1={y - 520} sag={60} n={26} />
    {[140, 330, 750, 940].map((lx, i) => <RedLantern key={lx} x={lx} y={y - 520 + 60 * 4 * ((lx - 25) / 1030) * (1 - (lx - 25) / 1030) + 120 + (i % 2) * 20} s={0.42} />)}</g>}
</g>;
// sky lantern: glowing paper shell, flame, optional wish written on it
const Lantern: React.FC<{ x: number; y: number; s?: number; t?: string; r?: number }> = ({ x, y, s = 1, t, r = 0 }) => {
  const f = useCurrentFrame();
  const fl = 0.85 + 0.15 * Math.sin(f / 2 + x);
  return <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
    <circle r={130} fill="#ffb347" opacity={0.16 * fl} /><circle r={80} fill="#ffcf7a" opacity={0.2 * fl} />
    <path d="M-50,-80 Q0,-96 50,-80 L40,70 Q0,78 -40,70 Z" fill="#ffb85a" /><path d="M-36,-70 Q0,-80 36,-70 L30,60 Q0,66 -30,60 Z" fill="#ffe0a0" opacity={0.75 * fl} />
    <ellipse cy={70} rx={40} ry={8} fill="#8a3a14" /><ellipse cy={56} rx={9 * fl} ry={16 * fl} fill="#fff6c0" />
    {t && <text y={6} textAnchor="middle" fontFamily={HAND} fontSize={t.length > 6 ? 20 : 26} fontWeight={700} fill="#a8321a">{t}</text>}</g>;
};
// lanterns rising through the frame, seeded
const Lanterns: React.FC<{ n?: number; speed?: number; words?: string[]; s?: number; y0?: number }> = ({ n = 14, speed = 1, words = [], s = 1, y0 = 2000 }) => {
  const f = useCurrentFrame();
  return <g>{Array.from({ length: n }).map((_, i) => { const d = 0.35 + rnd(i * 5) * 0.8, y = y0 - ((f * speed * (1.5 + d * 2.5) + rnd(i) * 1900) % 2300);
    return <Lantern key={i} x={rnd(i * 3) * W + Math.sin(f / 30 + i) * 30} y={y} s={d * s} r={Math.sin(f / 20 + i) * 5} t={words[i % Math.max(1, words.length)]} />; })}</g>;
};
const Page = (d: string, m: string, yr: string) => <g><rect x={-230} y={-280} width={460} height={580} rx={22} fill="#fffaf2" /><rect x={-230} y={-280} width={460} height={140} rx={22} fill="#d8283e" /><rect x={-230} y={-170} width={460} height={30} fill="#d8283e" />
    <text y={-185} textAnchor="middle" fontFamily={TITLE} fontWeight={800} fontSize={66} fill="#fff">{m}</text>
    <text y={150} textAnchor="middle" fontFamily={TITLE} fontWeight={800} fontSize={d.length > 3 ? 150 : 290} fill="#2a1a2a">{d}</text>
    <text y={250} textAnchor="middle" fontFamily={TITLE} fontWeight={700} fontSize={54} fill="#d8283e">{yr}</text></g>;
// desk calendar; `tear` 0→1 rips the top page off revealing `next` (same month/year unless given)
const Cal: React.FC<{ x: number; y: number; s?: number; d: string; m?: string; yr?: string; tear?: number; next?: [string, string?, string?] }> = ({ x, y, s = 1, d, m = "THÁNG 12", yr = "2026", tear = 0, next }) => {
  const page = Page(d, m, yr), under = next ? Page(next[0], next[1] ?? m, next[2] ?? yr) : null;
  return <g transform={`translate(${x},${y}) scale(${s})`}><rect x={-240} y={-270} width={480} height={590} rx={24} fill="#c8b8a8" />{under}
    <g transform={`translate(${-tear * 700},${-tear * 420 + tear * tear * 200}) rotate(${-tear * 50},-230,-280)`} opacity={1 - Math.max(0, tear - 0.7) / 0.3}>{page}</g>
    {[-140, -50, 50, 140].map((rx) => <rect key={rx} x={rx - 10} y={-310} width={20} height={60} rx={10} fill="#6a6a7a" />)}</g>;
};
// sparkler: thin stick, burning tip spitting sparks (draw upward from the hand)
const Sparkler: React.FC<{ len?: number; burn?: number; s?: number }> = ({ len = 160, burn = 0, s = 1 }) => {
  const f = useCurrentFrame();
  const tip = -len * (1 - burn * 0.85);
  return <g transform={`scale(${s})`}><line y1={0} y2={-len} stroke="#6a6a72" strokeWidth={4} /><line y1={tip} y2={-len} stroke="#2a2a2a" strokeWidth={5} />
    {burn < 1 && <g><circle cy={tip} r={46} fill={GOLD} opacity={0.25} /><circle cy={tip} r={11} fill="#fff" />
      {Array.from({ length: 26 }).map((_, i) => { const a = rnd(i + f * 31) * Math.PI * 2, l = 20 + rnd(i * 3 + f * 17) * 70;
        return <line key={i} x1={0} y1={tip} x2={Math.cos(a) * l} y2={tip + Math.sin(a) * l} stroke={i % 3 ? "#fff3b0" : "#ffb347"} strokeWidth={3} strokeLinecap="round" />; })}</g>}</g>;
};
// silhouettes seen from behind; phones up glowing
const Crowd: React.FC<{ y: number; n?: number; s?: number; c?: string; phones?: number; seed?: number }> = ({ y, n = 9, s = 1, c = "#0b0818", phones = 0.5, seed = 0 }) => {
  const f = useCurrentFrame();
  return <g>{Array.from({ length: n }).map((_, i) => { const x = (i + 0.5) * (W / n) + (rnd(i + seed) - 0.5) * 60, b = Math.sin(f / 9 + i * 2) * 4 * s, hy = y - 150 * s + b, ph = rnd(i * 3 + seed) < phones;
    return <g key={i}><ellipse cx={x} cy={y - 30 * s} rx={78 * s} ry={90 * s} fill={c} /><circle cx={x} cy={hy} r={38 * s} fill={c} />
      {ph && <g><line x1={x + 40 * s} y1={y - 80 * s} x2={x + 56 * s} y2={y - 250 * s + b} stroke={c} strokeWidth={22 * s} strokeLinecap="round" /><rect x={x + 40 * s} y={y - 310 * s + b} width={32 * s} height={54 * s} rx={5 * s} fill="#cfefff" /><circle cx={x + 56 * s} cy={y - 283 * s + b} r={40 * s} fill="#cfefff" opacity={0.12} /></g>}</g>; })}</g>;
};
// faceless silhouettes rushing sideways (the busy world)
const Rush: React.FC<{ y: number; s?: number; o?: number; dir?: 1 | -1; seed?: number }> = ({ y, s = 1, o = 0.55, dir = 1, seed = 0 }) => {
  const f = useCurrentFrame();
  return <g opacity={o}>{Array.from({ length: 7 }).map((_, i) => { const sp = 22 + rnd(i + seed) * 26, x0 = ((f * sp + rnd(i * 3 + seed) * 1800) % 1800) - 360, x = dir > 0 ? x0 : W - x0;
    return <g key={i} transform={`translate(${x},${y}) scale(${s * (0.85 + rnd(i * 7) * 0.3)})`}><rect x={-160 * dir} y={-520} width={160} height={480} fill="#3a3560" opacity={0.25} /><rect x={-55} y={-470} width={110} height={300} rx={40} fill="#14102c" /><circle cy={-520} r={46} fill="#14102c" />
      <rect x={-44} y={-190} width={36} height={190} rx={16} fill="#14102c" transform={`rotate(${Math.sin(f / 2 + i) * 22},-26,-190)`} /><rect x={8} y={-190} width={36} height={190} rx={16} fill="#14102c" transform={`rotate(${-Math.sin(f / 2 + i) * 22},26,-190)`} /></g>; })}</g>;
};
// hanging Tết lantern (đèn lồng)
const RedLantern: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const f = useCurrentFrame();
  return <g transform={`translate(${x},${y}) rotate(${Math.sin(f / 18 + x) * 6}) scale(${s})`}><line y1={-200} y2={-70} stroke="#5a2a1a" strokeWidth={4} /><circle r={120} fill="#ff6a3a" opacity={0.15} />
    <ellipse rx={78} ry={66} fill="#d8283e" /><ellipse rx={40} ry={66} fill="#ff4a5a" opacity={0.5} /><rect x={-40} y={-78} width={80} height={16} rx={4} fill={GOLD} /><rect x={-40} y={62} width={80} height={16} rx={4} fill={GOLD} />
    {[-14, 0, 14].map((dx) => <line key={dx} x1={dx} y1={78} x2={dx} y2={150} stroke={GOLD} strokeWidth={4} />)}</g>;
};
// peach-blossom branch (hoa đào)
const Peach: React.FC<{ x: number; y: number; s?: number; flip?: boolean }> = ({ x, y, s = 1, flip }) =>
  <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}><path d="M0,0 C120,-40 220,-20 360,-120 M140,-40 C180,-120 240,-160 300,-250 M240,-80 C300,-60 380,-20 460,-40" stroke="#4a2a22" strokeWidth={16} fill="none" strokeLinecap="round" />
    {Array.from({ length: 26 }).map((_, i) => { const px = 60 + rnd(i) * 400, py = -30 - rnd(i * 3) * 220;
      return <g key={i}>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={px} cy={py - 10} rx={8} ry={12} fill="#ff9ec4" transform={`rotate(${a},${px},${py})`} />)}<circle cx={px} cy={py} r={5} fill="#d8285a" /></g>; })}</g>;
const ClockTower: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) =>
  <g transform={`translate(${x},${y}) scale(${s})`}><rect x={-130} y={-1100} width={260} height={1100} fill="#241c46" /><path d="M-160,-1100 L0,-1360 L160,-1100 Z" fill="#30265a" /><rect x={-150} y={-1110} width={300} height={24} fill="#3a2e6a" />
    {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={i % 2 ? 40 : -80} y={-620 + Math.floor(i / 2) * 100} width={40} height={60} fill="#ffcf7a" opacity={0.6} />)}
    <circle cy={-880} r={150} fill="#fff3c2" opacity={0.18} /><Clock x={0} y={-880} r={110} t={t} /></g>;
const Boat: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const f = useCurrentFrame();
  return <g transform={`translate(${x},${y + Math.sin(f / 12 + x) * 4}) scale(${s})`}><path d="M-170,0 L170,0 L130,50 L-130,50 Z" fill="#1a1236" /><rect x={-100} y={-70} width={200} height={70} rx={10} fill="#2a2050" />
    {[-70, -30, 10, 50].map((wx) => <rect key={wx} x={wx} y={-55} width={26} height={30} fill="#ffcf7a" opacity={0.85} />)}<Fairy x0={-170} y0={-10} x1={0} y1={-130} sag={-10} n={6} /><Fairy x0={0} y0={-130} x1={170} y1={-10} sag={-10} n={6} /><line x1={0} y1={-70} x2={0} y2={-130} stroke="#1a1236" strokeWidth={6} /></g>;
};
const RingBox: React.FC<{ open?: number }> = ({ open = 1 }) => <g><rect x={-34} y={-30} width={68} height={40} rx={8} fill="#b0203a" />
  <g transform={`rotate(${-open * 100},-34,-30)`}><rect x={-34} y={-46} width={68} height={18} rx={6} fill="#c8304a" /></g>
  <circle cy={-34} r={16} fill="none" stroke={GOLD} strokeWidth={6} /><path d="M0,-62 L10,-52 L0,-42 L-10,-52 Z" fill="#e8f8ff" /><circle cy={-52} r={30} fill="#fff" opacity={0.25 * open} /></g>;
// soft out-of-focus light dots
const Dots: React.FC<{ n?: number; o?: number }> = ({ n = 18, o = 1 }) => {
  const f = useCurrentFrame();
  return <g opacity={o}>{Array.from({ length: n }).map((_, i) => <circle key={i} cx={rnd(i) * W + Math.sin(f / 40 + i) * 20} cy={rnd(i * 3) * H} r={30 + rnd(i * 5) * 60} fill={["#ffcf7a", "#ff8fb8", "#9fe0ff"][i % 3]} opacity={0.12 + 0.08 * Math.sin(f / 15 + i)} />)}</g>;
};
const Cap: React.FC<{ t: string; y?: number; s?: number; o?: number; c?: string }> = ({ t, y = 300, s = 64, o = 1, c = "#fff6e0" }) =>
  <text x={540} y={y} textAnchor="middle" fontFamily={HAND} fontSize={s} fill={c} opacity={o} stroke="#1a1030" strokeWidth={s * 0.12} paintOrder="stroke">{t}</text>;
const Big: React.FC<{ t: string; y: number; s?: number; o?: number; c?: string }> = ({ t, y, s = 220, o = 1, c = GOLD }) =>
  <g opacity={o} style={{ filter: `drop-shadow(0 0 30px ${c})` }}><text x={540} y={y} textAnchor="middle" fontFamily={TITLE} fontWeight={800} fontSize={s} fill="#fff8e0" stroke={c} strokeWidth={6}>{t}</text></g>;
const ShootingStar: React.FC<{ at: number }> = ({ at }) => {
  const p = ease(useCurrentFrame(), at, at + 22);
  if (p <= 0 || p >= 1) return null;
  const x = 980 - p * 760, y = 160 + p * 380;
  return <g><line x1={x} y1={y} x2={x + 260} y2={y - 130} stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.6} /><circle cx={x} cy={y} r={10} fill="#fff" /></g>;
};
const Promenade: React.FC<{ y: number }> = ({ y }) => <g><rect y={y} width={W} height={H - y} fill="#241c3a" /><rect y={y} width={W} height={22} fill="#3a3058" />
  {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={i * 100 - 20} y={y - 70} width={8} height={70} fill="#3a3058" />)}<rect y={y - 74} width={W} height={8} fill="#3a3058" /></g>;
// firework smoke drifting across the sky
const Smoke: React.FC<{ y?: number; o?: number }> = ({ y = 420, o = 1 }) => {
  const f = useCurrentFrame();
  return <g opacity={o}>{Array.from({ length: 7 }).map((_, i) => <ellipse key={i} cx={((rnd(i) * 1500 + f * (0.6 + rnd(i * 3))) % 1600) - 260} cy={y + rnd(i * 5) * 420} rx={260 + rnd(i * 7) * 200} ry={60 + rnd(i * 9) * 50} fill="#c8b0e8" opacity={0.07} />)}</g>;
};
const Horizon: React.FC<{ y: number }> = ({ y }) => { const id = useId().replace(/:/g, "");
  return <g><defs><linearGradient id={`${id}h`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#ff7aa8" stopOpacity={0.35} /><stop offset="1" stopColor="#ff7aa8" stopOpacity={0} /></linearGradient></defs><rect y={y - 520} width={W} height={520} fill={`url(#${id}h)`} /></g>; };
// tree wrapped in fairy lights
const LightTree: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const f = useCurrentFrame();
  return <g transform={`translate(${x},${y}) scale(${s})`}><path d="M-22,0 L-12,-330 L12,-330 L22,0 Z M0,-250 L-110,-380 M0,-290 L100,-400" stroke="#2a1a24" strokeWidth={14} fill="#2a1a24" />
    <ellipse cy={-470} rx={210} ry={190} fill="#123024" opacity={0.85} /><ellipse cx={-120} cy={-380} rx={120} ry={100} fill="#123024" opacity={0.85} /><ellipse cx={130} cy={-390} rx={120} ry={100} fill="#123024" opacity={0.85} />
    {Array.from({ length: 70 }).map((_, i) => { const a = rnd(i) * Math.PI * 2, rr = Math.sqrt(rnd(i * 3)), cx = Math.cos(a) * rr * 230, cy = -440 + Math.sin(a) * rr * 180, on = 0.6 + 0.4 * Math.sin(f / 6 + i * 1.7);
      return <g key={i}><circle cx={cx} cy={cy} r={14} fill="#ffcf7a" opacity={0.15 * on} /><circle cx={cx} cy={cy} r={5} fill={i % 5 ? "#ffe6a8" : "#ff9ec4"} opacity={on} /></g>; })}</g>;
};
// kumquat tree in a pot (Tết)
const Quat: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => <g transform={`translate(${x},${y}) scale(${s})`}><path d="M-70,0 L70,0 L55,-110 L-55,-110 Z" fill="#b8302a" /><rect x={-62} y={-120} width={124} height={18} rx={6} fill={GOLD} />
  <ellipse cy={-250} rx={120} ry={140} fill="#2f6a3a" /><ellipse cx={-40} cy={-300} rx={70} ry={70} fill="#3c8a4a" />
  {Array.from({ length: 22 }).map((_, i) => <circle key={i} cx={(rnd(i) - 0.5) * 200} cy={-250 + (rnd(i * 3) - 0.5) * 230} r={11} fill="#ff9a1a" />)}</g>;
// lamp-lit riverside park: distant city and fireworks, light-wrapped trees, lamps, bokeh in front
const Park: React.FC<{ hy?: number; dim?: number; pink?: boolean }> = ({ hy = 1300, dim = 1, pink }) => <g>
  <Sky top={pink ? "#1a0828" : "#060726"} bot={pink ? "#5a2048" : "#2a1650"} /><Show seed={70} every={24} base={hy - 150} y0={160} y1={hy - 650} s={0.6} hearts={false} /><Smoke y={300} />
  <g opacity={0.6}><Skyline y={hy} bridge={false} /></g><Horizon y={hy} />
  <rect y={hy} width={W} height={H - hy} fill="#1a1430" /><path d={`M300,${H} L470,${hy} L610,${hy} L780,${H} Z`} fill="#2a2240" />
  <LightTree x={110} y={hy + 120} s={1.1} /><LightTree x={990} y={hy + 160} s={1.2} /><LampOn x={300} y={hy + 40} on={1} s={0.9} /><LampOn x={760} y={hy + 40} on={1} s={0.9} />
  <Dots n={14} o={0.8 * dim} /><rect width={W} height={H} fill="#000" opacity={1 - dim} /></g>;
// standard "riverside at night": sky + fireworks, skyline, river reflecting both
const Riverside: React.FC<{ hy?: number; show?: boolean; seed?: number; every?: number; cam?: number; hearts?: boolean }> = ({ hy = 1150, show = true, seed = 1, every = 16, cam = 0, hearts }) => {
  const scene = <g>{show && <Show seed={seed} every={every} base={hy - 40} y1={hy - 500} hearts={hearts} />}<Skyline y={hy} cam={cam} /></g>;
  return <g><Sky /><Horizon y={hy} />{scene}<Smoke y={hy - 900} /><River y={hy}>{scene}</River></g>;
};

// ---------- scenes (song seconds in comments) ----------
// 1 (37.0) "Rồi ta sẽ ngắm": the 30 tears off the desk calendar → 31 THÁNG 12; title
const S1 = () => {
  const f = useCurrentFrame();
  return <g><Bg top="#1a1030" bot="#3a2040" /><rect x={120} y={140} width={840} height={700} rx={20} fill="#0a0a26" /><g transform="translate(120,140)"><Skyline y={700} bridge={false} /></g><Firework x={760} y={420} at={18} r={150} base={840} /><rect x={120} y={140} width={840} height={700} rx={20} fill="none" stroke="#4a3050" strokeWidth={26} /><rect x={530} y={140} width={20} height={700} fill="#4a3050" />
    <rect y={1500} width={W} height={420} fill="#6a4030" /><rect y={1500} width={W} height={14} fill="#8a5a40" />
    <Cal x={540} y={1180} s={1.05} d="30" next={["31"]} tear={ease(f, 8, 34)} />
    <Cap t="Rồi Ta Sẽ Ngắm" y={1700} s={78} o={ease(f, 30, 44)} /><Cap t="Pháo Hoa Cùng Nhau" y={1800} s={78} o={ease(f, 34, 48)} c="#ffd166" /></g>;
};
// 2 (39.1) "pháo hoa cùng nhau": riverside walk, she points up, first firework blooms
const S2 = () => {
  const f = useCurrentFrame();
  return <Cam from={[0, 0, 1.06]} to={[0, -30, 1]}><Sky /><Firework x={700} y={460} at={4} r={240} base={1100} /><Firework x={320} y={380} at={24} c="#ff4d8d" c2="#ffd1e8" r={200} base={1100} /><Skyline y={1150} /><River y={1150}><Skyline y={1150} /></River><Promenade y={1560} />
    <LampOn x={130} y={1600} on={1} s={1.1} />
    <She x={430} y={GY} s={ST} pose={{ rA1: -150 + Math.sin(f / 6) * 4, rA2: -10, head: -8 }} /><Him x={650} y={GY} s={ST} pose={{ head: -10 }} /></Cam>;
};
// 3 (41.0) "trên tầng": camera tilts up an apartment block to the rooftop strung with lights
const S3 = () => {
  return <Cam from={[0, 900, 1]} to={[0, -260, 1]}><Bg top="#060726" bot="#2a1650" /><g transform="translate(0,-400)"><Stars n={60} moon={false} /></g>
    <rect x={160} y={-160} width={760} height={3200} fill="#1c1636" />
    {Array.from({ length: 12 * 6 }).map((_, k) => { const cx = 210 + (k % 6) * 120, cy = 0 + Math.floor(k / 6) * 230; const lit = rnd(k) > 0.35;
      return <g key={k}><rect x={cx} y={cy} width={70} height={110} fill={lit ? "#ffcf7a" : "#2a2448"} opacity={lit ? 0.75 : 1} /><rect x={cx - 8} y={cy + 110} width={86} height={10} fill="#2c2650" /></g>; })}
    {Array.from({ length: 12 }).map((_, k) => <path key={`s${k}`} d={`M${k % 2 ? 160 : 920},${120 + k * 230} L${k % 2 ? 920 : 160},${120 + (k + 1) * 230}`} stroke="#3a3260" strokeWidth={12} />)}
    <rect x={140} y={-200} width={800} height={40} fill="#2c2650" /><Fairy x0={160} y0={-200} x1={920} y1={-200} sag={30} n={18} />
    {heWalk(undefined, 0.32, 600, -200, -1)}{sheWalk(undefined, 0.32, 500, -200, 1)}<Firework x={760} y={-620} at={10} r={200} base={-200} /></Cam>;
};
// 4 (42.6) "phía bên kia": wide rooftop, the two from behind, river and city across
const S4 = () => <Cam from={[0, 0, 1]} to={[0, -30, 1.07]}><Riverside hy={1100} seed={2} every={20} /><Roof y={1460} />
  <She x={470} y={1760} s={0.95} back quiet /><Him x={590} y={1760} s={0.95} back /><Glow /></Cam>;
// 5 (44.2) "dòng sông": he points across the river, she follows his hand
const S5 = () => {
  const f = useCurrentFrame();
  return <Cam from={[0, 0, 1]} to={[30, 0, 1.05]}><Riverside hy={1250} seed={3} every={22} /><Roof y={1700} />
    <She x={380} y={2050} s={1.9} pose={{ head: -8 }} smile={0.7} /><Him x={700} y={2050} s={1.9} pose={{ rA1: -100 - ease(f, 0, 20) * 20, rA2: -10, head: -6 }} /><Glow /></Cam>;
};
// 6 (45.8) "vạn lời chúc ấm êm": a sky full of lanterns carrying wishes
const S6 = () => <Cam from={[0, 200, 1]} to={[0, -100, 1]}><Sky top="#0a0a30" bot="#4a2050" /><Lanterns n={18} words={["An Khang", "Bình An", "Hạnh Phúc", "Bên Nhau", "Vạn Ý", "Năm Mới"]} />
  <Crowd y={2100} n={7} s={1.3} phones={0} /><Lantern x={540} y={1250 - useCurrentFrame() * 4} s={2.2} t="Ấm Êm" /></Cam>;
// 7 (47.8) "…là sẽ thành đôi": two lanterns "ANH" and "EM" drift together; a heart lights between
const S7 = () => {
  const f = useCurrentFrame();
  const p = ease(f, 0, 70);
  return <g><Sky top="#100a34" bot="#5a2858" /><Dots /><Lanterns n={8} s={0.6} speed={0.6} />
    <Lantern x={250 + p * 190} y={1050 - f * 1.5} s={2.4} t="ANH" r={8 - p * 8} /><Lantern x={830 - p * 190} y={1080 - f * 1.5} s={2.3} t="EM" r={-8 + p * 8} />
    <g opacity={ease(f, 60, 75)}><Heart x={540} y={720 - f * 1.5} s={0.9 + 0.1 * Math.sin(f / 5)} c="#ff4d7d" /><Kira n={14} x={300} y={500} w={480} h={500} c="#ffe6a8" /></g>
    <Cap t="thành đôi" y={1700} s={96} o={ease(f, 64, 78)} c="#ffd166" /></g>;
};
// 8 (50.8) "sau vài cái Tết": peach blossoms, red lanterns, the calendar flips Tết after Tết
const S8 = () => {
  const f = useCurrentFrame();
  const k = Math.min(3, Math.floor(f / 20));
  return <g><Bg top="#3a1030" bot="#c84a4a" /><Dots n={10} /><RedLantern x={160} y={330} s={1.2} /><RedLantern x={920} y={300} /><Peach x={-40} y={600} s={1.4} /><Peach x={1120} y={1550} s={1.3} flip />
    <Cal x={540} y={1000} d="MÙNG 1" m="TẾT" yr={String(2027 + k)} next={["MÙNG 1", "TẾT", String(2028 + k)]} tear={k < 3 ? ease(f % 20, 12, 20) : 0} />
    <Petals n={30} c={["#ff9ec4", "#ffc2dc", "#ff7aa8"]} /><Cap t={`Tết ${2027 + k}`} y={1620} s={90} c="#ffe6a8" /></g>;
};
// 9 (53.5) "mong trời sẽ thương em thương anh": both pray to the night sky, a shooting star answers
const S9 = () => <Cam from={[0, 0, 1]} to={[0, -40, 1.06]}><Sky top="#04051e" bot="#2a1a5a" stars={120} /><ShootingStar at={34} /><Kira n={10} y={100} h={600} />
  <Roof y={1640} rail={false} /><She x={420} y={GY} s={1.6} pose={{ lA1: 40, lA2: -130, rA1: -40, rA2: 130, head: -10 }} /><Him x={680} y={GY} s={1.6} pose={{ lA1: 40, lA2: -130, rA1: -40, rA2: 130, head: -8 }} /></Cam>;
// 10 (56.4) "và cho đôi mình mãi": pinky promise, his navy sleeve and her red one
const S10 = () => {
  const f = useCurrentFrame();
  const p = ease(f, 0, 30, 0, 1, Easing.out(Easing.cubic));
  return <g><Bg top="#1a0a2a" bot="#4a1a40" /><Dots n={22} /><Show seed={9} every={24} y0={150} y1={600} base={900} s={0.7} />
    <BigHand x={200 + p * 120} y={1720} rot={34} s={1.6} sleeve="#2d3d66" curl={0.55} /><BigHand x={880 - p * 120} y={1720} rot={-34} s={1.6} sleeve="#e0394f" skin="#f3d6bd" curl={0.55} />
    <Kira n={8} x={400} y={1050} w={280} h={300} c="#ffe6a8" o={ease(f, 26, 36)} /></g>;
};
// 11 (58.6) "bên nhau lâu": walking along the river, their hair turns silver as the years pass
const S11 = () => {
  const f = useCurrentFrame();
  const old = f > 40;
  const bg = <g transform={`translate(${-f * 3},0)`}><Skyline y={1150} cam={f * 6} /></g>;
  return <g><Sky /><Show seed={11} every={26} base={1100} />{bg}<River y={1150}>{bg}</River><Promenade y={1560} />
    {sheWalk(f, 1.35, 470, GY, 1, old ? OLD_SHE : SHE12)}{heWalk(f, 1.35, 640, GY, 1, old ? OLD_HE : HE12)}
    {f > 30 && f < 56 && <Kira n={16} x={300} y={900} w={500} h={600} c="#fff" o={1 - Math.abs(f - 42) / 14} />}</g>;
};
// 12 (61.2) "cho dù thế gian": the busy world on fast-forward
const S12 = () => {
  const f = useCurrentFrame();
  return <g><Bg top="#0a0a24" bot="#3a1a40" /><Neon y={1350} cam={f * 8} /><Trails y={1520} n={10} /><Trails y={1600} n={10} dir={-1} />
    <ClockTower x={540} y={1300} s={0.6} t={f / 3} /><Rush y={1900} s={1.4} o={0.7} /><Streaks o={0.4} /></g>;
};
// 13 (63.2) "ngoài kia trong bộn bề": the crowd streams past, the two stand still hand in hand
const S13 = () => <g><Bg top="#0a0a24" bot="#3a1a40" /><Neon y={1350} /><Rush y={1700} s={1} o={0.45} dir={-1} seed={3} />
  <She x={460} y={GY} s={ST} pose={{ rA1: -22 }} /><Him x={620} y={GY} s={ST} pose={{ lA1: 22 }} /><Rush y={2050} s={1.7} o={0.55} seed={7} /><Streaks o={0.3} dir={-1} /></g>;
// 14 (65.7) "ta vẫn không cách xa": she rests on his shoulder, warm lights
const S14 = () => <Cam from={[0, 0, 1]} to={[0, -60, 1.08]}><Bg top="#1a0a2a" bot="#5a2a40" /><Dots n={24} /><Fairy x0={-20} y0={300} x1={1100} y1={360} sag={70} n={20} /><Fairy x0={-20} y0={560} x1={1100} y1={520} sag={60} n={20} />
  <Him x={620} y={2100} s={2.1} pose={{ head: -8, lA1: 30 }} /><She x={450} y={2100} s={2.1} pose={{ lean: -6, head: -14, rA1: -30 }} smile={0.8} /><Hearts x={540} y={900} n={6} /></Cam>;
// 15 (68.3) instrumental: the clock tower reaches 23:59
const S15 = () => {
  const f = useCurrentFrame();
  return <Cam from={[0, 100, 1]} to={[0, -120, 1.12]}><Sky /><Skyline y={1500} bridge={false} /><ClockTower x={540} y={1700} s={0.95} t={11 + 58.5 / 60 + f / 1800} />
    <g opacity={f % 30 < 18 ? 1 : 0.7}><Big t="23:59" y={420} s={170} c="#ff4d8d" /></g></Cam>;
};
// 16 (70.7) the riverbank crowd lifts their phones; the two in the middle
const S16 = () => <Cam from={[0, 0, 1.05]} to={[0, 0, 1]}><Riverside hy={1050} show={false} /><Crowd y={1600} n={9} s={0.8} c="#151030" phones={0.7} seed={2} />
  <She x={470} y={2050} s={1.5} back quiet /><Him x={610} y={2050} s={1.5} back /><Crowd y={2100} n={6} s={1.4} phones={0.5} seed={5} /></Cam>;
// countdown digits on the beat
const CD: React.FC<{ from: number; start: number; beats: number[] }> = ({ from, start, beats }) => <g>{beats.map((b, i) => {
  const at = fr(b - start), nx = i + 1 < beats.length ? fr(beats[i + 1] - start) : at + 15;
  return <Sequence key={i} from={at} durationInFrames={nx - at} layout="none"><Kan t={String(from - i)} y={620} s={360} rot={0} c="#fff6d0" /></Sequence>; })}</g>;
// 17 (72.68) "10…6": her face, counting with the crowd
const S17 = () => <g><Bg top="#160a30" bot="#5a2050" /><Dots n={20} /><Crowd y={2000} n={6} s={1.1} c="#1a1030" phones={0.6} seed={8} />
  <She x={540} y={2560} s={3.1} pose={{ head: -6 }} smile={0.9} /><Speed o={0.25} r0={600} c="#ffe6a8" /><CD from={10} start={72.68} beats={[72.68, 73.14, 73.61, 74.09, 74.58]} /></g>;
// 18 (75.07) "5…1": she looks to the sky, he only looks at her
const S18 = () => <g><Riverside hy={1150} show={false} /><Promenade y={1560} /><She x={430} y={2000} s={1.85} pose={{ head: -10, lA1: 40, lA2: -130, rA1: -40, rA2: 130 }} smile={0.9} quiet />
  <Him x={650} y={2000} s={1.85} pose={{ head: -12, lean: -4 }} /><CD from={5} start={75.07} beats={[75.07, 75.56, 76.05, 76.53, 77.02]} /></g>;
// 19 (77.48) BOOM: the sky opens, 2027
const S19 = () => {
  const f = useCurrentFrame();
  const sky = <g><Firework x={540} y={560} at={-22} r={420} kind="peony" n={60} w={1.4} /><Firework x={220} y={420} at={-12} r={260} kind="willow" c={GOLD} /><Firework x={860} y={400} at={-8} r={260} kind="ring" c="#7ae7ff" c2="#fff" /><Show seed={19} every={9} base={1090} /><Skyline y={1150} /></g>;
  return <Cam from={[0, 0, 1.1]} to={[0, 0, 1]}><Sky />{sky}<River y={1150}>{sky}</River>
    <g transform={`translate(540,880) scale(${interpolate(f, [8, 22], [0.6, 1], { ...clamp, easing: Easing.out(Easing.back(2)) })}) translate(-540,-880)`}><Big t="2027" y={940} s={260} o={ease(f, 8, 16)} /></g><Kira n={18} y={600} h={500} c="#ffe6a8" o={ease(f, 12, 20)} /><Glow o={1.5} /></Cam>;
};
// 20 (80.4) both faces lit by the colours above
const S20 = () => <g><Bg top="#0a0830" bot="#2a1650" /><Show seed={20} every={12} y0={120} y1={500} base={800} /><Dots n={10} />
  <She x={370} y={2700} s={3.0} pose={{ head: -10 }} smile={1} /><Him x={760} y={2780} s={3.0} pose={{ head: -12 }} /><Glow o={2} /></g>;
// 21 (82.8) a heart in the sky, "Chúc Mừng Năm Mới"
const S21 = () => {
  const f = useCurrentFrame();
  const sky = <g><Firework x={540} y={600} at={-10} r={300} kind="heart" n={56} c="#ff4d8d" c2="#ffd1e8" w={1.3} /><Firework x={540} y={600} at={30} r={300} kind="heart" n={56} c="#ffd166" c2="#fff" w={1.3} /><Show seed={21} every={14} base={1090} hearts={false} /><Skyline y={1150} /></g>;
  return <Cam from={[0, 0, 1]} to={[0, -30, 1.05]}><Sky />{sky}<River y={1150}>{sky}</River><Promenade y={1560} />
    <She x={480} y={GY} s={ST} back quiet pose={{ lean: 5 }} /><Him x={600} y={GY} s={ST} back /><Cap t="Chúc Mừng Năm Mới" y={1080} s={100} o={ease(f, 10, 25)} c="#ffe6a8" /></Cam>;
};
// 22 (84.9) "Thấy anh đứng đây": she arrives; he is waiting under the lamp with sparklers
const S22 = () => {
  const f = useCurrentFrame();
  const x = -120 + ease(f, 0, 60, 0, 1, Easing.out(Easing.quad)) * 480;
  return <g><Sky /><Skyline y={1250} /><River y={1250}><Skyline y={1250} /></River><Promenade y={1580} /><LampOn x={720} y={1640} on={1} s={1.4} />
    <Him x={820} y={GY} s={ST} pose={{ rA1: -40, rA2: -20, rHold: <Sparkler len={140} burn={1} /> }} />{sheWalk(f < 60 ? f : undefined, ST, x, GY)}</g>;
};
// 23 (87.5) "mặt cười … khoe": his grin, a lit sparkler raised
const S23 = () => {
  const f = useCurrentFrame();
  return <Cam from={[0, 0, 1]} to={[0, -40, 1.06]}><Park /><Him x={540} y={2350} s={2.6} pose={{ rA1: -150 + Math.sin(f / 5) * 6, rA2: 0, rHold: <Sparkler len={130} burn={ease(f, 0, 300) * 0.4} />, head: 6 }} /><Kira n={10} x={500} y={200} w={400} h={500} c="#ffe6a8" /></Cam>;
};
// 24 (90.2) "đây rồi": two sparklers draw a heart in the air
const HEART_D = "M540,860 C380,700 300,560 380,470 C440,410 520,440 540,520 C560,440 640,410 700,470 C780,560 700,700 540,860 Z";
const S24 = () => {
  const f = useCurrentFrame();
  const p = ease(f, 0, 56);
  return <g><Park /><path d={HEART_D} fill="none" stroke={GOLD} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} style={{ filter: "drop-shadow(0 0 16px #ffb347)" }} />
    <She x={330} y={GY} s={ST} pose={{ rA1: -140, rA2: -10, rHold: <Sparkler len={120} /> }} smile={0.9} /><Him x={760} y={GY} s={ST} pose={{ lA1: 140, lA2: 10, rA1: -150, rA2: 0, rHold: <Sparkler len={120} /> }} /></g>;
};
// 25 (92.5) "vui thế nên em lại sợ": her smile fades as her sparkler burns down
const S25 = () => {
  const f = useCurrentFrame();
  return <Cam from={[0, 0, 1.04]} to={[0, 40, 1.12]}><Park dim={1 - ease(f, 40, 100) * 0.45} />
    <She x={540} y={2550} s={3.0} pose={{ head: 4 + ease(f, 30, 80) * 4, rA1: -120, rA2: -30, rHold: <Sparkler len={110} burn={ease(f, 0, 100)} /> }} smile={0.9 - ease(f, 20, 80) * 1.0} /></Cam>;
};
// 26 (96.1) "một mai mình rời xa nhau": the frame splits and the two halves drift apart
const S26 = () => {
  const f = useCurrentFrame();
  const g = ease(f, 15, 110) * 260;
  const id = useId().replace(/:/g, "");
  return <g><Sky top="#020210" bot="#14102a" stars={140} /><Lanterns n={4} s={0.5} speed={0.4} />
    <clipPath id={`${id}l`}><rect width={540} height={H} /></clipPath><clipPath id={`${id}r`}><rect x={540} width={540} height={H} /></clipPath>
    <g transform={`translate(${-g},0)`}><g clipPath={`url(#${id}l)`}><Bg top="#1a1030" bot="#4a2040" /><Skyline y={1300} bridge={false} /><Promenade y={1560} /><She x={330} y={GY} s={1.5} pose={{ head: 8, nod: 0.4 }} smile={-0.2} /></g></g>
    <g transform={`translate(${g},0)`}><g clipPath={`url(#${id}r)`}><Bg top="#0a1430" bot="#203a5a" /><Skyline y={1300} bridge={false} /><Promenade y={1560} />{heWalk(f, 1.5 * (1 - ease(f, 0, 120) * 0.35), 700 + f * 1.2, GY - ease(f, 0, 120) * 120)}</g></g>
    <rect x={540 - g - 3} width={6} height={H} fill="#fff" opacity={0.5} /><rect x={540 + g - 3} width={6} height={H} fill="#fff" opacity={0.5} /></g>;
};
// 27 (100.2) "anh thơm má em": a kiss on her cheek, hearts pop
const S27 = () => <Cam from={[0, 0, 1.04]} to={[0, -40, 1.1]}><Park pink />
  <Him x={740} y={2250} s={2.4} pose={{ lean: -7, head: -16 }} /><She x={370} y={2250} s={2.4} pose={{ head: -6 }} smile={1} quiet /><Hearts x={500} y={1000} n={10} spread={300} at={10} /></Cam>;
// 28 (102.4) "này…": he twirls her, laughter, confetti of light
const S28 = () => {
  const f = useCurrentFrame();
  const t = ease(f, 6, 70);
  return <g><Park pink /><Fairy x0={-20} y0={260} x1={1100} y1={300} sag={80} n={22} /><Fairy x0={-20} y0={520} x1={1100} y1={480} sag={60} n={22} /><Dots n={14} />
    <Him x={720} y={GY} s={ST} pose={{ lA1: 150, lA2: 10 }} /><Spin x={440} t={t * 2} front={<She x={440} y={GY} s={ST} pose={{ rA1: -150, rA2: 0 }} smile={1} />} back={<She x={440} y={GY} s={ST} back />} /><Petals n={20} c={["#ffe6a8", "#ff9ec4", "#9fe0ff"]} speed={0.8} /></g>;
};
// 29 (105.8) the year in polaroids
const Pol: React.FC<{ x: number; y: number; r: number; at: number; children: React.ReactNode }> = ({ x, y, r, at, children }) => {
  const f = useCurrentFrame() - at;
  const p = interpolate(f, [0, 14], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
  return <g transform={`translate(${x},${y - (1 - p) * 300}) rotate(${r * p}) scale(0.62)`} opacity={Math.min(1, f / 6)}><Polaroid>{children}</Polaroid></g>;
};
const S29 = () => <g><Bg top="#2a1a2a" bot="#5a3a3a" /><rect y={0} width={W} height={H} fill="#6a4030" /><g opacity={0.25}>{Array.from({ length: 12 }).map((_, i) => <rect key={i} y={i * 170} width={W} height={4} fill="#3a2018" />)}</g><Fairy x0={-20} y0={140} x1={1100} y1={180} sag={60} n={20} /><Dots n={10} />
  <Pol x={330} y={560} r={-8} at={0}><Bg top="#0a0826" bot="#3a1a50" /><Firework x={0} y={-150} at={-30} r={160} /><She x={-60} y={200} s={0.55} back quiet /><Him x={60} y={200} s={0.55} back /></Pol>
  <Pol x={720} y={950} r={7} at={14}><Bg top="#3a1030" bot="#c84a4a" /><Peach x={-260} y={-60} s={0.7} /><She x={-60} y={200} s={0.6} smile={1} quiet /><Him x={70} y={200} s={0.6} /></Pol>
  <Pol x={380} y={1380} r={-4} at={28}><Bg top="#100a34" bot="#5a2858" /><Lantern x={-70} y={-100} s={1.2} t="ANH" /><Lantern x={90} y={-60} s={1.1} t="EM" /></Pol></g>;
// 30 (108.0) "một ngày mình xa rồi": she alone at the window, the fireworks far away
const S30 = () => <g><Bg top="#0a0a1a" bot="#1a1428" /><rect x={160} y={300} width={760} height={1000} fill="#0a0a26" /><g transform="translate(0,0)"><Show seed={30} every={30} x0={240} x1={840} y0={420} y1={800} base={1200} s={0.6} /></g><Skyline y={1300} bridge={false} />
  <rect x={160} y={300} width={760} height={1000} fill="none" stroke="#2a2030" strokeWidth={30} /><rect x={525} y={300} width={30} height={1000} fill="#2a2030" /><rect x={140} y={1290} width={800} height={40} fill="#3a2a3a" /><rect y={1330} width={W} height={600} fill="#1a1420" />
  <She x={540} y={2050} s={1.7} back quiet pose={{ nod: 0.3 }} /><rect width={W} height={H} fill="#1a2a5a" opacity={0.18} /></g>;
// 31 (110.0) "còn anh thì đứng cười đây": he waits with open arms; she runs into them
const S31 = () => {
  const f = useCurrentFrame();
  const run = f < 66;
  const x = -150 + ease(f, 0, 66, 0, 1, Easing.inOut(Easing.quad)) * 680;
  return <Cam from={[0, 0, 1]} to={[0, -40, 1.08]}><Riverside hy={1150} seed={31} every={18} /><Roof y={1520} />
    {run ? <g><Him x={720} y={GY} s={ST} pose={{ lA1: 60, lA2: 0, rA1: -60, rA2: 0, head: -4 }} />{sheWalk(f * 1.8, ST, x, GY)}</g>
      : <g><Him x={640} y={GY} s={ST} pose={{ lA1: 40, lA2: -120, rA1: -40, rA2: 120, head: -10 }} /><She x={540} y={GY} s={ST} pose={{ lean: -6, head: -10, rA1: -60, lA1: 60 }} smile={1} /><Hearts x={590} y={900} n={8} at={66} /></g>}</Cam>;
};
// 32 (114.0) a rocket whistles up from the river (into chorus 2)
const S32 = () => {
  const f = useCurrentFrame();
  const y = 1700 - ease(f, 0, 60, 0, 1, Easing.in(Easing.quad)) * 1500;
  return <g><Sky /><g transform={`translate(0,${ease(f, 0, 66) * 500})`}><Skyline y={1350} /><River y={1350}><Skyline y={1350} /></River></g>
    <line x1={540} y1={y} x2={540} y2={y + 360} stroke={GOLD} strokeWidth={10} strokeLinecap="round" opacity={0.7} /><circle cx={540} cy={y} r={14} fill="#fff" /><circle cx={540} cy={y} r={60} fill={GOLD} opacity={0.3} />
    <Speed o={0.5} y={y} r0={300} c="#ffe6a8" /><rect width={W} height={H} fill="#fff" opacity={ease(f, 56, 66)} /></g>;
};
// 33 (116.2) a year later, the same rooftop: "Rồi ta sẽ ngắm"
const S33 = () => {
  const f = useCurrentFrame();
  return <Cam from={[0, 0, 1.04]} to={[0, -30, 1]}><Riverside hy={1100} seed={33} every={11} /><Roof y={1460} />
    <She x={440} y={1840} s={1.25} back quiet /><Him x={630} y={1840} s={1.25} back /><Glow /><Cap t="Tết năm sau…" y={200} s={60} o={ease(f, 10, 25) * (1 - ease(f, 60, 80))} /></Cam>;
};
// 34 (118.9) "pháo hoa cùng nhau": a heart shell bursts right above them
const S34 = () => <g><Sky /><Firework x={540} y={700} at={-20} r={380} kind="heart" n={60} c="#ff4d8d" c2="#ffd1e8" w={1.5} /><Firework x={260} y={420} at={0} r={230} kind="willow" /><Firework x={830} y={480} at={8} r={230} kind="ring" c="#c77dff" c2="#fff" />
  <Roof y={1600} rail={false} /><She x={470} y={2200} s={2.1} pose={{ head: -12 }} smile={1} /><Him x={650} y={2200} s={2.1} pose={{ head: -12 }} /><Glow o={2} /></g>;
// 35 (120.4) "trên tầng phía bên kia dòng sông": the camera pulls away from the rooftop over the river
const S35 = () => <Cam from={[0, 520, 2.3]} to={[0, 120, 1]}><Riverside hy={900} seed={35} every={12} /><rect x={-600} y={1500} width={2280} height={800} fill="#120e26" /><g transform="translate(540,1500) scale(0.4) translate(-540,-1460)"><Roof y={1460} /><She x={480} y={1760} s={0.9} back quiet /><Him x={600} y={1760} s={0.9} back /></g>
  {Array.from({ length: 8 }).map((_, i) => <rect key={i} x={-500 + i * 300} y={1560} width={120} height={300} fill="#1a1636" />)}</Cam>;
// 36 (123.3) river level: lit boats glide through the reflections
const S36 = () => {
  const f = useCurrentFrame();
  const sky = <g><Show seed={36} every={10} base={1000} y1={650} /><Skyline y={1050} /></g>;
  return <g><Sky />{sky}<River y={1050} o={0.5}>{sky}</River><Boat x={200 + f * 2.5} y={1350} s={1.1} /><Boat x={1000 - f * 1.6} y={1650} s={1.6} /><Glow /></g>;
};
// 37 (125.5) "vạn lời chúc": together they let a lantern go
const S37 = () => {
  const f = useCurrentFrame();
  const up = ease(f, 10, 60);
  return <g><Sky top="#0a0a30" bot="#4a2050" /><Lanterns n={14} words={["Bình An", "Hạnh Phúc", "Mãi Bên Nhau"]} speed={0.8} /><Roof y={1560} rail={false} />
    <Lantern x={540} y={760 - up * 500} s={1.8} t="Mãi Bên Nhau" />
    <She x={440} y={GY} s={ST} pose={{ rA1: -150 + up * 60, rA2: 0, head: -10 }} smile={0.9} /><Him x={640} y={GY} s={ST} pose={{ lA1: 150 - up * 60, lA2: 0, head: -10 }} /></g>;
};
// 38 (127.5) "…là sẽ thành đôi": he holds out a ring, she covers her mouth
const S38 = () => {
  const f = useCurrentFrame();
  return <Cam from={[0, 0, 1]} to={[0, -60, 1.1]}><Riverside hy={1150} seed={38} every={14} /><Roof y={1560} rail={false} />
    <She x={760} y={GY} s={ST} pose={{ lA1: 25, lA2: -165, rA1: -25, rA2: 165, head: -4 }} smile={1} quiet /><Him x={380} y={GY} s={ST} pose={{ rA1: -20, rA2: -70, rHold: <g transform="scale(1.6)"><RingBox open={ease(f, 20, 40)} /></g>, head: 6 }} />
    <Kira n={10} x={420} y={1050} w={250} h={250} c="#e8f8ff" o={ease(f, 30, 45)} /><Glow /></Cam>;
};
// 39 (130.9) "sau vài cái Tết": the ring slides onto her finger, a heart in the sky
const S39 = () => {
  const f = useCurrentFrame();
  const p = ease(f, 6, 40);
  return <g><Sky /><g opacity={0.5}><Skyline y={1300} bridge={false} /></g><Horizon y={1300} /><Firework x={540} y={500} at={-18} r={320} kind="heart" n={56} c="#ffd166" c2="#ff9ec4" w={1.3} /><Dots n={12} />
    <g transform="translate(540,1900) rotate(-4) scale(2.2)"><BigHand x={0} y={0} rot={0} sleeve="#e0394f" skin="#f3d6bd" />
      <g transform={`translate(18,${-300 + p * 120})`}><rect x={-20} y={-8} width={40} height={16} rx={8} fill={GOLD} /><path d="M0,-30 L12,-18 L0,-6 L-12,-18 Z" fill="#e8f8ff" /></g></g>
    <Kira n={12} x={480} y={1100} w={200} h={300} c="#fff" o={ease(f, 36, 46)} /></g>;
};
// 40 (132.9) "mong trời thương em thương anh": yes — a hug, hearts and light
const S40 = () => <Cam from={[0, 0, 1]} to={[0, -50, 1.1]} rot={2}><Riverside hy={1150} seed={40} every={10} /><Roof y={1560} rail={false} />
  <Him x={600} y={GY} s={ST} pose={{ lA1: 40, lA2: -120, rA1: -40, rA2: 120, head: -10 }} /><She x={510} y={GY} s={ST} pose={{ lean: -5, head: -10, rA1: -60, lA1: 60 }} smile={1} /><Hearts x={560} y={900} n={10} /><Kira n={14} /><Glow /></Cam>;
// 41 (135.7) "và cho đôi mình mãi bên nhau lâu": many Tết later, silver hair, same rooftop, same fireworks
const S41 = () => {
  const f = useCurrentFrame();
  return <Cam from={[0, -20, 1.08]} to={[0, 0, 1]}><Riverside hy={1100} seed={41} every={14} /><Roof y={1460} />
    <She x={440} y={1840} s={1.25} back quiet o={OLD_SHE} /><Him x={630} y={1840} s={1.25} back o={OLD_HE} /><Glow /><Cap t="…và rất nhiều Tết sau nữa" y={200} s={56} o={ease(f, 10, 25) * (1 - ease(f, 110, 135))} /></Cam>;
};
// 42 (140.5) "cho dù thế gian kia": the whole city lights up — the finale
const S42 = () => {
  const sky = <g><Show seed={42} every={5} base={1150} y0={150} y1={800} /><Skyline y={1200} /></g>;
  return <Cam from={[0, 0, 1.12]} to={[0, 0, 1]} rot={-2}><Sky />{sky}<River y={1200}>{sky}</River><Glow o={2} /></Cam>;
};
// 43 (143.5) "trong bộn bề": the crowd rushes by below the fireworks; the two don't move
const S43 = () => <g><Sky /><Show seed={43} every={8} base={1300} /><Skyline y={1350} bridge={false} /><Rush y={1700} s={1} o={0.45} dir={-1} seed={5} />
  <She x={460} y={GY} s={ST} pose={{ rA1: -22, head: -8 }} /><Him x={620} y={GY} s={ST} pose={{ lA1: 22, head: -8 }} /><Rush y={2050} s={1.7} o={0.5} seed={9} /><Streaks o={0.3} dir={-1} /></g>;
// 44 (145.0) "ta vẫn không cách xa": heads together under a giant heart; title
const S44 = () => {
  const f = useCurrentFrame();
  const sky = <g><Firework x={540} y={620} at={-14} r={360} kind="heart" n={64} c="#ff4d8d" c2="#ffd1e8" w={1.4} /><Firework x={540} y={620} at={44} r={380} kind="heart" n={64} c={GOLD} c2="#fff" w={1.4} /><Show seed={44} every={13} base={1090} hearts={false} /><Skyline y={1150} /></g>;
  return <Cam from={[0, 0, 1]} to={[0, 60, 1.1]}><Sky />{sky}<River y={1150}>{sky}</River><Roof y={1460} />
    <She x={450} y={1860} s={1.3} back quiet /><Him x={630} y={1860} s={1.3} back />
    <Cap t="Rồi ta sẽ ngắm pháo hoa cùng nhau" y={1280} s={66} o={ease(f, 40, 60)} c="#ffe6a8" /><Glow /></Cam>;
};

const CUTS: [React.FC, number, Enter][] = [
  [S1, 37.0, "fade"], [S2, 39.1, "zoom"], [S3, 41.0, "cut"], [S4, 42.6, "fade"], [S5, 44.2, "slide"], [S6, 45.8, "fade"], [S7, 47.8, "zoom"],
  [S8, 50.8, "whip"], [S9, 53.5, "fade"], [S10, 56.4, "zoom"], [S11, 58.6, "fade"], [S12, 61.2, "whip"], [S13, 63.2, "cut"], [S14, 65.7, "fade"],
  [S15, 68.3, "fade"], [S16, 70.7, "slide"], [S17, 72.68, "cut"], [S18, 75.07, "cut"], [S19, 77.48, "flash"], [S20, 80.4, "zoom"], [S21, 82.8, "fade"],
  [S22, 84.9, "fade"], [S23, 87.5, "zoom"], [S24, 90.2, "cut"], [S25, 92.5, "fade"], [S26, 96.1, "slide"], [S27, 100.2, "pop"], [S28, 102.4, "fade"],
  [S29, 105.8, "fade"], [S30, 108.0, "fade"], [S31, 110.0, "zoom"], [S32, 114.0, "flash"],
  [S33, 116.2, "flash"], [S34, 118.9, "zoom"], [S35, 120.4, "fade"], [S36, 123.3, "slide"], [S37, 125.5, "fade"], [S38, 127.5, "zoom"], [S39, 130.9, "pop"],
  [S40, 132.9, "fade"], [S41, 135.7, "fade"], [S42, 140.5, "whip"], [S43, 143.5, "cut"], [S44, 145.0, "fade"],
];
const ALL = CUTS.map(([C, at, enter], i) => ({ C, song: at, enter, zoom: (i % 2 ? [1, 1.04] : [1.04, 1]) as [number, number] }));

// t = song seconds
const usePunch = (start: number) => {
  const t = useCurrentFrame() / FPS + start;
  let last = -9;
  for (const b of BEATS12) { if (b <= t) last = b; else break; }
  const loud = (t > 37 && t < 68.3) || (t > 77.4 && t < 84.9) || (t > 116.2 && t < 147.5);
  return 1 + (loud ? 0.01 : 0.004) * Math.exp(-(t - last) * 9);
};

const Hook12: React.FC<{ start: number; gated?: boolean }> = ({ start, gated }) => {
  const env = gated ? ENV12V : ENV12;
  useFonts();
  const f = useCurrentFrame();
  const end = fr(END - start);
  const SCENES = ALL.filter((s) => s.song >= start - 0.01).map((s) => ({ ...s, at: s.song - start }));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${usePunch(start)})` }}>
        {SCENES.map((s, i) => {
          const from = fr(s.at);
          const to = i + 1 < SCENES.length ? fr(SCENES[i + 1].at) + T : end;
          return (
            <Sequence key={i} from={from} durationInFrames={to - from}>
              <AtCtx.Provider value={from + fr(start)}><EnvCtx.Provider value={env}>
                <SceneWrap enter={s.enter} zoom={s.zoom}><Defs /><Defs9 /><s.C /></SceneWrap>
              </EnvCtx.Provider></AtCtx.Provider>
            </Sequence>
          );
        })}
      </AbsoluteFill>
      <Polish />
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [end - 45, end], [0, 1], clamp) }} />
      <Audio src={staticFile("song11.mp3")} trimBefore={fr(start)} volume={(v) => interpolate(v, [0, 15, end - 60, end], [0, 1, 1, 0], clamp)} />
    </AbsoluteFill>
  );
};

export const Hook12Composition = () => (
  <>
    <Composition id="NgamPhaoHoa" component={Hook12} defaultProps={{ start: START }} durationInFrames={fr(A(END))} fps={FPS} width={W} height={H} />
    {/* from 0:45 of the full cut (song 1:22.8, the heart + "Chúc Mừng Năm Mới"), syllable-gated mouth */}
    <Composition id="NgamPhaoHoa45" component={Hook12} defaultProps={{ start: S45, gated: true }} durationInFrames={fr(END - S45)} fps={FPS} width={W} height={H} />
  </>
);
