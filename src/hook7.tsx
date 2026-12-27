import React, { createContext, useContext } from "react";
import { AbsoluteFill, Audio, Composition, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Enter, SceneWrap } from "./Composition";
import { BEATS7 } from "./beats7";
import { ENV7 } from "./env7";
import { Bouquet, Gift, HeartP, Polish } from "./hook2";
import { clamp, Cloud, ease, HAND, Petals, Rays, Sky as Sky0, Star, Title, useFonts } from "./hook6";
import { Man, ManSide, Outfit, Woman, WomanSide } from "./rig";

// "Thiên Thần Giáng Trần" — she was hurt and gossiped about; he heals her; in the chorus he is revealed as an angel.
// Song 0s → 90.0s. No on-screen lyrics: ~30 short scenes, wide / mid / close shots, he spoils her the whole way.
const FPS = 30;
const W = 1080;
const H = 1920;
const T = 12;
const START = 0; // from the very first sung line, so nothing starts mid-word
const END = 90.0;
const fr = (t: number) => Math.round(t * FPS);
const A = (t: number) => t - START;

// scene start frame, so scenes can read the vocal level / beats at absolute time
const AtCtx = createContext(0);
const useAbs = () => useContext(AtCtx) + useCurrentFrame();
const useLvl = () => ENV7[Math.min(ENV7.length - 1, useAbs())] ?? 0;
const useBeat = () => {
  const t = useAbs() / FPS;
  let last = -9;
  for (const b of BEATS7) { if (b <= t) last = b; else break; }
  return Math.exp(-(t - last) * 7); // 1 on the beat, decays
};

// ---------- cast ----------
export const HER: Outfit = { skin: "#f3d6bd", skinShade: "#dfb494", hairF: "#2a1a16", hairFHi: "#4a3028", dress: "#f4c6d4", shoe: "#c98a9a", eyes: true, iris: "#9a3ab0" };
const HER_DARK: Outfit = { ...HER, dress: "#8a8fa8" };
export const HIM: Outfit = { skin: "#f1d2b4", skinShade: "#dcb08e", jacket: "#f4f5fa", jacketShade: "#cdd3e4", shirt: "#ffffff", pants: "#dfe3ee", shoe: "#c9cfdc", hairStyle: "fringe", hairM: "#2a2420", hairMHi: "#4a3e36", eyes: true, iris: "#3a5aa8" };
const SHADOW: Outfit = { skin: "#6a6488", skinShade: "#5a5478", jacket: "#5a5478", jacketShade: "#4a4468", shirt: "#5a5478", pants: "#4a4468", shoe: "#3a3458", hairM: "#3a3458", hairF: "#3a3458", hairFHi: "#3a3458", dress: "#5a5478" };
const Her: React.FC<{ x: number; y: number; s?: number; pose?: object; smile?: number; dark?: boolean; back?: boolean; quiet?: boolean }> = ({ x, y, s = 1.3, pose = {}, smile, dark, back, quiet }) => {
  const lvl = useLvl();
  const singing = !quiet && lvl > 0.08;
  return <Woman x={x} y={y} s={s} outfit={dark ? HER_DARK : HER} back={back} pose={pose} sing={singing ? lvl : undefined} smile={singing ? undefined : smile ?? 0.4} />;
};

// feathered angel wings anchored at the shoulders (sx, sy); open 0..1 spreads them, flap is a phase
const Wing: React.FC<{ side: 1 | -1; open: number; flap: number; s: number }> = ({ side, open, flap, s }) => {
  const rows = [
    { n: 14, len: 1, c: "#dbe4f6" },
    { n: 12, len: 0.62, c: "#f2f6ff" },
    { n: 9, len: 0.34, c: "#ffffff" },
  ];
  return (
    <g transform={`scale(${side * s * (0.25 + 0.75 * open)},${s}) rotate(${-8 + Math.sin(flap) * 9 - (1 - open) * 30})`}>
      {rows.map((r, ri) => Array.from({ length: r.n }).map((_, k) => {
        const t = k / (r.n - 1);
        const bx = 30 + t * 340, by = -40 - t * 250 + t * t * 60;
        const L = (150 + t * 260) * r.len + 40;
        return <ellipse key={`${ri}-${k}`} cx={bx} cy={by + L / 2} rx={22 + t * 6} ry={L / 2} fill={r.c} stroke="#b9c6e6" strokeWidth={2}
          transform={`rotate(${-(6 + t * 38)},${bx},${by})`} />;
      }))}
      <path d="M20,-30 Q200,-230 380,-250" stroke="#ffffff" strokeWidth={26} fill="none" strokeLinecap="round" />
    </g>
  );
};
const Angel: React.FC<{ x: number; y: number; s?: number; wings?: number; halo?: number; glow?: number; pose?: object; opacity?: number }> = ({ x, y, s = 1.35, wings = 0, halo = 0, glow = 0, pose = {}, opacity = 1 }) => {
  const f = useCurrentFrame();
  const flap = f / 9;
  const sy = y - 440 * s;
  return (
    <g opacity={opacity}>
      {glow > 0 && <circle cx={x} cy={y - 320 * s} r={520 * s} fill="url(#angelGlow)" opacity={glow} />}
      {wings > 0 && <g transform={`translate(${x},${sy})`} opacity={Math.min(1, wings * 2)}>
        <Wing side={1} open={wings} flap={flap} s={s} /><Wing side={-1} open={wings} flap={flap} s={s} />
      </g>}
      <Man x={x} y={y} s={s} outfit={HIM} pose={pose} />
      {halo > 0 && <ellipse cx={x} cy={y - 715 * s} rx={70 * s} ry={18 * s} fill="none" stroke="#ffe27a" strokeWidth={10 * s} opacity={halo}
        style={{ filter: "drop-shadow(0 0 12px #fff3b0)" }} />}
    </g>
  );
};
export const Defs = () => (
  <defs>
    <radialGradient id="angelGlow"><stop offset="0" stopColor="#fff8d6" stopOpacity={0.9} /><stop offset="0.5" stopColor="#ffe9a8" stopOpacity={0.35} /><stop offset="1" stopColor="#ffe9a8" stopOpacity={0} /></radialGradient>
    <radialGradient id="soft"><stop offset="0" stopColor="#fff" stopOpacity={0.8} /><stop offset="1" stopColor="#fff" stopOpacity={0} /></radialGradient>
    <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff6d0" stopOpacity={0.9} /><stop offset="1" stopColor="#fff6d0" stopOpacity={0} /></linearGradient>
  </defs>
);

// ---------- set pieces ----------
export const Feathers: React.FC<{ n?: number; speed?: number; o?: number }> = ({ n = 16, speed = 1, o = 0.9 }) => {
  const f = useCurrentFrame();
  return <g>{Array.from({ length: n }).map((_, i) => {
    const y = ((f * (2 + (i % 3)) * speed + i * 211) % (H + 300)) - 150;
    const x = ((i * 263) % W) + Math.sin(f / 18 + i) * 70;
    return <g key={i} transform={`translate(${x},${y}) rotate(${Math.sin(f / 14 + i) * 50 + i * 30}) scale(${0.6 + (i % 4) * 0.2})`} opacity={o}>
      <path d="M0,-40 C22,-20 22,20 0,40 C-22,20 -22,-20 0,-40 Z" fill="#fff" /><line x1={0} y1={-40} x2={0} y2={52} stroke="#d6def0" strokeWidth={3} />
    </g>;
  })}</g>;
};
export const Rain: React.FC<{ n?: number; o?: number }> = ({ n = 70, o = 0.5 }) => {
  const f = useCurrentFrame();
  return <g opacity={o}>{Array.from({ length: n }).map((_, i) => {
    const y = ((f * 48 + i * 397) % (H + 200)) - 100, x = (i * 151 + f * 6) % (W + 100) - 50;
    return <line key={i} x1={x} y1={y} x2={x - 10} y2={y + 60} stroke="#cfd8f0" strokeWidth={3} />;
  })}{Array.from({ length: 14 }).map((_, i) => { const t = ((f + i * 7) % 18) / 18; return <ellipse key={`s${i}`} cx={(i * 211) % W} cy={1760 + ((i * 53) % 140)} rx={8 + t * 34} ry={2 + t * 8} fill="none" stroke="#cfd8f0" strokeWidth={2.5} opacity={1 - t} />; })}</g>;
};
export const Sky: React.FC<{ mode?: "day" | "gold" | "night" }> = ({ mode = "day" }) => {
  const f = useCurrentFrame();
  return <g><Sky0 mode={mode} />{mode !== "night" && Array.from({ length: 7 }).map((_, i) => {
    const x = ((i * 173 + f * (2 + (i % 3))) % (W + 200)) - 100, y = 340 + ((i * 97) % 320) + Math.sin(f / 9 + i) * 10, w = Math.sin(f / 4 + i * 2) * 10;
    return <path key={i} d={`M${x - 22},${y + w} Q${x - 10},${y - 8} ${x},${y} Q${x + 10},${y - 8} ${x + 22},${y + w}`} stroke={mode === "gold" ? "#6a4a5a" : "#3a4a6a"} strokeWidth={4} fill="none" strokeLinecap="round" />;
  })}</g>;
};
export const City: React.FC<{ c?: string; win?: string; y?: number }> = ({ c = "#1c1f3a", win = "#ffd98a", y = 1300 }) => {
  const f = useCurrentFrame();
  const B = [[0, 380, 170], [160, 520, 150], [300, 300, 140], [430, 620, 180], [600, 420, 150], [740, 560, 170], [900, 360, 190]];
  return <g>
    {/* far skyline, hazy */}
    <g opacity={0.45}>{Array.from({ length: 12 }).map((_, i) => { const h = 300 + ((i * 137) % 380), x = i * 95 - 20; return <g key={i}><rect x={x} y={y - h - 120} width={90} height={h + 800} fill={c} />{i % 3 === 0 && <line x1={x + 45} y1={y - h - 120} x2={x + 45} y2={y - h - 200} stroke={c} strokeWidth={5} />}{i % 3 === 0 && <circle cx={x + 45} cy={y - h - 200} r={6} fill="#ff5a6a" opacity={0.5 + 0.5 * Math.sin(f / 8 + i)} />}</g>; })}</g>
    {B.map(([x, h, w], i) => (
      <g key={i}><rect x={x} y={y - h} width={w} height={h + 700} fill={c} />
        <rect x={x - 6} y={y - h - 14} width={w + 12} height={16} fill={c} />
        {i % 2 === 0 ? <g><rect x={x + w * 0.6} y={y - h - 70} width={40} height={56} rx={6} fill={c} /><line x1={x + w * 0.6 + 6} y1={y - h - 14} x2={x + w * 0.6 + 6} y2={y - h - 70} stroke={c} strokeWidth={6} /></g>
          : <g><line x1={x + 30} y1={y - h} x2={x + 30} y2={y - h - 90} stroke={c} strokeWidth={4} /><line x1={x + 14} y1={y - h - 60} x2={x + 46} y2={y - h - 60} stroke={c} strokeWidth={4} /></g>}
        {Array.from({ length: Math.floor(h / 70) * 3 }).map((_, k) => { const on = (k * 7 + i) % 5 === 0 || (k * 3 + i) % 7 === 0; return <g key={k}><rect x={x + 22 + (k % 3) * 44} y={y - h + 30 + Math.floor(k / 3) * 70} width={22} height={30} fill={win} opacity={on ? 0.9 : 0.12} />{on && <rect x={x + 22 + (k % 3) * 44} y={y - h + 52 + Math.floor(k / 3) * 70} width={22} height={8} fill="#000" opacity={0.25} />}</g>; })}
        {i === 1 && <g><rect x={x + 20} y={y - h + 150} width={110} height={46} rx={10} fill="none" stroke="#ff6fa8" strokeWidth={5} opacity={0.6 + 0.4 * Math.sin(f / 5)} /><circle cx={x + 75} cy={y - h + 173} r={10} fill="#ff6fa8" opacity={0.6 + 0.4 * Math.sin(f / 5)} /></g>}
        {i === 5 && <rect x={x + 26} y={y - h + 220} width={36} height={120} rx={8} fill="none" stroke="#6fe0ff" strokeWidth={5} opacity={0.6 + 0.4 * Math.sin(f / 7 + 1)} />}
      </g>
    ))}
  </g>;
};
export const Stars: React.FC<{ n?: number; moon?: boolean }> = ({ n = 90, moon = true }) => {
  const f = useCurrentFrame();
  return <g>{moon && <g><circle cx={830} cy={330} r={190} fill="#fff6d8" opacity={0.08} /><circle cx={830} cy={330} r={120} fill="#fff6d8" opacity={0.12} /><circle cx={830} cy={330} r={72} fill="#fff4cf" /><circle cx={806} cy={316} r={12} fill="#e8dcae" /><circle cx={848} cy={350} r={8} fill="#e8dcae" /></g>}{Array.from({ length: n }).map((_, i) => <circle key={i} cx={(i * 263) % W} cy={(i * 419) % 1300} r={1.5 + (i % 3)} fill="#fff" opacity={0.3 + 0.6 * Math.abs(Math.sin(f / 12 + i))} />)}</g>;
};
export const Night: React.FC<{ top?: string; bot?: string }> = ({ top = "#0b0f2a", bot = "#3a2a5a" }) => (
  <g><defs><linearGradient id={`n${top}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset="1" stopColor={bot} /></linearGradient></defs><rect width={W} height={H} fill={`url(#n${top})`} /></g>
);
export const Heart: React.FC<{ x: number; y: number; s: number; c?: string; o?: number }> = ({ x, y, s, c = "#ff4d7d", o = 1 }) => (
  <path transform={`translate(${x},${y}) scale(${s})`} d={HeartP} fill={c} opacity={o} />
);
export const Ground: React.FC<{ c: string; y?: number }> = ({ c, y = 1700 }) => <g><rect y={y} width={W} height={H - y} fill={c} /><rect y={y} width={W} height={14} fill="#fff" opacity={0.12} />
  {Array.from({ length: 9 }).map((_, i) => <line key={i} x1={i * 135} y1={y + 14} x2={i * 135 - 60} y2={H} stroke="#000" strokeOpacity={0.18} strokeWidth={3} />)}
  {[y + 90, y + 200].map((yy, i) => <line key={i} x1={0} y1={yy} x2={W} y2={yy} stroke="#000" strokeOpacity={0.14} strokeWidth={3} />)}
  <ellipse cx={240} cy={y + 150} rx={150} ry={22} fill="#fff" opacity={0.1} /><ellipse cx={860} cy={y + 110} rx={110} ry={16} fill="#fff" opacity={0.08} /></g>;

// ---------- props & motion helpers ----------
export const Umbrella: React.FC<{ c?: string }> = ({ c = "#ff6b8f" }) => (
  // pole slants back over the couple so the canopy covers both heads
  <g><line x1={0} y1={0} x2={-130} y2={-200} stroke="#5a4a3a" strokeWidth={8} />
    <g transform="translate(-130,90)"><path d="M-220,-290 Q0,-470 220,-290 Q165,-312 110,-290 Q55,-312 0,-290 Q-55,-312 -110,-290 Q-165,-312 -220,-290 Z" fill={c} />
    <path d="M0,-440 L0,-290" stroke="#fff" strokeOpacity={0.4} strokeWidth={6} /></g></g>
);
export const Balloons = () => {
  const f = useCurrentFrame();
  return <g>{[["#ff4d7d", -60, -380], ["#ffd166", 20, -430], ["#8ecae6", 80, -360], ["#c77dff", -10, -330]].map(([c, x, y], i) => {
    const bx = (x as number) + Math.sin(f / 12 + i) * 12;
    return <g key={i}><path d={`M0,0 Q${bx / 2},${(y as number) / 2} ${bx},${(y as number) + 50}`} stroke="#fff" strokeWidth={2} fill="none" /><ellipse cx={bx} cy={y as number} rx={46} ry={56} fill={c as string} /><ellipse cx={bx - 14} cy={(y as number) - 18} rx={10} ry={16} fill="#fff" opacity={0.5} /></g>;
  })}</g>;
};
const IceCream = () => (
  <g transform="translate(0,-20)"><path d="M-24,0 L24,0 L0,70 Z" fill="#e0a35a" /><circle cy={-14} r={28} fill="#ffb3c6" /><circle cx={-12} cy={-40} r={22} fill="#fff2b3" /><circle cx={6} cy={-58} r={10} fill="#e8402e" /></g>
);
export const Rose = () => <g transform="translate(0,-10)"><line y1={0} y2={-90} stroke="#3f8a4a" strokeWidth={6} /><circle cy={-100} r={22} fill="#e8203f" /><circle cx={-6} cy={-104} r={10} fill="#ff4d6d" /></g>;
export const Teddy = () => <g transform="translate(0,-60)"><circle cx={-30} cy={-56} r={18} fill="#a86a3a" /><circle cx={30} cy={-56} r={18} fill="#a86a3a" /><circle cy={-30} r={42} fill="#c68a52" /><ellipse cy={40} rx={50} ry={46} fill="#c68a52" /><ellipse cy={-18} rx={16} ry={12} fill="#f1d2a4" /><path transform="translate(0,40) scale(0.2)" d={HeartP} fill="#ff4d7d" /></g>;
// spin in place: squash on x through the turn, show the back while facing away
export const Spin: React.FC<{ x: number; t: number; front: React.ReactNode; back: React.ReactNode }> = ({ x, t, front, back }) => {
  const c = Math.cos(t * Math.PI * 2);
  return <g transform={`translate(${x},0) scale(${Math.max(0.12, Math.abs(c))},1) translate(${-x},0)`}>{c >= 0 ? front : back}</g>;
};
export const Hearts: React.FC<{ x: number; y: number; n?: number; spread?: number; at?: number }> = ({ x, y, n = 8, spread = 260, at = 0 }) => {
  const f = useCurrentFrame() - at;
  if (f < 0) return null;
  return <g>{Array.from({ length: n }).map((_, i) => {
    const p = ((f * 1.6 + i * (90 / n)) % 90) / 90;
    return <Heart key={i} x={x + Math.sin(i * 2.3) * spread * (0.3 + p) + Math.sin(f / 9 + i) * 20} y={y - p * 520} s={0.18 + (i % 3) * 0.08} c={["#ff8fab", "#ff4d7d", "#ffc2d1"][i % 3]} o={1 - p} />;
  })}</g>;
};
export const HIS = (step?: number, s = 1, x = 0, y = 0, dir: 1 | -1 = 1) => <ManSide x={x} y={y} s={s} dir={dir} step={step} outfit={HIM} />;
export const HERS = (step?: number, s = 1, x = 0, y = 0, dir: 1 | -1 = 1, hold?: React.ReactNode, o: Outfit = HER) => <WomanSide x={x} y={y} s={s} dir={dir} step={step} outfit={o} hold={hold} />;
export const Grass: React.FC<{ y: number; c?: string }> = ({ y, c = "#7cc35e" }) => {
  const f = useCurrentFrame();
  return <g><path d={`M0,${y - 60} Q270,${y - 160} 540,${y - 70} T1080,${y - 90} V${y + 40} H0 Z`} fill="#9ad27a" opacity={0.7} />
    {[[60, 0.9], [330, 0.7], [760, 1.0], [1020, 0.8]].map(([x, k], i) => <g key={i} transform={`translate(${x},${y - 10}) scale(${k})`}><circle cx={-50} r={60} fill="#5aa84a" /><circle cx={30} cy={-20} r={75} fill="#6bbf55" /><circle cx={90} r={55} fill="#5aa84a" /></g>)}
    <rect y={y} width={W} height={H - y} fill={c} /><rect y={y} width={W} height={H - y} fill="#000" opacity={0.0} />
    {Array.from({ length: 40 }).map((_, i) => { const x = (i * 97) % W, yy = y + 20 + ((i * 53) % (H - y - 20)); return <path key={`t${i}`} d={`M${x - 10},${yy} q4,-26 ${8 + Math.sin(f / 10 + i) * 4},-34 M${x},${yy} q2,-30 ${-6 + Math.sin(f / 10 + i) * 4},-40`} stroke="#4f9a3e" strokeWidth={4} fill="none" strokeLinecap="round" />; })}
    {Array.from({ length: 30 }).map((_, i) => { const x = (i * 137) % W, yy = y + 40 + ((i * 71) % (H - y - 40)), col = ["#ff8fab", "#fff", "#ffe08a", "#c77dff"][i % 4]; return <g key={i}><line x1={x} y1={yy} x2={x} y2={yy + 30} stroke="#4f9a3e" strokeWidth={4} />{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={x + Math.cos(a * Math.PI / 180) * 8} cy={yy + Math.sin(a * Math.PI / 180) * 8} r={7} fill={col} />)}<circle cx={x} cy={yy} r={5} fill="#ffcf3a" /></g>; })}</g>;
};
export const Sea: React.FC<{ y: number }> = ({ y }) => {
  const f = useCurrentFrame();
  return <g><rect y={y} width={W} height={300} fill="#5a7ac8" />{[0, 1, 2, 3].map((i) => <path key={i} d={`M${-100 + ((f * 2 + i * 300) % 300)},${y + 40 + i * 60} q60,-16 120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0`} stroke="#fff" strokeOpacity={0.4} strokeWidth={4} fill="none" />)}<rect y={y + 300} width={W} height={H} fill="#f3d6a4" /><path d={`M0,${y + 300} ${Array.from({ length: 12 }).map((_, i) => `Q${i * 90 + 45},${y + 318 + Math.sin(f / 10 + i) * 8} ${i * 90 + 90},${y + 300}`).join(" ")}`} stroke="#fff" strokeWidth={8} fill="none" opacity={0.8} />
    {Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={(i * 131) % W} cy={y + 340 + ((i * 59) % 330)} r={2.5} fill="#d8b47e" />)}
    {[[180, y + 480], [820, y + 560], [560, y + 620]].map(([x, yy], i) => <g key={`sh${i}`} transform={`translate(${x},${yy})`}><path d="M-16,0 Q0,-26 16,0 Z" fill="#ffd6e0" /><path d="M-10,0 L0,-18 M0,0 L0,-20 M10,0 L0,-18" stroke="#e8a0b0" strokeWidth={2} /></g>)}
    <g transform={`translate(980,${y + 360}) rotate(${Math.sin(f / 20) * 2})`}><path d="M0,0 Q-30,-300 -10,-520" stroke="#8a5a3a" strokeWidth={26} fill="none" />{[-150, -110, -60, -20, 30].map((a, i) => <path key={i} transform={`translate(-10,-520) rotate(${a + Math.sin(f / 15 + i) * 4})`} d="M0,0 Q90,-40 200,30 Q90,-10 0,0" fill="#3f8a4a" />)}</g></g>;
};
export const Room: React.FC<{ light?: number }> = ({ light = 1 }) => (
  <g><rect width={W} height={H} fill="#fbe6e0" /><rect x={560} y={260} width={420} height={560} rx={16} fill="#bfe3ff" /><rect x={560} y={260} width={420} height={560} rx={16} fill="none" stroke="#fff" strokeWidth={22} />
    <circle cx={880} cy={380} r={60} fill="#fff3b0" opacity={light} /><rect y={1500} width={W} height={420} fill="#e8c4b0" />
    <rect x={80} y={1250} width={520} height={260} rx={30} fill="#fff" /><rect x={80} y={1200} width={160} height={90} rx={30} fill="#ffd6e0" />
    {Array.from({ length: 6 }).map((_, i) => <circle key={i} cx={120 + i * 150} cy={180} r={10} fill="#ffd166" opacity={0.7} />)}
    <path d="M40,180 Q540,260 1040,180" stroke="#c9a07a" strokeWidth={3} fill="none" />
    {/* curtains */}<path d="M520,240 Q560,540 540,840 L600,840 Q590,540 600,240 Z" fill="#ffb3c6" /><path d="M1020,240 Q980,540 1000,840 L940,840 Q950,540 940,240 Z" fill="#ffb3c6" />
    {/* shelf with books */}<rect x={90} y={520} width={360} height={18} fill="#c9a07a" /><rect x={90} y={720} width={360} height={18} fill="#c9a07a" />
    {["#ff8fab", "#8ecae6", "#ffd166", "#c77dff", "#90d68a", "#ff8fab"].map((c, i) => <rect key={i} x={110 + i * 40} y={420 + (i % 2) * 14} width={32} height={100 - (i % 2) * 14} rx={4} fill={c} />)}
    <g transform="translate(400,470)"><rect x={-26} y={20} width={52} height={30} fill="#e07a5f" /><circle cy={0} r={28} fill="#6bbf55" /><circle cx={-20} cy={10} r={20} fill="#5aa84a" /></g>
    <rect x={120} y={630} width={100} height={90} rx={6} fill="#fff" /><Heart x={170} y={685} s={0.18} />
    <rect x={280} y={600} width={140} height={120} rx={8} fill="#fff" stroke="#e8c4b0" strokeWidth={8} /><circle cx={350} cy={650} r={26} fill="#ffd6e0" />
    {/* bed + blanket */}<rect x={80} y={1380} width={520} height={130} rx={20} fill="#f4c6d4" /><path d="M80,1380 Q340,1340 600,1390 L600,1450 L80,1450 Z" fill="#ff9ab8" opacity={0.6} />
    {/* night lamp */}<g transform="translate(760,1500)"><rect x={-60} y={-180} width={120} height={180} rx={10} fill="#c98a5a" /><rect x={-8} y={-280} width={16} height={100} fill="#8a5a3a" /><path d="M-60,-270 L60,-270 L40,-350 L-40,-350 Z" fill="#ffe9a8" /><circle cy={-300} r={110} fill="#fff3b0" opacity={0.18 * light} /></g>
    {/* rug */}<ellipse cx={600} cy={1720} rx={380} ry={80} fill="#ffd6e0" /><ellipse cx={600} cy={1720} rx={320} ry={58} fill="none" stroke="#fff" strokeWidth={6} strokeDasharray="14 12" />
    <rect y={1500} width={W} height={10} fill="#c9a07a" /></g>
);

// ======================= scenes (≈2.5s each; the camera goes wide / mid / close) =======================
// 1 "Và không thể tin được anh vẫn yêu em" — rain; he opens an umbrella over her
const C1 = () => {
  const f = useCurrentFrame();
  const open = ease(f, 6, 20, 0.05, 1, Easing.out(Easing.back(2)));
  return <g><Night top="#0a0d22" bot="#2a2d4a" /><City c="#14162c" y={1250} /><Ground c="#1d2034" y={1650} /><Rain o={0.6 - ease(f, 40, 100) * 0.3} />
    <Her x={400} y={1840} s={1.4} pose={{ head: -12, lA1: 30, lA2: -80 }} />
    <Man x={690} y={1850} s={1.45} outfit={HIM} pose={{ rA1: -172, rA2: 8, rHold: <g transform={`scale(${open},1)`}><Umbrella /></g>, lA1: 20, head: -8 }} />
    <Hearts x={540} y={1000} n={6} at={30} /><Feathers n={6} o={0.6} speed={0.6} /></g>;
};
// 2 close-up under the umbrella — she looks up and smiles, hearts rise
const C2 = () => {
  const f = useCurrentFrame();
  return <g><Night top="#1a1d3a" bot="#4a3a6a" /><Rain o={0.35} />
    <Man x={720} y={2500} s={2.7} outfit={HIM} pose={{ rA1: -172, rA2: 8, rHold: <Umbrella c="#ff8fab" />, head: -10 + Math.sin(f / 10) * 3 }} />
    <Her x={360} y={2480} s={2.6} pose={{ head: -14 + Math.sin(f / 8) * 4, bob: Math.sin(f / 6) * 6 }} smile={1} />
    <Hearts x={540} y={1300} n={10} at={10} /></g>;
};
// 3 wide street — two tiny figures walk under one umbrella, the rain stops
const C3 = () => {
  const f = useCurrentFrame();
  const x = -60 + f * 7;
  return <g><Night top="#2a2350" bot="#e89aa0" /><City c="#2a2550" win="#ffe9a8" y={1450} /><Ground c="#3a3050" y={1560} /><Rain o={0.4 * (1 - ease(f, 20, 60))} />
    <Stars n={30} />
    {HIS(f, 0.55, x + 90, 1600)}{HERS(f + 4, 0.52, x, 1600)}
    <g transform={`translate(${x + 60},${1600 - 330})`}><g transform="scale(0.55)"><Umbrella /></g></g></g>;
};
// 4 the gossiping crowd — he wraps his jacket on her and walks her away
const C4 = () => {
  const f = useCurrentFrame();
  const go = ease(f, 25, 70, 0, 1);
  const whisper = ["xì xào…", "nghe nói…", "?!"];
  return <g><Night top="#191a30" bot="#3a3550" /><Ground c="#26243a" y={1680} />
    {[[110, 1760, 1.0], [960, 1760, 1.0], [250, 1690, 0.8], [830, 1680, 0.8]].map(([x, y, s], i) => <g key={i} opacity={0.85}>{i % 2 ? <Woman x={x} y={y} s={s} outfit={SHADOW} pose={{ head: Math.sin(f / 5 + i) * 10 }} /> : <Man x={x} y={y} s={s} outfit={SHADOW} pose={{ head: Math.sin(f / 5 + i) * 10 }} />}</g>)}
    {whisper.map((w, i) => <g key={i} transform={`translate(${[220, 860, 540][i]},${[960, 900, 760][i] + Math.sin(f / 7 + i) * 8}) scale(${ease(f, i * 5, i * 5 + 10, 0, 1, Easing.out(Easing.back(2)))})`} opacity={1 - go}>
      <rect x={-110} y={-46} width={220} height={84} rx={42} fill="#4a4566" /><text y={14} textAnchor="middle" fontSize={44} fontFamily={HAND} fill="#d8d4ea">{w}</text></g>)}
    {go <= 0 ? <><Her x={460} y={1850} s={1.35} dark quiet pose={{ nod: 0.5 }} /><Man x={660} y={1860} s={1.4} outfit={HIM} pose={{ lA1: 80, lA2: 30 }} /></>
      : <>{HERS(f, 1.35, 460 - go * 700, 1850, -1)}{HIS(f + 5, 1.4, 620 - go * 700, 1860, -1)}</>}</g>;
};
// 5 close-up: he holds out a bouquet, she jumps for joy
const C5 = () => {
  const f = useCurrentFrame();
  const jump = Math.abs(Math.sin(f / 5)) * 40 * ease(f, 20, 30);
  return <g><Sky mode="gold" /><Rays x={540} y={900} c="#ffe9c2" o={0.5} />
    <Man x={760} y={2300} s={2.3} outfit={HIM} pose={{ lA1: 70, lA2: 50, rA1: -70, rA2: -20, rHold: <Bouquet />, head: -6 }} />
    <Her x={330} y={2300 - jump} s={2.2} pose={{ lA1: 150, lA2: 20, rA1: -150, rA2: -20 }} smile={1} />
    <Hearts x={540} y={1200} n={12} spread={380} at={20} /><Petals n={20} c={["#ffd6e0", "#ff8fab", "#fff"]} speed={0.8} /></g>;
};
// 6 morning — she wakes and stretches, his good-morning message pops up
const C6 = () => {
  const f = useCurrentFrame();
  const msg = ease(f, 30, 42, 0, 1, Easing.out(Easing.back(2)));
  return <g><Room /><Her x={360} y={1800} s={1.4} pose={{ lA1: 160 - Math.sin(f / 8) * 10, lA2: 10, rA1: -160 + Math.sin(f / 8) * 10, rA2: -10, lean: Math.sin(f / 10) * 3 }} smile={1} />
    <g transform={`translate(760,1050) scale(${msg})`}><rect x={-180} y={-280} width={300} height={500} rx={40} fill="#2a2a3a" /><rect x={-160} y={-240} width={260} height={400} rx={20} fill="#fff" />
      <rect x={-140} y={-200} width={210} height={70} rx={30} fill="#ff8fab" /><text x={-35} y={-155} textAnchor="middle" fontSize={34} fontFamily={HAND} fill="#fff">chào buổi sáng</text>
      <path transform="translate(-30,-30) scale(0.6)" d={HeartP} fill="#ff4d7d" /></g>
    <Hearts x={760} y={900} n={6} at={36} /></g>;
};
// 7 doorstep — he arrives with a stack of gifts; she spins with delight
const C7 = () => {
  const f = useCurrentFrame();
  return <g><rect width={W} height={H} fill="#f6e3d4" /><rect x={560} y={400} width={420} height={1300} fill="#a87c56" /><rect x={590} y={430} width={360} height={1270} fill="#fff4dc" /><rect y={1700} width={W} height={220} fill="#d9b48a" />
    {Array.from({ length: 8 }).map((_, i) => <line key={i} x1={i * 140} y1={1700} x2={i * 140 - 40} y2={H} stroke="#b8936a" strokeWidth={4} />)}
    <rect y={1640} width={W} height={60} fill="#fff" opacity={0.6} /><circle cx={900} cy={1100} r={14} fill="#e0b04a" />
    <g transform="translate(220,620)"><rect x={-110} y={-140} width={220} height={170} rx={8} fill="#fff" stroke="#c98a5a" strokeWidth={14} /><path d="M-90,10 L-30,-60 L20,0 L50,-30 L90,10 Z" fill="#8fd16a" /><circle cx={50} cy={-90} r={20} fill="#ffd166" /></g>
    <g transform="translate(120,1100)"><path d="M0,0 Q-30,-60 0,-120 Q30,-60 0,0" fill="#ffd166" opacity={0.9} /><circle cy={-60} r={90} fill="#ffe9a8" opacity={0.25} /><rect x={-10} y={0} width={20} height={30} fill="#8a5a3a" /></g>
    <g transform="translate(990,1700)"><path d="M-50,0 L-40,-110 L40,-110 L50,0 Z" fill="#e07a5f" /><path d="M0,-110 Q-80,-220 -60,-300 M0,-110 Q10,-260 20,-330 M0,-110 Q80,-200 90,-280" stroke="#4f9a3e" strokeWidth={10} fill="none" />{[[-60, -300], [20, -330], [90, -280], [-40, -220], [50, -230]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={34} ry={18} fill="#5aa84a" transform={`rotate(${i * 40},${x},${y})`} />)}</g>
    <rect x={600} y={1690} width={340} height={30} rx={8} fill="#c77dff" opacity={0.7} />
    <Man x={770} y={1860} s={1.35} outfit={HIM} pose={{ lA1: 40, lA2: -60, rA1: -40, rA2: 60, rHold: <g transform="translate(-60,-60)"><Gift c="#ff8fab" r="#fff" s={1} /><g transform="translate(0,-90)"><Gift c="#8ecae6" r="#ffd166" s={0.8} /></g><g transform="translate(0,-160)"><Gift c="#ffd166" r="#e8402e" s={0.6} /></g></g> }} />
    <Spin x={330} t={ease(f, 10, 50)} front={<Her x={330} y={1850} s={1.35} pose={{ lA1: 120, rA1: -120, lA2: 20, rA2: -20 }} smile={1} />} back={<Her x={330} y={1850} s={1.35} back pose={{ lA1: 120, rA1: -120 }} />} />
    <Sparkle n={10} /></g>;
};
export const Sparkle: React.FC<{ n?: number }> = ({ n = 8 }) => {
  const f = useCurrentFrame();
  return <g>{Array.from({ length: n }).map((_, i) => <Star key={i} x={(i * 197) % W} y={300 + ((i * 331) % 1200)} s={0.3 + 0.5 * Math.abs(Math.sin(f / 6 + i))} c="#fff6c2" />)}</g>;
};
// 8 wide park — they chase each other, laughing
const C8 = () => {
  const f = useCurrentFrame();
  return <g><Sky /><Grass y={1450} />{[[150, 1450], [900, 1430]].map(([x, y], i) => <g key={i} transform={`translate(${x},${y}) scale(1.1)`}><rect x={-18} y={-40} width={36} height={260} fill="#7a5a3a" /><circle cy={-140} r={150} fill="#7cc35e" /><circle cx={-80} cy={-60} r={100} fill="#5aa84a" /></g>)}
    {HERS(f * 1.6, 0.7, 100 + f * 9, 1650)}{HIS(f * 1.6 + 4, 0.74, -150 + f * 9, 1660)}
    <Hearts x={200 + f * 9} y={1300} n={5} spread={100} /></g>;
};
// 9 mid — he lifts and spins her round and round
const C9 = () => {
  const f = useCurrentFrame();
  const a = f / 12;
  const hx = 540 + Math.cos(a) * 160, back = Math.sin(a) < 0;
  return <g><Sky mode="gold" /><Rays x={540} y={1000} c="#ffe9c2" o={0.4} /><Grass y={1700} c="#8fd16a" />
    <Man x={540} y={1880} s={1.4} outfit={HIM} back={back} pose={{ lA1: 100, rA1: -100, lA2: 0, rA2: 0 }} />
    <g transform={`translate(${hx},${1340 + Math.sin(a * 2) * 20}) rotate(${Math.cos(a) * 60})`}><Woman x={0} y={300} s={1.0} outfit={HER} pose={{ lA1: 160, rA1: -160 }} smile={1} /></g>
    <Hearts x={540} y={1200} n={10} spread={360} /></g>;
};
// 10 ice-cream shop — he feeds her a spoonful, she giggles
const C10 = () => {
  const f = useCurrentFrame();
  const feed = (Math.sin(f / 10) + 1) / 2;
  return <g><rect width={W} height={H} fill="#fff4e8" />{Array.from({ length: 8 }).map((_, i) => <path key={i} d={`M${i * 140},300 L${i * 140 + 140},300 L${i * 140 + 140},420 Q${i * 140 + 70},470 ${i * 140},420 Z`} fill={i % 2 ? "#ff8fab" : "#fff"} />)}
    <rect y={420} width={W} height={1080} fill="#fff4e8" />{Array.from({ length: 12 }).map((_, i) => <line key={i} x1={i * 100} y1={480} x2={i * 100} y2={1500} stroke="#ffd6e0" strokeWidth={10} />)}
    <g transform="translate(540,640)"><rect x={-300} y={-110} width={600} height={260} rx={20} fill="#3a2a2a" stroke="#c98a5a" strokeWidth={12} />{["Vani", "Dâu", "Socola", "Matcha"].map((t, i) => <g key={i} transform={`translate(${-250 + (i % 2) * 300},${-40 + Math.floor(i / 2) * 100})`}><circle r={26} fill={["#fff4cf", "#ff8fab", "#8a5a3a", "#90d68a"][i]} /><text x={44} y={12} fontSize={38} fill="#fff" fontFamily="sans-serif">{t}</text></g>)}</g>
    {[[130, 1000], [950, 980]].map(([x, y], i) => <g key={i} transform={`translate(${x},${y})`}><circle r={70} fill="#fff" opacity={0.25} /><line y1={-400} y2={-70} stroke="#c98a5a" strokeWidth={4} /><path d="M-50,-70 L50,-70 L30,-20 L-30,-20 Z" fill="#ffd166" /></g>)}
    <rect y={1500} width={W} height={420} fill="#f4c6a0" />{Array.from({ length: 10 }).map((_, i) => <rect key={i} x={i * 120} y={1500 + (i % 2) * 60} width={60} height={60} fill="#fff" opacity={0.35} />)}
    <rect x={100} y={1240} width={880} height={160} rx={16} fill="#bfe3ff" opacity={0.5} stroke="#fff" strokeWidth={8} />{Array.from({ length: 6 }).map((_, i) => <g key={i} transform={`translate(${180 + i * 145},1340)`}><rect x={-55} y={-30} width={110} height={70} rx={10} fill="#fff" /><circle cy={-30} r={40} fill={["#ff8fab", "#fff4cf", "#8a5a3a", "#90d68a", "#c77dff", "#ffd166"][i]} /></g>)}
    <rect x={120} y={1380} width={840} height={60} rx={20} fill="#c98a5a" />
    <Man x={740} y={2150} s={1.9} outfit={HIM} pose={{ rA1: -80 - feed * 20, rA2: -40, rHold: <IceCream />, head: -8 }} />
    <Her x={360} y={2150} s={1.85} pose={{ head: 10 - feed * 6, bob: feed * 6 }} smile={1} /><Hearts x={540} y={900} n={6} /></g>;
};
// 11 close-up — her heart thumps with every beat, eyes sparkle
const C11 = () => {
  const beat = useBeat();
  const f = useCurrentFrame();
  return <g><Night top="#ffb3c6" bot="#ffe9f0" /><Sparkle n={14} />
    <Her x={540} y={2900} s={3.4} pose={{ head: Math.sin(f / 10) * 6, lA1: 30, lA2: -140, rA1: -30, rA2: 140 }} smile={1} />
    <Heart x={540} y={1650} s={1.2 + beat * 0.5} c="#ff4d7d" /><circle cx={540} cy={1640} r={160 + beat * 80} fill="none" stroke="#fff" strokeWidth={6} opacity={beat} /></g>;
};
// 12 wide — a Ferris wheel at dusk, their cabin at the top
const C12 = () => {
  const f = useCurrentFrame();
  const a = f / 60;
  return <g><Sky mode="gold" /><City c="#5a4a7a" win="#ffe9a8" y={1600} />
    <g transform="translate(540,900)"><g transform={`rotate(${a * 30})`}>{Array.from({ length: 10 }).map((_, i) => <line key={i} x1={0} y1={0} x2={Math.cos((i / 10) * Math.PI * 2) * 420} y2={Math.sin((i / 10) * Math.PI * 2) * 420} stroke="#fff" strokeWidth={6} />)}<circle r={420} fill="none" stroke="#fff" strokeWidth={12} /></g>
      {Array.from({ length: 10 }).map((_, i) => { const t = (i / 10) * Math.PI * 2 + (a * 30 * Math.PI) / 180; const x = Math.cos(t) * 420, y = Math.sin(t) * 420; return <g key={i} transform={`translate(${x},${y})`}><rect x={-40} y={0} width={80} height={70} rx={14} fill={["#ff8fab", "#8ecae6", "#ffd166", "#c77dff"][i % 4]} />{i === 7 && <Heart x={0} y={-30} s={0.3} />}</g>; })}
      <path d="M-60,700 L0,0 L60,700" stroke="#fff" strokeWidth={14} fill="none" /></g>
    <Hearts x={540} y={700} n={6} /></g>;
};
// 13 beach sunset — he gives her a piggyback along the shore
const C13 = () => {
  const f = useCurrentFrame();
  const x = 120 + f * 5;
  return <g><Sky mode="gold" /><circle cx={540} cy={1200} r={220} fill="#ffcf7a" /><Sea y={1250} />
    <g transform={`translate(${x},1700)`}>
      {/* piggyback: she rides on his back, arms around his shoulders */}
      <g transform="translate(-45,-300) rotate(-10)"><Woman x={0} y={0} s={0.78} outfit={HER} pose={{ lA1: -70, rA1: 70, lA2: -40, rA2: 40, head: 10 + Math.sin(f / 8) * 5 }} smile={1} /></g>
      <ManSide x={0} y={0} s={1.0} step={f} outfit={HIM} />
    </g>
    <Hearts x={x} y={1100} n={5} spread={120} /></g>;
};
// 14 clouds roll in — she clings to his arm, worried
const C14 = () => {
  const f = useCurrentFrame();
  return <g><Sky mode="gold" /><rect width={W} height={H} fill="#2a2d4a" opacity={ease(f, 0, 70) * 0.7} />{[0, 1, 2].map((i) => <Cloud key={i} x={-300 + i * 420 + f * 3} y={260 + i * 120} s={2.3} c="#5a5f80" sh="#3a3e5a" />)}
    <Man x={700} y={2250} s={2.1} outfit={HIM} pose={{ lA1: 30, head: -10 }} />
    <Her x={430} y={2250} s={2.0} pose={{ rA1: -40, rA2: -70, head: 14, nod: 0.2 + Math.sin(f / 10) * 0.05 }} /></g>;
};
// 15 he dissolves into light and feathers
const C15 = () => {
  const f = useCurrentFrame();
  const gone = ease(f, 10, 70);
  return <g><Night top="#10122a" bot="#2e2850" /><Stars n={60} /><Ground c="#22203a" y={1700} />
    <Angel x={680} y={1870} s={1.45} opacity={1 - gone} glow={gone * 0.6} />
    {Array.from({ length: 40 }).map((_, i) => { const p = Math.max(0, gone * 1.6 - (i % 10) * 0.06); return <circle key={i} cx={620 + ((i * 37) % 130) + Math.sin(i + f / 10) * p * 80} cy={1500 - ((i * 53) % 700) - p * 600} r={6} fill="#fff6c2" opacity={p > 0 ? 1 - Math.min(1, p) * 0.9 : 0} />; })}
    <Her x={360} y={1860} s={1.4} pose={{ rA1: -100 - gone * 30, rA2: -10, lean: -gone * 4 }} /></g>;
};
// 16 she runs through the night streets searching for him
const C16 = () => {
  const f = useCurrentFrame();
  return <g><Night top="#0b0f2a" bot="#2a2450" /><g transform={`translate(${-f * 6},0)`}><City c="#14162c" y={1450} /><g transform="translate(1080,0)"><City c="#14162c" y={1450} /></g></g><Ground c="#1d2034" y={1600} />
    {HERS(f * 2, 1.0, 540, 1820)}<Rain o={0.3} /></g>;
};
// 17 memories flutter by
const C17 = () => (
  <g><Night top="#1a1838" bot="#4a3a6a" /><Stars n={40} />
    <Memo x={300} y={600} r={-8} at={0} c="#bfe0f5" /><Memo x={790} y={520} r={7} at={6} c="#ffe0b8" /><Memo x={560} y={1080} r={-3} at={12} c="#d8f0c8" />
    <Her x={540} y={1900} s={1.2} back pose={{ nod: 0.4, head: Math.sin(useCurrentFrame() / 12) * 6 }} quiet /></g>
);
// 18 surprise! he's behind her with balloons — she turns and leaps into a hug
const C18 = () => {
  const f = useCurrentFrame();
  const turn = ease(f, 10, 26);
  const hug = ease(f, 34, 48);
  return <g><Night top="#2a2350" bot="#ff9ab0" /><Sparkle n={12} /><Ground c="#4a3d5a" y={1720} />
    <Man x={700 - hug * 80} y={1880} s={1.45} outfit={HIM} pose={{ rA1: -150 + hug * 40, rA2: 0, rHold: <Balloons />, lA1: 30 + hug * 70, lA2: 40 * hug }} />
    <Spin x={400 + hug * 130} t={turn * 0.5} front={<Her x={400 + hug * 130} y={1870 - Math.sin(hug * Math.PI) * 120} s={1.4} back pose={{}} quiet />}
      back={<Her x={400 + hug * 130} y={1870 - Math.sin(hug * Math.PI) * 120} s={1.4} pose={{ lA1: 120 * hug, rA1: -120 * hug }} smile={1} />} />
    <Hearts x={560} y={1100} n={12} spread={300} at={40} /></g>;
};
// 19 rooftop at night — slow dance, swaying together
const C19 = () => {
  const f = useCurrentFrame();
  const sw = Math.sin(f / 14);
  return <g><Night top="#090b20" bot="#3a2a5a" /><Stars n={100} /><City c="#10122a" y={1500} /><rect y={1640} width={W} height={280} fill="#1c1a30" />
    <g transform="translate(110,1640)"><rect x={-70} y={-240} width={140} height={190} rx={20} fill="#2e2a48" /><path d="M-70,-240 Q0,-290 70,-240" fill="#3a3658" /><rect x={-60} y={-50} width={14} height={50} fill="#2e2a48" /><rect x={46} y={-50} width={14} height={50} fill="#2e2a48" /></g>
    <rect y={1600} width={W} height={10} fill="#4a4670" />{Array.from({ length: 18 }).map((_, i) => <rect key={i} x={i * 64} y={1600} width={8} height={60} fill="#4a4670" />)}
    {[880, 990].map((x, i) => <g key={i} transform={`translate(${x},1760)`}><path d="M-40,0 L-30,-70 L30,-70 L40,0 Z" fill="#7a4a5a" /><circle cy={-100} r={44} fill="#3a6a4a" /><circle cx={-16} cy={-110} r={8} fill="#ff8fab" /><circle cx={14} cy={-90} r={8} fill="#ffd166" /></g>)}
    {Array.from({ length: 12 }).map((_, i) => <circle key={i} cx={60 + i * 90} cy={1560 + Math.sin(i) * 20} r={10} fill="#ffe9a8" opacity={0.6 + 0.4 * Math.sin(f / 6 + i)} />)}
    <g transform={`rotate(${sw * 4},540,1880)`}>
      <Man x={620} y={1880} s={1.45} outfit={HIM} pose={{ lA1: 70, lA2: 60, rA1: -40, rA2: -20 }} />
      <Her x={450} y={1880} s={1.4} pose={{ rA1: -110, rA2: -30, lA1: 20, head: 10 }} smile={1} />
    </g></g>;
};
// 20 wide rooftop — two tiny dancers under a sky that starts to glow
const C20 = () => {
  const f = useCurrentFrame();
  const g = ease(f, 0, 75);
  return <g><Night top="#090b20" bot="#2a2450" /><Stars n={120} /><circle cx={540} cy={-100} r={400 + g * 600} fill="url(#angelGlow)" opacity={g} />
    <City c="#10122a" y={1700} /><rect x={300} y={1520} width={480} height={30} fill="#3a3658" /><rect x={300} y={1470} width={480} height={6} fill="#4a4670" />{Array.from({ length: 13 }).map((_, i) => <rect key={i} x={300 + i * 39} y={1470} width={4} height={50} fill="#4a4670" />)}{Array.from({ length: 9 }).map((_, i) => <circle key={`l${i}`} cx={320 + i * 55} cy={1450 + Math.sin(i) * 8} r={5} fill="#ffe9a8" opacity={0.6 + 0.4 * Math.sin(f / 6 + i)} />)}
    <g transform={`rotate(${Math.sin(f / 14) * 5},540,1520)`}><Man x={560} y={1520} s={0.45} outfit={HIM} /><Woman x={510} y={1520} s={0.43} outfit={HER} /></g></g>;
};
// 21 build — she looks up into the beam, light pours down, flash
const C21 = () => {
  const f = useCurrentFrame();
  const d = useVideoConfig().durationInFrames;
  const b = ease(f, 0, d - T, 0, 1, Easing.in(Easing.quad));
  const beat = useBeat();
  return <g><Night top="#090b20" bot="#2a2450" /><Stars n={80} />
    <path d={`M${540 - 30 - b * 260},0 L${540 + 30 + b * 260},0 L${540 + 380 * b},1900 L${540 - 380 * b},1900 Z`} fill="url(#beam)" opacity={b * (0.6 + beat * 0.4)} />
    <Her x={540} y={2500} s={2.6} pose={{ head: -16 * b, lA1: 150 * b, rA1: -150 * b }} quiet />
    <Feathers n={Math.round(4 + b * 20)} o={b} speed={0.6 + b} /><rect width={W} height={H} fill="#fff" opacity={ease(f, d - 22, d - T, 0, 0.95)} /></g>;
};
// 22 DROP — the angel descends, wings blaze open, title slams
const C22 = () => {
  const f = useCurrentFrame();
  const beat = useBeat();
  const down = ease(f, 0, 30, -600, 0, Easing.out(Easing.cubic));
  const open = ease(f, 6, 40, 0, 1, Easing.out(Easing.back(1.4)));
  const slam = ease(f, 40, 52, 0, 1, Easing.out(Easing.back(2.2)));
  return <g><Night top="#1a1648" bot="#f6b78a" /><Rays x={540} y={760} c="#fff1c2" o={0.5 + beat * 0.2} />
    {[0, 1, 2].map((i) => <Cloud key={i} x={180 + i * 360} y={1550 + (i % 2) * 60} s={2} c="#fff4e6" sh="#f3c6a8" />)}
    <Angel x={540} y={1650 + down} s={1.45} wings={open} halo={open} glow={0.8 + beat * 0.2} pose={{ lA1: 40 * open, rA1: -40 * open, lA2: -20, rA2: 20 }} />
    <Feathers n={26} speed={1.4} />
    <g transform={`translate(540,400) scale(${slam}) rotate(${(1 - slam) * -10}) translate(-540,0)`} opacity={slam}>
      <Title text="THIÊN THẦN" y={0} s={1.05} c="#fff8d6" stroke="#7a4ab0" /><Title text="GIÁNG TRẦN" y={130} s={1.05} c="#fff8d6" stroke="#7a4ab0" />
    </g><rect width={W} height={H} fill="#fff" opacity={ease(f, 0, 12, 1, 0)} /></g>;
};
// 23 close-up — wings beat, halo glows, he reaches his hand out to us
const C23 = () => {
  const f = useCurrentFrame();
  const beat = useBeat();
  return <g><Night top="#3a2a7a" bot="#ffcf9a" /><Rays x={540} y={900} c="#fff1c2" o={0.6} />
    <Angel x={540} y={2700} s={2.9} wings={1} halo={1} glow={0.8 + beat * 0.2} pose={{ rA1: -100 + Math.sin(f / 8) * 10, rA2: -20, head: Math.sin(f / 12) * 4 }} />
    <Feathers n={20} speed={1.2} /></g>;
};
// 24 flying — he carries her across the sky
const C24 = () => {
  const f = useCurrentFrame();
  const x = ease(f, 0, 75, 1300, -250, Easing.inOut(Easing.sin));
  const y = 1300 - Math.sin(f / 12) * 40;
  return <g><Sky /><Rays x={900} y={200} o={0.4} />{[0, 1, 2, 3].map((i) => <Cloud key={i} x={((i * 400 + f * 14) % 1700) - 300} y={500 + i * 320} s={1.6} />)}
    <g transform={`translate(${x},${y}) rotate(-12)`}>
      <Angel x={0} y={0} s={0.9} wings={1} halo={1} glow={0.4} pose={{ lA1: 90, lA2: 30, rA1: -90, rA2: -30 }} />
      <g transform="translate(-10,-380) rotate(-80)"><Woman x={0} y={0} s={0.8} outfit={HER} pose={{ lA1: 150, rA1: -30 }} smile={1} /></g>
    </g><Feathers n={12} speed={1.5} /></g>;
};
// 25 above the clouds — they float and twirl hand in hand
const C25 = () => {
  const f = useCurrentFrame();
  const a = f / 22;
  return <g><Night top="#6a8ae8" bot="#ffe0f0" /><Sparkle n={16} />{[0, 1, 2, 3].map((i) => <Cloud key={i} x={i * 330 + 40} y={1700 + (i % 2) * 70} s={2.3} c="#fff" sh="#e0d8f5" />)}
    <g transform={`translate(540,${1150 + Math.sin(f / 15) * 30}) rotate(${Math.sin(a) * 18})`}>
      <Angel x={130} y={420} s={1.05} wings={1} halo={1} glow={0.5} pose={{ lA1: 60, lA2: 20 }} />
      <Woman x={-130} y={420} s={1.0} outfit={HER} pose={{ rA1: -60, rA2: -20, lA1: 120 }} smile={1} />
    </g><Hearts x={540} y={900} n={8} spread={300} /><Feathers n={10} speed={0.8} /></g>;
};
// 26 landing in a flower field — the shadow crowd bursts into petals
const C26 = () => {
  const f = useCurrentFrame();
  const burst = ease(f, 15, 45);
  return <g><Sky mode="gold" /><Grass y={1500} />
    {[[150, 1760, 0.9], [930, 1760, 0.9]].map(([x, y, s], i) => <g key={i} opacity={1 - burst} transform={`translate(${i ? burst * 300 : -burst * 300},0)`}><Man x={x} y={y} s={s} outfit={SHADOW} /></g>)}
    <circle cx={540} cy={1500} r={burst * 1100} fill="none" stroke="#fff6c2" strokeWidth={30} opacity={1 - burst} />
    <Angel x={640} y={1860} s={1.35} wings={1 - burst * 0.3} halo={1} glow={0.6} pose={{ lA1: 60 }} />
    <Her x={410} y={1860} s={1.3} pose={{ head: -8, rA1: -50 }} smile={1} /><Petals n={36} c={["#ff8fab", "#fff", "#ffd166"]} speed={1.2} /></g>;
};
// 27 close-up — he folds his wings around her
const C27 = () => {
  const f = useCurrentFrame();
  const wrap = ease(f, 0, 30, 1, 0.45, Easing.out(Easing.cubic));
  return <g><Night top="#2a1f5a" bot="#ffb38a" /><Rays x={540} y={1100} c="#fff1c2" o={0.5} />
    <Angel x={620} y={2500} s={2.5} wings={wrap} halo={1} glow={0.8} pose={{ lA1: 90, lA2: 40, head: 10 }} />
    <Her x={430} y={2480} s={2.35} pose={{ head: -12, rA1: -60, rA2: -40 }} smile={1} /><Hearts x={540} y={1100} n={8} /></g>;
};
// 28 wide flower field — she twirls in her dress, he crowns her with flowers
const C28 = () => {
  const f = useCurrentFrame();
  return <g><Sky /><Grass y={1350} />
    <Spin x={460} t={f / 45} front={<Her x={460} y={1700} s={0.9} pose={{ lA1: 110, rA1: -110 }} smile={1} />} back={<Her x={460} y={1700} s={0.9} back pose={{ lA1: 110, rA1: -110 }} />} />
    <g transform="translate(460,1140)">{Array.from({ length: 7 }).map((_, i) => <circle key={i} cx={-60 + i * 20} cy={Math.abs(i - 3) * 6} r={12} fill={["#ff8fab", "#fff", "#ffd166"][i % 3]} />)}</g>
    <Angel x={760} y={1720} s={0.95} wings={1} halo={1} glow={0.4} pose={{ rA1: -120, rA2: -20, rHold: <Rose /> }} /><Petals n={30} c={["#ff8fab", "#fff", "#ffd166"]} /></g>;
};
// 29 sunrise — he places a glowing heart in her hands; teddy and gifts at her feet
const C29 = () => {
  const f = useCurrentFrame();
  const give = ease(f, 10, 50, 0, 1, Easing.inOut(Easing.cubic));
  return <g><Sky mode="gold" /><Rays x={540} y={1150} c="#ffe08a" o={0.5} /><circle cx={540} cy={1250} r={260} fill="#ffd27a" opacity={0.8} />
    {[0, 1, 2].map((i) => <Cloud key={i} x={160 + i * 380} y={1500 + (i % 2) * 40} s={2.1} c="#fff4e6" sh="#f3c6a8" />)}
    <Angel x={680} y={1880} s={1.45} wings={1} halo={1} glow={0.6} pose={{ lA1: 70 - give * 20, lA2: 30, head: 8 }} />
    <Her x={400} y={1880} s={1.4} pose={{ rA1: -70, rA2: -40, head: -8 }} smile={1} />
    <g transform="translate(180,1900) scale(0.9)"><Teddy /></g><g transform="translate(900,1860)"><Gift c="#ff8fab" r="#fff" s={1.1} /></g>
    <g transform={`translate(${interpolate(give, [0, 1], [600, 540])},1370) scale(${0.45 + Math.sin(f / 8) * 0.04})`}><circle r={200} fill="url(#angelGlow)" /><path d={HeartP} fill="#ff4d7d" /></g>
    <Petals n={16} c={["#fff", "#ffe9c2", "#ffd6e0"]} speed={0.5} /></g>;
};
// 30 ending — both wave to us, wings wide, end card
const C30 = () => {
  const f = useCurrentFrame();
  const end = ease(f, 20, 36, 0, 1, Easing.out(Easing.back(2)));
  return <g><Night top="#ff9ab0" bot="#ffe9c2" /><Rays x={540} y={1100} c="#fff" o={0.4} />{[0, 1, 2].map((i) => <Cloud key={i} x={160 + i * 380} y={1600} s={2.2} />)}
    <Angel x={660} y={1880} s={1.35} wings={1} halo={1} glow={0.6} pose={{ rA1: -150, rA2: -20 + Math.sin(f / 4) * 25 }} />
    <Her x={400} y={1880} s={1.3} pose={{ lA1: 150, lA2: 20 - Math.sin(f / 4) * 25 }} smile={1} />
    <g opacity={end} transform={`translate(540,560) scale(${end}) translate(-540,0)`}><Title text="Thiên Thần" y={0} s={0.95} c="#fff8d6" stroke="#c8406a" /><Title text="Giáng Trần ♡" y={125} s={0.95} c="#fff8d6" stroke="#c8406a" /></g>
    <Hearts x={540} y={1300} n={14} spread={400} /></g>;
};

// ---- verse 1 (0 → 13.3s) ----
export const Bench: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}><rect x={-260} y={-300} width={520} height={40} rx={10} fill="#8a5a3a" /><rect x={-260} y={-190} width={520} height={46} rx={10} fill="#a8703f" />
    <rect x={-240} y={-150} width={30} height={150} fill="#5a3a26" /><rect x={210} y={-150} width={30} height={150} fill="#5a3a26" /></g>
);
export const Lamp: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g><rect x={x - 8} y={y - 900} width={16} height={900} fill="#2a2a3a" /><path d={`M${x - 50},${y - 900} L${x + 50},${y - 900} L${x + 30},${y - 950} L${x - 30},${y - 950} Z`} fill="#3a3a4a" />
    <path d={`M${x - 40},${y - 900} L${x + 40},${y - 900} L${x + 260},${y} L${x - 260},${y} Z`} fill="#ffe9a8" opacity={0.18} /><circle cx={x} cy={y - 905} r={22} fill="#fff3c2" /></g>
);
// N1 "Anh đã khâu lại những vết thương": close-up — he patches her cracked heart with little bandages
const N1 = () => {
  const f = useCurrentFrame();
  const spots: [number, number, number, number][] = [[-20, -60, 30, 14], [10, 10, -25, 40], [-5, 80, 20, 66]];
  const cur = spots.find(([, , , at]) => f < at + 14) ?? spots[2];
  const hand = ease(f, 0, 12, 900, 0, Easing.out(Easing.cubic));
  return <g><Night top="#12142e" bot="#3a3560" /><Rain o={0.35} />
    <Her x={540} y={2300} s={2.8} dark pose={{ nod: 0.35, head: Math.sin(f / 14) * 3 }} />
    <g transform="translate(540,1560)">
      <circle r={300} fill="url(#soft)" opacity={0.35} />
      <Heart x={0} y={0} s={2.4} c="#ff6b8f" />
      <path d="M-20,-100 L15,-40 L-20,20 L10,80 L0,140" fill="none" stroke="#5a1a2a" strokeWidth={10} strokeLinejoin="round" />
      {spots.map(([x, y, r, at], i) => { const p = ease(f, at, at + 10, 0, 1, Easing.out(Easing.back(2))); return <g key={i} transform={`translate(${x},${y}) rotate(${r}) scale(${p})`}><rect x={-80} y={-24} width={160} height={48} rx={20} fill="#ffe0cc" /><rect x={-26} y={-24} width={52} height={48} fill="#f6c6a8" /><circle cx={-50} r={4} fill="#e8a888" /><circle cx={50} r={4} fill="#e8a888" /></g>; })}
      <g transform={`translate(${cur[0] + 120 + hand},${cur[1] + 40})`}><rect x={0} y={-30} width={700} height={60} rx={30} fill="#f4f5fa" /><circle r={38} fill="#f1d2b4" /></g>
    </g></g>;
};
// N2 "không phải do anh tạo nên": wide — she sits alone on a bench under a street lamp; he walks in from the dark
const N2 = () => {
  const f = useCurrentFrame();
  const x = ease(f, 0, 90, -120, 470, Easing.out(Easing.quad));
  const walking = f < 90;
  return <g><Night top="#0a0d22" bot="#2a2d4a" /><City c="#14162c" y={1350} /><Ground c="#1d2034" y={1620} /><Lamp x={720} y={1640} /><Rain o={0.55} />
    <Woman x={720} y={1560} s={0.62} outfit={HER_DARK} pose={{ nod: 0.6 }} /><Bench x={720} y={1640} s={0.62} />
    {walking ? HIS(f, 0.66, x, 1660) : <Man x={x} y={1660} s={0.66} outfit={HIM} pose={{ head: 10 }} />}</g>;
};
// N3 "Anh đã đưa tay": mid — she looks up from the bench, he holds out his hand
const N3 = () => {
  const f = useCurrentFrame();
  const reach = ease(f, 6, 30);
  const up = ease(f, 20, 45);
  return <g><Night top="#14163a" bot="#4a3a6a" /><Lamp x={300} y={1900} /><Rain o={0.4} />
    <Her x={360} y={2090} s={1.55} dark quiet pose={{ nod: 0.6 - up * 0.6, head: -up * 14, rA1: -up * 40 }} /><Bench x={360} y={2030} s={1.4} />
    <Man x={790} y={1900} s={1.5} outfit={HIM} pose={{ lA1: 45 * reach, lA2: -15 * reach, head: 12 }} />
    <circle cx={530} cy={1400} r={60 + Math.sin(f / 5) * 8} fill="url(#soft)" opacity={reach} /></g>;
};
// N4 "giúp em từ từ đứng lên": he pulls her slowly to her feet; warm light spreads
const N4 = () => {
  const f = useCurrentFrame();
  const up = ease(f, 0, 60, 0, 1, Easing.inOut(Easing.cubic));
  const warm = ease(f, 20, 90);
  return <g><Night top="#2a2350" bot="#e8a0a0" /><rect width={W} height={H} fill="#ffcf9a" opacity={warm * 0.3} /><Rays x={540} y={900} c="#ffe9c2" o={warm * 0.5} /><Ground c="#4a3d5a" y={1720} />
    <Her x={400} y={1880 + (1 - up) * 230} s={1.45} pose={{ nod: 0.4 - up * 0.4, rA1: -70 - up * 10, rA2: -10, head: 8 * up }} smile={up} />
    <Bench x={400} y={2120} s={1.3} />
    <Man x={700} y={1890} s={1.5} outfit={HIM} pose={{ lA1: 70 - up * 10, lA2: 10, head: 6, lean: -up * 3 }} />
    <Feathers n={8} o={warm} speed={0.5} /></g>;
};

// memory polaroid (drawn): two little figures and a heart; cracks before the next cut
const Memo: React.FC<{ x: number; y: number; r: number; at: number; c: string }> = ({ x, y, r, at, c }) => {
  const f = useCurrentFrame();
  const pop = ease(f, at, at + 12, 0, 1, Easing.out(Easing.back(2)));
  return (
    <g transform={`translate(${x},${y + Math.sin(f / 15 + x) * 14}) rotate(${r + Math.sin(f / 20 + x) * 4}) scale(${pop})`}>
      <rect x={-180} y={-160} width={360} height={380} rx={8} fill="#fffdf6" /><rect x={-155} y={-135} width={310} height={260} fill={c} />
      <circle cx={-40} cy={-20} r={26} fill="#2a1a16" /><rect x={-62} y={6} width={44} height={110} rx={18} fill="#f4c6d4" />
      <circle cx={40} cy={-26} r={26} fill="#2a2420" /><rect x={18} y={0} width={44} height={116} rx={14} fill="#f4f5fa" />
      <Heart x={0} y={-80} s={0.28} />
    </g>
  );
};

type Sc = { C: React.FC; at: number; enter: Enter; zoom: [number, number] };
// cut points in composition seconds, on the song's phrases
const CUTS: [React.FC, number, Enter][] = [
  [N1, 0, "fade"], [N2, 3.5, "fade"], [N3, 7.2, "zoom"], [N4, 10.0, "cut"],
  [C1, 13.3, "flash"], [C2, 17.0, "zoom"], [C3, 18.9, "whip"], [C4, 21.2, "cut"], [C5, 23.7, "flash"],
  [C6, 26.1, "fade"], [C7, 28.7, "slide"], [C8, 31.2, "whip"], [C9, 33.5, "pop"], [C10, 35.9, "slide"], [C11, 38.1, "zoom"],
  [C12, 39.9, "fade"], [C13, 42.7, "slide"], [C14, 45.7, "fade"], [C15, 48.1, "cut"], [C16, 50.7, "whip"], [C17, 53.3, "zoom"], [C18, 56.1, "flash"],
  [C19, 58.8, "fade"], [C20, 62.3, "zoom"], [C21, 64.7, "cut"],
  [C22, 67.0, "cut"], [C23, 69.7, "zoom"], [C24, 72.2, "whip"], [C25, 74.7, "fade"], [C26, 77.3, "flash"], [C27, 79.7, "zoom"], [C28, 81.7, "whip"], [C29, 83.8, "fade"], [C30, 86.7, "pop"],
];
const SCENES: Sc[] = CUTS.map(([C, at, enter], i) => ({ C, at, enter, zoom: i % 2 ? [1, 1.06] : [1.06, 1] }));

// camera punch on every beat, harder in the chorus
const usePunch = () => {
  const t = useCurrentFrame() / FPS;
  let last = -9;
  for (const b of BEATS7) { if (b <= t) last = b; else break; }
  return 1 + (t > A(67) ? 0.02 : 0.008) * Math.exp(-(t - last) * 9);
};

const Hook7: React.FC = () => {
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
      <Audio src={staticFile("song7.mp3")} trimBefore={fr(START)}
        volume={(v) => interpolate(v, [0, 2, fr(A(END)) - 45, fr(A(END))], [0, 1, 1, 0], clamp)} />
    </AbsoluteFill>
  );
};

export const Hook7Composition = () => (
  <Composition id="ThienThanGiangTran" component={Hook7} durationInFrames={fr(A(END))} fps={FPS} width={W} height={H} />
);
