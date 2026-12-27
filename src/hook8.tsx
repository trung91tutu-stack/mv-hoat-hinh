import React, { createContext, useContext } from "react";
import { AbsoluteFill, Audio, Composition, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Enter, SceneWrap } from "./Composition";
import { BEATS8 } from "./beats8";
import { ENV8 } from "./env8";
import { HeartP, Polish } from "./hook2";
import { clamp, ease, HAND, Petals, Rays, Star, Title, useFonts } from "./hook6";
import { Bench, City, Defs, Ground, Heart, Hearts, HER, HERS, HIM, Night, Sea, Sky, Sparkle, Spin, Stars } from "./hook7";
import { Man, ManSide, Outfit, Woman } from "./rig";

// "Hẹn Gặp Em Dưới Ánh Trăng" v2 — a singer's rise from busking on the sidewalk to the big stage,
// and the girl who is always right behind him: waiting, carrying, cheering, running the tour, holding his hand.
// Song 20.4s → 119.5s: 3s instrumental title, then from "Vì anh muốn…" to "…hay là nắm lấy tay anh".
const FPS = 30;
const W = 1080;
const H = 1920;
const T = 12;
const START = 20.4;
const END = 119.5;
const fr = (t: number) => Math.round(t * FPS);
const A = (t: number) => t - START;

const AtCtx = createContext(0);
const useAbs = () => useContext(AtCtx) + useCurrentFrame();
const useLvl = () => ENV8[Math.min(ENV8.length - 1, useAbs())] ?? 0;
const useBeat = () => {
  const t = useAbs() / FPS;
  let last = -9;
  for (const b of BEATS8) { if (b <= t) last = b; else break; }
  return Math.exp(-(t - last) * 7);
};

// ---------- cast: date-night looks ----------
const SHE: Outfit = { ...HER, dress: "#b9a4f0", shoe: "#fff4f8" };
const HE: Outfit = { ...HIM, jacket: "#2a3358", jacketShade: "#1e2644", pants: "#232a48", shoe: "#1a1e30" };
// male vocal: he sings (mouth follows the vocal level); she smiles
const Him: React.FC<{ x: number; y: number; s?: number; pose?: object; back?: boolean; quiet?: boolean; o?: Outfit }> = ({ x, y, s = 1.4, pose = {}, back, quiet, o = HE }) => {
  const lvl = useLvl();
  return <Man x={x} y={y} s={s} outfit={o} back={back} pose={pose} sing={!quiet && lvl > 0.08 ? lvl : undefined} />;
};
const She: React.FC<{ x: number; y: number; s?: number; pose?: object; smile?: number; back?: boolean; o?: Outfit }> = ({ x, y, s = 1.35, pose = {}, smile = 1, back, o = SHE }) =>
  <Woman x={x} y={y} s={s} outfit={o} back={back} pose={pose} smile={smile} />;
const sheS = (step?: number, s = 1, x = 0, y = 0, dir: 1 | -1 = 1, o: Outfit = SHE) => HERS(step, s, x, y, dir, undefined, o);

// ---------- set pieces ----------
export const Moon: React.FC<{ x: number; y: number; r?: number; o?: number }> = ({ x, y, r = 170, o = 1 }) => (
  <g opacity={o}>
    {[3.2, 2.2, 1.5].map((k, i) => <circle key={i} cx={x} cy={y} r={r * k} fill="#fff4d0" opacity={0.06 + i * 0.04} />)}
    <circle cx={x} cy={y} r={r} fill="#fff6dc" /><circle cx={x - r * 0.3} cy={y - r * 0.2} r={r * 0.18} fill="#efe2b8" />
    <circle cx={x + r * 0.35} cy={y + r * 0.25} r={r * 0.12} fill="#efe2b8" /><circle cx={x + r * 0.1} cy={y - r * 0.45} r={r * 0.08} fill="#efe2b8" />
  </g>
);
// streetlamp that lights up with a pop when on goes 0 → 1
export const LampOn: React.FC<{ x: number; y: number; on: number; s?: number }> = ({ x, y, on, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-8} y={-640} width={16} height={640} fill="#2a2a3a" /><path d="M-8,-640 Q-8,-700 60,-700" stroke="#2a2a3a" strokeWidth={14} fill="none" />
    <path d="M30,-700 L90,-700 L80,-670 L40,-670 Z" fill="#3a3a4a" />
    <circle cx={60} cy={-665} r={16} fill={on > 0.5 ? "#fff3c2" : "#5a5a6a"} />
    <path d="M45,-668 L75,-668 L230,0 L-110,0 Z" fill="#ffe9a8" opacity={0.2 * on} /><circle cx={60} cy={-665} r={60 + on * 40} fill="#fff3c2" opacity={0.25 * on} />
    <ellipse cx={60} cy={0} rx={170} ry={26} fill="#ffe9a8" opacity={0.25 * on} />
  </g>
);
// fireflies; t lets a scene freeze them
const Flies: React.FC<{ n?: number; t?: number; c?: string; top?: number }> = ({ n = 26, t, c = "#fff3a0", top = 600 }) => {
  const f0 = useCurrentFrame();
  const f = t ?? f0;
  return <g>{Array.from({ length: n }).map((_, i) => {
    const x = (i * 211) % W + Math.sin(f / 20 + i) * 50, y = top + ((i * 137) % (H - top - 100)) + Math.cos(f / 25 + i * 2) * 40;
    return <g key={i}><circle cx={x} cy={y} r={14} fill={c} opacity={0.15} /><circle cx={x} cy={y} r={5} fill={c} opacity={0.5 + 0.5 * Math.abs(Math.sin(f / 9 + i))} /></g>;
  })}</g>;
};
export const Clock: React.FC<{ x: number; y: number; r: number; t: number }> = ({ x, y, r, t }) => (
  <g transform={`translate(${x},${y})`}><circle r={r + 14} fill="#c98a5a" /><circle r={r} fill="#fffaf0" />
    {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={-3} y={-r + 8} width={6} height={i % 3 ? 12 : 22} fill="#5a4a3a" transform={`rotate(${i * 30})`} />)}
    <line y2={-r * 0.5} stroke="#3a2a2a" strokeWidth={10} strokeLinecap="round" transform={`rotate(${t * 30})`} />
    <line y2={-r * 0.78} stroke="#3a2a2a" strokeWidth={6} strokeLinecap="round" transform={`rotate(${t * 360})`} /><circle r={9} fill="#e8402e" /></g>
);
const Notes: React.FC<{ x: number; y: number; n?: number }> = ({ x, y, n = 6 }) => {
  const f = useCurrentFrame();
  return <g>{Array.from({ length: n }).map((_, i) => {
    const p = ((f * 1.2 + i * (80 / n)) % 80) / 80;
    return <g key={i} transform={`translate(${x + Math.sin(i * 2.1 + f / 15) * 160 * p},${y - p * 500}) scale(${0.8 + (i % 2) * 0.4})`} opacity={1 - p}>
      <ellipse cx={0} cy={0} rx={16} ry={12} fill="#fff6c2" transform="rotate(-20)" /><rect x={12} y={-60} width={5} height={60} fill="#fff6c2" />{i % 2 ? <rect x={12} y={-60} width={28} height={10} fill="#fff6c2" /> : null}</g>;
  })}</g>;
};
const ShootingStar: React.FC<{ at: number }> = ({ at }) => {
  const p = ease(useCurrentFrame(), at, at + 22);
  if (p <= 0 || p >= 1) return null;
  const x = 980 - p * 760, y = 200 + p * 380;
  return <g><line x1={x} y1={y} x2={x + 260} y2={y - 130} stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.6} /><Star x={x} y={y} s={0.9} c="#fff" /></g>;
};
export const Txt: React.FC<{ x: number; y: number; t: string; s?: number; c?: string; anchor?: "start" | "middle" | "end" }> = ({ x, y, t, s = 44, c = "#3a2a3a", anchor = "start" }) =>
  <text x={x} y={y} fontSize={s} fontFamily={HAND} fill={c} textAnchor={anchor}>{t}</text>;
// night-time park: lamps, hedges, flowers glowing faintly
const Park: React.FC<{ y?: number }> = ({ y = 1600 }) => <g>
  <path d={`M0,${y - 80} Q300,${y - 200} 600,${y - 90} T1080,${y - 120} V${y + 20} H0 Z`} fill="#1e2a3e" />
  {[80, 360, 760, 1010].map((x, i) => <g key={i} transform={`translate(${x},${y - 30})`}><circle cx={-50} r={60} fill="#22344a" /><circle cx={30} cy={-20} r={78} fill="#284058" /><circle cx={90} r={54} fill="#22344a" /></g>)}
  <rect y={y} width={W} height={H - y} fill="#1c2638" /><rect y={y} width={W} height={10} fill="#3a4a66" />
  {Array.from({ length: 22 }).map((_, i) => <circle key={i} cx={(i * 149) % W} cy={y + 50 + ((i * 61) % (H - y - 60))} r={6} fill={["#ffd6e0", "#fff3c2", "#c9b6ff"][i % 3]} opacity={0.55} />)}
</g>;

// ---------- v2: the singer and the girl behind him ----------
const HOOD: Outfit = { ...HIM, jacket: "#6a7088", jacketShade: "#555a70", shirt: "#6a7088", pants: "#3a4058", shoe: "#e8e8f0" };
const JACKET: Outfit = { ...HIM, jacket: "#2a2a34", jacketShade: "#1c1c24", shirt: "#e8e0f0", pants: "#2a3050", shoe: "#1a1a24" };
const STAGE: Outfit = { ...HIM, jacket: "#e8e4f4", jacketShade: "#c4bedc", shirt: "#7a5ac8", pants: "#e0dcef", shoe: "#c9c4dc" };
const CASUAL: Outfit = { ...SHE, dress: "#f4e2c8" };
const STAFF: Outfit = { ...SHE, dress: "#2a2a3a", shoe: "#2a2a3a" };
const CROWD: Outfit = { skin: "#2a2448", skinShade: "#2a2448", jacket: "#2a2448", jacketShade: "#2a2448", shirt: "#2a2448", pants: "#221d3c", shoe: "#1a1630", hairM: "#1a1630", hairF: "#1a1630", hairFHi: "#1a1630", dress: "#2a2448" };

// acoustic guitar laid across a figure: (x,y) is the figure's feet, s its scale
const Guitar: React.FC<{ x: number; y: number; s: number; rot?: number }> = ({ x, y, s, rot = -28 }) => (
  <g transform={`translate(${x},${y - 300 * s}) scale(${s}) rotate(${rot})`}>
    <rect x={-300} y={-14} width={230} height={28} rx={6} fill="#5a3a22" />{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-280 + i * 45} y={-14} width={4} height={28} fill="#d8c8a0" />)}
    <rect x={-350} y={-22} width={60} height={44} rx={10} fill="#3a2416" />
    <circle cx={30} cy={0} r={92} fill="#d8945a" /><circle cx={-50} cy={0} r={74} fill="#d8945a" /><circle cx={-10} cy={0} r={28} fill="#3a2416" />
    <rect x={70} y={-30} width={16} height={60} fill="#3a2416" /><path d="M-300,-6 L80,-6 M-300,6 L80,6" stroke="#f4f0e0" strokeWidth={2} />
  </g>
);
const MicStand: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}><rect x={-6} y={-540} width={12} height={540} fill="#3a3a46" /><ellipse cy={0} rx={70} ry={14} fill="#3a3a46" />
    <rect x={-14} y={-600} width={28} height={70} rx={14} fill="#2a2a34" /><circle cy={-600} r={22} fill="#6a6a7a" /></g>
);
// audio-reactive equalizer bars
const EQ: React.FC<{ y: number; c?: string; o?: number }> = ({ y, c = "#c9b6ff", o = 0.8 }) => {
  const lvl = useLvl();
  const f = useCurrentFrame();
  return <g opacity={o}>{Array.from({ length: 24 }).map((_, i) => { const h = 20 + lvl * (80 + 120 * Math.abs(Math.sin(i * 1.7 + f / 4))); return <rect key={i} x={20 + i * 44} y={y - h} width={30} height={h} rx={8} fill={c} />; })}</g>;
};
// crowd from behind with lightsticks; lit(row) 0..1
const Crowd: React.FC<{ y: number; rows?: number; lit?: (r: number) => number; c?: string }> = ({ y, rows = 4, lit = () => 1, c = "#c9a0ff" }) => {
  const f = useCurrentFrame();
  const beat = useBeat();
  return <g>{Array.from({ length: rows }).map((_, r) => {
    const k = 0.6 + r * 0.25, yy = y + r * 110, L = lit(r);
    return <g key={r}>{Array.from({ length: 12 }).map((_, i) => {
      const x = ((i * 97 + r * 41) % 1180) - 50, a = Math.sin(f / 8 + i + r) * 22 + beat * 10 * (i % 2 ? 1 : -1);
      return <g key={i} transform={`translate(${x},${yy}) scale(${k})`}>
        {i % 2 === 0 && <g transform={`translate(30,-90) rotate(${a})`}><rect x={-5} y={-110} width={10} height={110} fill="#3a3458" /><rect x={-9} y={-170} width={18} height={70} rx={9} fill={L > 0.5 ? c : "#4a4468"} /><circle cy={-140} r={34} fill={c} opacity={0.35 * L} /></g>}
        <circle cy={-120} r={46} fill="#1a1630" /><rect x={-70} y={-80} width={140} height={160} rx={50} fill="#1a1630" /></g>;
    })}</g>;
  })}</g>;
};
// big stage: LED wall with a moon, truss lamps, smoky floor, curtains (open 0..1)
const Stage: React.FC<{ open?: number; wall?: string }> = ({ open = 1, wall = "#2a1a5a" }) => {
  const f = useCurrentFrame();
  const beat = useBeat();
  return <g><rect width={W} height={H} fill="#0a0818" />
    <rect x={60} y={330} width={960} height={900} rx={20} fill={wall} />{Array.from({ length: 16 }).map((_, i) => <line key={i} x1={60 + i * 64} y1={330} x2={60 + i * 64} y2={1230} stroke="#000" strokeOpacity={0.2} strokeWidth={3} />)}
    <Moon x={540} y={700} r={200 + beat * 12} />
    <rect x={0} y={250} width={W} height={40} fill="#3a3a46" />{Array.from({ length: 8 }).map((_, i) => <g key={i}><rect x={50 + i * 135} y={290} width={50} height={46} rx={8} fill="#2a2a34" /><circle cx={75 + i * 135} cy={330} r={16} fill={["#ff8fab", "#c9b6ff", "#8ecae6", "#fff3c2"][i % 4]} opacity={0.6 + 0.4 * Math.sin(f / 5 + i)} /></g>)}
    {Array.from({ length: 4 }).map((_, i) => <path key={`b${i}`} d={`M${135 + i * 270},330 L${135 + i * 270 + Math.sin(f / 18 + i) * 300 - 120},1500 L${135 + i * 270 + Math.sin(f / 18 + i) * 300 + 120},1500 Z`} fill={["#c9b6ff", "#ff8fab"][i % 2]} opacity={0.12 + beat * 0.06} />)}
    <rect y={1230} width={W} height={690} fill="#1c1838" /><rect y={1230} width={W} height={12} fill="#c9b6ff" opacity={0.5} />
    {Array.from({ length: 5 }).map((_, i) => <ellipse key={`s${i}`} cx={((i * 260 + f * 3) % 1400) - 160} cy={1300 + (i % 2) * 40} rx={260} ry={50} fill="#fff" opacity={0.07} />)}
    <rect x={-20} y={250} width={560 * (1 - open) + 120} height={1700} fill="#7a1a3a" /><rect x={960 - 560 * (1 - open)} y={250} width={560 * (1 - open) + 140} height={1700} fill="#7a1a3a" />
    {Array.from({ length: 6 }).map((_, i) => <line key={`c${i}`} x1={20 + i * 20} y1={250} x2={20 + i * 20} y2={1920} stroke="#5a1028" strokeWidth={4} />)}</g>;
};
const Spot: React.FC<{ x: number; y: number; w?: number; o?: number }> = ({ x, y, w = 260, o = 0.3 }) => (
  <g><path d={`M${x - 40},0 L${x + 40},0 L${x + w},${y} L${x - w},${y} Z`} fill="#fff6d8" opacity={o} /><ellipse cx={x} cy={y} rx={w} ry={w * 0.2} fill="#fff6d8" opacity={o * 1.3} /></g>
);
const Confetti: React.FC<{ n?: number; t?: number }> = ({ n = 50, t }) => {
  const f0 = useCurrentFrame();
  const f = t ?? f0;
  return <g>{Array.from({ length: n }).map((_, i) => {
    const y = ((f * (5 + (i % 4)) + i * 137) % (H + 200)) - 100, x = ((i * 211) % W) + Math.sin(f / 10 + i) * 40;
    return <rect key={i} x={x} y={y} width={16} height={26} rx={3} fill={["#ff8fab", "#ffd166", "#c9b6ff", "#8ecae6", "#fff"][i % 5]} transform={`rotate(${f * 6 + i * 40},${x},${y})`} />;
  })}</g>;
};
const Bus: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const f = useCurrentFrame();
  return <g transform={`translate(${x},${y}) scale(${s})`}><rect x={-300} y={-260} width={600} height={220} rx={30} fill="#f4f0fa" /><rect x={-300} y={-120} width={600} height={30} fill="#9a7ad8" />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={-270 + i * 130} y={-230} width={110} height={80} rx={10} fill="#3a3a5a" />)}<rect x={200} y={-230} width={80} height={140} rx={10} fill="#bfe3ff" />
    <Moon x={-150} y={-60} r={0} /><text x={-120} y={-98} fontSize={26} fontFamily={HAND} fill="#fff">ON TOUR ♡</text>
    {[-190, 180].map((wx, i) => <g key={i} transform={`translate(${wx},-30) rotate(${f * 12})`}><circle r={46} fill="#2a2a34" /><circle r={18} fill="#aaa" /><rect x={-3} y={-40} width={6} height={30} fill="#666" /></g>)}
    <circle cx={290} cy={-70} r={14} fill="#fff3a0" /><path d="M300,-70 L700,-140 L700,0 Z" fill="#fff3a0" opacity={0.15} /></g>;
};
const Photo: React.FC<{ x: number; y: number; r: number; s?: number; children: React.ReactNode; bg?: string }> = ({ x, y, r, s = 1, children, bg = "#ffd6e0" }) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}><rect x={-150} y={-170} width={300} height={340} fill="#fff" /><rect x={-130} y={-150} width={260} height={250} fill={bg} />
    <clipPath id={`ph${x}${y}`}><rect x={-130} y={-150} width={260} height={250} /></clipPath><g clipPath={`url(#ph${x}${y})`}>{children}</g></g>
);
const Pair = ({ s = 0.25, y = 90, he = STAGE, she = SHE }: { s?: number; y?: number; he?: Outfit; she?: Outfit }) => <g><Man x={30} y={y} s={s} outfit={he} pose={{ lA1: 40 }} /><Woman x={-30} y={y} s={s * 0.95} outfit={she} pose={{ rA1: -40 }} smile={1} /></g>;

// 0 instrumental: an empty sidewalk under the moon, an open guitar case; title writes on
const S0 = () => {
  const f = useCurrentFrame();
  const z = 1 + f / 300;
  return <g><g transform={`translate(540,1500) scale(${z}) translate(-540,-1500)`}><Night top="#070a22" bot="#3a2a6a" /><Stars moon={false} n={110} /><Moon x={760} y={520} r={150} />
    <City c="#121633" y={1350} /><Ground c="#1d2040" y={1560} /><LampOn x={300} y={1600} on={ease(f, 10, 14)} />
    <g transform="translate(560,1660)"><path d="M-200,0 L200,0 L170,-80 L-170,-80 Z" fill="#2a2a34" /><path d="M-180,-6 L180,-6 L160,-70 L-160,-70 Z" fill="#7a1a3a" /><circle cx={-60} cy={-30} r={10} fill="#ffd166" /><circle cx={40} cy={-24} r={8} fill="#ddd" /></g>
    <Guitar x={760} y={1900} s={0.9} rot={-70} /></g>
    <g opacity={ease(f, 20, 45)}><Title text="Hẹn Gặp Em" y={400} s={1.05} c="#fff6dc" stroke="#5a3a9a" /><Title text="Dưới Ánh Trăng" y={530} s={0.95} c="#ffe08a" stroke="#5a3a9a" /></g></g>;
};
// 1 "Vì anh muốn ngày mai ta cùng nhau": he busks, people pass by — only she stops to listen
const S1 = () => {
  const f = useCurrentFrame();
  const strum = Math.sin(f / 3) * 12;
  return <g><Night top="#0a0d2a" bot="#40306a" /><Stars moon={false} n={60} /><Moon x={200} y={380} r={110} />
    <g transform={`translate(${-f * 1.5},0)`}><City c="#151a3a" y={1300} /></g><Ground c="#1d2040" y={1620} /><LampOn x={720} y={1660} on={1} />
    <Him x={720} y={1860} s={1.15} o={HOOD} pose={{ rA1: -30 + strum, rA2: -80, lA1: 60, lA2: -90, head: 6 }} /><Guitar x={720} y={1860} s={1.15} />
    <g transform="translate(720,1880)"><path d="M-160,0 L160,0 L140,-60 L-140,-60 Z" fill="#7a1a3a" /></g>
    {[0, 1, 2].map((i) => <g key={i} opacity={0.8}>{i === 1 ? <ManSide x={((f * 8 + i * 500) % 1500) - 200} y={1800 + i * 20} s={0.85} step={f * 2} outfit={CROWD} /> : <ManSide x={1300 - ((f * 7 + i * 420) % 1500)} y={1790 + i * 20} s={0.8} dir={-1} step={f * 2} outfit={CROWD} />}</g>)}
    <She x={300} y={1880} s={1.1} o={CASUAL} pose={{ lA1: 40, lA2: -120, rA1: -40, rA2: 120, head: -8 + Math.sin(f / 12) * 4 }} />
    <Notes x={720} y={1250} n={6} /></g>;
};
// 2 close-up: her paper heart lands in the guitar case among a few coins
const S2 = () => {
  const f = useCurrentFrame();
  const drop = ease(f, 0, 28, -500, 0, Easing.out(Easing.bounce));
  return <g><rect width={W} height={H} fill="#1c1a30" /><rect x={90} y={700} width={900} height={900} rx={60} fill="#2a2a34" /><rect x={130} y={740} width={820} height={820} rx={40} fill="#8a1a40" />
    {Array.from({ length: 30 }).map((_, i) => <circle key={i} cx={160 + (i * 89) % 760} cy={770 + (i * 53) % 760} r={4} fill="#a02a54" />)}
    {[[300, 1300], [700, 1420], [560, 1180]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={44} fill="#e0b04a" /><circle cx={x} cy={y} r={32} fill="none" stroke="#c9962e" strokeWidth={5} /></g>)}
    <g transform={`translate(540,${1050 + drop}) rotate(${-8 + drop / 40})`}><path transform="scale(1.6)" d={HeartP} fill="#ffd6e0" /><Txt x={0} y={20} t="Hay lắm!" s={58} anchor="middle" c="#a0284a" /></g>
    <g transform={`translate(${540 + ease(f, 0, 20, 0, 260)},${ease(f, 0, 20, 300, -200)})`}><circle r={110} fill="#f3d6bd" /><rect x={-80} y={-700} width={160} height={620} fill="#f4e2c8" /></g>
    <Sparkle n={10} /></g>;
};
// 3 midnight practice room: he writes songs, she has fallen asleep on the sofa waiting
const S3 = () => {
  const f = useCurrentFrame();
  return <g><rect width={W} height={H} fill="#262447" /><rect x={600} y={240} width={380} height={480} rx={14} fill="#0e1130" /><Moon x={800} y={420} r={70} /><rect x={600} y={240} width={380} height={480} rx={14} fill="none" stroke="#5a5070" strokeWidth={18} />
    {Array.from({ length: 8 }).map((_, i) => <rect key={i} x={60 + i * 60} y={260 + (i % 3) * 30} width={50} height={70} fill="#fff8d6" opacity={0.7} transform={`rotate(${(i % 2 ? 8 : -6)},${85 + i * 60},300)`} />)}
    <rect y={1600} width={W} height={320} fill="#3a3460" /><rect x={40} y={1300} width={480} height={260} rx={40} fill="#5a4a7a" /><rect x={40} y={1250} width={480} height={90} rx={40} fill="#6a5a8a" />
    <g transform="translate(480,1310) rotate(-90)"><Woman x={0} y={0} s={0.5} outfit={CASUAL} pose={{ nod: 0.6 }} smile={0.3} /></g>
    <path d="M60,1340 Q280,1300 500,1340 L500,1440 L60,1440 Z" fill="#c9b6ff" />
    {[0, 1, 2].map((i) => <text key={i} x={300 + i * 26} y={1180 - i * 34 - (f % 40)} fontSize={36 + i * 8} fontFamily={HAND} fill="#fff" opacity={0.7}>z</text>)}
    <rect x={600} y={1350} width={420} height={30} fill="#8a6a5a" /><rect x={620} y={1380} width={20} height={220} fill="#6a4a3a" /><rect x={980} y={1380} width={20} height={220} fill="#6a4a3a" />
    <Him x={800} y={1640} s={0.95} o={HOOD} pose={{ rA1: -70 + Math.sin(f / 4) * 10, rA2: -60, head: 10 }} /><circle cx={980} cy={1300} r={40} fill="#ffe9a8" opacity={0.6} />
    {Array.from({ length: 6 }).map((_, i) => { const p = ((f + i * 15) % 90) / 90; return <rect key={`p${i}`} x={700 + Math.sin(i) * 120 + p * 80} y={1300 - p * 500} width={60} height={80} fill="#fff" opacity={1 - p} transform={`rotate(${p * 200 + i * 40},${730 + p * 80},${1340 - p * 500})`} />; })}
    <Clock x={300} y={720} r={110} t={f / 4} /></g>;
};
// 4 "đôi mắt hướng về em… thời gian trôi": home studio, he sings into the mic with headphones, eyes on her photo
const S4 = () => {
  const f = useCurrentFrame();
  return <g><rect width={W} height={H} fill="#1c1a38" />{Array.from({ length: 30 }).map((_, i) => <path key={i} d={`M${(i % 6) * 190},${300 + Math.floor(i / 6) * 190} l90,0 l-45,80 Z`} fill="#2a2850" />)}
    <EQ y={1400} o={0.5} /><rect y={1500} width={W} height={420} fill="#2a2448" />
    <Him x={460} y={2200} s={2.0} o={HOOD} pose={{ lA1: 20, rA1: -20, head: Math.sin(f / 14) * 4 }} />
    <path d="M330,1020 Q460,880 590,1020" stroke="#2a2a34" strokeWidth={22} fill="none" /><rect x={300} y={1000} width={50} height={90} rx={20} fill="#2a2a34" /><rect x={570} y={1000} width={50} height={90} rx={20} fill="#2a2a34" />
    <g transform="translate(720,1150)"><rect x={-20} y={0} width={40} height={600} fill="#3a3a46" /><rect x={-40} y={-120} width={80} height={140} rx={40} fill="#6a6a7a" /><circle cx={-120} cy={-60} r={90} fill="#3a3a46" opacity={0.5} stroke="#6a6a7a" strokeWidth={6} /></g>
    <Photo x={880} y={620} r={8} s={0.8}><Woman x={0} y={90} s={0.25} outfit={CASUAL} smile={1} /></Photo><Hearts x={880} y={500} n={4} spread={60} /></g>;
};
// 5 "nhìn em… nụ cười": she bounces with a hand-made sign "Cố lên anh!"
const S5 = () => {
  const f = useCurrentFrame();
  const b = Math.abs(Math.sin(f / 6)) * 30;
  return <g><Night top="#ffb3c6" bot="#c9b6ff" /><Sparkle n={16} /><Confetti n={20} />
    <She x={540} y={2500 - b} s={2.6} o={CASUAL} pose={{ lA1: 150, rA1: -150, lA2: 10, rA2: -10 }} />
    <g transform={`translate(540,${760 - b}) rotate(${Math.sin(f / 8) * 4})`}><rect x={-330} y={-170} width={660} height={300} rx={20} fill="#fffaf0" stroke="#ff8fab" strokeWidth={12} />
      <Txt x={0} y={-20} t="Cố lên anh!" s={120} anchor="middle" c="#d0305a" /><Moon x={230} y={70} r={36} /><Heart x={-240} y={70} s={0.3} /><Star x={-120} y={80} s={0.7} c="#ffd166" /></g></g>;
};
// 6 "đắm mang nụ cười… nhiều giây trôi qua": tiny café before the gig — she hangs the poster, he tunes up
const S6 = () => {
  const f = useCurrentFrame();
  const hang = ease(f, 5, 35);
  return <g><rect width={W} height={H} fill="#3a2a2a" />{Array.from({ length: 11 }).map((_, i) => <rect key={i} x={i * 100} y={0} width={96} height={1500} fill={i % 2 ? "#4a3430" : "#43302c"} />)}
    {Array.from({ length: 12 }).map((_, i) => <circle key={`l${i}`} cx={40 + i * 92} cy={300 + Math.sin(i * 0.6) * 50} r={12} fill="#ffe9a8" opacity={0.6 + 0.4 * Math.sin(f / 6 + i)} />)}
    <path d="M0,300 Q540,420 1080,300" stroke="#2a1a1a" strokeWidth={3} fill="none" /><Clock x={880} y={560} r={80} t={f / 8} />
    <g transform={`translate(300,${700 - (1 - hang) * 60}) rotate(${(1 - hang) * -10})`} opacity={hang}><rect x={-150} y={-200} width={300} height={400} fill="#1a1838" stroke="#c9b6ff" strokeWidth={8} /><Moon x={0} y={-70} r={60} /><Txt x={0} y={80} t="LIVE" s={80} anchor="middle" c="#ffe08a" /><Txt x={0} y={150} t="tối nay 8h" s={44} anchor="middle" c="#fff" /></g>
    <rect y={1500} width={W} height={420} fill="#6a4a3a" />{Array.from({ length: 8 }).map((_, i) => <line key={`f${i}`} x1={i * 150} y1={1500} x2={i * 150 - 60} y2={H} stroke="#5a3a2a" strokeWidth={4} />)}
    <rect x={560} y={1440} width={480} height={60} fill="#2a1a1a" />
    <She x={300} y={1900} s={1.2} o={CASUAL} pose={{ lA1: 150 - hang * 40, rA1: -150 + hang * 40 }} />
    <Him x={800} y={1820} s={1.15} o={HOOD} pose={{ rA1: -40 + Math.sin(f / 5) * 6, rA2: -70, lA1: 60, lA2: -90, head: 14 }} quiet /><Guitar x={800} y={1820} s={1.15} />
    {[0, 1, 2].map((i) => <g key={i} transform={`translate(${120 + i * 200},1700)`}><rect x={-40} y={-120} width={80} height={14} fill="#8a5a3a" /><rect x={-36} y={-110} width={10} height={110} fill="#5a3a2a" /><rect x={26} y={-110} width={10} height={110} fill="#5a3a2a" /></g>)}</g>;
};
// 7 "em nhanh chạy ngay đến nơi anh hẹn": she runs through the rain carrying the guitar he forgot
const S7 = () => {
  const f = useCurrentFrame();
  return <g><Night top="#0a0d2a" bot="#3a3060" /><g transform={`translate(${-(f * 14) % 1080},0)`}><City c="#151a3a" y={1300} /><g transform="translate(1080,0)"><City c="#151a3a" y={1300} /></g></g>
    <g transform={`translate(${-(f * 24) % 540},0)`}>{[0, 1, 2, 3].map((i) => <LampOn key={i} x={i * 540 + 100} y={1660} on={1} s={0.9} />)}</g>
    <Ground c="#1d2040" y={1660} />{Array.from({ length: 50 }).map((_, i) => { const y = ((f * 50 + i * 397) % 2100) - 100, x = (i * 151 + f * 10) % 1180 - 50; return <line key={i} x1={x} y1={y} x2={x - 14} y2={y + 60} stroke="#cfd8f0" strokeWidth={3} opacity={0.5} />; })}
    <g transform="translate(540,0)">{sheS(f * 3, 1.05, 0, 1840, 1, CASUAL)}<g transform="translate(-60,1480) rotate(-20)"><path d="M-30,-80 L-180,-40 Q-60,-200 120,-160 Z" fill="#ff6b8f" /><line x1={-30} y1={-80} x2={10} y2={60} stroke="#5a4a3a" strokeWidth={6} /></g>
      <g transform="translate(-40,1560) rotate(80)"><path d="M-150,-40 Q-200,0 -150,40 L150,30 Q200,0 150,-30 Z" fill="#2a2a34" /></g></g></g>;
};
// 8 "bài hát em thích vang chờ em": the café gig — he sings her favourite song, she sings along up front
const S8 = () => {
  const f = useCurrentFrame();
  const strum = Math.sin(f / 3) * 12;
  return <g><rect width={W} height={H} fill="#2a1e24" />{Array.from({ length: 12 }).map((_, i) => <circle key={i} cx={40 + i * 92} cy={260 + Math.sin(i * 0.6) * 50} r={12} fill="#ffe9a8" opacity={0.6 + 0.4 * Math.sin(f / 6 + i)} />)}
    <Spot x={600} y={1450} w={300} o={0.25} /><rect y={1450} width={W} height={470} fill="#4a3434" />
    <rect x={520} y={1300} width={140} height={20} rx={10} fill="#8a5a3a" /><rect x={575} y={1320} width={30} height={140} fill="#5a3a2a" />
    <Him x={600} y={1460} s={1.05} o={JACKET} pose={{ rA1: -30 + strum, rA2: -80, lA1: 60, lA2: -90 }} /><Guitar x={600} y={1460} s={1.05} /><MicStand x={560} y={1460} s={0.9} />
    <Notes x={600} y={900} n={7} />
    <g transform="translate(0,0)"><rect x={60} y={1720} width={420} height={30} rx={10} fill="#8a5a3a" /><Woman x={260} y={2300} s={1.6} outfit={CASUAL} back pose={{ lA1: 30 + Math.sin(f / 8) * 20, rA1: -30 - Math.sin(f / 8) * 20 }} /></g>
    {[800, 980].map((x, i) => <g key={i} opacity={0.6}><circle cx={x} cy={1700} r={50} fill="#1a1418" /><rect x={x - 70} y={1740} width={140} height={200} rx={50} fill="#1a1418" /></g>)}</g>;
};
// 9 "bật khóc ngồi rồi cười": a rejection letter — she wipes his tears, then they both laugh
const S9 = () => {
  const f = useCurrentFrame();
  const laugh = ease(f, 32, 50);
  return <g><Night top="#1a1848" bot="#5a4a7a" /><Moon x={820} y={380} r={120} /><Stars moon={false} n={40} /><Park y={1700} /><Bench x={540} y={1880} s={1.3} />
    <Him x={650} y={1800} s={1.3} o={HOOD} pose={{ nod: 0.5 * (1 - laugh), rA1: -60 * (1 - laugh), rA2: -80 * (1 - laugh), head: laugh * -8 }} quiet />
    <g opacity={1 - laugh} transform="translate(720,1180) rotate(-10)"><rect x={-90} y={-110} width={180} height={220} fill="#fff" /><Txt x={0} y={-40} t="Rất tiếc..." s={36} anchor="middle" /><rect x={-60} y={0} width={120} height={8} fill="#ccc" /><rect x={-60} y={30} width={100} height={8} fill="#ccc" /></g>
    <She x={420} y={1810} s={1.25} o={CASUAL} smile={laugh} pose={{ rA1: -100 + laugh * 60, rA2: -80 + laugh * 60, head: 10 }} />
    {[0, 1].map((i) => { const p = ((f + i * 14) % 28) / 28; return <ellipse key={i} cx={630 + i * 40} cy={1060 + p * 80} rx={7} ry={11} fill="#bfe3ff" opacity={(1 - laugh) * (1 - p)} />; })}
    <g opacity={laugh}><Hearts x={540} y={1000} n={6} spread={150} /></g></g>;
};
// 10 "đừng để anh cô đơn": alone backstage under one bulb — the door opens, she's there with dinner
const S10 = () => {
  const f = useCurrentFrame();
  const door = ease(f, 18, 38);
  return <g><rect width={W} height={H} fill="#141220" /><rect x={600} y={500} width={360} height={1150} fill="#fff3c2" opacity={door} /><rect x={600 + door * 300} y={500} width={360 - door * 300} height={1150} fill="#2a2632" />
    <path d={`M600,1650 L960,1650 L${960 + door * 200},1920 L${600 - door * 100},1920 Z`} fill="#fff3c2" opacity={door * 0.3} />
    <line x1={300} y1={0} x2={300} y2={360} stroke="#444" strokeWidth={4} /><circle cx={300} cy={380} r={26} fill="#fff3c2" /><path d="M260,390 L340,390 L520,1700 L80,1700 Z" fill="#fff3c2" opacity={0.08 + Math.abs(Math.sin(f / 3)) * 0.02} />
    <rect y={1650} width={W} height={270} fill="#22202c" /><rect x={160} y={1480} width={300} height={180} rx={14} fill="#2a2a34" stroke="#555" strokeWidth={6} />
    <Him x={300} y={1600} s={1.0} o={JACKET} pose={{ nod: 0.6 - door * 0.5, head: -door * 20 }} quiet />
    <g opacity={door}><Woman x={780} y={1650} s={1.0} outfit={CASUAL} pose={{ rA1: -60, rA2: -60, rHold: <g><rect x={-50} y={-40} width={100} height={60} rx={8} fill="#ff8fab" /><rect x={-50} y={-50} width={100} height={16} rx={6} fill="#ffd6e0" /></g> }} smile={1} /></g></g>;
};
// 11 "nhảy trên những nấc thang": the career staircase — each step a bigger stage; she pushes him up from behind
const S11 = () => {
  const f = useCurrentFrame();
  const steps = ["Vỉa hè", "Quán cà phê", "Quán bar", "Sân khấu nhỏ", "Sân khấu lớn"];
  const k = Math.min(4, f / 13);
  const cam = k * 150;
  return <g><Night top="#141640" bot="#5a3a7a" /><Stars moon={false} n={60} /><Moon x={860} y={300} r={100} />
    <g transform={`translate(0,${cam})`}>
      {steps.map((t, i) => <g key={i}><rect x={i * 180 - 40} y={1860 - i * 230} width={W} height={230 + i * 300} fill={["#3a3462", "#443e70", "#4e4880", "#585290", "#6a5ab0"][i]} /><rect x={i * 180 - 40} y={1860 - i * 230} width={W} height={10} fill="#c9b6ff" opacity={0.6} />
        <Txt x={i * 180 + 600} y={1930 - i * 230} t={t} s={46} c="#fff" anchor="middle" />{i === 4 && <Star x={900} y={1860 - i * 230 - 60} s={1.4} c="#ffd166" />}</g>)}
      <g transform={`translate(${Math.floor(k) * 180 + 100},${1860 - Math.floor(k) * 230 - Math.abs(Math.sin(k * Math.PI)) * 40})`}>
        <Man x={60} y={0} s={0.6} outfit={JACKET} pose={{ lA1: 150, rA1: -150 }} /><Woman x={-60} y={0} s={0.56} outfit={CASUAL} pose={{ rA1: -60, rA2: -40 }} smile={1} /></g></g></g>;
};
// 12 chorus "Không yêu thêm một ai": curtain opens on the big stage — he sings, the crowd waves lightsticks
const S12 = () => {
  const f = useCurrentFrame();
  const open = ease(f, 0, 30, 0, 1, Easing.inOut(Easing.cubic));
  return <g><Stage open={open} /><Spot x={540} y={1400} w={280} o={0.3 * open} />
    <Him x={540} y={1400} s={0.95} o={STAGE} pose={{ rA1: -20, lA1: 100 + Math.sin(f / 10) * 20, lA2: 30 }} /><MicStand x={500} y={1400} s={0.85} />
    <EQ y={1240} o={0.35} /><Crowd y={1660} rows={3} /></g>;
};
// 13 split screen: him on stage | her in the wings with his water, singing every word along with him
const S13 = () => {
  const f = useCurrentFrame();
  const lvl = useLvl();
  const sl = ease(f, 0, 14);
  return <g><clipPath id="splitL"><rect x={0} y={0} width={540 * sl} height={H} /></clipPath><clipPath id="splitR"><rect x={1080 - 540 * sl} y={0} width={540 * sl} height={H} /></clipPath>
    <rect width={W} height={H} fill="#0a0818" />
    <g clipPath="url(#splitL)"><g transform="translate(-270,0)"><Stage /><Spot x={540} y={1900} w={300} o={0.3} /><Him x={540} y={2500} s={2.3} o={STAGE} pose={{ lA1: 120 + Math.sin(f / 9) * 20, lA2: 20 }} /><g transform="translate(450,1250)"><rect x={-26} y={-60} width={52} height={120} rx={26} fill="#2a2a34" /><circle cy={-60} r={34} fill="#6a6a7a" /></g></g></g>
    <g clipPath="url(#splitR)"><g transform="translate(270,0)"><rect width={W} height={H} fill="#1a1626" /><rect x={-300} y={0} width={500} height={H} fill="#7a1a3a" />{Array.from({ length: 10 }).map((_, i) => <rect key={i} x={250 + (i % 3) * 120} y={1500 + Math.floor(i / 3) * 70} width={100} height={60} rx={6} fill="#2a2a34" />)}
      <Woman x={540} y={2500} s={2.2} outfit={STAFF} pose={{ lA1: 40, lA2: -120, rA1: -20, rHold: <g><rect x={-18} y={-80} width={36} height={100} rx={10} fill="#bfe3ff" opacity={0.8} /><rect x={-12} y={-96} width={24} height={20} fill="#8ecae6" /></g> }} sing={lvl > 0.08 ? lvl * 0.7 : undefined} smile={1} />
      <path d="M380,1000 Q540,930 700,1000" stroke="#2a2a34" strokeWidth={14} fill="none" /><rect x={680} y={1000} width={30} height={60} rx={10} fill="#2a2a34" /><line x1={695} y1={1050} x2={640} y2={1130} stroke="#2a2a34" strokeWidth={5} /></g></g>
    <rect x={534} y={0} width={12} height={H} fill="#fff" opacity={sl} /></g>;
};
// 14 "từng ngọn đèn đường sẽ cháy lên": behind him — the sea of lightsticks ignites row by row
const S14 = () => {
  const f = useCurrentFrame();
  return <g><rect width={W} height={H} fill="#0a0818" />{Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M540,1900 L${-200 + i * 300 + Math.sin(f / 20 + i) * 100},0 L${-120 + i * 300 + Math.sin(f / 20 + i) * 100},0 Z`} fill="#c9b6ff" opacity={0.08} />)}
    <Crowd y={700} rows={9} lit={(r) => ease(f, 40 - r * 5, 44 - r * 5)} />
    <rect y={1600} width={W} height={320} fill="#1c1838" /><rect y={1600} width={W} height={10} fill="#c9b6ff" opacity={0.5} />
    <Man x={540} y={1960} s={1.2} outfit={STAGE} back pose={{ lA1: 140, rA1: -30 }} /></g>;
};
// 15 "và dòng thời gian đứng yên": confetti freezes mid-air; he turns to look for her in the wings
const S15 = () => {
  const f = useCurrentFrame();
  const stop = Math.min(f, 12);
  const turn = ease(f, 16, 40);
  return <g><Stage /><Confetti n={60} t={stop + 30} /><rect width={W} height={H} fill="#8aa0d0" opacity={f > 12 ? 0.22 : 0} />
    <Spot x={540 + turn * 330} y={1500} w={200} o={0.35} /><Woman x={870} y={1500} s={0.7} outfit={STAFF} smile={1} pose={{ lA1: 40, lA2: -130, rA1: -40, rA2: 130 }} />
    <Him x={460} y={1600} s={1.05} o={STAGE} pose={{ head: -turn * 15, rA1: -turn * 50 }} quiet /><Crowd y={1760} rows={2} /></g>;
};
// 16 "cho một tình yêu mãi mãi": he brings her out under the same spotlight; heart confetti
const S16 = () => {
  const f = useCurrentFrame();
  const walk = ease(f, 0, 30, 0, 1, Easing.out(Easing.cubic));
  return <g><Stage /><Spot x={540} y={1450} w={330} o={0.35} />
    <Him x={620} y={1450} s={0.95} o={STAGE} pose={{ lA1: 40, lA2: 10 }} /><Woman x={900 - walk * 440} y={1450} s={0.9} outfit={STAFF} pose={{ rA1: -40 * walk }} smile={1} />
    {Array.from({ length: 18 }).map((_, i) => { const y = ((f * 5 + i * 120) % 1500) + 200; return <Heart key={i} x={(i * 137) % W} y={y} s={0.15 + (i % 3) * 0.06} c={["#ff8fab", "#fff", "#c9b6ff"][i % 3]} />; })}
    <Crowd y={1720} rows={2} c="#ff8fab" /></g>;
};
// 17 "và mơ khi sớm mai ta còn ở bên": after the show, dawn over the open-air stage — sharing one pair of earphones
const S17 = () => {
  const f = useCurrentFrame();
  const d = ease(f, 0, 110);
  return <g><Night top="#1a1a4a" bot="#ff9a8a" /><g opacity={d}><Sky mode="gold" /></g><circle cx={540} cy={1250 - d * 300} r={150} fill="#ffd27a" />
    <rect x={0} y={200} width={W} height={50} fill="#3a3a46" /><rect x={40} y={250} width={30} height={1100} fill="#3a3a46" /><rect x={1010} y={250} width={30} height={1100} fill="#3a3a46" />
    {Array.from({ length: 30 }).map((_, i) => <rect key={i} x={(i % 10) * 108 + 10} y={1500 + Math.floor(i / 10) * 120} width={80} height={60} rx={8} fill="#5a4a6a" />)}
    <rect y={1300} width={W} height={160} fill="#2a2440" /><rect y={1300} width={W} height={10} fill="#c9b6ff" opacity={0.5} />
    <Man x={600} y={1560} s={0.85} outfit={STAGE} back pose={{ rA1: -20 }} /><Woman x={480} y={1560} s={0.8} outfit={STAFF} back pose={{ lA1: 20, head: 16 }} />
    <path d="M520,1080 Q540,1160 560,1080" stroke="#fff" strokeWidth={4} fill="none" /><Confetti n={8} /></g>;
};
// 18 rap: the tour bus rolls out under the moon
const S18 = () => {
  const f = useCurrentFrame();
  return <g><Night top="#06082a" bot="#3a3a7a" /><Stars moon={false} n={110} /><Moon x={780} y={420} r={150} />
    <g transform={`translate(${-(f * 3) % 1080},0)`}>{[0, 1].map((k) => <path key={k} transform={`translate(${k * 1080},0)`} d="M0,1300 Q270,1150 540,1280 T1080,1260 V1500 H0 Z" fill="#1e2448" />)}</g>
    <g transform={`translate(${-(f * 8) % 1080},0)`}>{[0, 1].map((k) => <g key={k} transform={`translate(${k * 1080},0)`}><City c="#151a3a" y={1450} /></g>)}</g>
    <rect y={1450} width={W} height={470} fill="#22223a" />{Array.from({ length: 8 }).map((_, i) => <rect key={i} x={((i * 220 - f * 30) % 1760) + 1080 - 1760 + 680} y={1680} width={120} height={14} fill="#fff" opacity={0.6} />)}
    <Bus x={520} y={1660 + Math.sin(f / 3) * 3} s={1.1} /><Notes x={420} y={1300} n={5} /></g>;
};
// 19 the route: a dotted line draws city to city, the little bus hops along
const S19 = () => {
  const f = useCurrentFrame();
  const pins: [number, number, string][] = [[420, 420, "Hà Nội"], [640, 860, "Huế"], [700, 1100, "Đà Nẵng"], [560, 1420, "Đà Lạt"], [380, 1640, "Sài Gòn"]];
  const p = ease(f, 0, 70) * (pins.length - 1);
  const k = Math.floor(p), u = p - k, a = pins[Math.min(k, 4)], b = pins[Math.min(k + 1, 4)];
  return <g><rect width={W} height={H} fill="#f6ecd8" />{Array.from({ length: 24 }).map((_, i) => <line key={i} x1={0} y1={i * 80} x2={W} y2={i * 80} stroke="#e8dcc0" strokeWidth={2} />)}
    <path d="M300,200 Q520,260 600,520 Q760,700 760,1000 Q800,1240 640,1460 Q520,1700 300,1760 Q240,1600 420,1500 Q600,1300 620,1050 Q600,800 460,600 Q300,420 300,200 Z" fill="#cfe8c8" stroke="#9ac08a" strokeWidth={6} />
    <polyline points={pins.slice(0, k + 1).map(([x, y]) => `${x},${y}`).join(" ") + ` ${a[0] + (b[0] - a[0]) * u},${a[1] + (b[1] - a[1]) * u}`} fill="none" stroke="#d0305a" strokeWidth={8} strokeDasharray="20 14" />
    {pins.map(([x, y, t], i) => <g key={i} opacity={p >= i - 0.05 ? 1 : 0.35}><circle cx={x} cy={y} r={22} fill="#d0305a" /><circle cx={x} cy={y} r={9} fill="#fff" /><Txt x={x + (i % 2 ? -40 : 40)} y={y + 14} t={t} s={50} anchor={i % 2 ? "end" : "start"} c="#3a2a3a" /></g>)}
    <g transform={`translate(${a[0] + (b[0] - a[0]) * u},${a[1] + (b[1] - a[1]) * u - 30})`}><Bus x={0} y={0} s={0.22} /></g>
    <Moon x={900} y={260} r={70} /></g>;
};
// 20 "đi cùng nhau… hài lòng": she runs the schedule on a tablet, ticking off shows while he rehearses
const S20 = () => {
  const f = useCurrentFrame();
  const items = ["Tập hát 9h", "Phỏng vấn 14h", "Soundcheck 17h", "Diễn 20h"];
  return <g><rect width={W} height={H} fill="#2a2648" /><rect x={60} y={260} width={960} height={620} rx={20} fill="#1a1838" /><EQ y={860} o={0.5} c="#8ecae6" />
    <Him x={760} y={1900} s={1.25} o={JACKET} pose={{ lA1: 120 + Math.sin(f / 8) * 20, lA2: 20, rA1: -20 }} /><MicStand x={700} y={1900} s={1.0} />
    <She x={300} y={2300} s={1.9} o={STAFF} pose={{ lA1: 30, lA2: -110, rA1: -30, rA2: 110 }} />
    <g transform="translate(330,1640) rotate(-6) scale(0.85)"><rect x={-230} y={-220} width={460} height={420} rx={26} fill="#11131f" /><rect x={-210} y={-200} width={420} height={380} rx={14} fill="#fdf6ff" />
      {items.map((t, i) => { const done = f > 10 + i * 18; return <g key={i} transform={`translate(-180,${-140 + i * 90})`}><rect width={40} height={40} rx={8} fill={done ? "#8a6ad8" : "#fff"} stroke="#8a6ad8" strokeWidth={4} />{done && <path d="M8,20 L18,30 L34,8" stroke="#fff" strokeWidth={6} fill="none" />}<Txt x={60} y={32} t={t} s={36} c={done ? "#aaa" : "#2a1a3a"} /></g>; })}</g></g>;
};
// 21 "ngày mai không tồn tại": dressing room — mirror bulbs, she fixes his hair and collar before the show
const S21 = () => {
  const f = useCurrentFrame();
  return <g><rect width={W} height={H} fill="#3a2a3a" /><rect x={140} y={300} width={800} height={900} rx={30} fill="#d8e4f4" stroke="#c98a5a" strokeWidth={30} />
    {Array.from({ length: 14 }).map((_, i) => { const x = i < 5 ? 160 + i * 190 : i < 9 ? 920 : 160, y = i < 5 ? 300 : 400 + ((i - 5) % 4) * 220; return <circle key={i} cx={i < 5 ? x : i < 9 ? 940 : 140} cy={y} r={22} fill="#fff3c2" opacity={0.85 + 0.15 * Math.sin(f / 4 + i)} />; })}
    <g opacity={0.5}><Man x={540} y={1700} s={1.0} outfit={STAGE} back /></g>
    <rect y={1500} width={W} height={420} fill="#5a3a3a" /><rect x={0} y={1450} width={W} height={60} fill="#8a5a4a" />{[200, 330, 830].map((x, i) => <rect key={i} x={x} y={1390} width={40} height={60} rx={8} fill={["#ff8fab", "#c9b6ff", "#ffd166"][i]} />)}
    <Him x={640} y={2350} s={2.0} o={STAGE} pose={{ head: -6 }} quiet /><She x={330} y={2350} s={1.9} o={STAFF} pose={{ rA1: -120 + Math.sin(f / 5) * 10, rA2: -60, head: 10 }} />
    <Sparkle n={8} /></g>;
};
// 22 "rượu không cần rót vì mật ngọt": recording studio — he sings in the booth, she gives a thumbs up at the desk
const S22 = () => {
  const f = useCurrentFrame();
  const lvl = useLvl();
  return <g><rect width={W} height={H} fill="#1a1a2a" /><rect x={100} y={250} width={880} height={760} rx={20} fill="#2a3050" stroke="#555" strokeWidth={16} />
    {Array.from({ length: 20 }).map((_, i) => <path key={i} d={`M${120 + (i % 5) * 170},${270 + Math.floor(i / 5) * 180} l80,0 l-40,70 Z`} fill="#323a60" />)}
    <Him x={540} y={1560} s={1.0} o={JACKET} pose={{ lA1: 60, lA2: -100, head: 6 }} /><path d="M440,980 Q540,890 640,980" stroke="#111" strokeWidth={16} fill="none" />
    <g transform="translate(470,1010)"><rect x={-24} y={-50} width={48} height={90} rx={24} fill="#6a6a7a" /><circle cx={-60} r={70} fill="none" stroke="#888" strokeWidth={4} /></g>
    <rect x={100} y={250} width={880} height={760} rx={20} fill="#bfe3ff" opacity={0.12} />
    <rect y={1100} width={W} height={820} fill="#2a2430" /><rect x={40} y={1180} width={1000} height={200} rx={16} fill="#3a3448" />
    {Array.from({ length: 16 }).map((_, i) => <g key={i}><rect x={80 + i * 60} y={1210} width={10} height={140} fill="#222" /><rect x={70 + i * 60} y={1260 + Math.sin(i + f / 20) * 40} width={30} height={20} rx={4} fill="#ddd" /></g>)}
    <path d={`M60,1480 ${Array.from({ length: 48 }).map((_, i) => `L${60 + i * 20},${1480 + Math.sin(i * 1.3 + f / 2) * lvl * 70 * (i % 3 ? 1 : 1.6)}`).join(" ")}`} stroke="#8ecae6" strokeWidth={5} fill="none" />
    <She x={540} y={2550} s={1.9} o={STAFF} back pose={{ rA1: -150, lA1: 20 }} />
    <g transform="translate(880,1600)"><circle r={60} fill="#ffd166" /><path d="M-20,20 L-20,-10 L0,-40 L10,-36 L6,-10 L26,-10 Q34,-6 30,6 L24,26 Z" fill="#a0284a" /></g></g>;
};
// 23 "đi nhảy": music-video set — camera, clapperboard, they dance under coloured lights
const S23 = () => {
  const f = useCurrentFrame();
  const sw = Math.sin(f / 7);
  const clap = f < 10 ? -30 * (1 - f / 10) : 0;
  return <g><rect width={W} height={H} fill="#1a1030" />{Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M${100 + i * 180},0 L${40 + i * 180 + sw * 60},1700 L${160 + i * 180 + sw * 60},1700 Z`} fill={["#ff8fab", "#8ecae6", "#c9b6ff"][i % 3]} opacity={0.14} />)}
    <rect x={120} y={300} width={840} height={1100} rx={10} fill="#3a2a6a" /><Moon x={540} y={700} r={220} /><Stars moon={false} n={30} />
    <rect y={1400} width={W} height={520} fill="#2a2050" />{Array.from({ length: 6 }).map((_, i) => <rect key={i} x={i * 180} y={1400} width={180} height={140} fill={["#3a2a6a", "#5a3a8a"][(i + Math.floor(f / 12)) % 2]} />)}
    <Him x={680} y={1640} s={0.95} o={STAGE} pose={{ lA1: 90 + sw * 40, rA1: -40 - sw * 30, bob: Math.abs(sw) * 14 }} /><She x={420} y={1640} s={0.9} o={SHE} pose={{ rA1: -150 + sw * 20, lA1: 60 - sw * 30, bob: Math.abs(sw) * 14 }} />
    <g transform="translate(870,1780)"><rect x={-40} y={0} width={14} height={160} fill="#333" transform="rotate(-15)" /><rect x={30} y={0} width={14} height={160} fill="#333" transform="rotate(15)" /><rect x={-90} y={-90} width={180} height={110} rx={14} fill="#222" /><circle cx={110} cy={-36} r={44} fill="#333" stroke="#888" strokeWidth={6} /><circle cx={-40} cy={-110} r={34} fill="#333" /><circle cx={30} cy={-110} r={34} fill="#333" /></g>
    <g transform="translate(200,1760)"><rect x={-110} y={-60} width={220} height={130} fill="#222" /><Txt x={0} y={20} t="MV · Cảnh 1" s={36} anchor="middle" c="#fff" /><g transform={`rotate(${clap},-110,-60)`}><rect x={-110} y={-100} width={220} height={40} fill="#fff" />{[0, 1, 2, 3].map((i) => <rect key={i} x={-100 + i * 56} y={-100} width={28} height={40} fill="#222" />)}</g></g></g>;
};
// 24 "anh muốn siết chặt": photo-booth strip — four frames pop in, the last one a hug
const S24 = () => {
  const f = useCurrentFrame();
  const fl = f % 22 < 3 ? 0.6 : 0;
  const poses: [object, object][] = [[{ lA1: 150 }, { rA1: -150 }], [{ lA1: 40, head: 10 }, { rA1: -40, head: -10 }], [{ rA1: -150 }, { lA1: 150 }], [{ lA1: 70, lA2: 60, head: 12 }, { rA1: -80, rA2: -60, head: -12 }]];
  return <g><rect width={W} height={H} fill="#ffd6e0" />{Array.from({ length: 20 }).map((_, i) => <circle key={i} cx={(i * 211) % W} cy={(i * 337) % H} r={20} fill="#fff" opacity={0.5} />)}
    <g transform={`translate(540,960) rotate(${-4 + Math.sin(f / 20) * 2})`}><rect x={-260} y={-860} width={520} height={1720} fill="#fff" />
      {poses.map(([pm, pw], i) => { const p = ease(f, i * 18, i * 18 + 8, 0, 1, Easing.out(Easing.back(1.6))); return <g key={i} transform={`translate(0,${-640 + i * 420}) scale(${p})`}><rect x={-220} y={-190} width={440} height={380} fill={["#c9b6ff", "#8ecae6", "#ffd166", "#ff8fab"][i]} />
        <clipPath id={`pb${i}`}><rect x={-220} y={-190} width={440} height={380} /></clipPath><g clipPath={`url(#pb${i})`}><Man x={70} y={560} s={0.75} outfit={STAGE} pose={pm} /><Woman x={-70} y={560} s={0.72} outfit={SHE} pose={pw} smile={1} /></g></g>; })}
      <Txt x={0} y={830} t="Hẹn gặp em ♡" s={52} anchor="middle" c="#d0305a" /></g>
    <rect width={W} height={H} fill="#fff" opacity={fl} /></g>;
};
// 25 "như sóng biển": night beach, a bonfire — he plays, she leans on his shoulder
const S25 = () => {
  const f = useCurrentFrame();
  const strum = Math.sin(f / 4) * 10;
  return <g><Night top="#06082a" bot="#3a3a7a" /><Stars moon={false} n={110} /><Moon x={760} y={460} r={140} /><Sea y={1100} />
    <rect y={1100} width={W} height={300} fill="#1a2350" opacity={0.7} /><rect y={1400} width={W} height={520} fill="#2a2440" opacity={0.6} />
    {Array.from({ length: 10 }).map((_, i) => <rect key={i} x={760 - 80 + i * 6 + Math.sin(f / 7 + i) * 14} y={1130 + i * 24} width={160 - i * 12} height={7} rx={3} fill="#fff1c2" opacity={0.7 - i * 0.05} />)}
    <g transform="translate(820,1760)"><circle r={200} fill="#ffb84a" opacity={0.15} />{[0, 1, 2].map((i) => <path key={i} d={`M${-40 + i * 40},0 Q${-60 + i * 40 + Math.sin(f / 3 + i) * 14},-80 ${-20 + i * 30},${-150 - i * 20} Q${10 + i * 20},-60 ${40 + i * 10},0 Z`} fill={["#ff6b3d", "#ffb84a", "#ffd166"][i]} />)}<rect x={-80} y={0} width={160} height={20} rx={10} fill="#5a3a2a" transform="rotate(10)" /></g>
    <Him x={460} y={1840} s={1.1} o={HOOD} pose={{ rA1: -30 + strum, rA2: -80, lA1: 60, lA2: -90 }} /><Guitar x={460} y={1840} s={1.1} />
    <Woman x={290} y={1860} s={1.05} outfit={CASUAL} pose={{ head: 18, rA1: -40 }} smile={1} />
    {Array.from({ length: 8 }).map((_, i) => { const p = ((f * 1.5 + i * 12) % 90) / 90; return <circle key={i} cx={820 + Math.sin(i + f / 8) * 40} cy={1600 - p * 500} r={4} fill="#ffd166" opacity={1 - p} />; })}</g>;
};
// 26 "em cứ ước sống mãi trong giây phút này": rooftop after the show — a shooting star, she wishes
const S26 = () => {
  const f = useCurrentFrame();
  return <g><Night top="#05071e" bot="#3a2a6a" /><Stars moon={false} n={140} /><ShootingStar at={6} /><ShootingStar at={50} /><Moon x={200} y={360} r={90} /><City c="#10142e" y={1500} />
    <rect y={1640} width={W} height={280} fill="#1c1a30" /><rect y={1600} width={W} height={10} fill="#4a4670" />{Array.from({ length: 18 }).map((_, i) => <rect key={i} x={i * 64} y={1600} width={8} height={60} fill="#4a4670" />)}
    {Array.from({ length: 12 }).map((_, i) => <circle key={`l${i}`} cx={60 + i * 90} cy={1540 + Math.sin(i) * 20} r={10} fill="#ffe9a8" opacity={0.6 + 0.4 * Math.sin(f / 6 + i)} />)}
    <She x={420} y={1900} s={1.35} o={STAFF} pose={{ lA1: 40, lA2: -130, rA1: -40, rA2: 130, head: -10, nod: 0.15 }} smile={0.6} />
    <Him x={700} y={1900} s={1.4} o={STAGE} pose={{ lA1: 20, head: 12 }} quiet /></g>;
};
// 27 "whisky không say bằng ánh mắt em": from the stage the crowd blurs — only her eyes shine
const S27 = () => {
  const f = useCurrentFrame();
  const z = ease(f, 0, 50);
  return <g><rect width={W} height={H} fill="#0a0818" /><g opacity={1 - z * 0.7} style={{ filter: `blur(${z * 6}px)` }}><Crowd y={900} rows={8} /></g>
    <circle cx={540} cy={1000} r={300 + z * 500} fill="url(#soft)" opacity={0.25 + z * 0.3} />
    <g transform={`translate(540,1000) scale(${1 + z * 1.6}) translate(-540,-1000)`}><Woman x={540} y={1500} s={0.9} outfit={STAFF} smile={1} /></g>
    <Sparkle n={14} /><g opacity={z}><Hearts x={540} y={700} n={8} spread={300} /></g></g>;
};
// 28 "giai điệu êm ái thêm hai tay khiêu vũ": slow dance on the empty stage, spotlights circling
const S28 = () => {
  const f = useCurrentFrame();
  const a = f / 18;
  return <g><Stage wall="#1a1040" />{[0, 1].map((i) => <Spot key={i} x={540 + Math.cos(f / 15 + i * Math.PI) * 250} y={1500} w={200} o={0.22} />)}
    <g transform={`translate(${540 + Math.sin(a) * 50},0)`}><Him x={70} y={1520} s={1.0} o={STAGE} pose={{ lA1: 120, lA2: 20, rA1: -40, rA2: -60 }} /><She x={-80} y={1520} s={0.95} o={SHE} pose={{ rA1: -120, rA2: -20, lA1: 40, lA2: 60, head: -10 }} /></g>
    <Petals n={18} c={["#c9b6ff", "#fff", "#ffd6e0"]} speed={0.6} /></g>;
};
// 29 "những khoảnh khắc": film strip of their journey rolls past
const S29 = () => {
  const f = useCurrentFrame();
  const frames: [string, React.ReactNode][] = [
    ["#1a2050", <g key="a"><Moon x={200} y={-60} r={40} /><Pair s={0.3} y={130} he={HOOD} she={CASUAL} /></g>],
    ["#4a3430", <g key="b"><Pair s={0.3} y={130} he={JACKET} she={CASUAL} /></g>],
    ["#2a1a5a", <g key="c"><Moon x={0} y={-60} r={70} /><Pair s={0.3} y={130} /></g>],
    ["#3a3a7a", <g key="d"><Bus x={0} y={90} s={0.4} /></g>],
    ["#ffd6e0", <g key="e"><Pair s={0.3} y={130} /><Heart x={0} y={-90} s={0.25} /></g>],
  ];
  const y0 = -((f * 9) % 520);
  return <g><rect width={W} height={H} fill="#141220" /><Sparkle n={10} />
    <g transform="translate(540,0) rotate(-8)"><rect x={-300} y={-400} width={600} height={2800} fill="#1a1a1a" />
      {Array.from({ length: 30 }).map((_, i) => <g key={i}><rect x={-280} y={y0 - 400 + i * 104} width={30} height={50} rx={6} fill="#ddd" /><rect x={250} y={y0 - 400 + i * 104} width={30} height={50} rx={6} fill="#ddd" /></g>)}
      {Array.from({ length: 7 }).map((_, i) => { const [bg, el] = frames[i % 5]; return <g key={i} transform={`translate(0,${y0 + i * 520 - 200})`}><rect x={-220} y={-210} width={440} height={420} fill={bg} /><clipPath id={`fs${i}`}><rect x={-220} y={-210} width={440} height={420} /></clipPath><g clipPath={`url(#fs${i})`}>{el}</g></g>; })}</g></g>;
};
// 30 "chỉ trải qua một lần trong đời": a wall of polaroids, one by one turning golden
const S30 = () => {
  const f = useCurrentFrame();
  const spots: [number, number, number, string, Outfit, Outfit][] = [[270, 500, -8, "#1a2050", HOOD, CASUAL], [790, 520, 6, "#4a3430", JACKET, CASUAL], [300, 1050, 5, "#2a1a5a", STAGE, STAFF], [780, 1080, -6, "#ffd6e0", STAGE, SHE], [540, 1560, 3, "#3a3a7a", STAGE, SHE]];
  return <g><rect width={W} height={H} fill="#3a2e44" />{Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} y1={i * 170} x2={W} y2={i * 170 + 40} stroke="#4a3e54" strokeWidth={3} />)}
    <path d="M0,250 Q540,350 1080,250" stroke="#c9a07a" strokeWidth={4} fill="none" />{Array.from({ length: 10 }).map((_, i) => <circle key={i} cx={60 + i * 108} cy={270 + Math.sin((i / 9) * Math.PI) * 70} r={12} fill="#ffe9a8" opacity={0.6 + 0.4 * Math.sin(f / 6 + i)} />)}
    {spots.map(([x, y, r, bg, he, sh], i) => { const p = ease(f, i * 14, i * 14 + 10, 0, 1, Easing.out(Easing.back(1.5))); return <g key={i} opacity={p}><Photo x={x} y={y} r={r} s={0.85 + p * 0.15} bg={bg}><Pair s={0.32} y={110} he={he} she={sh} /></Photo><circle cx={x} cy={y - 160} r={14} fill="#d0305a" /></g>; })}
    <Sparkle n={8} /></g>;
};
// 31 "em trả lời, thề với anh rằng sẽ không rời": under the moon he fastens a guitar-pick necklace on her
const S31 = () => {
  const f = useCurrentFrame();
  const g = ease(f, 20, 45);
  return <g><Night top="#1a1450" bot="#ff9ab0" /><Moon x={540} y={560} r={300} /><Flies n={16} top={200} />
    <Him x={700} y={2650} s={2.3} o={STAGE} pose={{ lA1: 70, lA2: 50, head: 12 }} quiet /><She x={400} y={2650} s={2.2} o={SHE} pose={{ head: -6 }} />
    <path d="M330,1580 Q400,1720 470,1580" stroke="#ffd166" strokeWidth={5} fill="none" /><g transform="translate(400,1715)"><path d="M-26,-20 Q0,-34 26,-20 Q20,20 0,36 Q-20,20 -26,-20 Z" fill="#c9b6ff" stroke="#fff" strokeWidth={4} /><circle r={60 + g * 30} fill="url(#soft)" opacity={g} /></g>
    <g opacity={g}><Hearts x={540} y={1300} n={8} spread={250} /></g></g>;
};
// 32 "trước khi bình minh, trước khi ngắm thấy mây xanh": the tour bus drives into the sunrise
const S32 = () => {
  const f = useCurrentFrame();
  const d = ease(f, 0, 60);
  return <g><Night top="#2a2a6a" bot="#ff9a8a" /><g opacity={d}><Sky mode="gold" /></g><Moon x={860} y={300} r={80} o={1 - d} />
    <circle cx={540} cy={1300 - d * 200} r={200} fill="#ffd27a" /><Rays x={540} y={1300 - d * 200} c="#fff1c2" o={0.5 * d} />
    <path d="M0,1400 Q300,1300 540,1380 T1080,1360 V1920 H0 Z" fill="#7a6aa8" /><path d="M540,1380 L0,1920 L1080,1920 Z" fill="#4a4060" />
    {Array.from({ length: 7 }).map((_, i) => { const p = ((f / 30 + i / 7) % 1); return <rect key={i} x={536 - p * 30} y={1390 + p * p * 520} width={8 + p * 50} height={10 + p * 40} fill="#fff" opacity={0.6} />; })}
    <g transform={`translate(540,${1520 - d * 60}) scale(${0.9 - d * 0.35})`}><Bus x={0} y={0} s={1} /></g></g>;
};
// 33 "nên điệu nhảy này sẽ kéo dài mãi mãi": dancing on the bus roof at dawn, wind full of petals
const S33 = () => {
  const f = useCurrentFrame();
  const t = ease(f, 0, 60);
  return <g><Sky mode="gold" /><Rays x={540} y={900} c="#ffe9c2" o={0.5} /><g transform={`translate(${-(f * 10) % 1080},0)`}>{[0, 1].map((k) => <path key={k} transform={`translate(${k * 1080},0)`} d="M0,1500 Q270,1380 540,1480 T1080,1460 V1920 H0 Z" fill="#8fbf6a" />)}</g>
    <g transform="translate(540,2150) scale(1.6)"><Bus x={0} y={0} s={1} /></g>
    <Spin x={430} t={t} front={<She x={430} y={1740} s={1.0} o={SHE} pose={{ rA1: -150, lA1: 70 }} />} back={<She x={430} y={1740} s={1.0} o={SHE} back pose={{ rA1: -150 }} />} />
    <Him x={650} y={1740} s={1.05} o={STAGE} pose={{ lA1: 150, lA2: 10, rA1: -30 }} />
    <Petals n={40} c={["#ff8fab", "#fff", "#c9b6ff"]} speed={2} /></g>;
};
// 34 "liệu em từ chối hay là nắm lấy tay anh": on the big stage he reaches down — she takes his hand, they bow together
const S34 = () => {
  const f = useCurrentFrame();
  const take = ease(f, 14, 34);
  const bow = ease(f, 40, 55);
  const tt = ease(f, 26, 46, 0, 1, Easing.out(Easing.back(1.6)));
  return <g><Stage /><Spot x={540} y={1450} w={360} o={0.35} /><Confetti n={40} />
    <Him x={650} y={1450} s={0.95} o={STAGE} pose={{ lA1: 50 * (1 - bow * 0.4), lA2: -10, lean: bow * 14 }} quiet />
    <Woman x={380 + take * 60} y={1450} s={0.9} outfit={SHE} pose={{ rA1: -55 * take, rA2: -10 * take, lean: bow * 14 }} smile={1} />
    <Crowd y={1700} rows={3} c="#ff8fab" />
    <g transform={`translate(540,0) scale(${tt}) translate(-540,0)`} opacity={tt}><Title text="Hẹn Gặp Em" y={170} s={0.95} c="#fff6dc" stroke="#5a3a9a" /><Title text="Dưới Ánh Trăng ♡" y={290} s={0.85} c="#ffe08a" stroke="#5a3a9a" /></g></g>;
};

// cut times are song seconds, on the sung phrase starts
const CUTS: [React.FC, number, Enter][] = [
  [S0, 20.4, "fade"], [S1, 23.3, "flash"], [S2, 26.0, "zoom"], [S3, 28.6, "slide"], [S4, 31.3, "whip"], [S5, 35.6, "pop"], [S6, 38.4, "fade"],
  [S7, 42.0, "whip"], [S8, 45.0, "zoom"], [S9, 48.4, "fade"], [S10, 51.0, "cut"], [S11, 53.0, "whip"],
  [S12, 55.0, "flash"], [S13, 57.0, "cut"], [S14, 61.1, "zoom"], [S15, 63.3, "flash"], [S16, 65.5, "zoom"], [S17, 67.4, "fade"],
  [S18, 71.8, "whip"], [S19, 74.9, "slide"], [S20, 77.5, "whip"], [S21, 79.9, "cut"], [S22, 81.3, "zoom"], [S23, 83.7, "flash"], [S24, 86.5, "pop"], [S25, 89.1, "fade"],
  [S26, 91.0, "fade"], [S27, 94.3, "zoom"], [S28, 97.1, "fade"], [S29, 100.4, "whip"], [S30, 103.0, "slide"], [S31, 107.2, "fade"],
  [S32, 111.2, "fade"], [S33, 113.3, "whip"], [S34, 117.2, "pop"],
];
const SCENES = CUTS.map(([C, at, enter], i) => ({ C, at: A(at), enter, zoom: (i % 2 ? [1, 1.06] : [1.06, 1]) as [number, number] }));

const usePunch = () => {
  const t = useCurrentFrame() / FPS;
  let last = -9;
  for (const b of BEATS8) { if (b <= t) last = b; else break; }
  return 1 + (t > A(55) ? 0.018 : 0.008) * Math.exp(-(t - last) * 9);
};

const Hook8: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${usePunch()})` }}>
        {SCENES.map((s, i) => {
          const from = fr(s.at);
          const to = i + 1 < SCENES.length ? fr(SCENES[i + 1].at) + T : fr(A(END));
          return (
            <Sequence key={i} from={from} durationInFrames={to - from}>
              <AtCtx.Provider value={from}>
                <SceneWrap enter={s.enter} zoom={s.zoom}><Defs /><s.C /></SceneWrap>
              </AtCtx.Provider>
            </Sequence>
          );
        })}
      </AbsoluteFill>
      <Polish />
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [fr(A(END)) - 30, fr(A(END))], [0, 1], clamp) }} />
      <Audio src={staticFile("song8.mp3")} trimBefore={fr(START)}
        volume={(v) => interpolate(v, [0, 15, fr(A(END)) - 40, fr(A(END))], [0, 1, 1, 0], clamp)} />
    </AbsoluteFill>
  );
};

export const Hook8Composition = () => (
  <Composition id="HenGapEmDuoiAnhTrang" component={Hook8} durationInFrames={fr(A(END))} fps={FPS} width={W} height={H} />
);
