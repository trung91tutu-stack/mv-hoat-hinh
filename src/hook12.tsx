import React, { createContext, useContext, useId } from "react";
import { AbsoluteFill, Audio, Composition, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Enter, SceneWrap } from "./Composition";
import { BEATS12 } from "./beats12";
import { ENV12 } from "./env12";
import { clamp, ease, HAND, Title, useFonts } from "./hook6";
import { Defs, Heart, Hearts, Lamp, Bench, Sea, Spin, Stars } from "./hook7";
import { Moon } from "./hook8";
import { BigHand, Bg, Defs9, HE, Leaves, SHE, Tree, Umb } from "./hook9";
import { Cam, Kan, Kira, Lightning, Rain3, Wet } from "./hook10";
import { Man, ManSide, Outfit, Pose, walk, Woman, WomanSide } from "./rig";

// "Một Đời" — 0:41 → 2:13. A wedding that becomes a whole life: the vows under the flower arch, the first dance,
// the little house, four seasons, a storm weathered under one umbrella, and the same two people grown grey on a
// park bench. Motif: the wedding ring — slid on in the first chorus, glinting in every chapter, two rings at the end.
const FPS = 30;
const W = 1080;
const H = 1920;
const T = 12;
const START = 41.4;
const END = 133.5;
const fr = (t: number) => Math.round(t * FPS);
const A = (t: number) => t - START;

const AtCtx = createContext(0);
const useAbs = () => useContext(AtCtx) + useCurrentFrame();
const useLvl = () => ENV12[Math.min(ENV12.length - 1, useAbs())] ?? 0;
const rnd = (n: number) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };

// ---------- cast: one look per chapter of their life ----------
type St = "wed" | "life" | "old";
const GROOM: Outfit = { ...HE, jacket: "#1f2233", jacketShade: "#151827", shirt: "#ffffff", pants: "#1a1d2a", shoe: "#0e0f16", bow: "#14141c", eyes: true };
const BRIDE: Outfit = { ...SHE, dress: "#fffaf4", gown: "#fffaf4", veil: true, shoe: "#efe2d4", eyes: true };
const HUS: Outfit = { ...HE, jacket: "#7d93b8", jacketShade: "#62789c", shirt: "#f4f0e6", pants: "#3a4258", shoe: "#2a2e3a", eyes: true };
const WIFE: Outfit = { ...SHE, dress: "#f4b6c2", shoe: "#c98a9a", eyes: true };
const OLDH: Outfit = { ...HUS, hairM: "#c4c4cc", hairMHi: "#ececf2", jacket: "#8a6a50", jacketShade: "#6f533e", shirt: "#efe6d6", pants: "#4a4038" };
const OLDS: Outfit = { ...WIFE, hairF: "#d4d0d8", hairFHi: "#f2f0f4", dress: "#a8708a", shoe: "#7a5a64" };
const HO: Record<St, Outfit> = { wed: GROOM, life: HUS, old: OLDH };
const SO: Record<St, Outfit> = { wed: BRIDE, life: WIFE, old: OLDS };
const K = 0.95;
const GY = 1880;
const ST = 1.45;
const GOLD = { filter: "drop-shadow(0 0 4px rgba(255,236,200,0.6))" };
const Him: React.FC<{ x: number; y: number; s: number; pose?: Pose; back?: boolean; quiet?: boolean; st?: St }> = ({ x, y, s, pose = {}, back, quiet, st = "wed" }) => {
  const lvl = useLvl();
  return <g style={GOLD}><Man x={x} y={y} s={s} outfit={HO[st]} back={back} pose={pose} sing={!quiet && lvl > 0.08 ? lvl : undefined} /></g>;
};
const She: React.FC<{ x: number; y: number; s: number; pose?: Pose; smile?: number; back?: boolean; st?: St; wind?: number }> = ({ x, y, s, pose = {}, smile = 0.6, back, st = "wed", wind }) =>
  <g style={GOLD}><Woman x={x} y={y} s={s * K} outfit={SO[st]} back={back} pose={pose} smile={smile} wind={wind} /></g>;
const heWalk = (step: number | undefined, s: number, x: number, y: number, dir: 1 | -1 = 1, st: St = "wed", nod = 0) => <g style={GOLD}><ManSide x={x} y={y} s={s} dir={dir} step={step} outfit={HO[st]} nod={nod} /></g>;
const sheWalk = (step: number | undefined, s: number, x: number, y: number, dir: 1 | -1 = 1, st: St = "wed") => <g style={GOLD}><WomanSide x={x} y={y} s={s * K} dir={dir} step={step} outfit={SO[st]} /></g>;

// ---------- wedding kit ----------
const PINKS = ["#ffc2d1", "#ff8fab", "#fff0f4", "#ffd6e0"];
const Petals: React.FC<{ n?: number; o?: number; wind?: number }> = ({ n = 26, o = 0.9, wind = 1.5 }) => {
  const f = useCurrentFrame();
  return <g opacity={o}>{Array.from({ length: n }).map((_, i) => {
    const y = ((f * (2.2 + (i % 4) * 0.8) + i * 151) % (H + 100)) - 50, x = (((i * 197 + f * wind * (1 + (i % 3) * 0.4)) % (W + 80)) + W + 80) % (W + 80) - 40 + Math.sin(f / 15 + i) * 30;
    return <ellipse key={i} cx={x} cy={y} rx={13} ry={7} fill={PINKS[i % 4]} transform={`rotate(${f * 4 + i * 37},${x},${y})`} />;
  })}</g>;
};
const Flower: React.FC<{ x: number; y: number; r: number; c: string }> = ({ x, y, r, c }) => <g>
  {[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={x + Math.cos(a * Math.PI / 180) * r * 0.55} cy={y + Math.sin(a * Math.PI / 180) * r * 0.55} r={r * 0.55} fill={c} />)}<circle cx={x} cy={y} r={r * 0.35} fill="#ffe08a" /></g>;
// floral arch; (x,y) = centre of its base
const Arch: React.FC<{ x: number; y: number; s?: number; sil?: boolean }> = ({ x, y, s = 1, sil }) => {
  const R = 300, top = -760;
  const f = useCurrentFrame();
  const pts = Array.from({ length: 13 }).map((_, i) => { const a = Math.PI - (i / 12) * Math.PI; return [Math.cos(a) * R, top - Math.sin(a) * R] as const; });
  const side = Array.from({ length: 4 }).flatMap((_, i) => [[-R, top + i * 110], [R, top + i * 110]] as const);
  return <g transform={`translate(${x},${y}) scale(${s})`} style={sil ? { filter: "brightness(0.2)" } : undefined}>
    <path d={`M${-R},0 L${-R},${top} A${R},${R} 0 0 1 ${R},${top} L${R},0`} fill="none" stroke="#f6efe6" strokeWidth={34} />
    {[...pts, ...side].map(([px, py], i) => <g key={i}><ellipse cx={px + 20} cy={py + 10} rx={34} ry={18} fill="#6fa86a" transform={`rotate(${i * 40},${px + 20},${py + 10})`} />
      <g transform={`rotate(${Math.sin(f / 20 + i) * 6},${px},${py})`}><Flower x={px + (rnd(i) - 0.5) * 20} y={py} r={36 + rnd(i * 3) * 14} c={PINKS[i % 4]} /></g></g>)}
    <path d={`M${-R + 20},${top + 40} Q0,${top - 120} ${R - 20},${top + 40}`} stroke="#fff" strokeOpacity={0.5} strokeWidth={10} fill="none" />
  </g>;
};
const Bouquet = () => <g transform="translate(0,-30)"><path d="M-14,0 L0,70 L14,0 Z" fill="#5a9a4a" /><path d="M-18,30 Q0,44 18,30 L14,46 Q0,56 -14,46 Z" fill="#fff" />
  {[[-26, -8], [0, -22], [26, -8], [-12, 10], [14, 10], [0, -2]].map(([bx, by], i) => <Flower key={i} x={bx} y={by} r={20} c={["#fff", "#ffc2d1", "#ff8fab"][i % 3]} />)}</g>;
const BQ: Pose = { rA1: 12, rA2: 30, rHold: <Bouquet /> };
const Ring: React.FC<{ x: number; y: number; s?: number; r?: number; glint?: number }> = ({ x, y, s = 1, r = 0, glint = 1 }) => {
  const f = useCurrentFrame();
  return <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}><ellipse rx={26} ry={10} fill="none" stroke="#e8b84a" strokeWidth={9} /><ellipse cy={-2} rx={26} ry={10} fill="none" stroke="#fff2b0" strokeWidth={3} opacity={0.7} />
    <path d="M0,-26 L9,-14 L0,-6 L-9,-14 Z" fill="#eaf6ff" stroke="#fff" strokeWidth={2} />
    <g opacity={glint * (0.5 + 0.5 * Math.sin(f / 4))}><path d="M0,-50 Q2,-16 30,-14 Q2,-12 0,22 Q-2,-12 -30,-14 Q-2,-16 0,-50 Z" fill="#fff" /></g></g>;
};
// world point of a BigHand-local point
const hp = (x: number, y: number, rot: number, s: number, lx: number, ly: number) => { const a = (rot * Math.PI) / 180; return [x + s * (lx * Math.cos(a) - ly * Math.sin(a)), y + s * (lx * Math.sin(a) + ly * Math.cos(a))] as const; };
const Bokeh: React.FC<{ n?: number; c?: string; o?: number }> = ({ n = 16, c = "#ffe2b0", o = 0.35 }) => {
  const f = useCurrentFrame();
  return <g opacity={o}>{Array.from({ length: n }).map((_, i) => <circle key={i} cx={rnd(i * 5) * W + Math.sin(f / 40 + i) * 20} cy={rnd(i * 9) * H} r={40 + rnd(i * 3) * 90} fill={c} opacity={0.3 + 0.3 * Math.sin(f / 20 + i)} />)}</g>;
};
const Rays: React.FC<{ x: number; y: number; c?: string; o?: number }> = ({ x, y, c = "#fff2c8", o = 0.35 }) => {
  const f = useCurrentFrame();
  return <g opacity={o}>{Array.from({ length: 12 }).map((_, i) => { const a = (i / 12) * 360 + f * 0.2;
    return <path key={i} transform={`translate(${x},${y}) rotate(${a})`} d="M0,0 L-70,-1800 L70,-1800 Z" fill={c} opacity={i % 2 ? 0.5 : 0.25} />; })}</g>;
};
const Sun: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 170 }) => <g><circle cx={x} cy={y} r={r * 2.2} fill="#ffe0a8" opacity={0.25} /><circle cx={x} cy={y} r={r * 1.5} fill="#ffd28a" opacity={0.35} /><circle cx={x} cy={y} r={r} fill="#fff0c8" /></g>;
const Hills: React.FC<{ y: number; c1?: string; c2?: string; dx?: number }> = ({ y, c1 = "#d89a9a", c2 = "#b07a8a", dx = 0 }) => <g>
  <path d={`M${-200 + dx * 0.3},${y} Q${200 + dx * 0.3},${y - 220} ${560 + dx * 0.3},${y - 60} T${1400 + dx * 0.3},${y - 120} V${H} H-200 Z`} fill={c1} opacity={0.7} />
  <path d={`M${-200 + dx * 0.6},${y + 80} Q${300 + dx * 0.6},${y - 80} ${700 + dx * 0.6},${y + 40} T${1500 + dx * 0.6},${y} V${H} H-200 Z`} fill={c2} /></g>;
const Lawn: React.FC<{ y: number; c?: string }> = ({ y, c = "#8cc47a" }) => <g><rect y={y} width={W} height={H - y} fill={c} />
  {Array.from({ length: 34 }).map((_, i) => { const x = (i * 97) % W, yy = y + 30 + ((i * 53) % (H - y - 30)); return <Flower key={i} x={x} y={yy} r={9} c={PINKS[i % 4]} />; })}</g>;
const Bulbs: React.FC<{ y: number; sag?: number; n?: number }> = ({ y, sag = 120, n = 14 }) => {
  const f = useCurrentFrame();
  return <g><path d={`M-20,${y} Q540,${y + sag * 2} 1100,${y}`} stroke="#3a2a2a" strokeWidth={3} fill="none" />
    {Array.from({ length: n }).map((_, i) => { const t = (i + 0.5) / n, x = -20 + t * 1120, yy = y + sag * 4 * t * (1 - t) + 14, on = 0.7 + 0.3 * Math.sin(f / 6 + i * 1.3);
      return <g key={i}><circle cx={x} cy={yy} r={26} fill="#ffd98a" opacity={0.25 * on} /><circle cx={x} cy={yy} r={10} fill="#fff4cf" opacity={on} /></g>; })}</g>;
};
const Chairs: React.FC<{ yTop: number }> = ({ yTop }) => <g>{Array.from({ length: 6 }).map((_, r) => {
  const t = r / 5, y = yTop + t * t * 640 + t * 120, s = 0.35 + t * 0.9, half = 70 + t * 260;
  return <g key={r}>{[-1, 1].map((sd) => Array.from({ length: 2 }).map((_, k) => { const x = 540 + sd * (half + k * 120 * s + 40 * s);
    return <g key={`${sd}${k}`} transform={`translate(${x},${y}) scale(${s})`}><rect x={-40} y={-120} width={80} height={110} rx={10} fill="#fbf6ee" /><rect x={-46} y={-20} width={92} height={22} rx={6} fill="#efe4d4" /><path d="M-20,-120 Q0,-100 20,-120" stroke="#ffb3c6" strokeWidth={8} fill="none" />
      {(r + k + (sd > 0 ? 1 : 0)) % 2 === 0 && <><circle cy={-160} r={34} fill={["#3a2a26", "#5a3a2a", "#2a2a3a"][(r + k) % 3]} /><rect x={-38} y={-130} width={76} height={60} rx={22} fill={["#8a9ac8", "#c88a9a", "#9ac8a8"][(r * 2 + k) % 3]} /></>}</g>; }))}</g>; })}</g>;
const Aisle: React.FC<{ yTop: number }> = ({ yTop }) => <g><path d={`M500,${yTop} L580,${yTop} L820,${H} L260,${H} Z`} fill="#f8ece8" /><path d={`M500,${yTop} L580,${yTop} L820,${H} L260,${H} Z`} fill="none" stroke="#e8c8c0" strokeWidth={6} />
  {Array.from({ length: 30 }).map((_, i) => { const t = rnd(i), y = yTop + t * (H - yTop), w = 40 + t * 240; return <ellipse key={i} cx={540 + (rnd(i * 7) - 0.5) * w * 2} cy={y} rx={6 + t * 8} ry={3 + t * 4} fill={PINKS[i % 4]} />; })}</g>;
const Room12: React.FC<{ wall?: string; floor?: string; fy?: number }> = ({ wall = "#f7ebe2", floor = "#d9bfa8", fy = 1560 }) => <g><rect width={W} height={H} fill={wall} />
  {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={i * 130} y={0} width={4} height={fy} fill="#000" opacity={0.03} />)}<rect y={fy} width={W} height={H - fy} fill={floor} /><rect y={fy} width={W} height={10} fill="#fff" opacity={0.25} /></g>;
const House: React.FC<{ x: number; y: number; s?: number; lit?: number; snow?: boolean }> = ({ x, y, s = 1, lit = 1, snow }) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <rect x={-200} y={-320} width={400} height={320} fill="#f4e2cc" /><path d="M-240,-310 L0,-520 L240,-310 Z" fill="#b8564a" />{snow && <path d="M-240,-310 L0,-520 L240,-310 L200,-300 L0,-480 L-200,-300 Z" fill="#fff" />}
  <rect x={-50} y={-180} width={100} height={180} rx={8} fill="#8a5a3a" /><circle cx={30} cy={-90} r={6} fill="#e8b84a" />
  {[-140, 140].map((wx) => <g key={wx}><rect x={wx - 45} y={-250} width={90} height={90} fill="#ffd98a" opacity={0.35 + lit * 0.65} /><rect x={wx - 45} y={-250} width={90} height={90} fill="none" stroke="#fff" strokeWidth={8} /><line x1={wx} y1={-250} x2={wx} y2={-160} stroke="#fff" strokeWidth={6} /></g>)}
  <rect x={120} y={-470} width={40} height={90} fill="#8a4a3a" /></g>;
const Frame: React.FC<{ x: number; y: number; w: number; h: number; r?: number; c?: string; children: React.ReactNode }> = ({ x, y, w, h, r = 0, c = "#e8c870", children }) => {
  const id = useId().replace(/:/g, "");
  return <g transform={`translate(${x},${y}) rotate(${r})`}><rect x={-w / 2 - 26} y={-h / 2 - 26} width={w + 52} height={h + 52} rx={8} fill={c} /><rect x={-w / 2 - 10} y={-h / 2 - 10} width={w + 20} height={h + 20} fill="#fff8ec" />
    <clipPath id={`${id}f`}><rect x={-w / 2} y={-h / 2} width={w} height={h} /></clipPath><g clipPath={`url(#${id}f)`}>{children}</g></g>;
};
// a whole 1080×1920 scene shrunk into a box centred at (x,y) with scale k (clipped to the box)
const Mini: React.FC<{ x: number; y: number; k: number; children: React.ReactNode }> = ({ x, y, k, children }) => {
  const id = useId().replace(/:/g, "");
  return <g transform={`translate(${x - (W * k) / 2},${y - (H * k) / 2}) scale(${k})`}><clipPath id={`${id}m`}><rect width={W} height={H} /></clipPath><g clipPath={`url(#${id}m)`}>{children}</g></g>;
};
const Snow: React.FC<{ n?: number }> = ({ n = 26 }) => <Leaves c="#fff" n={n} snow />;
// slow drifting clouds (parallax: farther = smaller and slower)
const Clouds: React.FC<{ y?: number; c?: string; o?: number; n?: number }> = ({ y = 260, c = "#fff", o = 0.65, n = 4 }) => {
  const f = useCurrentFrame();
  return <g opacity={o}>{Array.from({ length: n }).map((_, i) => { const k = 0.5 + rnd(i * 3) * 0.6, x = ((rnd(i) * (W + 700) + f * (0.3 + k * 0.6)) % (W + 700)) - 350, yy = y + rnd(i * 7) * 380;
    return <g key={i} transform={`translate(${x},${yy}) scale(${k})`}><ellipse rx={170} ry={46} fill={c} /><circle cx={-60} cy={-28} r={58} fill={c} /><circle cx={30} cy={-46} r={78} fill={c} /><circle cx={110} cy={-18} r={50} fill={c} /></g>; })}</g>;
};
const Birds: React.FC<{ n?: number; y?: number; c?: string }> = ({ n = 4, y = 520, c = "#6a3a4a" }) => {
  const f = useCurrentFrame();
  return <g>{Array.from({ length: n }).map((_, i) => { const x = ((f * (2.6 + i * 0.4) + i * 150) % (W + 400)) - 200, yy = y + i * 46 + Math.sin(f / 22 + i) * 18, w = Math.sin(f / 3 + i * 2) * 14;
    return <path key={i} d={`M${x - 22},${yy + w} Q${x - 9},${yy - 6} ${x},${yy} Q${x + 9},${yy - 6} ${x + 22},${yy + w}`} stroke={c} strokeWidth={4} fill="none" strokeLinecap="round" />; })}</g>;
};
// chimney smoke curling up from (x,y)
const Smoke: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const f = useCurrentFrame();
  return <g>{[0, 1, 2, 3].map((i) => { const t = ((f + i * 18) % 72) / 72; return <circle key={i} cx={x + Math.sin(t * 5 + i) * 18 + t * 40} cy={y - t * 260} r={16 + t * 34} fill="#e8e8f0" opacity={(1 - t) * 0.45} />; })}</g>;
};
// curtains on a window, swaying
const Curtains: React.FC<{ x: number; y: number; w: number; h: number; c?: string }> = ({ x, y, w, h, c = "#f4c6d4" }) => {
  const f = useCurrentFrame();
  const a = Math.sin(f / 24) * 14, b = Math.sin(f / 24 + 1.3) * 14;
  return <g><rect x={x} y={y} width={w} height={h} fill="#cfe6ff" /><rect x={x} y={y} width={w} height={h} fill="none" stroke="#fff" strokeWidth={16} />
    <path d={`M${x - 20},${y - 20} L${x + w * 0.3},${y - 20} Q${x + w * 0.22 + a},${y + h * 0.5} ${x + w * 0.3 + a * 1.4},${y + h + 20} L${x - 20},${y + h + 20} Z`} fill={c} />
    <path d={`M${x + w + 20},${y - 20} L${x + w * 0.7},${y - 20} Q${x + w * 0.78 + b},${y + h * 0.5} ${x + w * 0.7 + b * 1.4},${y + h + 20} L${x + w + 20},${y + h + 20} Z`} fill={c} />
    <rect x={x - 40} y={y - 34} width={w + 80} height={14} rx={7} fill="#c8a07a" /></g>;
};
// film finish without the drifting light leak (it washed the frame out): fine grain, a few motes, soft vignette
const Polish12 = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ pointerEvents: "none" }}><svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
    <defs><filter id="grain12"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 9} /><feColorMatrix type="saturate" values="0" /></filter>
      <radialGradient id="vig12" cx="0.5" cy="0.5" r="0.8"><stop offset="0.35" stopColor="#1a0b1f" stopOpacity={0} /><stop offset="0.7" stopColor="#1a0b1f" stopOpacity={0.12} /><stop offset="1" stopColor="#1a0b1f" stopOpacity={0.4} /></radialGradient></defs>
    {Array.from({ length: 10 }).map((_, i) => <circle key={i} cx={(i * 211 + Math.sin(f / 30 + i) * 30) % W} cy={H - ((i * 397 + f * (1 + (i % 3))) % (H + 100))} r={2 + (i % 3)} fill="#fff" opacity={0.25} />)}
    <rect width={W} height={H} filter="url(#grain12)" opacity={0.06} style={{ mixBlendMode: "overlay" }} /><rect width={W} height={H} fill="url(#vig12)" /></svg></AbsoluteFill>;
};

// ---------- scenes ----------
// 1 "Ngày hôm nay…": the garden altar under the flower arch, title
const S1 = () => {
  const f = useCurrentFrame();
  return <Cam from={[0, -60, 1.12]} to={[0, 0, 1]}><Bg top="#f4a890" bot="#fbe0c8" /><Sun x={540} y={760} r={130} /><Clouds y={220} /><Birds y={560} /><Hills y={1300} c1="#d89a98" c2="#b88a98" /><Lawn y={1500} c="#7cb46a" />
    <Bulbs y={140} sag={80} /><Arch x={540} y={1700} s={0.95} />
    <Him x={440} y={GY} s={ST} quiet pose={{ rA1: -4, head: 6 }} /><She x={640} y={GY} s={ST} pose={{ lA1: 4, ...BQ, head: -5 }} smile={0.9} />
    <Petals n={10} /><g opacity={ease(f, 8, 30)}><Title text="Một Đời" y={360} s={1.25} c="#fff8ec" stroke="#c8406a" /><text x={540} y={470} textAnchor="middle" fontFamily={HAND} fontSize={64} fill="#fff" stroke="#c8406a" strokeWidth={10} paintOrder="stroke">chỉ yêu mình em ♡</text></g></Cam>;
};
// 2 "…đôi ta mãi sẽ là của nhau": the ring slides onto her finger
const S2 = () => {
  const f = useCurrentFrame();
  const p = ease(f, 10, 70);
  const [tx, ty] = hp(660, 1320, -20, 1.5, 18, -150);
  return <Cam from={[0, 0, 1]} to={[40, -80, 1.12]}><Bg top="#c87a8a" bot="#5a3448" /><Bokeh c="#ffc8b0" o={0.3} /><BigHand x={660} y={1320} rot={-20} s={1.5} sleeve="#fffaf4" skin="#f3d6bd" />
    <BigHand x={260 + p * 130} y={1800 - p * 170} rot={50} s={1.35} curl={0.55} sleeve="#1f2233" />
    <Ring x={430 + (tx - 430) * p} y={1420 + (ty - 1420) * p} s={1.3 - p * 0.35} r={-20} glint={ease(f, 60, 75)} /><Kira n={6} c="#fff6d8" o={ease(f, 55, 75)} /></Cam>;
};
// 3 "Những cơn gió sẽ về": on the hilltop, the wind lifts her long veil
const S3 = () => {
  const f = useCurrentFrame();
  return <Cam from={[0, 0, 1.05]} to={[0, -40, 1.12]}><Bg top="#f08a80" bot="#fcd8b8" /><Sun x={760} y={1080} r={150} /><Clouds y={300} c="#ffe6dc" /><Birds y={700} /><Hills y={1350} /><Lawn y={1560} c="#86b46a" />
    <Him x={420} y={GY} s={ST} pose={{ rA1: -4, head: 4 + Math.sin(f / 15) * 2 }} /><She x={620} y={GY} s={ST} wind={3} pose={{ lA1: 4, ...BQ, head: -6 }} smile={0.8} />
    <Petals n={14} wind={9} /></Cam>;
};
// 4 "…khi mùa đông": a snowy street at night, warm windows, they huddle close
const S4 = () => {
  const f = useCurrentFrame();
  return <Cam from={[0, 0, 1]} to={[0, 0, 1.08]}><Bg top="#0e1838" bot="#3a4a7a" /><Stars n={50} moon={false} /><Smoke x={308} y={1080} /><Smoke x={976} y={1084} /><House x={200} y={1500} s={0.9} snow lit={0.75 + 0.25 * Math.sin(f / 9)} /><House x={880} y={1460} s={0.8} snow lit={0.8 + 0.2 * Math.sin(f / 7 + 2)} /><rect y={1500} width={W} height={H} fill="#e8eef8" /><Lamp x={540} y={1560} />
    <Him x={430} y={GY} s={ST} pose={{ rA1: -20, rA2: -30, head: 8 }} /><She x={620} y={GY} s={ST} pose={{ lA1: 30, lA2: 40, head: -10, ...BQ }} smile={0.7} />
    <g opacity={0.5 + 0.3 * Math.sin(f / 8)}><circle cx={460} cy={1060} r={18} fill="#fff" opacity={0.4} /><circle cx={470} cy={1030} r={12} fill="#fff" opacity={0.3} /></g><Snow /></Cam>;
};
// 5 "…kế qua": the bare tree bursts into blossom; snow turns into petals as they walk beneath it
const S5 = () => {
  const f = useCurrentFrame();
  const b = ease(f, 15, 60);
  return <g><Bg top={b > 0.5 ? "#bfe0ff" : "#8a9ac8"} bot={b > 0.5 ? "#ffe8f0" : "#d8e0f0"} /><rect width={W} height={H} fill="#ffe0ec" opacity={b * 0.4} /><Hills y={1350} c1="#a8c8a0" c2="#8ab48a" />
    <g transform="translate(540,1500) scale(2.2)"><Tree x={0} y={0} c="#000" bare /><g transform={`translate(0,-380) scale(${b}) translate(0,380)`}>
      {[[0, -400, 150], [-110, -330, 100], [110, -340, 105], [-60, -470, 90], [70, -470, 90]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={["#ffc2d1", "#ffb0c4", "#ffd6e0"][i % 3]} />)}
      {Array.from({ length: 30 }).map((_, i) => <Flower key={i} x={(rnd(i) - 0.5) * 360} y={-330 - rnd(i * 3) * 200} r={10} c="#fff" />)}</g></g>
    <rect y={1720} width={W} height={200} fill="#9ad27a" />{heWalk(f * 1.4, 0.8, 120 + f * 4, 1840)}{sheWalk(f * 1.4 + 3, 0.8, 250 + f * 4, 1840)}
    <g opacity={1 - b}><Snow /></g><g opacity={b}><Petals n={16} wind={3} /></g><Clouds y={200} o={0.5} /></g>;
};
// 6 "Những ngày anh chẳng lo vì đã có em": the dressing room — she straightens his bow tie
const Mirror: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => {
  const f = useCurrentFrame();
  return <g><rect x={x - 20} y={y - 20} width={w + 40} height={h + 40} rx={30} fill="#e8c870" /><rect x={x} y={y} width={w} height={h} rx={20} fill="#dfe8f0" /><path d={`M${x + 40},${y + h * 0.7} L${x + w * 0.6},${y + 40}`} stroke="#fff" strokeWidth={30} opacity={0.5} />
    {Array.from({ length: 8 }).map((_, i) => { const t = i / 7; return <circle key={i} cx={x - 20 + (i % 2 ? w + 40 : 0)} cy={y + 40 + Math.floor(i / 2) * (h - 80) / 3} r={20} fill="#fff6d0" opacity={0.8 + 0.2 * Math.sin(f / 5 + t * 9)} />; })}</g>;
};
const S6 = () => {
  const f = useCurrentFrame();
  return <Cam from={[0, 0, 1.05]} to={[30, -60, 1.16]}><Room12 /><Curtains x={110} y={420} w={420} h={560} /><Mirror x={760} y={500} w={260} h={560} /><g transform="translate(150,1560)"><rect x={-60} y={-200} width={120} height={200} rx={20} fill="#c8d8e8" /><Bouquet /><g transform="translate(0,-200) scale(1.8)"><Bouquet /></g></g>
    <Him x={640} y={GY} s={ST} pose={{ head: -6, lA1: 6 }} /><She x={390} y={GY} s={ST} pose={{ rA1: -112 + Math.sin(f / 6) * 4, rA2: -26, lA1: 8, head: 10 }} smile={0.9} /></Cam>;
};
// 7 "Giấc mơ đây rồi": she twirls in front of the mirror, the gown flaring
const S7 = () => {
  const f = useCurrentFrame();
  const t = ease(f, 6, 66);
  const arms: Pose = { lA1: 70, lA2: 10, rA1: -70, rA2: -10 };
  return <g><Room12 wall="#f4d4dc" floor="#d8aeb0" /><Curtains x={60} y={420} w={380} h={620} c="#fff4f0" /><Mirror x={600} y={360} w={400} h={1160} /><Bulbs y={160} sag={60} />
    <g transform="translate(1310,0) scale(-1,1)" opacity={0.55}><She x={500} y={1500} s={1.0} pose={arms} back /></g>
    <Spin x={400} t={t} front={<She x={400} y={GY} s={ST} pose={arms} smile={1} />} back={<She x={400} y={GY} s={ST} pose={arms} back />} />
    <Kira n={6} c="#fff6d0" /></g>;
};
// 8 "Phút giây ấy để dành cho mãi mãi": flash — a polaroid drops and develops: the two of them, kept forever
const WedPic = () => <g><Bg top="#ffc8a8" bot="#fff0e0" /><Lawn y={1500} /><Arch x={540} y={1700} s={0.95} /><Him x={440} y={GY} s={ST} quiet pose={{ rA1: -4 }} /><She x={640} y={GY} s={ST} pose={{ lA1: 4, ...BQ }} smile={1} /></g>;
const S8 = () => {
  const f = useCurrentFrame();
  const d = ease(f, 0, 22, 0, 1);
  const dev = ease(f, 10, 55);
  return <g><Bg top="#3a2630" bot="#6a4a50" /><Bokeh c="#ffd0a0" o={0.3} />
    <g transform={`translate(540,${-400 + d * 1340}) rotate(${-14 + d * 10})`}><rect x={-330} y={-400} width={660} height={800} rx={10} fill="#fffaf2" style={{ filter: "drop-shadow(0 20px 40px rgba(0,0,0,0.4))" }} />
      <Mini x={0} y={-60} k={0.55}><g opacity={dev}><WedPic /></g><rect width={W} height={H} fill="#8a7a74" opacity={(1 - dev) * 0.9} /></Mini>
      <text x={0} y={350} textAnchor="middle" fontFamily={HAND} fontSize={64} fill="#c8406a" opacity={ease(f, 60, 80)}>mãi mãi ♡</text></g>
</g>;
};
// 9 "Mỉm cười về tương lai": close on her face under the veil, smiling
const S9 = () => {
  const f = useCurrentFrame();
  return <Cam from={[0, 0, 1]} to={[0, -30, 1.08]}><Bg top="#f0c8b8" bot="#d8a0a0" /><path d={`M${700 + Math.sin(f / 30) * 40},0 L1080,0 L1080,900 L${300 + Math.sin(f / 30) * 40},1400 Z`} fill="#fff6e0" opacity={0.25} /><Bokeh c="#fff0d0" o={0.3} />
    <She x={540} y={3150} s={3.8} pose={{ head: -4 + Math.sin(f / 20) * 2 }} smile={0.3 + ease(f, 10, 50) * 0.8} /><Kira n={5} c="#fff" /></Cam>;
};
// 10 "Em à, ngày hôm nay": she walks down the aisle toward us between the guests
const S10 = () => {
  const f = useCurrentFrame();
  const p = ease(f, 0, 100, 0, 1);
  return <Cam from={[0, 0, 1.06]} to={[0, 0, 1]}><Bg top="#f4b898" bot="#fbe4d0" /><Clouds y={180} /><Hills y={1150} c1="#d8a898" c2="#c09898" /><Lawn y={1150} c="#7cb46a" /><Arch x={540} y={1180} s={0.42} />
    <Aisle yTop={1150} /><Chairs yTop={1180} /><She x={540} y={1400 + p * 420} s={0.75 + p * 0.6} pose={{ ...walk(f, 0.6), ...BQ }} smile={0.9} /><Petals n={10} /></Cam>;
};
// 11 "…cho anh được nói": at the altar, hand on his heart, he says it
const S11 = () => {
  const f = useCurrentFrame();
  return <Cam from={[0, 0, 1]} to={[0, -40, 1.1]}><Bg top="#f0b8a0" bot="#fbe0cc" /><g opacity={0.55}><Arch x={540} y={2100} s={1.6} /></g><Clouds y={200} o={0.5} />
    <Him x={540} y={2450} s={2.4} pose={{ rA1: 32, rA2: 112, head: Math.sin(f / 18) * 3 }} /><Petals n={6} o={0.7} /></Cam>;
};
// 12 "Một đời thương em": the kiss, silhouettes against the sun; petals burst
const S12 = () => {
  return <Cam from={[0, 0, 1]} to={[0, -60, 1.12]}><Bg top="#ff7a7a" bot="#ffd0a0" /><Rays x={540} y={1120} o={0.4} /><Sun x={540} y={1120} r={220} /><Hills y={1500} c1="#c86a7a" c2="#8a4a6a" />
    <Arch x={540} y={GY} s={1.15} sil /><g style={{ filter: "brightness(0.18)" }}>{heWalk(undefined, ST, 500, GY, 1, "wed", 1)}{sheWalk(undefined, ST, 578, GY, -1)}</g>
    <Hearts x={540} y={1000} n={8} spread={300} at={6} /><Petals n={20} wind={2} /><Birds y={640} c="#5a2a3a" /><Kan t="MỘT ĐỜI" y={430} at={4} c="#fff4e0" s={150} /></Cam>;
};
// 13 "Một đời yêu em": the first dance — the ballroom turns around them
const S13 = () => {
  const f = useCurrentFrame();
  const sw = Math.sin(f / 14);
  return <g><Bg top="#2a1430" bot="#6a3050" /><g transform={`translate(${-f * 2.2},0)`}><g transform="translate(540,180)">{Array.from({ length: 16 }).map((_, i) => <g key={i}><line x1={0} y1={0} x2={Math.cos(i / 16 * 6.28) * 220} y2={120 + Math.sin(i / 16 * 6.28) * 40} stroke="#e8c870" strokeWidth={4} />
      <circle cx={Math.cos(i / 16 * 6.28) * 220} cy={140 + Math.sin(i / 16 * 6.28) * 40} r={12} fill="#fff6d0" opacity={0.7 + 0.3 * Math.sin(f / 4 + i)} /></g>)}<circle r={60} fill="#fff6d0" opacity={0.5} /></g>
    <Bulbs y={420} sag={160} /><g transform="translate(1080,0)"><Bulbs y={420} sag={160} /></g><Bulbs y={600} sag={120} n={10} /><g transform="translate(1080,0)"><Bulbs y={600} sag={120} n={10} /></g></g>
    <rect y={1560} width={W} height={H} fill="#3a1a30" /><ellipse cx={540} cy={1800} rx={480} ry={120} fill="#ffd98a" opacity={0.18} />
    <g transform={`rotate(${sw * 3},540,${GY})`}><Him x={450} y={GY} s={ST} pose={{ rA1: -4, lA1: 20, head: 6 + sw * 3 }} /><She x={640} y={GY} s={ST} pose={{ lA1: 4, rA1: -30, head: -8 + sw * 3 }} smile={1} /></g><Kira n={5} c="#fff6d0" /></g>;
};
// 14 "Đoạn đường tương lai": the wedding car drives off into the sunset, cans rattling
const Car = () => {
  const f = useCurrentFrame();
  return <g><path d="M-260,-60 L-240,-150 Q-180,-250 -40,-250 L80,-250 Q160,-250 220,-150 L300,-130 Q330,-120 330,-60 Z" fill="#fbf6ee" /><path d="M-200,-150 Q-160,-225 -50,-225 L-50,-150 Z M-20,-225 L70,-225 Q130,-225 180,-150 L-20,-150 Z" fill="#9ac0e0" />
    <circle cx={-110} cy={-188} r={26} fill="#f1d2b4" /><path d="M-136,-200 Q-110,-236 -84,-200 L-84,-190 Q-110,-214 -136,-190 Z" fill="#2a2420" /><circle cx={40} cy={-186} r={24} fill="#f3d6bd" /><path d="M14,-190 Q40,-236 66,-190 L74,-150 L6,-150 Z" fill="#2a1a16" /><path d="M20,-206 Q40,-220 60,-206 L80,-150 L0,-150 Z" fill="#fff" opacity={0.5} />
    {[-170, 200].map((wx) => <g key={wx} transform={`translate(${wx},-50) rotate(${f * 20})`}><circle r={52} fill="#2a2a34" /><circle r={22} fill="#c8c8d0" /><rect x={-4} y={-22} width={8} height={44} fill="#8a8a94" /></g>)}
    <path transform="translate(-30,-100) scale(0.25)" d="M0,30 C-60,-20 -40,-70 0,-40 C40,-70 60,-20 0,30 Z" fill="#ff4d7d" />
    <g transform="translate(-300,-110)"><rect x={-130} y={-34} width={150} height={56} rx={8} fill="#fff" stroke="#ff8fab" strokeWidth={5} /><text x={-55} y={4} textAnchor="middle" fontFamily={HAND} fontSize={34} fill="#c8406a">Vừa cưới</text></g>
    {[0, 1, 2].map((i) => <g key={i}><path d={`M-260,-60 Q${-320 - i * 40},${-30 + i * 10} ${-360 - i * 50},${-10 + Math.sin(f / 2 + i) * 8}`} stroke="#ddd" strokeWidth={3} fill="none" /><rect x={-380 - i * 50} y={-30 + Math.sin(f / 2 + i) * 8} width={28} height={36} rx={4} fill="#c8ccd8" transform={`rotate(${Math.sin(f / 2 + i) * 30},${-366 - i * 50},${-12})`} /></g>)}</g>;
};
const S14 = () => {
  const f = useCurrentFrame();
  return <g><Bg top="#f07a70" bot="#fcd0a0" /><Sun x={820} y={1000} r={170} /><Clouds y={260} c="#ffe0d0" /><Birds y={620} /><Hills y={1250} dx={-f * 3} /><Sea y={1350} /><rect y={1520} width={W} height={400} fill="#5a5060" /><g opacity={0.6}>{Array.from({ length: 8 }).map((_, i) => <rect key={i} x={((i * 220 - f * 22) % 1760 + 1760) % 1760 - 300} y={1640} width={120} height={14} fill="#fff" />)}</g>
    <g transform={`translate(${600 + Math.sin(f / 30) * 20},${1650 + Math.abs(Math.sin(f / 3)) * -4}) scale(1.15)`}><Car /></g></g>;
};
// 15 "…ta sẽ chia sẻ": their little house — he puts the key in her hand
const Key = () => <g transform="rotate(-30)"><circle cy={-30} r={18} fill="none" stroke="#e8b84a" strokeWidth={8} /><rect x={-4} y={-12} width={8} height={56} fill="#e8b84a" /><rect x={4} y={28} width={14} height={8} fill="#e8b84a" /><rect x={4} y={14} width={10} height={8} fill="#e8b84a" /></g>;
const S15 = () => {
  const f = useCurrentFrame();
  const p = ease(f, 10, 50);
  return <Cam from={[0, 0, 1]} to={[0, -40, 1.08]}><Bg top="#f4b890" bot="#fbe4c8" /><Clouds y={200} /><Smoke x={764} y={800} /><House x={540} y={1560} s={1.6} lit={ease(f, 30, 60)} /><Lawn y={1560} /><Tree x={100} y={1600} c="#7cc35e" s={1.1} /><Tree x={1000} y={1600} c="#8ad06a" s={0.9} />
    <Him x={420} y={GY} s={ST} pose={{ rA1: -40 - p * 30, rA2: -20, rHold: <Key /> }} /><She x={650} y={GY} s={ST} pose={{ lA1: 20 + p * 30, lA2: 30, head: -6 }} smile={1} /><Hearts x={540} y={1200} n={5} spread={200} at={50} /></Cam>;
};
// 16 "Một đời bên nhau": four seasons, four little windows of the same two people
const Spring = () => { const f = useCurrentFrame(); return <g><Bg top="#bfe0ff" bot="#ffe8f0" /><Tree x={540} y={1500} c="#ffc2d1" s={2} /><Lawn y={1500} /><Him x={430} y={GY} s={ST} quiet st="life" pose={{ rA1: -4 }} /><She x={640} y={GY} s={ST} st="life" pose={{ lA1: 4, head: -8 + Math.sin(f / 10) * 3 }} smile={1} /><Petals n={10} /></g>; };
const Summer = () => <g><Bg top="#6ac8ff" bot="#c8eaff" /><Sun x={860} y={420} r={110} /><Sea y={1100} /><Him x={430} y={GY} s={ST} quiet st="life" pose={{ rA1: -150, rA2: 10, rHold: <Umb c="#ff8fab" /> }} /><She x={640} y={GY} s={ST} st="life" pose={{ lA1: 4 }} smile={1} /></g>;
const Autumn = () => <g><Bg top="#ffb07a" bot="#ffe0c0" /><Tree x={240} y={1500} c="#e8803a" s={1.8} /><Tree x={880} y={1450} c="#d8602a" s={1.4} /><rect y={1500} width={W} height={H} fill="#c8884a" /><Him x={430} y={GY} s={ST} quiet st="life" pose={{ rA1: -4 }} /><She x={640} y={GY} s={ST} st="life" pose={{ lA1: 4 }} smile={0.8} /><Leaves c="#e8702a" n={24} /></g>;
const Winter = () => <g><Bg top="#3a4a7a" bot="#c8d4ec" /><House x={540} y={1500} s={1.3} snow /><rect y={1500} width={W} height={H} fill="#eef2fa" /><Him x={430} y={GY} s={ST} quiet st="life" pose={{ rA1: -20, rA2: -30 }} /><She x={640} y={GY} s={ST} st="life" pose={{ lA1: 30, lA2: 40, head: -10 }} smile={0.8} /><Snow /></g>;
const S16 = () => {
  const f = useCurrentFrame();
  const P = [Spring, Summer, Autumn, Winter];
  const N = ["Xuân", "Hạ", "Thu", "Đông"];
  return <g><rect width={W} height={H} fill="#fff8f0" />{P.map((C, i) => { const k = ease(f, i * 14, i * 14 + 12, 0, 1), x = 280 + (i % 2) * 520, y = 500 + Math.floor(i / 2) * 900;
    return <g key={i} transform={`translate(${x},${y}) scale(${k}) translate(${-x},${-y})`} opacity={k}><rect x={x - 250} y={y - 430} width={500} height={860} rx={20} fill="#fff" style={{ filter: "drop-shadow(0 10px 20px rgba(0,0,0,0.2))" }} />
      <Mini x={x} y={y} k={0.44}><C /></Mini><text x={x} y={y + 400} textAnchor="middle" fontFamily={HAND} fontSize={78} fill="#c8406a" stroke="#fff" strokeWidth={12} paintOrder="stroke">{N[i]}</text></g>; })}
    <Heart x={540} y={960} s={0.5 * ease(f, 60, 75)} c="#ff4d7d" /></g>;
};
// 17 "…bên nhau mãi không rời": hands laced together, two rings side by side
const S17 = () => {
  const f = useCurrentFrame();
  const c = ease(f, 0, 30, 0, 0.6);
  const sw = Math.sin(f / 20) * 4;
  const [ax, ay] = hp(420, 1560, 28 + sw, 1.2, 18, -140);
  const [bx, by] = hp(660, 1560, -28 + sw, 1.2, -18, -140);
  return <Cam from={[0, 0, 1]} to={[0, -60, 1.1]}><Bg top="#d88a8a" bot="#7a4458" /><Bokeh c="#ffd8c0" o={0.35} />
    <BigHand x={420} y={1560} rot={28 + sw} s={1.2} curl={c} sleeve="#7d93b8" /><BigHand x={660} y={1560} rot={-28 + sw} s={1.2} curl={c} sleeve="#f4b6c2" skin="#f3d6bd" />
    <Ring x={ax} y={ay} s={0.75} r={28 + sw} /><Ring x={bx} y={by} s={0.7} r={-28 + sw} /><Kira n={5} c="#fff6d8" /></Cam>;
};
// 18 "Tình yêu của người…": the kitchen, steam rising — he lets her taste
const Spoon = () => <g transform="rotate(-60)"><rect x={-4} y={-10} width={8} height={90} rx={4} fill="#c8ccd8" /><ellipse cy={-24} rx={16} ry={22} fill="#dfe3ea" /></g>;
const S18 = () => {
  const f = useCurrentFrame();
  return <Cam from={[0, 0, 1]} to={[-20, -40, 1.08]}><Room12 wall="#fdf1e4" floor="#cdb49a" fy={1600} />{Array.from({ length: 40 }).map((_, i) => <rect key={i} x={(i % 10) * 108} y={700 + Math.floor(i / 10) * 108} width={104} height={104} fill="#fff" opacity={0.5} />)}
    <rect x={0} y={1120} width={W} height={40} fill="#c8a07a" /><rect x={700} y={520} width={300} height={200} fill="#cfe8ff" stroke="#fff" strokeWidth={14} /><g transform={`rotate(${Math.sin(f / 25) * 3},540,0)`}><line x1={540} y1={0} x2={540} y2={300} stroke="#5a4a3a" strokeWidth={4} /><path d="M470,340 L610,340 L580,290 L500,290 Z" fill="#e8a05a" /><path d="M470,340 L610,340 L760,900 L320,900 Z" fill="#ffe9a8" opacity={0.15} /></g>
    <Him x={420} y={GY} s={ST} st="life" pose={{ rA1: -82, rA2: -30, rHold: <Spoon />, head: 6 }} /><She x={660} y={GY} s={ST} st="life" pose={{ head: -10, lA1: 10 }} smile={1} />
    <rect x={0} y={1450} width={W} height={60} fill="#e8d4c0" /><rect x={0} y={1510} width={W} height={410} fill="#d8b894" /><g transform="translate(540,1450)"><rect x={-110} y={-110} width={220} height={110} rx={20} fill="#c84a4a" /><rect x={-130} y={-120} width={260} height={20} rx={8} fill="#a83a3a" />
      {[0, 1, 2].map((i) => { const t = ((f + i * 20) % 60) / 60; return <path key={i} d={`M${-40 + i * 40},${-130 - t * 220} q-20,-30 0,-60 q20,-30 0,-60`} stroke="#fff" strokeWidth={10} fill="none" opacity={(1 - t) * 0.5} strokeLinecap="round" />; })}</g></Cam>;
};
// 19 "…chỉ là như thế": a quiet night on the balcony, her head on his shoulder
const S19 = () => {
  const f = useCurrentFrame();
  return <Cam from={[0, 0, 1.04]} to={[0, -30, 1.1]}><Bg top="#0e1438" bot="#3a3a6a" /><Stars n={70} moon={false} /><Moon x={820} y={380} r={110} />
    {Array.from({ length: 10 }).map((_, i) => { const h = 200 + ((i * 137) % 300); return <g key={i}><rect x={i * 112 - 10} y={1300 - h} width={100} height={h + 200} fill="#1a1f40" />{Array.from({ length: 6 }).map((_, k) => <rect key={k} x={i * 112 + 10 + (k % 2) * 40} y={1320 - h + Math.floor(k / 2) * 60} width={20} height={26} fill="#ffd98a" opacity={(i + k) % 3 ? 0.15 : 0.55 + 0.35 * Math.sin(f / (8 + k) + i)} />)}</g>; })}
    {f > 40 && f < 64 && <line x1={300 + (f - 40) * 22} y1={200 + (f - 40) * 9} x2={200 + (f - 40) * 22} y2={160 + (f - 40) * 9} stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={1 - (f - 40) / 24} />}
    <Him x={460} y={GY} s={ST} st="life" pose={{ head: 8, rA1: -6 }} /><She x={600} y={GY} s={ST} st="life" pose={{ head: -16, lA1: 8 }} smile={0.6} />
    <rect x={0} y={1440} width={W} height={20} fill="#c8b8a8" />{Array.from({ length: 14 }).map((_, i) => <rect key={i} x={i * 80 + 20} y={1460} width={12} height={460} fill="#c8b8a8" />)}<rect y={1660} width={W} height={260} fill="#2a2a40" opacity={0.6} />
    <Heart x={530} y={900 - (f % 90)} s={0.15} c="#ff8fab" o={1 - (f % 90) / 90} /></Cam>;
};
// 20 "Một đời cho ta": a film strip of their days rolls by
const Pic: React.FC<{ k: number }> = ({ k }) => [<WedPic key="w" />, <Spring key="s" />, <Summer key="u" />, <Autumn key="a" />, <Winter key="i" />][k % 5];
const S20 = () => {
  const f = useCurrentFrame();
  return <g><rect width={W} height={H} fill="#1a1218" />
    {[0, 1].map((row) => <g key={row} transform={`translate(${row ? -((f * 9) % 520) : ((f * 9) % 520) - 520},${row ? 1140 : 300}) rotate(${row ? 4 : -4})`}><rect x={-100} y={0} width={2800} height={520} fill="#0a0a0e" />
      {Array.from({ length: 56 }).map((_, i) => <rect key={i} x={i * 50 - 80} y={20} width={26} height={30} rx={4} fill="#fff" opacity={0.8} />)}{Array.from({ length: 56 }).map((_, i) => <rect key={`b${i}`} x={i * 50 - 80} y={470} width={26} height={30} rx={4} fill="#fff" opacity={0.8} />)}
      {Array.from({ length: 5 }).map((_, i) => <g key={`p${i}`} transform={`translate(${i * 520 + 230},260)`}><Mini x={0} y={0} k={0.21}><Pic k={i + row * 2} /></Mini></g>)}</g>)}
    <Kan t="MỘT ĐỜI" y={1020} at={2} c="#fff4e0" s={150} rot={-4} /></g>;
};
// 21 "Một đời đi qua cùng nhau": they walk across the years — spring to winter, black hair to grey
const S21 = () => {
  const f = useCurrentFrame();
  const st: St = f < 50 ? "wed" : f < 102 ? "life" : "old";
  const sp = st === "old" ? 0.8 : 1.4;
  const x = -60 + f * 5.2;
  const sky = st === "wed" ? ["#bfe0ff", "#ffe8f0"] : st === "life" ? ["#ffb07a", "#ffe0c0"] : ["#8a9ac8", "#e8eef8"];
  const flash = [50, 102].reduce((m, b) => Math.max(m, interpolate(f, [b - 2, b, b + 10], [0, 0.7, 0], clamp)), 0);
  return <g><Bg top={sky[0]} bot={sky[1]} /><Clouds y={220} o={0.6} /><Hills y={1300} c1={st === "old" ? "#c8d0e0" : "#a8c8a0"} c2={st === "old" ? "#e8eef8" : "#8ab48a"} dx={-f * 2} />
    <Tree x={200 - f * 2} y={1600} c={st === "wed" ? "#ffc2d1" : st === "life" ? "#e8803a" : "#000"} s={1.3} bare={st === "old"} /><Tree x={860 - f * 2} y={1580} c={st === "wed" ? "#ffb0c4" : "#d8602a"} s={1.1} bare={st === "old"} />
    <rect y={1600} width={W} height={H} fill={st === "old" ? "#eef2fa" : st === "life" ? "#c8884a" : "#9ad27a"} />
    {heWalk(f * sp, 1.2, x, 1840, 1, st)}{sheWalk(f * sp + 3, 1.2, x + 160, 1840, 1, st)}
    {st === "wed" ? <Petals n={12} /> : st === "life" ? <Leaves c="#e8702a" n={12} /> : <Snow n={20} />}
    <rect width={W} height={H} fill="#fff" opacity={flash} /><Kira n={8} x={x - 100} y={900} w={400} h={500} o={flash > 0.05 ? 1 : 0} /></g>;
};
// 22 "…dù gian nan": the storm — he holds the umbrella over her
const S22 = () => {
  const f = useCurrentFrame();
  return <g><Bg top="#0e1428" bot="#2a3450" /><Lightning at={[8, 50]} /><Rain3 o={0.7} wind={10} /><Wet y={1600} lights={[[300, "#ffd98a"], [800, "#8ab4ff"]]} />
    <Him x={420} y={GY} s={ST} st="life" pose={{ rA1: -145, rA2: 10, rHold: <Umb c="#e8607a" />, head: 8, lean: Math.sin(f / 6) * 2 }} /><She x={630} y={GY} s={ST} st="life" wind={3} pose={{ head: -12, lA1: 20 }} smile={0.2} /><Rain3 o={0.4} wind={10} lens /></g>;
};
// 23 "…buồn vui phong ba": the clouds open, a rainbow over the two of them
const S23 = () => {
  const f = useCurrentFrame();
  const p = ease(f, 0, 50);
  return <g><Bg top="#6aa0d8" bot="#dce8f4" /><rect width={W} height={H} fill="#1a2040" opacity={(1 - p) * 0.6} />
    <g transform={`translate(${-p * 420},0)`}><Clouds y={200} n={2} c="#8a98b8" o={0.9} /></g><g transform={`translate(${p * 420 + 500},0)`}><Clouds y={260} n={2} c="#8a98b8" o={0.9} /></g><Rays x={760} y={300} o={0.4 * p} /><Sun x={760} y={300} r={90} />
    <g opacity={p}>{["#ff6b6b", "#ffa94d", "#ffd43b", "#69db7c", "#4dabf7", "#9775fa"].map((c, i) => <path key={i} d={`M40,1500 A${520 - i * 26},${520 - i * 26} 0 0 1 ${1040},1500`} transform={`translate(${i * 26 * 0},0)`} stroke={c} strokeWidth={28} fill="none" opacity={0.85} />)}</g>
    <Wet y={1600} c="#5a6a8a" /><Him x={420} y={GY} s={ST} st="life" pose={{ head: -10, rA1: -6 }} /><She x={630} y={GY} s={ST} st="life" pose={{ head: -14, rA1: -165 * p, rA2: 0 }} smile={1} /><g opacity={1 - p}><Rain3 o={0.5} lens={false} /></g></g>;
};
// 24 "Hãy nở nụ cười mà em xứng đáng": old now — he tucks a flower in her grey hair, she beams
const S24 = () => {
  const f = useCurrentFrame();
  const p = ease(f, 0, 40);
  return <Cam from={[0, 0, 1]} to={[40, -40, 1.08]}><Bg top="#f4b070" bot="#fbe0c0" /><Rays x={900} y={500} o={0.25} /><Clouds y={240} c="#fff0d8" /><Lawn y={1700} c="#90b468" />
    <Him x={400} y={2280} s={2.0} st="old" pose={{ rA1: -150 + p * 130, rA2: 10, head: 8 }} /><She x={660} y={2280} s={2.0} st="old" pose={{ head: -8, lA1: 6 }} smile={0.5 + p * 0.6} />
    <g transform={`translate(598,1175) scale(${ease(f, 10, 30, 0, 1.6)})`}><Flower x={0} y={0} r={26} c="#ff6b8f" /><ellipse cx={26} cy={18} rx={20} ry={9} fill="#5a9a4a" transform="rotate(30,26,18)" /></g><Kira n={4} x={500} y={1050} w={200} h={250} o={ease(f, 20, 35)} /></Cam>;
};
// 25 "Phần đời còn lại để anh lo": the park bench at sunset, his hand holding hers
const S25 = () => {
  const f = useCurrentFrame();
  return <Cam from={[0, 0, 1.06]} to={[0, -30, 1]}><Bg top="#f08a70" bot="#fcd8b0" /><Sun x={540} y={1150} r={150} /><Clouds y={300} c="#ffe0cc" /><Birds y={760} /><Hills y={1350} c1="#d8907a" c2="#b07a6a" /><Tree x={150} y={1600} c="#e8803a" s={1.5} /><Tree x={950} y={1580} c="#d8602a" s={1.2} />
    <rect y={1600} width={W} height={H} fill="#b8a070" /><Lamp x={900} y={1640} /><Bench x={540} y={1700} s={1.0} />
    <Him x={440} y={GY} s={ST} st="old" pose={{ rA1: -4, head: 8 + Math.sin(f / 20) * 2 }} /><She x={640} y={GY} s={ST} st="old" pose={{ lA1: 4, head: -8 }} smile={0.9} /><Leaves c="#e8702a" n={10} /></Cam>;
};
// 26 "Muôn lối dẫn ta về chung một đời": many roads across the land, all leading to one warm house
const PATHS: [number, number, number, number][] = [[-40, 1500, 200, 1000], [1120, 1500, 880, 1000], [-40, 900, 160, 640], [1120, 900, 920, 640], [300, 1960, 300, 1300], [780, 1960, 780, 1300]];
const S26 = () => {
  const f = useCurrentFrame();
  const hx = 540, hy = 760;
  const q = (p: [number, number, number, number], t: number) => [(1 - t) ** 2 * p[0] + 2 * (1 - t) * t * p[2] + t * t * hx, (1 - t) ** 2 * p[1] + 2 * (1 - t) * t * p[3] + t * t * hy] as const;
  return <Cam from={[0, 60, 1]} to={[0, -40, 1.12]}><Bg top="#8a6ab0" bot="#ffc8a0" /><Stars n={30} moon={false} /><Hills y={900} c1="#a07aa8" c2="#c8909a" /><rect y={1100} width={W} height={H} fill="#9a7a9a" opacity={0.5} />
    {PATHS.map((p, i) => <path key={i} d={`M${p[0]},${p[1]} Q${p[2]},${p[3]} ${hx},${hy}`} stroke="#fff4d8" strokeWidth={10} strokeDasharray="22 22" strokeDashoffset={-f * 3} fill="none" opacity={0.75} />)}
    {PATHS.map((p, i) => { const [x, y] = q(p, Math.min(1, ((f * 0.9 + i * 13) % 90) / 80)); return <Heart key={i} x={x} y={y} s={0.12} c={i % 2 ? "#8ab4ff" : "#ff8fab"} />; })}
    <circle cx={hx} cy={hy - 100} r={260} fill="#ffd98a" opacity={0.25} /><House x={hx} y={hy} s={0.7} lit={1} /><Heart x={hx} y={hy - 470} s={0.4 + 0.05 * Math.sin(f / 5)} c="#ff4d7d" /></Cam>;
};
// 27 outro: two frames on the table — the wedding day and the grey-haired couple — two rings, the title
const OldPic = () => <g><Bg top="#ff9a7a" bot="#ffe0b8" /><Sun x={540} y={1150} r={150} /><rect y={1600} width={W} height={H} fill="#b8a070" /><Bench x={540} y={1700} s={1.0} /><Him x={440} y={GY} s={ST} quiet st="old" pose={{ rA1: -4 }} /><She x={640} y={GY} s={ST} st="old" pose={{ lA1: 4 }} smile={1} /></g>;
const S27 = () => {
  const f = useCurrentFrame();
  const t = ease(f, 40, 70);
  return <Cam from={[0, 40, 1.08]} to={[0, 0, 1]}><Bg top="#3a2430" bot="#7a4a50" /><Bokeh c="#ffd0a0" o={0.35} /><rect y={1420} width={W} height={H} fill="#5a3a30" /><rect y={1420} width={W} height={14} fill="#fff" opacity={0.15} />
    <Frame x={320} y={1150} w={340} h={520} r={-4}><Mini x={0} y={0} k={0.3}><WedPic /></Mini></Frame><Frame x={770} y={1180} w={340} h={520} r={4}><Mini x={0} y={0} k={0.3}><OldPic /></Mini></Frame>
    <Ring x={500} y={1560} s={1.1} r={-8} /><Ring x={590} y={1575} s={0.95} r={10} /><g transform="translate(150,1500)"><rect x={-24} y={-120} width={48} height={120} fill="#fff8ec" /><ellipse cy={-150} rx={12} ry={24} fill="#ffd27a" opacity={0.8 + 0.2 * Math.sin(f / 3)} /><circle cy={-150} r={80} fill="#ffd27a" opacity={0.15} /></g>
    <g opacity={t} transform={`translate(540,0) scale(${0.9 + t * 0.1}) translate(-540,0)`}><Title text="Một Đời" y={420} s={1.3} c="#fff8ec" stroke="#c8406a" /><text x={540} y={540} textAnchor="middle" fontFamily={HAND} fontSize={66} fill="#fff" stroke="#c8406a" strokeWidth={10} paintOrder="stroke">chỉ yêu mình em ♡</text></g>
    <Petals n={6} o={0.6} /><Kira n={4} c="#fff6d0" /></Cam>;
};

// cut times are song seconds, on the sung phrase starts
const CUTS: [React.FC, number, Enter][] = [
  [S1, 41.4, "fade"], [S2, 44.0, "cut"], [S3, 48.0, "cut"], [S4, 51.2, "slide"], [S5, 53.4, "cut"],
  [S6, 56.9, "fade"], [S7, 60.4, "whip"], [S8, 63.0, "cut"], [S9, 66.6, "cut"], [S10, 70.1, "fade"], [S11, 73.5, "cut"],
  [S12, 77.1, "flash"], [S13, 80.6, "cut"], [S14, 84.0, "cut"], [S15, 87.5, "slide"], [S16, 91.2, "fade"], [S17, 94.3, "cut"],
  [S18, 98.3, "cut"], [S19, 101.7, "cut"], [S20, 105.3, "flash"], [S21, 108.7, "cut"], [S22, 113.8, "cut"], [S23, 116.6, "cut"],
  [S24, 119.7, "fade"], [S25, 123.2, "cut"], [S26, 126.7, "slide"], [S27, 129.6, "fade"],
];
// scenes without their own Cam move get a slow push-in; the rest keep still framing
const NOCAM = new Set<React.FC>([S5, S7, S8, S13, S14, S16, S20, S21, S22, S23]);
const SCENES = CUTS.map(([C, at, enter]) => ({ C, at: A(at), enter, zoom: (NOCAM.has(C) ? [1, 1.04] : [1, 1]) as [number, number] }));

const usePunch = () => {
  const t = useCurrentFrame() / FPS;
  let last = -9;
  for (const b of BEATS12) { if (b <= t) last = b; else break; }
  const chorus = (t > A(77.1) && t < A(98.3)) || (t > A(105.3) && t < A(119.7));
  return 1 + (chorus ? 0.007 : 0) * Math.exp(-(t - last) * 9);
};

const Hook12: React.FC = () => {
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
                <SceneWrap enter={s.enter} zoom={s.zoom}><Defs /><Defs9 /><s.C /></SceneWrap>
              </AtCtx.Provider>
            </Sequence>
          );
        })}
      </AbsoluteFill>
      <Polish12 />
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [end - 45, end], [0, 1], clamp) }} />
      <Audio src={staticFile("song11.mp3")} trimBefore={fr(START)} volume={(v) => interpolate(v, [0, 15, end - 60, end], [0, 1, 1, 0], clamp)} />
    </AbsoluteFill>
  );
};

export const Hook12Composition = () => (
  <Composition id="MotDoi" component={Hook12} durationInFrames={fr(A(END))} fps={FPS} width={W} height={H} />
);
