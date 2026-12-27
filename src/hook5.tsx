import React, { createContext, useContext } from "react";
import { AbsoluteFill, Audio, Composition, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Enter, Hearts, SceneWrap } from "./Composition";
import { BEATS5 } from "./beats5";
import { ENV5 } from "./env5";
import { Confetti, Gift, HeartP, Polaroid, Polish, Sparkles } from "./hook2";
import { Rain, Tear } from "./hook3";
import { Man, ManSide, Outfit, Turn, Woman, WomanSide, walk } from "./rig";

// "Exit Sign" — from the female verse (song 74.6s) to the end.
// Through-line: he lives for the stage; she is always second, so she walks toward the green EXIT sign.
const FPS = 30;
const W = 1080;
const H = 1920;
const T = 10;
const START = 74.6; // song time where the video begins
const END = 125; // video length (song ends ~199.5)
const GROUND = 1620;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const fr = (t: number) => Math.round(t * FPS);
const ease = (f: number, a: number, b: number, from = 0, to = 1, e = Easing.inOut(Easing.quad)) =>
  interpolate(f, [a, b], [from, to], { ...clamp, easing: e });

const HIM: Outfit = { jacket: "#2b2f3a", jacketShade: "#1c1f27", shirt: "#e9e6df", pants: "#1d2029", hairStyle: "fringe" };
const HER: Outfit = { dress: "#e9e2d6", hairF: "#2a1a14", hairFHi: "#6a4030", glam: true };
const GREEN = "#29d36a";

const Img: React.FC<{ name: string; blur?: number; grey?: number; flip?: boolean; dark?: number }> = ({ name, blur = 0, grey = 0, flip, dark = 0 }) => {
  const f = useCurrentFrame();
  const fl = [blur ? `blur(${blur}px)` : "", grey ? `grayscale(${grey})` : "", dark ? `brightness(${1 - dark})` : ""].join(" ").trim();
  return (
    <image href={staticFile(`${name}.jpg`)} width={W * 1.07} height={H * 1.07} preserveAspectRatio="xMidYMid slice"
      transform={`${flip ? `translate(${W},0) scale(-1,1) ` : ""}translate(${-Math.min(f, 240) * 0.25},${Math.sin(f / 45) * 10 - 10})`} style={fl ? { filter: fl } : undefined} />
  );
};

// ---------- set pieces ----------
const ExitSign: React.FC<{ x: number; y: number; s?: number; on?: number }> = ({ x, y, s = 1, on = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <circle r={260} fill={GREEN} opacity={0.22 * on} />
    <circle r={140} fill={GREEN} opacity={0.25 * on} />
    <rect x={-150} y={-55} width={300} height={110} rx={10} fill={on > 0.5 ? GREEN : "#1d3a28"} stroke="#0d2a17" strokeWidth={6} />
    <g fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={0.4 + 0.6 * on}>
      <circle cx={-98} cy={-28} r={9} fill="#fff" />
      <path d="M-108,-12 L-92,-12 L-86,8 L-72,22 M-92,-12 L-112,10 M-86,8 L-104,34 M-98,-8 L-122,-2" />
      <path d="M10,-30 L-36,-30 L-36,30 L10,30 M-36,0 L4,0" />
      <path d="M24,-30 L62,30 M62,-30 L24,30 M82,-30 L82,30 M100,-30 L140,-30 M120,-30 L120,30" />
    </g>
  </g>
);

// dark hallway with a door at the end and the exit sign above it
const Corridor: React.FC<{ open?: number; on?: number }> = ({ open = 0, on = 1 }) => (
  <g>
    <rect width={W} height={H} fill="#07090c" />
    <path d={`M0,0 L380,560 L380,1240 L0,${H} Z`} fill="#10151a" />
    <path d={`M${W},0 L700,560 L700,1240 L${W},${H} Z`} fill="#0d1216" />
    <path d={`M0,${H} L380,1240 L700,1240 L${W},${H} Z`} fill="#141a1e" />
    {[0, 1, 2, 3].map((i) => <line key={i} x1={0} y1={H - i * 120} x2={W} y2={H - i * 120} stroke="#1f2a2f" strokeWidth={3} transform={`translate(0,${-i * 40})`} opacity={0.5} />)}
    <path d={`M380,1240 L700,1240 L${W},${H} L0,${H} Z`} fill={GREEN} opacity={0.08 * on} />
    <rect x={430} y={760} width={220} height={480} fill="#1a2420" />
    <rect x={430} y={760} width={220} height={480} fill="#f3fff6" opacity={open} />
    <path d={`M430,760 L${430 + 220 * (1 - open * 0.8)},${760 + open * 30} L${430 + 220 * (1 - open * 0.8)},${1240 - open * 30} L430,1240 Z`} fill="#24352c" stroke="#0a120e" strokeWidth={4} />
    <path d={`M430,1240 L650,1240 L${650 + open * 700},${H} L${430 - open * 700},${H} Z`} fill="#eafff0" opacity={0.3 * open} />
    <ExitSign x={540} y={680} s={0.7} on={on} />
  </g>
);

// concert stage: dark, sweeping spotlights, crowd silhouettes with phone lights
const Stage: React.FC<{ crowd?: boolean; warm?: boolean; sweep?: number }> = ({ crowd = true, warm, sweep = 1 }) => {
  const f = useCurrentFrame();
  const c1 = warm ? "#ffd38a" : "#b9c8ff";
  return (
    <g>
      <defs>
        <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity={0.55} /><stop offset="1" stopColor="#fff" stopOpacity={0} /></linearGradient>
      </defs>
      <rect width={W} height={H} fill="#07060d" />
      <rect y={140} width={W} height={20} fill="#1c1c26" />
      {[0, 1, 2, 3, 4, 5].map((i) => <g key={i} transform={`translate(${90 + i * 180},150)`}><rect x={-18} y={0} width={36} height={30} fill="#2a2a36" /><circle cy={34} r={12} fill={i % 2 ? c1 : "#ff7bb0"} /></g>)}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path key={i} transform={`translate(${90 + i * 180},184) rotate(${Math.sin(f / 22 + i * 1.3) * 24 * sweep})`}
          d="M-14,0 L14,0 L260,1500 L-260,1500 Z" fill="url(#cone)" opacity={0.22} style={{ mixBlendMode: "screen" }} />
      ))}
      <ellipse cx={540} cy={1640} rx={560} ry={90} fill="#1a1824" />
      <ellipse cx={540} cy={1620} rx={260} ry={46} fill={c1} opacity={0.25} />
      {crowd && (
        <g>
          {Array.from({ length: 22 }).map((_, i) => {
            const x = (i * 53) % (W + 60) - 20;
            const bob = Math.abs(Math.sin(f / 7 + i)) * 14;
            return <g key={i} transform={`translate(${x},${1850 - bob - (i % 3) * 20})`}>
              <circle r={42} fill="#000" /><rect x={-50} y={30} width={100} height={120} rx={30} fill="#000" />
              {i % 3 === 0 && <g transform={`translate(${30},-80) rotate(${Math.sin(f / 9 + i) * 15})`}><rect x={-6} y={0} width={12} height={70} fill="#000" /><circle cy={-6} r={11} fill="#fff6c2" /><circle cy={-6} r={30} fill="#fff6c2" opacity={0.25} /></g>}
            </g>;
          })}
        </g>
      )}
    </g>
  );
};

const Mic = () => (
  <g transform="translate(0,-6)">
    <rect x={-7} y={0} width={14} height={60} rx={6} fill="#20222a" />
    <circle cy={-10} r={17} fill="#8a8e99" /><circle cy={-10} r={17} fill="none" stroke="#c6cad4" strokeWidth={3} />
  </g>
);
const Phone: React.FC<{ children?: React.ReactNode; s?: number }> = ({ children, s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-210} y={-420} width={420} height={840} rx={50} fill="#14151a" />
    <rect x={-190} y={-390} width={380} height={780} rx={30} fill="#fafafa" />
    <defs><clipPath id="scr"><rect x={-190} y={-390} width={380} height={780} rx={30} /></clipPath></defs>
    <g clipPath="url(#scr)">{children}</g>
    <rect x={-50} y={-404} width={100} height={12} rx={6} fill="#000" />
  </g>
);
const Car: React.FC<{ brake: number; spin: number }> = ({ brake, spin }) => (
  <g>
    <ellipse cx={0} cy={10} rx={300} ry={24} fill="#000" opacity={0.4} />
    <path d="M-290,-20 Q-290,-90 -220,-100 L-120,-110 Q-70,-190 40,-190 Q130,-190 190,-110 L270,-96 Q300,-90 300,-40 L300,-10 Q300,0 280,0 L-280,0 Q-290,0 -290,-20 Z" fill="#c8324a" />
    <path d="M-100,-112 Q-60,-174 30,-174 L30,-112 Z M50,-174 Q120,-172 166,-112 L50,-112 Z" fill="#9fc2dc" opacity={0.85} />
    {[-180, 180].map((x) => <g key={x} transform={`translate(${x},0) rotate(${spin})`}><circle r={52} fill="#111" /><circle r={24} fill="#888" /><rect x={-4} y={-24} width={8} height={48} fill="#555" /></g>)}
    <rect x={-296} y={-70} width={18} height={30} rx={4} fill={brake ? "#ff2a2a" : "#7a1a1a"} />
    <circle cx={-300} cy={-55} r={brake * 140} fill="#ff2a2a" opacity={0.3 * brake} />
    <rect x={284} y={-70} width={16} height={22} rx={4} fill="#fff2b0" />
    <path d="M300,-60 L900,-160 L900,60 Z" fill="#fff2b0" opacity={0.12} />
  </g>
);
const Flame: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {[0, 1, 2].map((i) => {
        const k = 1 - i * 0.28;
        const w = Math.sin(f / 3 + i) * 10;
        return <path key={i} d={`M${-90 * k},0 Q${-100 * k},${-120 * k} ${w},${-260 * k} Q${100 * k},${-120 * k} ${90 * k},0 Z`} fill={["#ff5a1f", "#ff9f1c", "#ffe066"][i]} />;
      })}
    </g>
  );
};
const Embers: React.FC<{ y?: number }> = ({ y = 1300 }) => {
  const f = useCurrentFrame();
  return <g>{Array.from({ length: 26 }).map((_, i) => <circle key={i} cx={(i * 97 + Math.sin(f / 8 + i) * 40) % W} cy={y - ((f * (4 + (i % 5)) + i * 70) % 1200)} r={3 + (i % 3)} fill={i % 2 ? "#ffb347" : "#ff6a3d"} opacity={0.8} />)}</g>;
};
const Notes: React.FC<{ n?: number; c?: string }> = ({ n = 10, c = "#fff" }) => {
  const f = useCurrentFrame();
  return (
    <g fill={c}>
      {Array.from({ length: n }).map((_, i) => {
        const y = 1500 - ((f * (3 + (i % 3)) + i * 160) % 1400);
        const x = (i * 211) % 960 + 60 + Math.sin(f / 15 + i) * 40;
        return <g key={i} transform={`translate(${x},${y}) rotate(${Math.sin(f / 10 + i) * 20}) scale(${0.8 + (i % 3) * 0.3})`} opacity={0.85}>
          <ellipse cx={0} cy={0} rx={16} ry={12} transform="rotate(-20)" /><rect x={12} y={-60} width={6} height={60} />{i % 2 ? <rect x={12} y={-60} width={34} height={8} /> : null}
        </g>;
      })}
    </g>
  );
};
const Clouds: React.FC<{ y?: number; c?: string }> = ({ y = 0, c = "#fff" }) => {
  const f = useCurrentFrame();
  return <g>{[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${((i * 380 + f * (1.5 + i * 0.5)) % (W + 500)) - 250},${y + 300 + i * 330})`} opacity={0.85}><ellipse rx={150} ry={50} fill={c} /><circle cx={-50} cy={-34} r={56} fill={c} /><circle cx={46} cy={-40} r={70} fill={c} /></g>)}</g>;
};
const Badge: React.FC<{ n: string; c: string; s?: number }> = ({ n, c, s = 1 }) => (
  <g transform={`scale(${s})`}>
    <circle r={70} fill={c} stroke="#fff" strokeWidth={8} />
    <text y={26} textAnchor="middle" fontSize={78} fontWeight={900} fill="#fff" fontFamily="Arial, sans-serif">{n}</text>
  </g>
);
const Podium: React.FC<{ x: number; h: number; c: string; n: string }> = ({ x, h, c, n }) => (
  <g>
    <rect x={x - 150} y={GROUND - h} width={300} height={h + 40} fill={c} />
    <rect x={x - 150} y={GROUND - h} width={300} height={20} fill="#fff" opacity={0.3} />
    <text x={x} y={GROUND - h / 2 + 50} textAnchor="middle" fontSize={140} fontWeight={900} fill="#fff" opacity={0.9} fontFamily="Arial, sans-serif">{n}</text>
  </g>
);
const Guitar: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-10} y={-260} width={20} height={200} fill="#5a3a22" />
    <rect x={-18} y={-290} width={36} height={40} rx={6} fill="#3a2414" />
    <circle cy={-40} r={70} fill="#c8803a" /><circle cy={40} r={90} fill="#c8803a" /><circle cy={-10} r={26} fill="#2a1a10" />
    <rect x={-30} y={70} width={60} height={12} fill="#3a2414" />
  </g>
);
const Waves: React.FC<{ x: number; y: number; dir?: 1 | -1; c?: string }> = ({ x, y, dir = 1, c = "#ff8fab" }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x},${y}) scale(${dir},1)`}>
      {[0, 1, 2, 3, 4].map((i) => {
        const p = ((f * 0.06 + i / 5) % 1);
        return <path key={i} d={`M${p * 420},-${60 + p * 90} Q${p * 420 + 60},0 ${p * 420},${60 + p * 90}`} fill="none" stroke={c} strokeWidth={14 - p * 8} strokeLinecap="round" opacity={1 - p} />;
      })}
    </g>
  );
};
const Bubble: React.FC<{ y: number; me: boolean; w?: number }> = ({ y, me, w = 230 }) => (
  <g transform={`translate(${me ? 170 - w : -170},${y})`}>
    <rect width={w} height={70} rx={34} fill={me ? "#3b82f6" : "#e7e7ec"} />
    <path transform={`translate(${me ? w - 52 : 20},35) scale(0.28)`} d={HeartP} fill={me ? "#fff" : "#ff4d7d"} />
    <rect x={me ? 22 : 64} y={28} width={w - 96} height={14} rx={7} fill={me ? "#bcd5ff" : "#c4c4cc"} />
  </g>
);

// ---------- live concert kit ----------
// scene start (video frame) so scenes can read the song's vocal level / beats at absolute time
const AtCtx = createContext(0);
const useAbs = () => useContext(AtCtx) + useCurrentFrame();
const useLvl = () => ENV5[Math.min(ENV5.length - 1, useAbs())] ?? 0;
const useBeatAge = () => {
  const t = useAbs() / FPS;
  let last = -9;
  for (const b of BEATS5) { if (b <= t) last = b; else break; }
  return t - last;
};

// the singer: mic at her mouth, mouth/head/free arm follow the real vocal level, dips on each beat
const Singer: React.FC<{ x: number; y: number; s: number; dress?: string }> = ({ x, y, s, dress }) => {
  const f = useCurrentFrame();
  const L = useLvl();
  const age = useBeatAge();
  return (
    <Woman x={x + Math.sin(f / 16) * 14} y={y} s={s} outfit={{ ...HER, ...(dress ? { dress } : {}) }} wind={1.4 + L * 1.4}
      // she has moved on: smiles between lines instead of hurting through them
      sing={L >= 0.22 ? L : undefined} smile={L < 0.22 ? 1 : undefined}
      pose={{
        head: -6 - L * 8 + Math.sin(f / 21) * 5,
        lean: Math.sin(f / 27) * 3 - L * 3,
        bob: 7 * Math.exp(-age * 7),
        rA1: 20, rA2: 160, rHold: <g transform="translate(-4,-34)"><Mic /></g>,
        lA1: 25 + L * 100 + Math.sin(f / 17) * 14, lA2: -20 - L * 45,
      }} />
  );
};

// LED wall: equalizer bars that jump with the voice
const LedWall: React.FC<{ hue: number }> = ({ hue }) => {
  const f = useCurrentFrame();
  const L = useLvl();
  return (
    <g>
      <rect x={60} y={230} width={960} height={900} fill="#0c0a18" />
      {Array.from({ length: 24 }).map((_, i) => {
        const h = 120 + (0.35 + 0.65 * L) * (0.5 + 0.5 * Math.sin(f / 4 + i * 0.7)) * 680 * (0.6 + 0.4 * Math.sin(i * 1.7));
        return <rect key={i} x={72 + i * 39.5} y={1120 - h} width={30} height={h} rx={6} fill={`hsl(${hue + i * 4},90%,${55 + L * 15}%)`} opacity={0.55} />;
      })}
      <rect x={60} y={230} width={960} height={900} fill="none" stroke="#2a2640" strokeWidth={10} />
      {Array.from({ length: 22 }).map((_, i) => <line key={i} x1={60} x2={1020} y1={250 + i * 40} y2={250 + i * 40} stroke="#000" strokeWidth={6} opacity={0.35} />)}
    </g>
  );
};

// sparkler fountains on the stage edge
const Pyro: React.FC<{ x: number; from: number }> = ({ x, from }) => {
  const f = useCurrentFrame() - from;
  if (f < 0) return null;
  return (
    <g>
      <circle cx={x} cy={1600} r={160} fill="#ffcf6a" opacity={0.25} />
      {Array.from({ length: 40 }).map((_, i) => {
        const g = (f + i * 3) % 30;
        const vx = Math.sin(i * 2.3) * 7, vy = -38 - (i % 5) * 4;
        const px = x + vx * g, py = 1600 + vy * g + 1.1 * g * g;
        return <line key={i} x1={px} y1={py} x2={px - vx * 1.5} y2={py - (vy + 2.2 * g) * 1.5} stroke={i % 3 ? "#ffe08a" : "#fff"} strokeWidth={5} strokeLinecap="round" opacity={1 - g / 30} />;
      })}
    </g>
  );
};

// crowd right in front of the lens (camera-space), lightsticks wave on the beat
const CrowdPOV: React.FC<{ c: string }> = ({ c }) => {
  const f = useCurrentFrame();
  const age = useBeatAge();
  return (
    <g>
      {Array.from({ length: 7 }).map((_, i) => {
        const x = 60 + i * 160;
        const sway = Math.sin(f / 8 + i) * 14 - 12 * Math.exp(-age * 6);
        return <g key={i} transform={`translate(${x},${1850 - (i % 2) * 50 + sway})`}>
          <circle r={110} fill="#05040a" /><rect x={-150} y={70} width={300} height={260} rx={90} fill="#05040a" />
          {i % 2 === 0 && <g transform={`translate(80,-150) rotate(${Math.sin(f / 7 + i) * 22})`}><rect x={-16} y={0} width={32} height={260} rx={14} fill="#05040a" /><rect x={-12} y={-130} width={24} height={130} rx={10} fill={c} /><rect x={-40} y={-150} width={80} height={170} rx={40} fill={c} opacity={0.25} /></g>}
        </g>;
      })}
    </g>
  );
};

type Shot = [number, number, number, number, boolean?]; // [from frame, zoom, focus x, focus y, crowd POV]
// one concert stage filmed with several camera shots that cut on the beat
const Concert: React.FC<{ shots: Shot[]; hue?: number; pyro?: number; confetti?: number; dress?: string }> = ({ shots, hue = 300, pyro, confetti, dress }) => {
  const f = useCurrentFrame();
  const L = useLvl();
  let k = 0;
  shots.forEach((sh, i) => { if (f >= sh[0]) k = i; });
  const [from, z, fx, fy, pov] = shots[k];
  const push = 1 + (f - from) * 0.0016;
  const beamC = `hsl(${hue},90%,75%)`;
  return (
    <g>
      <defs>
        <radialGradient id="haze"><stop offset="0" stopColor="#fff" stopOpacity={0.16} /><stop offset="1" stopColor="#fff" stopOpacity={0} /></radialGradient>
        <radialGradient id="flare"><stop offset="0" stopColor="#fff" stopOpacity={0.95} /><stop offset="0.25" stopColor={beamC} stopOpacity={0.5} /><stop offset="1" stopColor={beamC} stopOpacity={0} /></radialGradient>
        <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={beamC} stopOpacity={0.7} /><stop offset="1" stopColor={beamC} stopOpacity={0} /></linearGradient>
      </defs>
      <g transform={`translate(540,960) scale(${z * push}) translate(${-fx},${-fy})`}>
        <rect x={-600} y={-600} width={W + 1200} height={H + 1200} fill="#05040b" />
        <LedWall hue={hue} />
        {/* backlight flare behind her head */}
        <circle cx={540} cy={900} r={420 + L * 120} fill="url(#flare)" opacity={0.55 + L * 0.35} />
        <rect x={-200} y={896} width={1480} height={8} fill="#fff" opacity={0.25 + L * 0.4} />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <path key={i} transform={`translate(${60 + i * 160},120) rotate(${Math.sin(f / 18 + i * 1.1) * 28})`}
            d="M-10,0 L10,0 L220,1550 L-220,1550 Z" fill="url(#beam)" opacity={0.16 + L * 0.22} style={{ mixBlendMode: "screen" }} />
        ))}
        <rect x={-200} y={100} width={1480} height={26} fill="#1e1c28" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <circle key={i} cx={60 + i * 160} cy={124} r={16} fill={beamC} />)}
        <path d="M-200,1600 L1280,1600 L1280,2400 L-200,2400 Z" fill="#0e0c16" />
        <ellipse cx={540} cy={1610} rx={330} ry={60} fill={beamC} opacity={0.3 + L * 0.2} />
        <path d="M420,100 L660,100 L860,1620 L220,1620 Z" fill="#fff" opacity={0.08 + L * 0.06} />
        {pyro !== undefined && <><Pyro x={100} from={pyro} /><Pyro x={980} from={pyro} /></>}
        <Singer x={540} y={1610} s={1.15} dress={dress} />
        {[0, 1, 2].map((i) => <ellipse key={i} cx={((i * 400 + f * (2 + i)) % 1700) - 300} cy={1350 + i * 90} rx={520} ry={190} fill="url(#haze)" />)}
        {/* crowd heads at the stage lip */}
        {Array.from({ length: 16 }).map((_, i) => <circle key={i} cx={-60 + i * 80} cy={1780 + Math.abs(Math.sin(f / 7 + i)) * -16} r={46} fill="#000" />)}
      </g>
      {pov && <CrowdPOV c={beamC} />}
      {confetti !== undefined && <Confetti at={confetti} />}
      <Notes n={5} c={beamC} />
      {/* level-driven exposure pump */}
      <rect width={W} height={H} fill={beamC} opacity={L * 0.08} style={{ mixBlendMode: "screen" }} />
    </g>
  );
};

// ---------- the past (she has moved on: their story plays as a faded memory) ----------
const Past: React.FC<{ k?: number; children: React.ReactNode }> = ({ k = 1, children }) => (
  <g>
    <g style={{ filter: `grayscale(${0.75 * k}) sepia(${0.35 * k}) brightness(${1 - 0.12 * k})` }}>{children}</g>
    <g opacity={k}>
      <rect x={18} y={18} width={W - 36} height={H - 36} rx={40} fill="none" stroke="#000" strokeWidth={36} opacity={0.55} />
      <text x={70} y={H - 80} fontSize={46} fontWeight={700} fill="#f3e7cf" opacity={0.85} fontFamily="Georgia, serif" fontStyle="italic">ngày ấy…</text>
    </g>
  </g>
);
const PastC = (C: React.FC): React.FC => () => <Past><C /></Past>;
const Butterfly: React.FC<{ x: number; y: number; c: string; i: number }> = ({ x, y, c, i }) => {
  const f = useCurrentFrame();
  const fl = Math.abs(Math.sin(f / 2.5 + i));
  return (
    <g transform={`translate(${x + Math.sin(f / 20 + i) * 60},${y - f * 2 + Math.cos(f / 13 + i) * 30}) scale(1.7)`}>
      <ellipse rx={26 * fl + 4} ry={18} cx={-14 * fl} fill={c} opacity={0.9} /><ellipse rx={26 * fl + 4} ry={18} cx={14 * fl} fill={c} opacity={0.9} />
      <rect x={-2} y={-14} width={4} height={28} rx={2} fill="#333" />
    </g>
  );
};

// ---------- his career ----------
// headphones over the Man rig's head (head centre is 560 above the feet at s=1; assumes no head tilt)
const Headphones: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x},${y}) scale(${s}) translate(0,-560)`}>
    <path d="M-60,-6 Q-66,-124 0,-126 Q66,-124 60,-6" stroke="#f2f2f6" strokeWidth={14} fill="none" />
    <rect x={-82} y={-38} width={32} height={66} rx={14} fill="#f2f2f6" /><rect x={50} y={-38} width={32} height={66} rx={14} fill="#f2f2f6" />
    <rect x={-76} y={-20} width={8} height={30} rx={4} fill="#ff4d7d" />
  </g>
);
const StudioMic: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-6} y={0} width={12} height={700} fill="#2a2a33" />
    <rect x={-26} y={-90} width={52} height={110} rx={26} fill="#b8bcc8" /><rect x={-26} y={-40} width={52} height={10} fill="#7d828f" />
    <circle cx={-80} cy={-40} r={56} fill="#111" opacity={0.45} stroke="#333" strokeWidth={6} />
  </g>
);
const Trophy: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-50} y={-30} width={100} height={30} rx={4} fill="#5a3a22" />
    <rect x={-12} y={-90} width={24} height={60} fill="#e6b422" />
    <path d="M-70,-220 L70,-220 Q70,-100 0,-90 Q-70,-100 -70,-220 Z" fill="#ffd166" />
    <path d="M-70,-200 Q-120,-190 -90,-140 Q-80,-125 -60,-130 M70,-200 Q120,-190 90,-140 Q80,-125 60,-130" stroke="#ffd166" strokeWidth={12} fill="none" />
    <path d="M-40,-210 Q-40,-140 -10,-110" stroke="#fff" strokeWidth={8} fill="none" opacity={0.6} />
  </g>
);
const Cake: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <g transform="translate(0,-10)">
      <rect x={-50} y={-50} width={100} height={50} rx={8} fill="#fff1f4" /><rect x={-50} y={-50} width={100} height={14} rx={7} fill="#ff8fab" />
      <rect x={-3} y={-80} width={6} height={30} fill="#8ecae6" />
      <ellipse cx={0} cy={-88} rx={6 + Math.sin(f / 2) * 1.5} ry={11} fill="#ffd166" /><circle cx={0} cy={-86} r={22} fill="#ffd166" opacity={0.3} />
    </g>
  );
};
const Foam = () => (
  <g>
    <rect width={W} height={H} fill="#17131f" />
    {Array.from({ length: 12 * 22 }).map((_, i) => {
      const cx = (i % 12) * 90, cy = Math.floor(i / 12) * 90;
      return <path key={i} d={`M${cx},${cy} L${cx + 90},${cy} L${cx + 45},${cy + 90} Z`} fill={(i + Math.floor(i / 12)) % 2 ? "#221b2e" : "#1b1625"} />;
    })}
  </g>
);
// montage: a fresh shot every `len` frames, white flash + punch-in on each cut
const Montage: React.FC<{ cuts: React.FC[]; len: number }> = ({ cuts, len }) => {
  const f = useCurrentFrame();
  const lf = f % len;
  const k = Math.min(cuts.length - 1, Math.floor(f / len));
  const C = cuts[k];
  const z = 1.08 - Math.min(lf, 20) * 0.004;
  return (
    <g>
      <g transform={`translate(540,960) scale(${z}) translate(-540,-960)`}><C /></g>
      <rect width={W} height={H} fill="#fff" opacity={k > 0 || f > 0 ? Math.max(0, 1 - lf / 6) * 0.8 : 0} />
    </g>
  );
};
// 1) recording booth at night, REC blinking; behind the glass she waits with a birthday cake
const CutStudio = () => {
  const f = useCurrentFrame();
  return (
    <g>
      <Foam />
      <rect x={600} y={420} width={440} height={640} rx={14} fill="#33405e" opacity={0.75} stroke="#0b0b10" strokeWidth={18} />
      <g opacity={0.85}><Woman x={830} y={1180} s={0.62} outfit={HER} pose={{ nod: 0.4, rA1: -60, rA2: -70, lA1: 60, lA2: 70 }} /></g>
      <g transform="translate(830,880) scale(0.9)"><Cake /></g>
      <path d="M600,420 L1040,420 L760,1060 L600,1060 Z" fill="#fff" opacity={0.06} />
      <g transform="translate(90,150)"><circle r={22} fill="#ff2a2a" opacity={Math.floor(f / 10) % 2 ? 1 : 0.25} /><text x={36} y={16} fontSize={46} fontWeight={900} fill="#fff" fontFamily="Arial, sans-serif">REC</text></g>
      <g transform="translate(60,260)">{Array.from({ length: 40 }).map((_, i) => { const h = 20 + Math.abs(Math.sin(f / 3 + i * 0.8)) * 90 * (0.5 + 0.5 * Math.sin(i * 0.4)); return <rect key={i} x={i * 12} y={-h / 2} width={7} height={h} fill="#29d36a" opacity={0.8} />; })}</g>
      <StudioMic x={470} y={1000} />
      <Man x={300} y={GROUND + 60} s={1.25} outfit={HIM} pose={{ lA1: 40 + Math.sin(f / 5) * 10, lA2: -80, rA1: -30, rA2: 90 }} />
      <Headphones x={300} y={GROUND + 60} s={1.25} />
    </g>
  );
};
// 2) fans and a live stream: camera flashes, hearts and a viewer counter racing up; she is a face at the back
const CutFans = () => {
  const f = useCurrentFrame();
  const views = Math.round(12000 + f * 3517);
  return (
    <g>
      <Img name="bg2/city" dark={0.55} />
      <Man x={540} y={1500} s={1.2} outfit={HIM} pose={{ rA1: -150, rA2: -30, lA1: 40, lA2: -40, head: -6 }} />
      {Array.from({ length: 9 }).map((_, i) => {
        const on = (f + i * 7) % 18 < 3;
        const x = 60 + i * 120, y = 1550 + (i % 2) * 70;
        return <g key={i}>
          <circle cx={x} cy={y} r={70} fill="#06050c" /><rect x={x - 90} y={y + 50} width={180} height={300} rx={60} fill="#06050c" />
          <g transform={`translate(${x + 40},${y - 120}) rotate(${(i % 3 - 1) * 12})`}><rect x={-34} y={-60} width={68} height={120} rx={12} fill="#111" stroke="#444" strokeWidth={4} /><rect x={-26} y={-50} width={52} height={96} rx={6} fill="#5b7cff" opacity={0.6} />
            {on && <circle r={120} fill="#fff" opacity={0.8} />}</g>
        </g>;
      })}
      {Array.from({ length: 10 }).map((_, i) => { const g = (f * 3 + i * 23) % 70; return <path key={i} transform={`translate(${880 + Math.sin(g / 8 + i) * 40},${1300 - g * 12}) scale(${0.35 + (i % 3) * 0.1})`} d={HeartP} fill={i % 2 ? "#ff4d7d" : "#ff8fab"} opacity={1 - g / 70} />; })}
      <g transform="translate(60,140)"><rect width={150} height={64} rx={12} fill="#ff2a4a" /><text x={75} y={46} textAnchor="middle" fontSize={40} fontWeight={900} fill="#fff" fontFamily="Arial, sans-serif">LIVE</text>
        <rect x={170} width={300} height={64} rx={12} fill="#000" opacity={0.55} /><text x={320} y={46} textAnchor="middle" fontSize={40} fontWeight={700} fill="#fff" fontFamily="Arial, sans-serif">{views.toLocaleString("en-US")}</text></g>
      <g opacity={0.9}><Woman x={990} y={1760} s={0.7} outfit={HER} pose={{ nod: 0.5, rA1: -60, rA2: -70 }} /></g>
    </g>
  );
};
// 3) award night: he lifts the trophy, gold confetti rains; her seat in the dark, clapping alone
const CutAward = () => {
  const f = useCurrentFrame();
  const up = ease(f, 0, 14, 0, 1, Easing.out(Easing.back(2)));
  return (
    <g>
      <Stage warm crowd={false} sweep={1.4} />
      <circle cx={540} cy={700} r={460} fill="#ffd166" opacity={0.18} />
      <Man x={540} y={1560} s={1.2} outfit={HIM} pose={{ rA1: -150 * up - 10, rA2: -20, rHold: <g transform="translate(0,10)"><Trophy s={0.7} /></g>, lA1: 60, lA2: -20, head: -14 * up }} />
      {Array.from({ length: 50 }).map((_, i) => <rect key={i} x={(i * 97 + Math.sin(f / 9 + i) * 40) % W} y={((f * (6 + (i % 4)) + i * 61) % 1400) - 100} width={12} height={22} fill={i % 3 ? "#ffd166" : "#fff6c2"} transform={`rotate(${f * 9 + i * 30},${(i * 97) % W},${((f * (6 + (i % 4)) + i * 61) % 1400) - 100})`} />)}
      <rect y={1680} width={W} height={240} fill="#05040a" />
      {Array.from({ length: 9 }).map((_, i) => <circle key={i} cx={60 + i * 120} cy={1760} r={50} fill="#000" />)}
      <g opacity={0.9}><Woman x={900} y={1960} s={0.8} outfit={HER} pose={{ nod: 0.3, rA1: -60 + (f % 8 < 4 ? 8 : 0), rA2: -70, lA1: 60 - (f % 8 < 4 ? 8 : 0), lA2: 70 }} /></g>
    </g>
  );
};
// 4) a giant tour billboard over the night street, SOLD OUT stamps slam on; she is small in the rain below
const CutBillboard = () => {
  const f = useCurrentFrame();
  const stamp = ease(f, 14, 20, 2.4, 1, Easing.out(Easing.back(2)));
  return (
    <g>
      <Img name="bg3/rainstreet" dark={0.35} />
      <g transform="translate(540,620)">
        <rect x={-420} y={-420} width={840} height={760} rx={10} fill="#0d0b1a" stroke="#333" strokeWidth={10} />
        <rect x={-400} y={-400} width={800} height={720} fill="#2a1f5a" />
        <circle cx={0} cy={-40} r={260} fill="#ff4d7d" opacity={0.35} />
        <g transform="translate(0,300) scale(0.85)"><Man x={0} y={0} outfit={HIM} pose={{ rA1: -150, rA2: -30, head: -10 }} /></g>
        <text y={-300} textAnchor="middle" fontSize={92} fontWeight={900} fill="#fff" fontFamily="Arial, sans-serif" letterSpacing={6}>WORLD TOUR</text>
        {[0, 1, 2].map((i) => <text key={i} x={i % 2 ? 250 : -250} y={-160 + i * 110} textAnchor="middle" fontSize={34} fontWeight={700} fill="#ffd166" fontFamily="Arial, sans-serif">{["HÀ NỘI", "SÀI GÒN", "ĐÀ NẴNG"][i]}</text>)}
        <g transform={`rotate(-14) scale(${stamp})`} opacity={f >= 14 ? 1 : 0}><rect x={-260} y={-70} width={520} height={140} rx={16} fill="none" stroke="#ff2a4a" strokeWidth={14} /><text y={36} textAnchor="middle" fontSize={96} fontWeight={900} fill="#ff2a4a" fontFamily="Arial, sans-serif">SOLD OUT</text></g>
      </g>
      <Rain n={50} o={0.4} />
      <Woman x={540} y={1720} s={0.75} outfit={HER} back pose={{ head: 14, nod: -0.3 }} />
    </g>
  );
};
// split screen "không ai là sai": top — he works till 3am in the studio; bottom — she waits by a cold dinner
const SplitLife = () => {
  const f = useCurrentFrame();
  const open = ease(f, 0, 12, 0, 1, Easing.out(Easing.cubic));
  const clock = (cx: number, cy: number) => (
    <g transform={`translate(${cx},${cy})`}><circle r={56} fill="#fff" stroke="#333" strokeWidth={6} />
      <line y2={-36} stroke="#333" strokeWidth={6} transform={`rotate(${f * 18})`} strokeLinecap="round" /><line y2={-24} stroke="#333" strokeWidth={8} transform={`rotate(${90 + f * 1.5})`} strokeLinecap="round" /></g>
  );
  return (
    <g>
      <defs><clipPath id="top"><rect width={W} height={950} /></clipPath><clipPath id="bot"><rect y={970} width={W} height={950} /></clipPath></defs>
      <g clipPath="url(#top)" transform={`translate(${(1 - open) * -W},0)`}>
        <Foam />
        <rect x={360} y={560} width={420} height={260} rx={14} fill="#111" /><rect x={376} y={576} width={388} height={228} fill="#4a7cff" opacity={0.85} />
        {Array.from({ length: 28 }).map((_, i) => <rect key={i} x={392 + i * 13} y={690 - Math.abs(Math.sin(f / 3 + i)) * 50} width={8} height={Math.abs(Math.sin(f / 3 + i)) * 100} fill="#fff" opacity={0.8} />)}
        <rect x={200} y={830} width={760} height={30} fill="#3a2a1e" />
        <g transform="translate(0,-640)"><Man x={330} y={GROUND} s={1.1} outfit={HIM} pose={{ lA1: -50, lA2: -70, head: 6 }} /><Headphones x={330} y={GROUND} s={1.1} /></g>
        {clock(900, 160)}
        <text x={900} y={290} textAnchor="middle" fontSize={44} fontWeight={900} fill="#ffd166" fontFamily="Arial, sans-serif">3:00</text>
      </g>
      <rect y={948} width={W} height={24} fill="#fff" />
      <g clipPath="url(#bot)" transform={`translate(${(1 - open) * W},0)`}>
        <Img name="bg/table" dark={0.35} />
        <rect y={970} width={W} height={950} fill="#1a1220" opacity={0.35} />
        <rect x={140} y={1560} width={800} height={30} fill="#6a4a2a" />
        {[340, 740].map((x) => <g key={x}><ellipse cx={x} cy={1550} rx={110} ry={26} fill="#fff" /><ellipse cx={x} cy={1544} rx={70} ry={14} fill="#e0a070" /></g>)}
        <g transform="translate(540,1540)"><rect x={-8} y={-60} width={16} height={60} fill="#fff6e0" /><ellipse cy={-72} rx={7 + Math.sin(f / 2)} ry={13} fill="#ffd166" /><circle cy={-70} r={40} fill="#ffd166" opacity={0.25} /></g>
        {[0, 1].map((i) => <path key={i} d={`M${330 + i * 400},1520 q-14,-30 0,-60`} stroke="#fff" strokeWidth={4} fill="none" opacity={Math.max(0, 0.5 - f / 80)} />)}
        <Woman x={220} y={1900} s={0.85} outfit={HER} pose={{ nod: 0.45, rA1: -50, rA2: -80, rHold: <g transform="translate(0,-10)"><rect x={-16} y={-28} width={32} height={56} rx={6} fill="#111" /><rect x={-12} y={-22} width={24} height={44} fill="#8ecae6" /></g> }} />
        {clock(900, 1120)}
      </g>
    </g>
  );
};

// ======================= female hook =======================
// E0 lead-in: a dark hallway, the green EXIT sign flickers on
const E0 = () => {
  const f = useCurrentFrame();
  const on = f < 8 ? 0 : f < 14 ? (f % 4 < 2 ? 1 : 0) : f < 20 ? (f % 3 ? 1 : 0.2) : 1;
  return <g><Corridor on={on} /><Woman x={540} y={1500} s={0.9} outfit={HER} back pose={{ nod: 0.2 }} /></g>;
};
// F1 "em hiểu rằng chúng ta không ai là sai": she sings alone in a spotlight
const F1 = () => <Concert hue={220} dress="#b5173a" shots={[[0, 1.05, 540, 1000, true], [32, 1.9, 540, 1060]]} />;
// F1b "chỉ là em không muốn…": close-up, then low angle from the crowd
const F1b = () => <Concert hue={280} dress="#b5173a" shots={[[0, 2.3, 540, 1020], [36, 1.35, 540, 1180, true]]} />;
// F2 "chỉ là em không muốn em mãi sẽ là lựa chọn thứ hai": his guitar takes the #1 podium, she is left on #2
const F2 = () => {
  const f = useCurrentFrame();
  const drop = ease(f, 0, 18, -900, 0, Easing.out(Easing.bounce));
  const two = ease(f, 14, 24, 0, 1, Easing.out(Easing.back(2.5)));
  // she steps down off #2 and out of the faded memory
  const down = ease(f, 36, 60);
  const hx = 720 + down * 200;
  const hy = GROUND - 230 * (1 - down) - Math.sin(down * Math.PI) * 90;
  return (
    <g>
    <Past k={1 - down}>
      <rect width={W} height={H} fill="#141626" />
      <circle cx={360} cy={800} r={420} fill="#ffd166" opacity={0.12} />
      <Podium x={360} h={420} c="#e6b422" n="1" />
      <Podium x={720} h={230} c="#8d96a8" n="2" />
      <g transform={`translate(300,${GROUND - 420 + drop})`}><Guitar s={0.9} /></g>
      <g transform={`translate(420,${GROUND - 420 + ease(f, 10, 26, -900, 0, Easing.out(Easing.bounce))})`}><Trophy s={0.8} /></g>
      <g transform={`translate(360,${GROUND - 420 + ease(f, 0, 14, -900, 0, Easing.out(Easing.bounce))})`}><Sparkles x={0} y={-200} r={170} n={7} /></g>
      <g transform={`translate(860,${GROUND - 820}) rotate(${down * 50})`} opacity={two * (1 - down)}><Badge n="#2" c="#5b6475" s={two} /></g>
      <Man x={150} y={GROUND} s={0.95} outfit={HIM} back pose={{ lA1: 20, rA1: -150, rA2: -20 }} />
    </Past>
    <Woman x={hx} y={hy} s={1.0} outfit={HER} smile={down > 0.5 ? 1 : undefined} wind={1.4}
      pose={{ nod: 0.5 * (1 - down), head: -10 + down * 4, lA1: 6 + down * 20, rA1: -6 - down * 20 }} />
    {down > 0.6 && <Sparkles x={hx} y={hy - 300} r={160} n={6} />}
    </g>
  );
};
// F3 "sau những điều anh cho là lý do để anh tồn tại": he lives for the stage; she watches from the dark wings
const F3 = () => <Past><Montage len={40} cuts={[CutStudio, CutFans, CutAward, CutBillboard]} /></Past>;
// F4 "vậy đâu còn lý do để em ở lại": she turns her back and walks toward the exit door
const F4 = () => {
  const f = useCurrentFrame();
  const go = ease(f, 50, 128, 0, 1, Easing.inOut(Easing.sin));
  const w = walk(f, 0.9);
  if (f < 46) {
    const y = ease(f, 4, 18, -500, 0, Easing.out(Easing.bounce));
    return (
      <Past>
        <rect width={W} height={H} fill="#141019" />
        <rect y={900} width={W} height={1020} fill="#26202e" />
        {Array.from({ length: 10 }).map((_, i) => <g key={i}><rect x={80 + i * 96} y={980} width={14} height={520} rx={7} fill="#0d0b12" /><rect x={62 + i * 96} y={1100 + ((i * 137) % 300)} width={50} height={34} rx={6} fill="#b8bcc8" /><circle cx={87 + i * 96} cy={1560} r={14} fill={i % 3 ? "#29d36a" : "#ff2a4a"} /></g>)}
        <g transform={`translate(560,${1240 + y}) rotate(-12)`}>
          <path d="M-60,-260 Q0,-420 60,-260" stroke="#ff4d7d" strokeWidth={14} fill="none" />
          <rect x={-130} y={-260} width={260} height={360} rx={18} fill="#fff" stroke="#ddd" strokeWidth={6} />
          <rect x={-130} y={-260} width={260} height={80} rx={18} fill="#ff4d7d" />
          <text y={-205} textAnchor="middle" fontSize={40} fontWeight={900} fill="#fff" fontFamily="Arial, sans-serif">ALL ACCESS</text>
          <circle cy={-60} r={70} fill="#ffd3b6" /><path transform="translate(0,-60) scale(0.5)" d={HeartP} fill="#ff4d7d" />
          <rect x={-90} y={40} width={180} height={18} rx={9} fill="#ccc" />
        </g>
        <rect width={W} height={H} fill="#000" opacity={ease(f, 34, 46, 0, 0.8)} />
      </Past>
    );
  }
  return (
    <g>
      <Corridor open={ease(f, 70, 100)} />
      <circle cx={540} cy={1840 - go * 560 - 300} r={260} fill="#eafff0" opacity={0.12 + go * 0.12} />
      <Woman x={540} y={1840 - go * 560} s={1.3 - go * 0.75} outfit={HER} back wind={1.6}
        pose={{ ...w, bob: (w.bob ?? 0) * 2, head: -4, rA1: -10 + (w.rA1 ?? 0) * 1.6, lA1: 10 + (w.lA1 ?? 0) * 1.6 }} />
      {go > 0.3 && <Sparkles x={540} y={1840 - go * 560 - 350 * (1.3 - go * 0.75)} r={140} n={5} />}
    </g>
  );
};
// F5 "xa... ôm mộng mây trôi": she steps out into drifting clouds
const F5 = () => {
  const f = useCurrentFrame();
  const w = walk(f, 0.6);
  const open = ease(f, 70, 110, 0, 1, Easing.out(Easing.cubic));
  const push = ease(f, 60, 175, 1, 1.25);
  return (
    <g>
      <Img name="bg2/clouds" />
      <rect width={W} height={H} fill="#fff3d6" opacity={ease(f, 0, 30, 0.9, 0.12)} />
      <g transform="translate(540,620)" opacity={0.35}>{Array.from({ length: 12 }).map((_, i) => <path key={i} transform={`rotate(${i * 30 + f * 0.4})`} d="M-30,0 L30,0 L140,1400 L-140,1400 Z" fill="#fff6d0" />)}</g>
      <circle cx={540} cy={620} r={150} fill="#fff6d0" opacity={0.8} />
      <Clouds y={200} />
      <g transform={`translate(540,1460) scale(${push}) translate(-540,-1460)`}>
        <Turn x={540} t={ease(f, 52, 66)}
          from={<Woman x={540} y={1460} s={1.0} outfit={HER} back wind={1.6} pose={w} />}
          to={<Woman x={540} y={1460} s={1.0} outfit={{ ...HER, dress: "#b5173a" }} smile={1} wind={1.8 + open}
            pose={{ head: -8 + Math.sin(f / 18) * 4, rA1: -20 - open * 100, rA2: -10, lA1: 20 + open * 100, lA2: 10, bob: -Math.abs(Math.sin(f / 14)) * 6 }} />} />
      </g>
      {f > 66 && [0, 1, 2, 3, 4, 5].map((i) => <Butterfly key={i} x={200 + i * 140} y={1500 + (i % 3) * 120} c={["#ff8fab", "#ffd166", "#8ecae6"][i % 3]} i={i} />)}
      {f > 66 && <Sparkles x={540} y={1050} r={260} n={8} />}
      <Clouds y={900} c="#ffffffcc" />
    </g>
  );
};

// ======================= rap verse 2 =======================
// R1 "chưa nói tới đúng sai, những chuyến xe dừng lại là do chân anh đặt trên phanh": night road, the car brakes hard
const R1 = () => {
  const f = useCurrentFrame();
  const brakeAt = fr(103.0 - 100.4);
  const x = f < brakeAt ? -620 + f * 14 : -620 + brakeAt * 14 + 60 * ease(f, brakeAt, brakeAt + 12, 0, 1, Easing.out(Easing.quad));
  const brake = f >= brakeAt ? 1 : 0;
  const shake = f >= brakeAt && f < brakeAt + 8 ? Math.sin(f * 3) * 8 : 0;
  return (
    <g transform={`translate(${shake},0)`}>
      <Img name="bg/street" dark={0.35} />
      <rect y={1450} width={W} height={470} fill="#15161c" />
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={((i * 260 - (f < brakeAt ? f * 20 : brakeAt * 20)) % 1300 + 1300) % 1300 - 200} y={1660} width={140} height={14} fill="#e8e3c8" />)}
      {brake ? <path d={`M${x - 320},1600 L${x - 120},1600`} stroke="#000" strokeWidth={12} opacity={0.6} /> : null}
      <g transform={`translate(${x},1620)`}><Car brake={brake} spin={f < brakeAt ? f * 30 : brakeAt * 30} /></g>
      <rect width={W} height={H} fill="#ff2a2a" opacity={brake * 0.12 * (1 - ease(f, brakeAt, brakeAt + 30))} />
      <Rain n={40} o={0.3} />
    </g>
  );
};
// R2 "anh đã không ngần ngại trên con đường làm hay, vì anh nghĩ là anh quên nhanh": he strides ahead fast, speed lines
const R2 = () => {
  const f = useCurrentFrame();
  return (
    <g>
      <Img name="bg2/city" dark={0.3} />
      <g transform={`translate(${-f * 6},0)`} opacity={0.5}>{Array.from({ length: 14 }).map((_, i) => <rect key={i} x={(i * 173) % 1400 + 200} y={300 + (i * 97) % 1200} width={260} height={6} rx={3} fill="#fff" />)}</g>
      <ManSide x={300 + f * 3} y={GROUND} s={1.3} outfit={HIM} step={f * 1.6} />
    </g>
  );
};
// R3 "gặp một cô gái mới coi là cả thế giới, viết tên cả hai lên tranh": he paints two figures and a heart on a canvas
const R3 = () => {
  const f = useCurrentFrame();
  const p = ease(f, 6, 80, 0, 1, Easing.linear);
  return (
    <g>
      <Img name="bg/room" blur={4} dark={0.2} />
      <g transform="translate(560,900)">
        <rect x={-10} y={300} width={20} height={420} fill="#6a4a2a" transform="rotate(10)" />
        <rect x={-10} y={300} width={20} height={420} fill="#6a4a2a" transform="rotate(-10)" />
        <rect x={-300} y={-360} width={600} height={700} fill="#fffdf6" stroke="#8a6a44" strokeWidth={16} />
        <circle cx={0} cy={-60} r={200} fill="#8ecae6" opacity={ease(p, 0, 0.3)} />
        <path d="M-200,-60 Q0,-20 200,-60 M-120,-200 Q0,-140 120,-200" stroke="#7bbf6a" strokeWidth={30} fill="none" opacity={ease(p, 0.1, 0.35)} />
        <g opacity={ease(p, 0.35, 0.6)}><circle cx={-90} cy={140} r={26} fill="#333" /><rect x={-110} y={170} width={40} height={110} rx={18} fill="#333" />
          <circle cx={90} cy={140} r={26} fill="#333" /><path d="M70,170 L110,170 L130,280 L50,280 Z" fill="#ff8fab" /></g>
        <path transform={`translate(0,40) scale(${ease(p, 0.65, 0.9, 0, 1.1, Easing.out(Easing.back(2)))})`} d={HeartP} fill="#ff4d7d" />
      </g>
      <Man x={170} y={GROUND} s={1.2} outfit={HIM} pose={{ head: 8, lA1: -110 + Math.sin(f / 4) * 15, lA2: -30 }} />
    </g>
  );
};
// R4 "không dễ như đêm trắng để cho lên nắng": a sleepless night races to sunrise outside the window
const R4 = () => {
  const f = useCurrentFrame();
  const d = useVideoConfig().durationInFrames;
  const k = ease(f, 0, d, 0, 1, Easing.linear);
  const sky = interpolate(k, [0, 0.6, 1], [0, 0.4, 1]);
  return (
    <g>
      <rect width={W} height={H} fill="#0b1030" />
      <rect width={W} height={H} fill="#ffb37a" opacity={sky} />
      <circle cx={760} cy={1100 - k * 700} r={110} fill="#ffe08a" opacity={k} />
      <circle cx={300} cy={300 + k * 600} r={70} fill="#f4f1de" opacity={1 - k} />
      <rect x={0} y={0} width={W} height={H} fill="none" stroke="#1d1b26" strokeWidth={180} />
      <rect x={530} y={0} width={20} height={H} fill="#1d1b26" /><rect x={0} y={900} width={W} height={20} fill="#1d1b26" />
      <rect y={1450} width={W} height={470} fill="#1d1b26" />
      <Man x={540} y={1760} s={1.25} outfit={HIM} back pose={{ nod: 0.3 - k * 0.3, head: Math.sin(f / 10) * 4 }} />
    </g>
  );
};
// R5 "giờ thì cứ gọi tên... ước gì có... qua chỗ khác": he calls her again and again — no answer
const R5 = () => {
  const f = useCurrentFrame();
  const n = Math.floor(f / 45);
  const ring = (f % 45) / 45;
  return (
    <g>
      <Img name="bg/room" blur={10} dark={0.45} />
      <g transform={`translate(540,880) rotate(${Math.sin(f / 2) * (ring < 0.5 ? 2 : 0)})`}>
        <Phone>
          <rect x={-190} y={-390} width={380} height={780} fill="#1e2433" />
          <circle cy={-160} r={90} fill="#ff8fab" /><circle cy={-185} r={34} fill="#fff" opacity={0.8} /><path d="M-56,-110 Q0,-160 56,-110 Z" fill="#fff" opacity={0.8} />
          {[0, 1, 2].map((i) => <circle key={i} cy={-160} r={90 + ((ring + i / 3) % 1) * 120} fill="none" stroke="#ff8fab" strokeWidth={4} opacity={1 - ((ring + i / 3) % 1)} />)}
          <rect x={-110} y={-20} width={220} height={22} rx={11} fill="#cfd6e6" />
          <rect x={-70} y={20} width={140} height={14} rx={7} fill="#7d879c" />
          <circle cy={250} r={52} fill="#ff3b30" /><rect x={-26} y={240} width={52} height={20} rx={10} fill="#fff" transform="rotate(135,0,250)" />
        </Phone>
      </g>
      <g transform="translate(860,340)"><circle r={60} fill="#ff3b30" /><text y={22} textAnchor="middle" fontSize={62} fontWeight={900} fill="#fff" fontFamily="Arial, sans-serif">{Math.min(9, 1 + n)}</text></g>
      <Man x={540} y={2100} s={1.4} outfit={HIM} back pose={{ nod: 0.4 }} />
    </g>
  );
};
// R6 "nhưng không... thật khó để nhìn xung quanh khi chỉ trông ngóng vì sao": rooftop, he only looks up at one star
const R6 = () => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect width={W} height={H} fill="#0a0f2a" />
      {Array.from({ length: 90 }).map((_, i) => <circle key={i} cx={(i * 263) % W} cy={(i * 419) % 1300} r={1.5 + (i % 3)} fill="#fff" opacity={i < f ? 0.3 + 0.5 * Math.abs(Math.sin(f / 12 + i)) : 0} />)}
      <g transform={`translate(760,320) scale(${1 + Math.sin(f / 6) * 0.08})`}><circle r={120} fill="#fff6c2" opacity={0.2} /><path d="M0,-60 L14,-14 L60,0 L14,14 L0,60 L-14,14 L-60,0 L-14,-14 Z" fill="#fff6c2" /></g>
      <path d="M0,1400 L200,1400 L200,1200 L340,1200 L340,1400 L620,1400 L620,1100 L760,1100 L760,1400 L1080,1400 L1080,1920 L0,1920 Z" fill="#05070f" />
      {[[240, 1250], [280, 1320], [660, 1180], [700, 1260]].map(([x, y], i) => <rect key={i} x={x} y={y} width={22} height={30} fill="#ffd166" opacity={0.6} />)}
      <Man x={420} y={1560} s={1.25} outfit={HIM} back pose={{ head: 12, nod: -0.3, rA1: -40 }} />
    </g>
  );
};
// R7 "để bây giờ em đi mất, liên kết còn lại... là chung một tài khoản" (shopping app): one shared account is all that links them
const R7 = () => {
  const f = useCurrentFrame();
  const crack = ease(f, 60, 90);
  return (
    <g>
      <rect width={W} height={H} fill="#ff7a45" />
      {Array.from({ length: 12 }).map((_, i) => <g key={i} transform={`translate(${(i * 197) % W},${(i * 331 + f * 3) % H}) rotate(${i * 30 + f})`} opacity={0.25}><rect x={-30} y={-24} width={60} height={50} rx={8} fill="#fff" /><path d="M-16,-24 Q0,-50 16,-24" fill="none" stroke="#fff" strokeWidth={6} /></g>)}
      <g transform={`translate(540,960) scale(${ease(f, 0, 14, 0.6, 1, Easing.out(Easing.back(1.6)))})`}>
        <Phone>
          <rect x={-190} y={-390} width={380} height={130} fill="#ee4d2d" />
          <g transform="translate(0,-326)"><rect x={-30} y={-22} width={60} height={48} rx={8} fill="#fff" /><path d="M-14,-22 Q0,-44 14,-22" fill="none" stroke="#fff" strokeWidth={6} /></g>
          <g transform="translate(-90,-120)"><circle r={60} fill="#8ecae6" /><circle cy={-12} r={24} fill="#fff" /><path d="M-36,38 Q0,0 36,38 Z" fill="#fff" /></g>
          <g transform="translate(90,-120)"><circle r={60} fill="#ff8fab" /><circle cy={-12} r={24} fill="#fff" /><path d="M-36,38 Q0,0 36,38 Z" fill="#fff" /></g>
          <g transform={`translate(0,-120)`}>
            <g transform={`translate(${-crack * 20},${crack * 10}) rotate(${-crack * 20})`}><rect x={-28} y={-12} width={28} height={24} rx={12} fill="none" stroke="#ee4d2d" strokeWidth={8} /></g>
            <g transform={`translate(${crack * 20},${crack * 10}) rotate(${crack * 20})`}><rect x={0} y={-12} width={28} height={24} rx={12} fill="none" stroke="#ee4d2d" strokeWidth={8} /></g>
          </g>
          {[0, 1, 2].map((i) => <g key={i} transform={`translate(0,${40 + i * 110})`} opacity={ease(f, 10 + i * 8, 20 + i * 8)}><rect x={-160} y={-40} width={320} height={90} rx={14} fill="#f2f2f2" /><rect x={-140} y={-24} width={60} height={60} rx={8} fill={["#ffd166", "#8ecae6", "#ff8fab"][i]} /><rect x={-60} y={-14} width={180} height={14} rx={7} fill="#bbb" /><rect x={-60} y={12} width={90} height={14} rx={7} fill="#ee4d2d" /></g>)}
        </Phone>
      </g>
    </g>
  );
};
// R8 "gom hết tất cả về em xong rồi thiêu nhanh": photos and gifts drop into a box and burn
const R8 = () => {
  const f = useCurrentFrame();
  const fire = ease(f, 26, 36);
  return (
    <g>
      <rect width={W} height={H} fill="#140c0a" />
      <circle cx={540} cy={1250} r={600} fill="#ff7a2a" opacity={0.25 * fire} />
      {[0, 1, 2].map((i) => {
        const y = ease(f, i * 6, i * 6 + 18, -400, 1200, Easing.in(Easing.quad));
        return <g key={i} transform={`translate(${440 + i * 100},${y}) rotate(${i * 25 - 20}) scale(0.35)`} opacity={y < 1190 ? 1 : 0}>
          {i === 1 ? <Gift c="#ff8fab" r="#fff" s={2} /> : <Polaroid><circle cx={0} cy={-60} r={200} fill="#ffd3b6" /></Polaroid>}
        </g>;
      })}
      <path d="M300,1250 L780,1250 L740,1560 L340,1560 Z" fill="#8a5a34" />
      <path d="M300,1250 L780,1250 L760,1290 L320,1290 Z" fill="#6a4026" />
      {fire > 0 && <g opacity={fire}><Flame x={440} y={1260} s={1.1} /><Flame x={640} y={1260} s={1.3} /><Flame x={540} y={1260} s={1.6} /><Embers /></g>}
      <Man x={900} y={GROUND + 80} s={1.15} outfit={HIM} pose={{ nod: 0.3, head: -10 }} />
    </g>
  );
};
// R9 "giọng em vang lên... găm thẳng vào anh như là siêu thanh": her voice hits him like a sonic blast, he staggers
const R9 = () => {
  const f = useCurrentFrame();
  const hit = ease(f, 20, 34, 0, 1, Easing.out(Easing.back(2)));
  return (
    <g>
      <Stage sweep={1.5} crowd={false} />
      <Singer x={260} y={GROUND} s={1.2} dress="#b5173a" />
      <Waves x={340} y={1050} />
      <g transform={`translate(${hit * 40 + (f > 20 && f < 40 ? Math.sin(f * 2) * 8 : 0)},0)`}>
        <Man x={800} y={GROUND} s={1.25} outfit={HIM} pose={{ lean: hit * 12, head: hit * 14, lA1: 40 * hit, rA1: -40 * hit }} />
      </g>
    </g>
  );
};
// R10 "không cần giỏi toán... em mất đi một thằng thất bại, anh mất đi một người yêu anh": the scale tips — not an even trade
const R10 = () => {
  const f = useCurrentFrame();
  const tilt = ease(f, 40, 70, 0, 22, Easing.out(Easing.bounce));
  return (
    <g>
      <rect width={W} height={H} fill="#1c2b26" />
      <g opacity={0.25} fill="#fff" fontFamily="Arial, sans-serif" fontWeight={700} fontSize={90}>
        {["+", "−", "=", "≠", "÷", "×"].map((s, i) => <text key={i} x={(i * 197 + f * 2) % W} y={240 + ((i * 271) % 900)}>{s}</text>)}
      </g>
      <rect x={530} y={700} width={20} height={800} fill="#c9b27a" />
      <path d="M420,1500 L660,1500 L620,1460 L460,1460 Z" fill="#c9b27a" />
      <g transform={`translate(540,700) rotate(${-tilt})`}>
        <rect x={-380} y={-10} width={760} height={20} rx={10} fill="#e0c88c" />
        {[-1, 1].map((s) => {
          const t = s < 0 ? 0 : 1;
          return <g key={s} transform={`translate(${s * 360},0) rotate(${tilt})`}>
            <line x1={0} y1={0} x2={-90} y2={260} stroke="#e0c88c" strokeWidth={6} /><line x1={0} y1={0} x2={90} y2={260} stroke="#e0c88c" strokeWidth={6} />
            <path d="M-120,260 Q0,330 120,260 Z" fill="#e0c88c" />
            {t ? <path transform="translate(0,170) scale(1.3)" d={HeartP} fill="#ff4d7d" /> : <g transform="translate(0,250) scale(0.42)"><Man x={0} y={0} outfit={HIM} pose={{ nod: 0.7 }} /></g>}
          </g>;
        })}
      </g>
      <text x={540} y={1720} textAnchor="middle" fontSize={130} fontWeight={900} fill="#ff4d7d" opacity={ease(f, 70, 80)} fontFamily="Arial, sans-serif">≠</text>
    </g>
  );
};
// R11 "tám ngàn năm trăm mười lăm lần nói anh yêu em": chat bubbles fly past, a counter races to 8515
const R11 = () => {
  const f = useCurrentFrame();
  const count = Math.round(ease(f, 0, 60, 0, 8515, Easing.out(Easing.cubic)));
  return (
    <g>
      <rect width={W} height={H} fill="#16182a" />
      <Hearts n={6} />
      <g transform="translate(540,1000)">
        <Phone>
          <g transform={`translate(0,${-((f * 14) % 100)})`}>{Array.from({ length: 12 }).map((_, i) => <Bubble key={i} y={-360 + i * 100} me={i % 2 === 0} w={180 + (i * 37) % 90} />)}</g>
        </Phone>
      </g>
      <g transform="translate(540,380)">
        <rect x={-300} y={-110} width={600} height={190} rx={40} fill="#ff4d7d" />
        <text y={40} textAnchor="middle" fontSize={140} fontWeight={900} fill="#fff" fontFamily="Arial, sans-serif">{count}</text>
        <path transform="translate(270,-100) scale(0.6)" d={HeartP} fill="#fff" />
      </g>
    </g>
  );
};
// R12 "cũng tới lúc mình phải quên đi thôi, vì từng có với nhau là rất nhiều cam kết": the red thread of their promises snaps
const R12 = () => {
  const f = useCurrentFrame();
  const snap = fr(142.4 - 139.4);
  const broke = f >= snap;
  const s = ease(f, snap, snap + 20, 0, 1, Easing.out(Easing.quad));
  const pull = ease(f, 0, snap, 0, 60);
  return (
    <g>
      <Img name="bg/street" dark={0.35} />
      <Rain n={40} o={0.3} />
      <Woman x={330 - pull} y={GROUND} s={1.15} outfit={HER} pose={{ head: 8, rA1: -50, rA2: -20 }} />
      <Man x={760 + pull} y={GROUND} s={1.25} outfit={HIM} pose={{ head: -8, lA1: 50, lA2: 20 }} />
      {!broke ? <path d={`M${410 - pull},1150 Q540,${1220 - pull} ${680 + pull},1150`} stroke="#ff2a4a" strokeWidth={8} fill="none" />
        : <g stroke="#ff2a4a" strokeWidth={8} fill="none"><path d={`M${350},1150 Q${420},${1180 + s * 200} ${450},${1200 + s * 260}`} /><path d={`M${740},1150 Q${660},${1180 + s * 200} ${630},${1200 + s * 260}`} /></g>}
      {broke && f < snap + 8 && <circle cx={540} cy={1180} r={80} fill="#fff" opacity={0.7} />}
    </g>
  );
};
// R13 "tiếc nhất không phải chia tay mà lại không yêu em nhiều hơn trước lúc tình yêu chết": a rose wilts, he falls to his knees
const R13 = () => {
  const f = useCurrentFrame();
  const die = ease(f, 10, 80);
  return (
    <g>
      <rect width={W} height={H} fill="#120c12" />
      <circle cx={800} cy={750} r={380} fill="#5a1f2c" opacity={0.4 * (1 - die)} />
      <g transform={`translate(700,1150) rotate(${die * 30})`}>
        <path d="M0,0 Q20,-200 0,-400" stroke="#3f6a3a" strokeWidth={14} fill="none" />
        <g transform={`translate(0,-400) rotate(${die * 40})`}>
          {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} rx={50} ry={80} transform={`rotate(${a}) translate(0,-50)`} fill={die > 0.5 ? "#5a2a33" : "#d62845"} />)}
          <circle r={36} fill={die > 0.5 ? "#3a1a20" : "#a31a33"} />
        </g>
      </g>
      {Array.from({ length: 6 }).map((_, i) => {
        const g = f - 20 - i * 10;
        if (g < 0) return null;
        return <ellipse key={i} cx={800 + Math.sin(g / 8 + i) * 80 + i * 10} cy={750 + g * 7} rx={22} ry={34} fill="#8a2a3a" transform={`rotate(${g * 4},${800 + i * 10},${750 + g * 7})`} />;
      })}
      <Man x={400} y={GROUND + die * 90} s={1.25} outfit={HIM} pose={{ nod: die * 0.9, lean: die * 6 }} />
      <Tear x={400} y={GROUND + die * 90} s={1.25} from={40} />
    </g>
  );
};
// R14 "...vì bài nhạc nào anh cũng viết về em hết": late at night, page after page of songs — all about her
const R14 = () => {
  const f = useCurrentFrame();
  return (
    <g>
      <Img name="bg/room" dark={0.4} />
      <circle cx={760} cy={1200} r={360} fill="#ffd38a" opacity={0.18} />
      {Array.from({ length: 8 }).map((_, i) => {
        const g = f - i * 10;
        if (g < 0) return null;
        const x = 700 - g * 4 + i * 40, y = 1100 - g * 9 + Math.sin(g / 6) * 40;
        return <g key={i} transform={`translate(${x},${y}) rotate(${g * 3 + i * 20})`} opacity={Math.max(0, 1 - g / 120)}>
          <rect x={-70} y={-90} width={140} height={180} fill="#fffdf2" />
          {[0, 1, 2, 3].map((l) => <line key={l} x1={-50} x2={50} y1={-50 + l * 24} y2={-50 + l * 24} stroke="#999" strokeWidth={3} />)}
          <path transform="translate(0,60) scale(0.3)" d={HeartP} fill="#ff4d7d" />
        </g>;
      })}
      <rect x={480} y={1360} width={600} height={30} fill="#5a3a22" />
      <Man x={760} y={1700} s={1.2} outfit={HIM} pose={{ nod: 0.35, lA1: -60, lA2: -60, rA1: 60, rA2: 60 }} />
      <Notes n={6} c="#ffe7a6" />
    </g>
  );
};

// ======================= female hook reprise =======================
// F6 "rằng chúng ta không ai là sai": full concert, lights going wild, she owns the stage
const F6 = () => <Concert hue={330} pyro={0} confetti={4} dress="#b5173a" shots={[[0, 1.0, 540, 960, true], [36, 1.0, 540, 960], [70, 2.0, 540, 1060]]} />;
// F6b "chỉ là em không muốn…": tight close-up, then wide with the fountains still going
const F6b = () => <Concert hue={20} pyro={0} dress="#b5173a" shots={[[0, 2.4, 540, 1020], [34, 1.1, 540, 1000, true]]} />;
// F7 "chỉ là em không muốn em mãi sẽ là lựa chọn thứ hai": this time she steps down off the #2 podium
const F7 = () => {
  const f = useCurrentFrame();
  const down = ease(f, 28, 58);
  const x = 720 + down * 230;
  const y = GROUND - 230 * (1 - down) - Math.sin(down * Math.PI) * 90;
  return (
    <g>
      <rect width={W} height={H} fill="#141626" />
      <Podium x={360} h={420} c="#e6b422" n="1" />
      <Podium x={720} h={230} c="#8d96a8" n="2" />
      <g transform={`translate(360,${GROUND - 420})`}><Guitar s={1.1} /></g>
      <Turn x={x} t={ease(f, 10, 24)} from={<Woman x={x} y={y} s={1.0} outfit={HER} pose={{ nod: 0.4 }} />}
        to={<Woman x={x} y={y} s={1.0} outfit={HER} back pose={{ head: 4 }} />} />
      <g transform={`translate(860,${GROUND - 820}) rotate(${down * 40})`} opacity={1 - down}><Badge n="#2" c="#5b6475" /></g>
    </g>
  );
};
// F8 "mãi sau những điều anh cho là lý do để anh tồn tại": he basks in the spotlight; she leaves in the foreground
const F8 = () => <Past><Montage len={40} cuts={[CutBillboard, CutAward, CutFans, CutStudio]} /></Past>;
// F9 "vậy đâu còn lý do để em ở lại": she pushes open the EXIT door, light floods the dark
const F9 = () => {
  const f = useCurrentFrame();
  const open = ease(f, 40, 80, 0, 1, Easing.out(Easing.cubic));
  return (
    <g>
      <Corridor open={open} />
      <Turn x={540} t={ease(f, 10, 24)} from={<Woman x={540} y={1380} s={0.85} outfit={HER} pose={{ nod: 0.3 }} />}
        to={<Woman x={540} y={1380 - open * 100} s={0.85 - open * 0.25} outfit={HER} back pose={{ rA1: -100 * (1 - open * 0.5), rA2: -20 }} />} />
      <rect width={W} height={H} fill="#f3fff6" opacity={ease(f, 90, 120, 0, 0.6)} />
    </g>
  );
};

// ======================= outro =======================
// O1 "ôm mộng mây trôi": above the clouds at sunset, she lets go of a paper boat of dreams
const O1 = () => {
  const f = useCurrentFrame();
  return (
    <g>
      <Img name="bg2/sunset" />
      <rect width={W} height={H} fill="#ffb38a" opacity={0.15} />
      <Clouds y={100} />
      <g transform={`translate(${520 + f * 1.5},${1100 - f * 2.2}) rotate(${Math.sin(f / 12) * 8})`}>
        <path d="M-80,0 L80,0 L50,40 L-50,40 Z M0,0 L0,-90 L60,-10 Z" fill="#fff" />
      </g>
      <Woman x={420} y={GROUND} s={1.15} outfit={HER} back wind={1.5} pose={{ rA1: -120, rA2: -20, head: -10 }} />
      <Clouds y={1000} c="#ffffffaa" />
    </g>
  );
};
// O2 "hãy gìn giữ nhau trong những kỉ niệm": polaroids of the good days drift by
const O2 = () => {
  const f = useCurrentFrame();
  return (
    <g>
      <Img name="bg/memory" blur={8} />
      <rect width={W} height={H} fill="#ffe7c2" opacity={0.25} />
      {[[300, 560, -8, "#8ecae6"], [780, 900, 7, "#ffd166"], [360, 1320, 5, "#ff8fab"]].map(([x, y, r, c], i) => (
        <g key={i} transform={`translate(${(x as number) + Math.sin(f / 30 + i) * 30},${(y as number) - f * 1.2}) rotate(${(r as number) + Math.sin(f / 25 + i) * 4}) scale(0.62)`} opacity={ease(f, i * 15, i * 15 + 15)}>
          <Polaroid>
            <rect x={-260} y={-320} width={520} height={520} fill={c as string} />
            <circle cx={-70} cy={-40} r={50} fill="#333" /><rect x={-110} y={10} width={80} height={200} rx={30} fill="#333" />
            <circle cx={70} cy={-30} r={44} fill="#333" /><path d="M40,10 L100,10 L140,200 L0,200 Z" fill="#fff" />
            <path transform="translate(0,-150) scale(0.6)" d={HeartP} fill="#ff4d7d" />
          </Polaroid>
        </g>
      ))}
      <Sparkles x={540} y={900} r={300} n={8} />
    </g>
  );
};
// O3 "tình... xa": they walk away from each other under the exit sign, getting smaller
const O3 = () => {
  const f = useCurrentFrame();
  const d = ease(f, 0, 150, 0, 1, Easing.inOut(Easing.sin));
  return (
    <g>
      <Img name="bg3/rainstreet" dark={0.3} grey={0.4} />
      <Rain n={50} o={0.35} />
      <ExitSign x={540} y={340} s={0.8} />
      <WomanSide x={480 - d * 440} y={GROUND - d * 80} s={1.15 - d * 0.3} dir={-1} outfit={HER} step={f} />
      <ManSide x={600 + d * 440} y={GROUND - d * 80} s={1.25 - d * 0.3} outfit={HIM} step={f} />
    </g>
  );
};
// O4 "trôi": the empty hallway; the EXIT sign flickers out, fade to black
const O4 = () => {
  const f = useCurrentFrame();
  const d = useVideoConfig().durationInFrames;
  const tail = d - f;
  const on = tail > 110 ? 1 : tail > 80 ? (f % 6 < 3 ? 1 : 0.2) : tail > 70 ? 0.2 : 0;
  return (
    <g>
      <Corridor on={on} />
      <rect width={W} height={H} fill="#000" opacity={ease(f, d - 70, d)} />
    </g>
  );
};

const A = (t: number) => t - START;
const SCENES: { C: React.FC; at: number; enter: Enter; zoom: [number, number] }[] = [
  { C: E0, at: 0, enter: "fade", zoom: [1.15, 1] },
  { C: F1, at: A(76.0), enter: "flash", zoom: [1.08, 1] }, // Em hiểu rằng chúng ta không ai là sai
  { C: PastC(SplitLife), at: A(78.1), enter: "cut", zoom: [1, 1.04] }, // không ai là sai
  { C: F1b, at: A(80.1), enter: "cut", zoom: [1, 1.04] }, // chỉ là em không muốn em mãi sẽ là
  { C: F2, at: A(82.6), enter: "whip", zoom: [1, 1.06] }, // chỉ là em không muốn em mãi sẽ là lựa chọn thứ hai
  { C: F3, at: A(85.1), enter: "cut", zoom: [1.06, 1] }, // sau những điều anh cho là lý do để anh tồn tại
  { C: F4, at: A(90.4), enter: "fade", zoom: [1, 1.08] }, // vậy đâu còn lý do để em ở lại
  { C: F5, at: A(94.6), enter: "flash", zoom: [1.06, 1] }, // xa… ôm mộng mây trôi
  { C: R1, at: A(100.4), enter: "cut", zoom: [1, 1.05] }, // chưa nói tới đúng sai, những chuyến xe dừng lại là do chân anh đặt trên phanh
  { C: R2, at: A(103.6), enter: "whip", zoom: [1, 1.06] }, // anh đã không ngần ngại… vì anh nghĩ là anh quên nhanh
  { C: R3, at: A(106.6), enter: "pop", zoom: [1, 1.05] }, // gặp một cô gái mới coi là cả thế giới, viết tên cả hai lên tranh
  { C: R4, at: A(109.6), enter: "cut", zoom: [1.05, 1] }, // không dễ như đêm trắng để cho lên nắng
  { C: R5, at: A(111.3), enter: "whip", zoom: [1, 1.06] }, // giờ thì cứ gọi tên…
  { C: R6, at: A(116.8), enter: "fade", zoom: [1.06, 1] }, // thật khó để nhìn xung quanh khi chỉ trông ngóng vì sao
  { C: R7, at: A(121.6), enter: "pop", zoom: [1, 1.05] }, // liên kết còn lại… là chung một tài khoản
  { C: R8, at: A(125.8), enter: "cut", zoom: [1, 1.08] }, // gom hết tất cả về em xong rồi thiêu nhanh
  { C: R9, at: A(127.7), enter: "flash", zoom: [1.05, 1] }, // giọng em vang lên… găm thẳng vào anh như là siêu thanh
  { C: R10, at: A(130.8), enter: "whip", zoom: [1, 1.05] }, // không cần phải là người giỏi toán…
  { C: R11, at: A(136.9), enter: "pop", zoom: [1, 1.06] }, // tám ngàn năm trăm mười lăm lần nói anh yêu em
  { C: R12, at: A(139.4), enter: "cut", zoom: [1.05, 1] }, // cũng tới lúc mình phải quên đi thôi… cam kết
  { C: R13, at: A(143.1), enter: "fade", zoom: [1, 1.08] }, // tiếc nhất… không yêu em nhiều hơn trước lúc tình yêu chết
  { C: R14, at: A(146.1), enter: "fade", zoom: [1.06, 1] }, // vì bài nhạc nào anh cũng viết về em hết
  { C: F6, at: A(149.8), enter: "flash", zoom: [1.1, 1] }, // rằng chúng ta không ai là sai
  { C: F6b, at: A(153.4), enter: "cut", zoom: [1, 1.04] }, // chỉ là em không muốn em mãi sẽ là
  { C: F7, at: A(155.5), enter: "whip", zoom: [1, 1.06] }, // chỉ là em không muốn em mãi sẽ là lựa chọn thứ hai
  { C: F8, at: A(158.0), enter: "cut", zoom: [1.06, 1] }, // mãi sau những điều anh cho là lý do để anh tồn tại
  { C: F9, at: A(163.3), enter: "fade", zoom: [1, 1.1] }, // vậy đâu còn lý do để em ở lại
  { C: O1, at: A(167.6), enter: "flash", zoom: [1.06, 1] }, // ôm mộng mây trôi
  { C: O2, at: A(177.2), enter: "fade", zoom: [1, 1.06] }, // hãy gìn giữ nhau trong những kỉ niệm
  { C: O3, at: A(183.8), enter: "fade", zoom: [1.04, 1] }, // tình… xa
  { C: O4, at: A(190.0), enter: "fade", zoom: [1, 1.12] }, // trôi
];

const usePunch = () => {
  const t = useCurrentFrame() / FPS;
  let last = -9;
  for (const b of BEATS5) { if (b <= t) last = b; else break; }
  // stronger bumps in the rap, gentle in the sung parts
  const rap = t > A(100.4) && t < A(149.8) ? 1 : 0.5;
  return 1 + 0.022 * rap * Math.exp(-(t - last) * 9);
};
// slight handheld drift so no shot is ever perfectly still
const useHandheld = () => {
  const t = useCurrentFrame() / FPS;
  return `translate(${Math.sin(t * 1.3) * 5 + Math.sin(t * 3.1) * 2}px,${Math.cos(t * 1.1) * 5}px) rotate(${Math.sin(t * 0.7) * 0.35}deg)`;
};
const Punch: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ transform: `${useHandheld()} scale(${usePunch()})` }}>{children}</AbsoluteFill>
);

const Hook5: React.FC<{ end: number }> = ({ end }) => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Punch>
      {SCENES.map((s, i) => {
        const from = fr(s.at);
        const to = i + 1 < SCENES.length ? fr(SCENES[i + 1].at) + T : fr(END);
        return (
          <Sequence key={i} from={from} durationInFrames={to - from}>
            <AtCtx.Provider value={from}><SceneWrap enter={s.enter} zoom={s.zoom}><s.C /></SceneWrap></AtCtx.Provider>
          </Sequence>
        );
      })}
    </Punch>
    <Polish />
    <Audio src={staticFile("song5.mp3")} trimBefore={fr(START)}
      volume={(f) => interpolate(f, [0, 10, fr(end) - 45, fr(end)], [0, 1, 1, 0], clamp)} />
    {end < END && <AbsoluteFill style={{ background: "#000", opacity: interpolate(useCurrentFrame(), [fr(end) - 30, fr(end)], [0, 1], clamp) }} />}
  </AbsoluteFill>
);

export const Hook5Composition = () => (
  <>
    <Composition id="ExitSign" component={Hook5} defaultProps={{ end: END }} durationInFrames={fr(END)} fps={FPS} width={W} height={H} />
    <Composition id="ExitSign60" component={Hook5} defaultProps={{ end: 60 }} durationInFrames={fr(60)} fps={FPS} width={W} height={H} />
  </>
);
