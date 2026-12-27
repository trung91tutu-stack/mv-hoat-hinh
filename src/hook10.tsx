import React, { createContext, useContext } from "react";
import { AbsoluteFill, Audio, Composition, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Enter, SceneWrap } from "./Composition";
import { BEATS10 } from "./beats10";
import { ENV10 } from "./env10";
import { HeartP, Polish } from "./hook2";
import { clamp, ease, Rays, Title, TITLE, useFonts } from "./hook6";
import { Defs, Heart, Spin } from "./hook7";
import { Clock, LampOn, Moon, Txt } from "./hook8";
import { BigHand, Bg, BusStop, BusV, Defs9, Envelope, Floor, GY, HE, K, Leaves, Memory, SHE, ST, Tear, Tree, Umb, Window } from "./hook9";
import { Man, ManSide, Woman, WomanSide } from "./rig";

// "Anh Đã Xứng Đáng Với Em Chưa?" v2 — 1:03 to the end. His letters fold into paper cranes that fly ahead of him
// through a rain-soaked neon city, a train station, snow mountains and the sea, until the last crane lands in her hand.
// Same rules as v1 (one look each, her 0.95× on the same ground line) but every scene gets one big set with depth,
// cinematic light (rim glow, god rays, wet reflections) and a moving camera.
const FPS = 30;
const W = 1080;
const H = 1920;
const T = 12;
const START = 63.6;
const END_FULL = 247.6;
const fr = (t: number) => Math.round(t * FPS);
const A = (t: number) => t - START;

const AtCtx = createContext(0);
const useAbs = () => useContext(AtCtx) + useCurrentFrame();
const useLvl = () => ENV10[Math.min(ENV10.length - 1, useAbs())] ?? 0;
const useDur = () => useVideoConfig().durationInFrames;

// ---------- cast (same looks as v1) ----------
const RIM = { filter: "drop-shadow(0 0 10px rgba(170,210,255,0.55))" };
const WARM = { filter: "drop-shadow(0 0 12px rgba(255,210,150,0.6))" };
const Him: React.FC<{ x: number; y: number; s: number; pose?: object; back?: boolean; quiet?: boolean; rim?: object }> = ({ x, y, s, pose = {}, back, quiet, rim = RIM }) => {
  const lvl = useLvl();
  return <g style={rim}><Man x={x} y={y} s={s} outfit={HE} back={back} pose={pose} sing={!quiet && lvl > 0.08 ? lvl : undefined} /></g>;
};
const She: React.FC<{ x: number; y: number; s: number; pose?: object; smile?: number; back?: boolean; rim?: object }> = ({ x, y, s, pose = {}, smile = 0.4, back, rim = RIM }) =>
  <g style={rim}><Woman x={x} y={y} s={s * K} outfit={SHE} back={back} pose={pose} smile={smile} /></g>;
const heWalk = (step: number, s: number, x: number, y: number, dir: 1 | -1 = 1) => <g style={RIM}><ManSide x={x} y={y} s={s} dir={dir} step={step} outfit={HE} /></g>;
const sheWalk = (step: number, s: number, x: number, y: number, dir: 1 | -1 = 1, hold?: React.ReactNode) => <g style={RIM}><WomanSide x={x} y={y} s={s * K} dir={dir} step={step} outfit={SHE} hold={hold} /></g>;

// ---------- camera: eases from one framing to another over the scene ----------
export const Cam: React.FC<{ from: [number, number, number]; to: [number, number, number]; rot?: number; children: React.ReactNode }> = ({ from, to, rot = 0, children }) => {
  const p = ease(useCurrentFrame(), 0, useDur(), 0, 1, Easing.inOut(Easing.sin));
  const [x, y, s] = from.map((v, i) => v + (to[i] - v) * p);
  return <g transform={`translate(540,960) rotate(${rot * p}) scale(${s}) translate(${-540 - x},${-960 - y})`}>{children}</g>;
};

// ---------- weather & light ----------
// rain in three depths + drops sliding on the lens
export const Rain3: React.FC<{ o?: number; wind?: number; lens?: boolean; t?: number }> = ({ o = 1, wind = 6, lens = true, t }) => {
  const f0 = useCurrentFrame();
  const f = t ?? f0;
  const layer = (n: number, sp: number, len: number, w: number, op: number, seed: number) => Array.from({ length: n }).map((_, i) => {
    const y = ((f * sp + i * 397 + seed) % (H + 300)) - 150, x = ((i * 151 + seed * 3 + f * wind) % (W + 200)) - 100;
    return <line key={`${seed}-${i}`} x1={x} y1={y} x2={x - wind * 2} y2={y + len} stroke="#cfe0ff" strokeWidth={w} opacity={op} strokeLinecap="round" />;
  });
  return <g opacity={o}>{layer(60, 30, 30, 2, 0.35, 0)}{layer(40, 46, 60, 3, 0.5, 77)}{layer(10, 70, 160, 7, 0.25, 191)}
    {lens && [[180, 300, 22], [880, 520, 16], [300, 1400, 26], [760, 1600, 18], [960, 1100, 12]].map(([x, y, r], i) => <g key={i} transform={`translate(${x},${y + ((f * (0.3 + i * 0.15)) % 160)})`}><circle r={r} fill="#dbe8ff" opacity={0.18} /><circle cx={-r * 0.3} cy={-r * 0.3} r={r * 0.3} fill="#fff" opacity={0.5} /></g>)}</g>;
};
// wet asphalt: dark road with long reflections of the lights above and rippling puddles
export const Wet: React.FC<{ y: number; lights?: [number, string][]; c?: string }> = ({ y, lights = [], c = "#14182c" }) => {
  const f = useCurrentFrame();
  return <g><rect y={y} width={W} height={H - y} fill={c} />
    {lights.map(([x, col], i) => <g key={i}>{Array.from({ length: 10 }).map((_, k) => <rect key={k} x={x - 30 + Math.sin(f / 6 + k + i) * 10} y={y + 12 + k * ((H - y) / 10)} width={60 - k * 3} height={(H - y) / 14} rx={8} fill={col} opacity={0.42 - k * 0.035} />)}</g>)}
    {[[260, y + 140, 170], [800, y + 260, 140], [520, y + 420, 200]].map(([x, yy, r], i) => <g key={`p${i}`}><ellipse cx={x} cy={yy} rx={r} ry={r * 0.14} fill="#2a3150" opacity={0.6} />
      {[0, 1].map((k) => { const t = ((f + k * 20 + i * 9) % 40) / 40; return <ellipse key={k} cx={x + (k ? 40 : -50)} cy={yy} rx={10 + t * 60} ry={2 + t * 9} fill="none" stroke="#cfe0ff" strokeWidth={2} opacity={(1 - t) * 0.7} />; })}</g>)}
    <rect y={y} width={W} height={6} fill="#fff" opacity={0.12} /></g>;
};
// three-layer neon city; cam shifts the layers at different speeds
export const Neon: React.FC<{ y: number; cam?: number; dim?: number }> = ({ y, cam = 0, dim = 1 }) => {
  const f = useCurrentFrame();
  const signs = ["#ff5fa2", "#4fd8ff", "#ffd166", "#b18cff"];
  return <g>
    <g transform={`translate(${-cam * 0.2},0)`} opacity={0.55}>{Array.from({ length: 14 }).map((_, i) => { const h = 500 + ((i * 173) % 520); return <rect key={i} x={i * 90 - 60} y={y - h - 160} width={84} height={h + 400} fill="#1b2142" />; })}</g>
    <g transform={`translate(${-cam * 0.5},0)`}>{Array.from({ length: 8 }).map((_, i) => { const h = 380 + ((i * 211) % 420), x = i * 170 - 80, sc = signs[i % 4];
      return <g key={i}><rect x={x} y={y - h} width={160} height={h + 400} fill="#141936" />
        {Array.from({ length: Math.floor(h / 80) * 2 }).map((_, k) => <rect key={k} x={x + 30 + (k % 2) * 60} y={y - h + 30 + Math.floor(k / 2) * 80} width={36} height={40} fill="#ffd98a" opacity={(k * 5 + i) % 4 === 0 ? 0.8 * dim : 0.08} />)}
        {i % 2 === 0 && <g opacity={dim * (0.75 + 0.25 * Math.sin(f / 7 + i))}><rect x={x + 18} y={y - h + 60} width={124} height={44} rx={10} fill="none" stroke={sc} strokeWidth={6} /><rect x={x + 4} y={y - h + 46} width={152} height={72} rx={18} fill={sc} opacity={0.18} /></g>}
        {i % 2 === 1 && <g opacity={dim * (0.75 + 0.25 * Math.sin(f / 5 + i))}><rect x={x + 120} y={y - h + 120} width={22} height={150} rx={8} fill={sc} /><rect x={x + 108} y={y - h + 108} width={46} height={174} rx={18} fill={sc} opacity={0.2} /></g>}</g>; })}</g>
  </g>;
};
// headlight / taillight streams
export const Trails: React.FC<{ y: number; n?: number; dir?: 1 | -1 }> = ({ y, n = 8, dir = 1 }) => {
  const f = useCurrentFrame();
  return <g>{Array.from({ length: n }).map((_, i) => { const x = dir > 0 ? ((f * 40 + i * 260) % 1600) - 300 : 1300 - ((f * 40 + i * 260) % 1600); const red = i % 2 === 0;
    return <rect key={i} x={x} y={y + (i % 3) * 22} width={260} height={8} rx={4} fill={red ? "#ff4a5a" : "#fff4d0"} opacity={0.75} />; })}</g>;
};
export const Lightning: React.FC<{ at: number[] }> = ({ at }) => {
  const f = useCurrentFrame();
  const hit = at.find((a) => f >= a && f < a + 6);
  if (hit === undefined) return null;
  return <g><rect width={W} height={H} fill="#dfe8ff" opacity={0.45 * (1 - (f - hit) / 6)} /><path d="M640,0 L560,320 L660,330 L520,760 L620,770 L480,1150" stroke="#fff" strokeWidth={10} fill="none" opacity={1 - (f - hit) / 6} /></g>;
};
// origami crane, wings flapping
export const Crane: React.FC<{ x: number; y: number; s?: number; r?: number; c?: string; still?: boolean }> = ({ x, y, s = 1, r = 0, c = "#fff8ec", still }) => {
  const f = useCurrentFrame();
  const fl = still ? 0.3 : Math.sin(f / 4 + x / 50);
  return <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`} style={{ filter: "drop-shadow(0 0 8px rgba(255,240,200,0.7))" }}>
    <path d="M-90,10 L-20,-6 L0,20 Z" fill="#e8dcc6" /><path d="M0,20 L40,-10 L100,-60 L70,-10 L30,22 Z" fill={c} /><path d="M-90,10 L-110,-30 L-96,12 Z" fill={c} />
    <path d={`M-20,0 L20,0 L-10,${-90 * fl}`} fill="#f4ead8" /><path d={`M-20,4 L20,4 L10,${-70 * fl + 20}`} fill={c} opacity={0.9} />
  </g>;
};
// a stream of cranes along a gentle wave
const Flock: React.FC<{ n?: number; y: number; sp?: number; s?: number; dir?: 1 | -1 }> = ({ n = 7, y, sp = 6, s = 0.5, dir = 1 }) => {
  const f = useCurrentFrame();
  return <g>{Array.from({ length: n }).map((_, i) => { const x = ((f * sp + i * 210) % 1500) - 200; return <Crane key={i} x={dir > 0 ? x : W - x} y={y + Math.sin(f / 12 + i) * 50 + (i % 3) * 70} s={s * (0.7 + (i % 3) * 0.2)} r={dir > 0 ? -8 : 8} />; })}</g>;
};
export const Mountains: React.FC<{ cam?: number }> = ({ cam = 0 }) => <g>
  <g transform={`translate(${-cam * 0.2},0)`}><path d="M-200,1250 L150,700 L400,1000 L650,560 L950,980 L1250,640 L1500,1250 Z" fill="#8a9ac8" /><path d="M150,700 L230,820 L190,830 L120,760 Z M650,560 L740,690 L690,700 L600,640 Z M1250,640 L1330,760 L1280,770 L1200,700 Z" fill="#fff" /></g>
  <g transform={`translate(${-cam * 0.5},0)`}><path d="M-300,1500 L100,1000 L420,1300 L760,900 L1100,1300 L1400,1050 L1600,1500 Z" fill="#5a6898" /><path d="M100,1000 L180,1100 L60,1060 Z M760,900 L850,1010 L700,990 Z" fill="#f4f6fa" /></g>
</g>;
const Flowers: React.FC<{ y: number }> = ({ y }) => {
  const f = useCurrentFrame();
  return <g><rect y={y} width={W} height={H - y} fill="#6aa85a" />{Array.from({ length: 12 }).map((_, r) => { const yy = y + 20 + r * r * 5 + r * 20, sz = 4 + r * 1.6;
    return <g key={r}>{Array.from({ length: 18 }).map((_, i) => <circle key={i} cx={((i * 67 + r * 31) % 1120) - 20 + Math.sin(f / 15 + i + r) * 3} cy={yy} r={sz} fill={["#ff8fab", "#ffd166", "#fff", "#c9a0ff"][(i + r) % 4]} />)}</g>; })}</g>;
};
const Kitten = () => <g><ellipse cx={0} cy={-30} rx={46} ry={32} fill="#e8a060" /><circle cx={-40} cy={-66} r={30} fill="#e8a060" /><path d="M-62,-86 L-56,-112 L-44,-92 Z M-34,-92 L-24,-114 L-16,-88 Z" fill="#e8a060" /><circle cx={-50} cy={-68} r={5} fill="#2a2a2a" /><circle cx={-30} cy={-68} r={5} fill="#2a2a2a" /><path d="M40,-40 Q80,-60 70,-100" stroke="#e8a060" strokeWidth={12} fill="none" strokeLinecap="round" /></g>;
const Train: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x},${y})`}><rect x={0} y={-520} width={3000} height={480} rx={40} fill="#d8dee8" /><rect x={0} y={-180} width={3000} height={36} fill="#3a6fd8" />
    {Array.from({ length: 14 }).map((_, i) => <rect key={i} x={60 + i * 210} y={-460} width={160} height={200} rx={14} fill="#2a3450" />)}{Array.from({ length: 14 }).map((_, i) => <rect key={`d${i}`} x={240 + i * 420} y={-470} width={8} height={420} fill="#9aa4b8" />)}</g>
);

// ---------- scenes ----------
// 1 "anh vẫn giữ những dòng thư": by lamplight, her old letter folds itself into a paper crane
const C1 = () => {
  const f = useCurrentFrame();
  const fold = ease(f, 25, 70);
  return <g><Bg top="#141830" bot="#2e2a44" /><Window x={620} y={260} w={380} h={560} /><circle cx={300} cy={900} r={420} fill="#ffcf8a" opacity={0.14} />
    <path d="M200,700 L200,560 L280,500" stroke="#3a3a4a" strokeWidth={10} fill="none" /><path d="M230,480 L330,480 L300,540 L260,540 Z" fill="#ffd166" />
    <rect x={60} y={1260} width={960} height={40} rx={10} fill="#8a6a5a" /><rect x={60} y={1300} width={960} height={620} fill="#6a4a3a" />
    <rect x={120} y={1120} width={300} height={150} rx={10} fill="#a8703f" />{[0, 1, 2].map((i) => <Envelope key={i} x={210 + i * 60} y={1170} r={i * 6 - 6} s={0.5} />)}
    <g opacity={1 - fold}><rect x={460} y={960} width={340} height={300} fill="#fffaf0" transform={`rotate(-4,630,1110) scale(${1 - fold * 0.5})`} /><Txt x={490} y={1030} t="Gửi anh," s={44} c="#5a3a3a" /></g>
    <g opacity={fold}><Crane x={640 + fold * 60} y={1120 - fold * 260} s={1.6 * fold} still={fold < 1} /></g>
    <BigHand x={980} y={1500} rot={-40} s={0.8} /><Rain3 o={0.25} lens={false} /></g>;
};
// 2 "ước mơ được đón về giữa trời mưa": the bus stop — LED sign, the night bus arrives throwing spray
const C2 = () => {
  const f = useCurrentFrame();
  const bx = ease(f, 0, 50, 1500, 940, Easing.out(Easing.cubic));
  return <Cam from={[0, 0, 1.05]} to={[30, -20, 1]}><Bg top="#0c1028" bot="#23284a" /><Neon y={1350} dim={0.8} /><Wet y={1640} lights={[[300, "#4fd8ff"], [760, "#ffe9a8"], [940, "#ff5fa2"]]} />
    <BusStop x={330} y={1660} s={1.1} /><g transform="translate(330,960)"><rect x={-200} y={-40} width={400} height={80} rx={10} fill="#0a0a14" /><Txt x={0} y={20} t="Chuyến cuối 23:59" s={40} c="#ffb84a" anchor="middle" /></g>
    <Him x={330} y={1830} s={1.2} pose={{ rA1: -150, rA2: 10, rHold: <Umb /> }} />
    <BusV x={bx} y={1700} s={1.2} /><circle cx={bx - 400} cy={1520} r={30} fill="#fff4d0" /><path d={`M${bx - 410},1520 L${bx - 1100},1420 L${bx - 1100},1640 Z`} fill="#fff4d0" opacity={0.12} />
    {bx < 1000 && Array.from({ length: 12 }).map((_, i) => { const t = ease(f, 30, 50); return <circle key={i} cx={bx - 300 + i * 30} cy={1700 - t * (60 + (i % 4) * 40)} r={6} fill="#cfe0ff" opacity={1 - t} />; })}
    <Rain3 /><Crane x={600 + Math.sin(f / 20) * 30} y={1050} s={0.6} /></Cam>;
};
// 3 "chưa từng ngủ quên": high window over the city at 3 a.m., the crane on the sill
const C3 = () => {
  const f = useCurrentFrame();
  return <g><rect width={W} height={H} fill="#10132a" /><g><rect x={80} y={240} width={920} height={1160} fill="#0a0e24" /><Neon y={1500} cam={f * 0.6} /><Rain3 o={0.5} lens={false} /></g>
    <rect x={80} y={240} width={920} height={1160} fill="none" stroke="#3a3446" strokeWidth={40} /><rect x={60} y={1380} width={960} height={50} fill="#4a4050" />
    <Clock x={880} y={160} r={70} t={3 + f / 90} /><Crane x={760} y={1350} s={0.6} still />
    <Him x={360} y={2200} s={1.6} back quiet pose={{ lA1: 20, head: 4 }} /></g>;
};
// 4 "nếu anh đã có đôi tay không còn như em đã thấy": his hands cradle the crane, bokeh behind
const C4 = () => {
  const f = useCurrentFrame();
  return <g><Bg top="#1a2044" bot="#5a4a78" />{Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={(i * 211) % W} cy={300 + ((i * 337) % 900)} r={40 + (i % 4) * 25} fill={["#ffd166", "#4fd8ff", "#ff8fab"][i % 3]} opacity={0.12 + 0.05 * Math.sin(f / 10 + i)} />)}
    <BigHand x={410} y={1600} rot={22} curl={0.7} /><BigHand x={670} y={1600} rot={-22} curl={0.7} /><rect x={380} y={1480} width={70} height={26} rx={10} fill="#f0d0a0" transform="rotate(30,415,1493)" /><rect x={640} y={1500} width={70} height={26} rx={10} fill="#f0d0a0" transform="rotate(-25,675,1513)" />
    <Crane x={540} y={1260 + Math.sin(f / 10) * 10} s={1.5} still /><circle cx={540} cy={1250} r={220} fill="url(#soft)" opacity={0.35} /><Kira n={10} x={300} y={1000} w={480} h={420} c="#fff6d0" /></g>;
};
// 5 "thì liệu em có muốn được nắm bàn tay": the crane takes off out of the window and over the neon city — camera follows
const C5 = () => {
  const f = useCurrentFrame();
  const p = ease(f, 0, useDur());
  return <g><Bg top="#0c1028" bot="#2a2a58" /><Moon x={820} y={380} r={110} /><Neon y={1500} cam={p * 900} /><Wet y={1500} lights={[[200, "#ff5fa2"], [700, "#4fd8ff"]]} />
    <Crane x={300 + p * 300} y={1100 - p * 300 + Math.sin(f / 8) * 30} s={1.3} r={-10} /><Rain3 o={0.6} /></g>;
};
// 6 chorus "dù cho thế giới…": wide neon street in the rain, he walks, the crane leads the way
const C6 = () => {
  const f = useCurrentFrame();
  return <Cam from={[0, 0, 1.12]} to={[0, 40, 1]}><Bg top="#0a0e26" bot="#262a52" /><Neon y={1450} cam={f * 2} /><Wet y={1450} lights={[[150, "#ff5fa2"], [480, "#ffe9a8"], [820, "#4fd8ff"]]} />
    <Trails y={1500} /><g transform="translate(0,0)">{heWalk(f * 1.4, 1.15, 520, 1860)}</g>
    <Crane x={820 + Math.sin(f / 14) * 40} y={1000} s={0.7} /><Rain3 /></Cam>;
};
// 7 "làm cho trái tim anh xa rời": from the overpass — rivers of light below, tiny him crossing alone
const C7 = () => {
  const f = useCurrentFrame();
  return <Cam from={[0, 0, 1]} to={[0, 0, 1.12]} rot={3}><rect width={W} height={H} fill="#0c0e1e" />
    <path d="M300,0 L780,0 L1080,1920 L0,1920 Z" fill="#1a1e34" />{Array.from({ length: 6 }).map((_, i) => <line key={i} x1={380 + i * 64} y1={0} x2={60 + i * 192} y2={1920} stroke="#fff" strokeWidth={3} strokeDasharray="40 60" strokeDashoffset={-f * 12} opacity={0.3} />)}
    {Array.from({ length: 16 }).map((_, i) => { const lane = i % 6, y = ((f * (14 + lane * 2) + i * 230) % 2200) - 200, x = 380 + lane * 64 + (y / 1920) * (lane * 128 - 320); return <rect key={i} x={x - 6} y={y} width={12 + y / 80} height={140} rx={6} fill={lane < 3 ? "#ff4a5a" : "#fff4d0"} opacity={0.8} />; })}
    <rect x={0} y={880} width={W} height={120} fill="#2a2e48" /><rect x={0} y={870} width={W} height={10} fill="#5a5e80" /><rect x={0} y={1000} width={W} height={10} fill="#5a5e80" />
    {heWalk(f * 1.4, 0.36, 200 + f * 3, 960)}<Rain3 o={0.7} /></Cam>;
};
// 8 "anh vẫn sẽ đi tìm kiếm em": the train roars through the station; his coat and hair blown back
const C8 = () => {
  const f = useCurrentFrame();
  const tx = 1100 - f * 70;
  return <g><Bg top="#1a1e34" bot="#3a3e5a" />{Array.from({ length: 5 }).map((_, i) => <g key={i}><rect x={80 + i * 240} y={200} width={40} height={1300} fill="#2a2e44" /><rect x={40 + i * 240} y={200} width={120} height={40} fill="#3a3e58" /><circle cx={100 + i * 240} cy={260} r={20} fill="#fff4d0" opacity={0.8} /></g>)}
    <rect x={40} y={420} width={300} height={90} rx={10} fill="#0a0a14" /><Txt x={190} y={480} t="Sân ga số 2" s={40} c="#ffb84a" anchor="middle" />
    <Train x={tx} y={1400} /><rect y={1400} width={W} height={20} fill="#ffd166" /><rect y={1420} width={W} height={500} fill="#4a4e68" />
    {Array.from({ length: 10 }).map((_, i) => <line key={i} x1={((i * 140 - f * 50) % 1300) + 1100 - 1300} y1={900 + i * 40} x2={((i * 140 - f * 50) % 1300) + 1300 - 1300} y2={900 + i * 40} stroke="#fff" strokeWidth={3} opacity={tx > -2500 ? 0.4 : 0} />)}
    <Him x={540} y={1880} s={1.25} pose={{ lean: tx > -2500 ? -4 : 0, head: -6, lA1: 10 + Math.sin(f) * 3 }} /></g>;
};
// 9 "dù là cuối chân trời": cliff above the sea at sunset, the crane flying on toward the horizon
const C9 = () => {
  const f = useCurrentFrame();
  return <Cam from={[0, 60, 1.1]} to={[0, 0, 1]}><Bg top="#2a3a7a" bot="#f6a07a" /><circle cx={540} cy={1120} r={190} fill="#ffd27a" /><Rays x={540} y={1120} c="#fff1c2" o={0.45} />
    {[0, 1, 2].map((i) => <ellipse key={i} cx={(i * 420 + f * (1 + i)) % 1400 - 100} cy={420 + i * 160} rx={260} ry={50} fill="#ffd6c0" opacity={0.35} />)}
    <rect y={1120} width={W} height={800} fill="#3a5aa0" />{Array.from({ length: 12 }).map((_, i) => <rect key={i} x={540 - 140 + i * 12 + Math.sin(f / 8 + i) * 10} y={1140 + i * 30} width={280 - i * 24} height={8} fill="#ffe9a8" opacity={0.7 - i * 0.05} />)}
    <path d="M0,1460 L600,1420 Q690,1460 670,1920 L0,1920 Z" fill="#2a2440" /><Him x={520} y={1440} s={0.75} back quiet rim={WARM} pose={{ rA1: -40 }} />
    <Cumulus x={160} y={520} s={0.9} c="#ffe6d8" sh="#d89aa8" /><Cumulus x={860} y={760} s={0.6} c="#ffe6d8" sh="#d89aa8" /><Crane x={700 + f * 1.5} y={1000 - f * 0.8} s={0.5} /></Cam>;
};
// 10 "vì anh vẫn mong đợi một ngày nào đó": rooftop over the whole city, rain easing, moon through the clouds
const C10 = () => {
  const f = useCurrentFrame();
  return <Cam from={[0, -80, 1.15]} to={[0, 0, 1]}><Bg top="#0c1030" bot="#3a3866" /><Moon x={760} y={440} r={120} /><ellipse cx={600} cy={520} rx={420} ry={70} fill="#2a2c50" opacity={0.7} />
    <Neon y={1500} cam={f * 0.5} /><rect y={1600} width={W} height={320} fill="#1e2036" /><rect y={1560} width={W} height={14} fill="#4a4a6a" />{Array.from({ length: 18 }).map((_, i) => <rect key={i} x={i * 64} y={1480} width={8} height={90} fill="#4a4a6a" />)}<rect y={1480} width={W} height={8} fill="#4a4a6a" />
    <Him x={420} y={1880} s={1.3} back quiet pose={{ rA1: -20 }} /><Rain3 o={0.35} /><Crane x={680} y={1460} s={0.5} still /></Cam>;
};
// 11 "sẽ lại được ở bên đời": (dream, warm) walking together under one umbrella, the street glowing gold
const C11 = () => {
  const f = useCurrentFrame();
  return <g><Bg top="#4a3a6a" bot="#f0b08a" /><Neon y={1400} cam={f * 1.5} dim={0.6} /><Wet y={1400} c="#5a4060" lights={[[300, "#ffd166"], [800, "#ff8fab"]]} />
    <g transform={`translate(${-40 + f * 2},0)`}>{heWalk(f * 1.3 + 3, 1.2, 560, 1860)}{sheWalk(f * 1.3, 1.2, 400, 1860, 1, <Umb c="#e8607a" />)}</g>
    <Rain3 o={0.3} /><rect width={W} height={H} fill="#ffb070" opacity={0.15} /></g>;
};
// 12 "dù cho mai sau bao đời": the park bench through the seasons, camera slowly pushing in
const C12 = () => {
  const f = useCurrentFrame();
  const q = Math.min(3, Math.floor(f / 48));
  return <Cam from={[0, 0, 1]} to={[-60, 60, 1.12]}><Bg top={["#8ab0e0", "#5aa0e8", "#b07a5a", "#7a88a8"][q]} bot={["#ffe0ec", "#e8f6ff", "#f6c890", "#e8eef8"][q]} />
    <Mountains /><Floor y={1540} c={["#9ad27a", "#6cbf4e", "#c9963e", "#f4f6fa"][q]} />
    <Tree x={850} y={1580} c={["#f4b6c8", "#4faa3e", "#e8762a", "#fff"][q]} s={1.3} bare={q === 3} /><Tree x={160} y={1520} c={["#f8c8d8", "#5cb84a", "#f09040", "#fff"][q]} s={0.8} bare={q === 3} />
    <Leaves c={["#ffb3c6", "#7cc35e", "#e88a3a", "#fff"][q]} snow={q === 3} n={28} />
    <g transform="translate(420,1720) scale(1.1)"><rect x={-260} y={-300} width={520} height={40} rx={10} fill="#8a5a3a" /><rect x={-260} y={-190} width={520} height={46} rx={10} fill="#a8703f" /><rect x={-240} y={-150} width={30} height={150} fill="#5a3a26" /><rect x={210} y={-150} width={30} height={150} fill="#5a3a26" /></g>
    <Him x={420} y={1860} s={1.25} quiet pose={{ lA1: 15, rA1: -15, head: 8 }} />
    <Txt x={540} y={360} t={["Xuân", "Hạ", "Thu", "Đông"][q]} s={96} c="#fff" anchor="middle" /></Cam>;
};
// 13 "cùng cơn mưa đang rơi": a single raindrop in close-up holds her reflection — the camera dives into it
const C13 = () => {
  const f = useCurrentFrame();
  const z = ease(f, 30, 95, 1, 6, Easing.in(Easing.cubic));
  return <g><Bg top="#0c1028" bot="#232a50" /><Rain3 o={0.5} />
    <g transform={`translate(540,960) scale(${z}) translate(-540,-960)`}><circle cx={540} cy={960} r={260} fill="#9fc4ff" opacity={0.25} /><clipPath id="drop10"><circle cx={540} cy={960} r={250} /></clipPath>
      <g clipPath="url(#drop10)"><rect x={290} y={710} width={500} height={500} fill="#3a4a7a" /><LampOn x={430} y={1210} on={1} s={0.6} /><She x={600} y={1200} s={0.5} pose={{ head: -6 }} /></g>
      <circle cx={460} cy={860} r={50} fill="#fff" opacity={0.5} /><circle cx={540} cy={960} r={250} fill="none" stroke="#dbe8ff" strokeWidth={6} opacity={0.6} /></g></g>;
};
// 14 "nói với em rằng với tất cả tình yêu ở đây": he writes a new letter — "Anh đã xứng đáng với em chưa?" — folds it, sends it into the rain
const C14 = () => {
  const f = useCurrentFrame();
  const fold = ease(f, 70, 110);
  const fly = ease(f, 110, 190);
  return <g><Bg top="#141830" bot="#2e2a44" /><Window x={140} y={240} w={800} h={700} />
    <rect x={60} y={1200} width={960} height={720} fill="#6a4a3a" /><rect x={60} y={1170} width={960} height={40} rx={10} fill="#8a6a5a" />
    <g opacity={1 - fold}><rect x={280} y={1000} width={520} height={260} fill="#fffaf0" /><Txt x={540} y={1080} t="Anh đã xứng đáng" s={50} c="#3a2a3a" anchor="middle" /><Txt x={540} y={1160} t="với em chưa?" s={50} c="#3a2a3a" anchor="middle" />
      <rect x={300 + Math.min(1, f / 60) * 460} y={1200} width={12} height={60} fill="#3a3a4a" transform="rotate(30)" /></g>
    <Crane x={540 + fly * 300} y={1100 - fly * 700} s={1.4 * Math.max(0.2, fold) * (1 - fly * 0.5)} r={-fly * 15} still={fly === 0} />
    <BigHand x={860} y={1560} rot={-35} s={0.8} /></g>;
};
// 15 interlude: the crane flies over the rain city at night
const C15 = () => {
  const f = useCurrentFrame();
  return <g><Bg top="#0a0d24" bot="#262c56" /><Moon x={260} y={380} r={90} /><g transform="translate(0,200)"><Neon y={1500} cam={f * 4} /></g><Wet y={1700} lights={[[300, "#4fd8ff"], [700, "#ff5fa2"]]} />
    <Crane x={540} y={820 + Math.sin(f / 10) * 40} s={1.4} r={-6} /><Rain3 o={0.6} /></g>;
};
// 16 interlude: over snow mountains
const C16 = () => {
  const f = useCurrentFrame();
  return <g><Bg top="#5a6aa8" bot="#e8eef8" /><Mountains cam={f * 4} /><g transform="translate(0,300)"><Mountains cam={f * 9} /></g><rect y={1700} width={W} height={220} fill="#f4f6fa" />
    <Leaves c="#fff" snow n={40} /><Crane x={540} y={760 + Math.sin(f / 10) * 40} s={1.4} r={-6} /></g>;
};
// 17 interlude: over the moonlit sea
const C17 = () => {
  const f = useCurrentFrame();
  return <g><Bg top="#060a26" bot="#2a3466" /><Moon x={540} y={700} r={170} /><rect y={1150} width={W} height={770} fill="#1a2858" />
    {Array.from({ length: 16 }).map((_, i) => <rect key={i} x={540 - 120 + i * 8 + Math.sin(f / 7 + i) * 14} y={1170 + i * 40} width={240 - i * 12} height={8} rx={3} fill="#fff1c2" opacity={0.75 - i * 0.04} />)}
    {Array.from({ length: 10 }).map((_, i) => <path key={`w${i}`} d={`M${((i * 233 + f * 4) % 1300) - 100},${1220 + (i * 61) % 660} q40,-12 80,0`} stroke="#6a7ac8" strokeWidth={3} fill="none" opacity={0.6} />)}
    <Crane x={540} y={1000 + Math.sin(f / 10) * 40} s={1.3} r={-6} /></g>;
};
// 18 interlude: the crane taps on a warm window — she is inside, and turns
const C18 = () => {
  const f = useCurrentFrame();
  const turn = ease(f, 60, 90);
  return <g><Bg top="#10142e" bot="#262c50" /><rect x={140} y={400} width={800} height={1100} fill="#ffcf9a" /><rect x={140} y={400} width={800} height={1100} fill="#ffb070" opacity={0.25} />
    <g clipPath="url(#win18)"><clipPath id="win18"><rect x={140} y={400} width={800} height={1100} /></clipPath><rect x={600} y={900} width={260} height={30} fill="#a8703f" /><path d="M760,880 L760,780 L700,740" stroke="#5a4a3a" strokeWidth={8} fill="none" /><path d="M660,720 L740,720 L720,770 L680,770 Z" fill="#fff4d0" />
      <Spin x={420} t={turn * 0.5} front={<She x={420} y={1900} s={1.3} back />} back={<She x={420} y={1900} s={1.3} smile={0.2} pose={{ head: 6 }} />} /></g>
    <rect x={140} y={400} width={800} height={1100} fill="none" stroke="#e8dcc8" strokeWidth={26} /><line x1={540} y1={400} x2={540} y2={1500} stroke="#e8dcc8" strokeWidth={14} />
    <Crane x={800 + Math.sin(f / 6) * 10} y={700 + Math.sin(f / 9) * 14} s={0.9} r={-10} /><Kira n={10} x={200} y={900} w={460} h={500} c="#fff6d0" o={ease(f, 80, 100)} /><Rain3 o={0.4} /></g>;
};
// 19 "giờ đây tâm tư này": she unfolds the crane and reads his question
const C19 = () => {
  const f = useCurrentFrame();
  const o = ease(f, 10, 50);
  return <g><Bg top="#4a3040" bot="#c98a7a" /><circle cx={540} cy={800} r={520} fill="#ffcf9a" opacity={0.25} />
    <She x={540} y={2650} s={2.3} pose={{ lA1: 30, lA2: -120, rA1: -30, rA2: 120, head: 4 }} smile={0.3} rim={WARM} />
    <g transform="translate(540,1900)"><Crane x={0} y={0} s={1.3 * (1 - o)} still /><g opacity={o}><rect x={-260} y={-130} width={520} height={260} fill="#fffaf0" /><Txt x={0} y={-30} t="Anh đã xứng đáng" s={48} anchor="middle" /><Txt x={0} y={50} t="với em chưa?" s={48} anchor="middle" /></g></g></g>;
};
// 20 "phải đợi lâu ở đằng sau đôi hàng mi": close on her eyes, a tear she lets fall
const C20 = () => <g><Bg top="#3a2a40" bot="#a07a8a" /><She x={540} y={4200} s={5.9} pose={{ head: 2 }} smile={0.2} rim={WARM} /><Tear x={430} y={880} s={2} /></g>;
// 21 "ước sẽ luôn đặt em ở trên" (memory): he holds the umbrella over her on the old street
const C21 = () => (
  <g><Bg top="#3a3046" bot="#6a5a68" /><Wet y={1640} c="#3e3444" lights={[[260, "#ffd166"]]} /><LampOn x={180} y={1640} on={1} s={0.9} />
    <Him x={380} y={GY} s={ST} quiet pose={{ rA1: -145, rA2: 10, rHold: <Umb c="#e8607a" /> }} /><She x={690} y={GY} s={ST} smile={1} pose={{ head: -8 }} />
    <Rain3 o={0.4} /><Memory /></g>
);
// 22 "những khi cần luôn ở bên" (memory): night bus, standing in the aisle, sharing earphones
const C22 = () => {
  const f = useCurrentFrame();
  return <g><rect width={W} height={H} fill="#2a2a3a" />{[0, 1, 2].map((i) => <g key={i}><rect x={40 + i * 340} y={380} width={320} height={520} rx={20} fill="#141a34" />
      <g clipPath={`url(#bw${i})`}><clipPath id={`bw${i}`}><rect x={40 + i * 340} y={380} width={320} height={520} rx={20} /></clipPath><g transform={`translate(${-(f * 8) % 600},0)`}><Neon y={950} /></g></g></g>)}
    <rect y={280} width={W} height={20} fill="#9aa4b8" />{[200, 540, 880].map((x, i) => <g key={i}><line x1={x} y1={300} x2={x} y2={420} stroke="#9aa4b8" strokeWidth={6} /><circle cx={x} cy={440} r={22} fill="none" stroke="#9aa4b8" strokeWidth={8} /></g>)}
    <rect y={1500} width={W} height={420} fill="#3a3a4c" />
    <g transform={`rotate(${Math.sin(f / 20) * 1.2},540,1900)`}><Him x={640} y={GY} s={ST} quiet pose={{ rA1: -168, rA2: 0, lA1: 10 }} /><She x={420} y={GY} s={ST} smile={1} pose={{ head: 10 }} />
      <path d="M480,800 Q540,900 600,790" stroke="#fff" strokeWidth={4} fill="none" /></g><Memory /></g>;
};
// 23 "sẽ chẳng buông lời cay nghiệt khiến em khóc": she hugs his letter, smiling through tears under her night lamp
const C23 = () => (
  <g><Bg top="#2a2238" bot="#6a4a58" /><circle cx={820} cy={760} r={360} fill="#ffcf9a" opacity={0.2} /><path d="M820,1400 L820,820" stroke="#5a4a3a" strokeWidth={10} /><path d="M740,780 L900,780 L870,700 L770,700 Z" fill="#ffe9c2" />
    <Floor y={1600} c="#3a2a38" /><She x={420} y={GY} s={ST} smile={0.7} rim={WARM} pose={{ lA1: 40, lA2: -130, rA1: -40, rA2: 130, head: 8 }} />
    <g transform="translate(420,1480)"><Envelope x={0} y={0} s={0.7} open={1} /></g><Tear x={400} y={950} s={1.2} /></g>
);
// 24 "anh vẫn giữ những dòng thư": he trudges up a snowy mountain path, letters tucked in his coat
const C24 = () => {
  const f = useCurrentFrame();
  return <Cam from={[0, 0, 1]} to={[40, -40, 1.1]}><Bg top="#6a78b0" bot="#e0e6f4" /><Mountains cam={f} /><path d="M0,1500 Q540,1340 1080,1460 V1920 H0 Z" fill="#f4f6fa" />
    {Array.from({ length: 8 }).map((_, i) => <ellipse key={i} cx={200 + i * 60 - f} cy={1560 + i * 6} rx={14} ry={6} fill="#c8d0e0" />)}
    {heWalk(f * 0.9, 0.95, 420 + f * 1.6, 1620)}<Leaves c="#fff" snow n={50} /><Crane x={760 + Math.sin(f / 10) * 30} y={1050} s={0.6} /></Cam>;
};
// 25 "ước mơ được đón về giữa trời mưa": now she runs out into the rain, umbrella in hand
const C25 = () => {
  const f = useCurrentFrame();
  return <g><Bg top="#0c1028" bot="#23284a" /><Neon y={1400} cam={f * 3} /><Wet y={1640} lights={[[300, "#ff5fa2"], [780, "#4fd8ff"]]} />
    {sheWalk(f * 3, 1.15, 540, 1840, -1, <Umb c="#e8607a" />)}<Rain3 /></g>;
};
// 26 "nếu anh đã có đôi tay không còn như em đã thấy": his changed hands — sheltering a soaked kitten under his umbrella
const C26 = () => {
  const f = useCurrentFrame();
  return <g><Bg top="#141a38" bot="#30385a" /><Wet y={1500} lights={[[700, "#ffe9a8"]]} /><LampOn x={640} y={1500} on={1} s={0.9} />
    <g transform="translate(520,1720) scale(1.2)"><Kitten /></g>
    <Him x={300} y={1880} s={1.4} quiet pose={{ rA1: -120, rA2: 30, rHold: <g transform="rotate(30)"><Umb /></g>, nod: 0.3 }} />
    <Rain3 o={0.8} /><g opacity={ease(f, 30, 50)}><Heart x={520} y={1500} s={0.25} /></g></g>;
};
// 27 "thì liệu em có muốn được nắm bàn tay": split — his hand from the left, hers from the right, almost meeting at the seam
const C27 = () => {
  const f = useCurrentFrame();
  const r = ease(f, 0, 60);
  return <g><clipPath id="hL"><rect width={540} height={H} /></clipPath><clipPath id="hR"><rect x={540} width={540} height={H} /></clipPath>
    <g clipPath="url(#hL)"><Bg top="#141a38" bot="#3a4468" /><Rain3 o={0.6} lens={false} /><BigHand x={-120 + r * 200} y={1040} rot={70} s={1.1} /></g>
    <g clipPath="url(#hR)"><Bg top="#4a3046" bot="#c98a7a" /><Rain3 o={0.4} lens={false} /><BigHand x={1200 - r * 200} y={880} rot={-110} s={1.0} sleeve="#f2d2c6" skin="#f3d6bd" /></g><Speed o={0.35} r0={300} /><Kira n={5} x={470} y={900} w={140} h={140} />
    <rect x={536} width={8} height={H} fill="#fff" opacity={0.8} /></g>;
};
// 28 chorus 2 "dù cho thế giới…": the storm — wind, lightning; he walks into it, umbrella straining
const C28 = () => {
  const f = useCurrentFrame();
  return <Cam from={[0, 0, 1.08]} to={[0, 0, 1]} rot={-2}><Bg top="#06081a" bot="#1c2040" /><Lightning at={[10, 70]} />
    {[0, 1, 2].map((i) => <ellipse key={i} cx={((i * 500 - f * 6) % 1600) + 1300 - 1600} cy={300 + i * 120} rx={420} ry={110} fill="#2a2e4a" />)}
    <Neon y={1500} dim={0.4} /><Wet y={1640} />
    <Him x={540} y={1880} s={1.3} pose={{ lean: 8, rA1: -150, rA2: 20, rHold: <g transform={`rotate(${-20 + Math.sin(f / 3) * 8})`}><Umb /></g>, head: 10 }} />
    <Rain3 wind={22} /></Cam>;
};
// 29 "xa rời": a near miss — he is on the departing train, she on the platform, neither sees the other
const C29 = () => {
  const f = useCurrentFrame();
  const tx = 200 - f * 22;
  return <g><Bg top="#1a1e34" bot="#3a3e5a" /><Train x={tx} y={1350} /><g transform={`translate(${tx + 270},0)`}><Him x={0} y={1240} s={0.5} back quiet /></g>
    <rect y={1350} width={W} height={20} fill="#ffd166" /><rect y={1370} width={W} height={550} fill="#4a4e68" />
    <She x={760} y={1860} s={1.2} pose={{ head: 10 }} smile={0} /><Rain3 o={0.3} lens={false} /></g>;
};
// 30 "anh vẫn đi tìm kiếm em": running across the overpass, light streams below
const C30 = () => {
  const f = useCurrentFrame();
  return <g><Bg top="#0c0e24" bot="#2a2e52" /><Neon y={1300} cam={f * 6} /><rect y={1300} width={W} height={620} fill="#14182c" /><Trails y={1520} n={10} /><Trails y={1640} n={10} dir={-1} />
    <rect y={1280} width={W} height={40} fill="#3a3e5a" />{Array.from({ length: 18 }).map((_, i) => <rect key={i} x={((i * 64 - f * 18) % 1152) + 1152 - 1152} y={1180} width={8} height={100} fill="#3a3e5a" />)}<rect y={1180} width={W} height={8} fill="#3a3e5a" />
    <Streaks o={0.5} dir={1} /><Speed x={540} y={1050} o={0.45} r0={330} />{heWalk(f * 3.4, 0.85, 540, 1290)}{[0, 1, 2].map((i) => { const t = ((f + i * 6) % 18) / 18; return <circle key={`d${i}`} cx={480 - t * 120} cy={1280 - t * 30} r={12 + t * 26} fill="#8a90b0" opacity={(1 - t) * 0.5} />; })}<Rain3 wind={10} /></g>;
};
// 31 "dù là cuối chân trời": the mountain summit at dawn, the crane leading on
const C31 = () => {
  const f = useCurrentFrame();
  return <Cam from={[0, 100, 1.15]} to={[0, 0, 1]}><Bg top="#3a4a90" bot="#ffc0a0" /><circle cx={700} cy={1000} r={150} fill="#ffd27a" /><Rays x={700} y={1000} c="#fff1c2" o={0.4} /><Mountains />
    <path d="M100,1920 L540,1260 L980,1920 Z" fill="#e8ecf6" /><path d="M540,1260 L620,1380 L560,1360 L500,1400 Z" fill="#fff" />
    <Him x={540} y={1290} s={0.5} back quiet rim={WARM} pose={{ rA1: -160 }} /><Crane x={720 + f} y={1060 - f * 0.5} s={0.5} /><Leaves c="#fff" snow n={14} /><Cumulus x={180} y={620} s={0.7} c="#ffe6e0" sh="#b8a0c8" /><Kira n={8} y={200} h={700} /></Cam>;
};
// 32 "vì anh vẫn mong đợi": the lighthouse sweeps the night sea; he waits on the rocks
const C32 = () => {
  const f = useCurrentFrame();
  const a = f / 30;
  return <g><Bg top="#060a24" bot="#20285a" /><Moon x={200} y={360} r={80} /><rect y={1200} width={W} height={720} fill="#141e48" />
    <path d={`M800,700 L${800 + Math.cos(a) * 1400},${700 + Math.sin(a) * 200 - 160} L${800 + Math.cos(a) * 1400},${700 + Math.sin(a) * 200 + 160} Z`} fill="#fff6c8" opacity={0.18} />
    <path d="M740,1300 L770,720 L830,720 L860,1300 Z" fill="#f4f0f6" />{[0, 1, 2].map((i) => <rect key={i} x={755 + i * 4} y={820 + i * 160} width={90 - i * 8} height={40} fill="#e8607a" />)}<rect x={760} y={660} width={80} height={60} fill="#fff6c8" /><path d="M750,660 L800,610 L850,660 Z" fill="#3a3a4a" />
    <path d="M0,1500 L500,1420 L700,1500 L1080,1460 V1920 H0 Z" fill="#1a1a30" /><Him x={300} y={1520} s={0.8} back quiet pose={{ rA1: -10 }} /></g>;
};
// 33 "sẽ lại được ở bên đời": she follows a trail of paper cranes left along the wet street
const C33 = () => {
  return <Cam from={[0, 0, 1]} to={[0, -40, 1.1]}><Bg top="#10142e" bot="#2e3458" /><Neon y={1300} dim={0.7} /><Wet y={1300} lights={[[540, "#ffe9a8"]]} />
    {Array.from({ length: 7 }).map((_, i) => { const t = i / 6; return <Crane key={i} x={540 + Math.sin(i * 1.3) * 200 * (1 - t * 0.6)} y={1880 - t * 540} s={0.6 - t * 0.4} still />; })}
    <She x={540} y={1500} s={0.6} back pose={{ rA1: -150, rA2: 10, rHold: <Umb c="#e8607a" /> }} /><Rain3 o={0.6} /></Cam>;
};
// 34 "dù cho mai sau chịu bao…": the moon waxes and wanes over the sea — time passing
const C34 = () => {
  const f = useCurrentFrame();
  const ph = (f / 20) % 1;
  return <g><Bg top="#060a26" bot="#232c5c" />{[0, 1, 2, 3, 4].map((i) => <g key={i}><circle cx={180 + i * 180} cy={500 + Math.abs(i - 2) * 60} r={60} fill="#fff6dc" opacity={0.9} /><circle cx={180 + i * 180 + (i - 2) * 30 + ph * 20} cy={500 + Math.abs(i - 2) * 60} r={60} fill="#0a0e2c" opacity={i === 2 ? 0 : 0.95} /></g>)}
    <rect y={1200} width={W} height={720} fill="#1a2858" />{Array.from({ length: 12 }).map((_, i) => <rect key={i} x={540 - 80 + i * 6 + Math.sin(f / 7 + i) * 12} y={1220 + i * 34} width={160 - i * 12} height={7} fill="#fff1c2" opacity={0.6 - i * 0.04} />)}
    <Him x={540} y={1880} s={1.2} back quiet /></g>;
};
// 35 interlude: hundreds of cranes stream across the sky toward one bridge
const C35 = () => (
  <g><Bg top="#141a40" bot="#4a4a7a" /><Neon y={1500} dim={0.5} /><Wet y={1500} /><Flock n={14} y={500} sp={10} s={0.5} /><Flock n={10} y={1000} sp={7} s={0.35} dir={-1} /><Rain3 o={0.4} /></g>
);
// 36 the bridge at night: he arrives from the left, she from the right, umbrellas low — they don't see each other yet
const C36 = () => {
  const f = useCurrentFrame();
  return <g><Bg top="#0c1030" bot="#2a2e5a" /><Moon x={540} y={420} r={100} o={0.5} /><rect y={1400} width={W} height={520} fill="#141e48" />
    <rect y={1340} width={W} height={40} fill="#4a5070" />{Array.from({ length: 18 }).map((_, i) => <rect key={i} x={i * 64} y={1220} width={8} height={120} fill="#4a5070" />)}<rect y={1220} width={W} height={10} fill="#4a5070" />
    {[150, 930].map((x, i) => <LampOn key={i} x={x} y={1340} on={1} s={0.8} />)}
    {heWalk(f * 1.3, 0.9, 80 + f * 3.2, 1350)}
    {sheWalk(f * 1.3, 0.9, 1000 - f * 3.2, 1350, -1, <Umb c="#e8607a" />)}<Rain3 o={0.6} /></g>;
};
// 37 "với tất cả tình yêu này anh đã xứng với em": they pass back to back — then she stops
const C37 = () => {
  const f = useCurrentFrame();
  const stop = ease(f, 60, 90);
  return <Cam from={[0, 0, 1]} to={[0, 0, 1.12]}><Bg top="#0c1030" bot="#2a2e5a" /><Wet y={1600} lights={[[540, "#ffe9a8"]]} /><LampOn x={540} y={1600} on={1} />
    <Him x={420 - f * 1.5} y={GY} s={ST} back pose={{ rA1: -150, rA2: 10, rHold: <Umb /> }} />
    <g transform={`translate(${f * 1.5 * (1 - stop)},0)`}><She x={680} y={GY} s={ST} smile={0} pose={{ rA1: -150, rA2: 10, rHold: <Umb c="#e8607a" />, head: -stop * 12 }} /></g><Rain3 /></Cam>;
};
// 38 bridge: the storm peaks — lightning, his umbrella torn from his hand
const C38 = () => {
  const f = useCurrentFrame();
  const u = ease(f, 20, 80);
  return <g><Bg top="#04061a" bot="#1a1e40" /><Lightning at={[18, 100, 160]} /><rect y={1400} width={W} height={520} fill="#101634" /><rect y={1340} width={W} height={40} fill="#3a4060" />
    <Him x={540} y={1860} s={1.3} pose={{ rA1: -150 + u * 60, lean: 6, head: -10 }} />
    <g transform={`translate(${620 + u * 600},${900 - u * 700}) rotate(${u * 400})`}><Umb /></g><Rain3 wind={26} /></g>;
};
// 39 slow motion: he turns — raindrops hang in the air
const C39 = () => {
  const f = useCurrentFrame();
  const t = ease(f, 0, 60);
  return <g><Bg top="#0c1030" bot="#2e3460" /><Rain3 t={40 + f * 0.15} o={0.9} /><rect y={1600} width={W} height={320} fill="#14182c" />
    <Spin x={540} t={0.5 + t * 0.5} front={<Him x={540} y={GY} s={ST} quiet pose={{ head: -6 }} />} back={<Him x={540} y={GY} s={ST} back quiet />} />
    <circle cx={540} cy={1100} r={420} fill="url(#soft)" opacity={0.15 + t * 0.2} /></g>;
};
// 40 bridge climax "rồi tình yêu này…": she steps in and lifts her umbrella over him; the clouds break, moonlight pours down
const C40 = () => {
  const f = useCurrentFrame();
  const open = ease(f, 30, 120);
  return <g><Bg top="#0c1030" bot="#3a3a70" /><g opacity={open}><Rays x={540} y={300} c="#fff1c2" o={0.5} /><Moon x={540} y={300} r={130} /></g>
    {[-1, 1].map((sd) => <ellipse key={sd} cx={540 + sd * (380 + open * 500)} cy={300} rx={520} ry={180} fill="#1a1e40" />)}
    <Wet y={1600} lights={[[540, "#fff1c2"]]} /><Him x={420} y={GY} s={ST} quiet pose={{ head: 8 }} /><She x={690} y={GY} s={ST} smile={open} pose={{ rA1: -150, rA2: 10, rHold: <Umb c="#e8607a" />, head: -10 }} />
    <Rain3 o={1 - open} /></g>;
};
// 41 the rain stops, the last drops glitter in the light; the camera circles them
const C41 = () => {
  const f = useCurrentFrame();
  const t = ease(f, 0, useDur());
  return <g><Bg top="#1a2050" bot="#7a6aa8" /><Rays x={540} y={300} c="#fff1c2" o={0.5} /><Moon x={540} y={300} r={130} />
    {Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={(i * 137) % W} cy={(i * 251) % 1500 + 200 + Math.sin(f / 20 + i) * 10} r={4} fill="#fff6d8" opacity={0.4 + 0.5 * Math.abs(Math.sin(f / 9 + i))} />)}
    <Wet y={1600} c="#2a2c4a" lights={[[540, "#fff1c2"]]} />
    <Spin x={540} t={t} front={<g><Him x={680} y={GY} s={ST} quiet pose={{ lA1: 40 }} /><She x={420} y={GY} s={ST} smile={1} pose={{ rA1: -40 }} /></g>} back={<g><Him x={400} y={GY} s={ST} back quiet /><She x={660} y={GY} s={ST} back /></g>} /></g>;
};
// 42 final chorus: close embrace as the cranes circle them
const C42 = () => {
  const f = useCurrentFrame();
  return <g><Bg top="#2a2a6a" bot="#d8a0b8" /><Rays x={540} y={600} c="#fff1c2" o={0.35} />
    <Him x={680} y={2650} s={2.3} quiet pose={{ lA1: 70, lA2: 50, head: 12 }} rim={WARM} /><She x={420} y={2650} s={2.3} smile={1} pose={{ rA1: -80, rA2: -60, head: -12 }} rim={WARM} />
    {Array.from({ length: 6 }).map((_, i) => { const a = f / 25 + (i / 6) * Math.PI * 2; return <Crane key={i} x={540 + Math.cos(a) * 420} y={900 + Math.sin(a) * 160} s={0.6} r={Math.cos(a) * 15} />; })}</g>;
};
// 43 "anh vẫn sẽ đi tìm kiếm em dù là cuối chân trời": walking together through the flower field at dawn
const C43 = () => {
  const f = useCurrentFrame();
  return <Cam from={[0, 0, 1.1]} to={[0, -40, 1]}><Bg top="#7a9ae0" bot="#ffd8b8" /><circle cx={540} cy={1180} r={160} fill="#ffe08a" /><Rays x={540} y={1180} c="#fff1c2" o={0.4} />
    <Mountains /><Flowers y={1300} />{sheWalk(f * 1.3, 1.1, 430, 1860)}{heWalk(f * 1.3 + 3, 1.1, 580, 1860)}<Flock n={5} y={600} s={0.4} sp={4} /></Cam>;
};
// 44 "sẽ lại được quay về nơi": back at the old bus stop — sunshine now, together, the bus arriving
const C44 = () => {
  const f = useCurrentFrame();
  const bx = ease(f, 0, 70, 1500, 980, Easing.out(Easing.cubic));
  return <g><Bg top="#6aa0e8" bot="#fff0e0" /><circle cx={860} cy={360} r={100} fill="#ffd27a" /><rect y={1660} width={W} height={260} fill="#c8c0b8" />
    <BusStop x={330} y={1660} s={1.1} /><Him x={430} y={1860} s={1.25} quiet pose={{ lA1: 40 }} rim={WARM} /><She x={250} y={1860} s={1.25} smile={1} pose={{ rA1: -40 }} rim={WARM} />
    <BusV x={bx} y={1700} s={1.2} /></g>;
};
// 45 "dù cho mãi mãi": sunrise from the rooftop, a flock of cranes released over the city
const C45 = () => {
  return <Cam from={[0, 40, 1]} to={[0, -40, 1.12]}><Bg top="#5a6ab0" bot="#ffc890" /><circle cx={540} cy={1250} r={200} fill="#ffd27a" /><Rays x={540} y={1250} c="#fff1c2" o={0.45} />
    <Neon y={1500} dim={0.2} /><rect y={1600} width={W} height={320} fill="#4a3a50" /><Him x={620} y={1880} s={1.2} back quiet pose={{ rA1: -160 }} rim={WARM} /><She x={440} y={1880} s={1.2} back pose={{ lA1: 160 }} rim={WARM} />
    <Flock n={12} y={700} s={0.55} sp={8} /></Cam>;
};
// 46 "niềm…": she gives him a crane she folded — her answer
const C46 = () => {
  const f = useCurrentFrame();
  const g = ease(f, 0, 40);
  return <g><Bg top="#6a5a98" bot="#ffd0b8" />
    <She x={380} y={2700} s={2.4} smile={1} rim={WARM} pose={{ rA1: -60 - g * 20, rA2: -40, head: -8 }} /><Him x={720} y={2700} s={2.4} quiet rim={WARM} pose={{ lA1: 40 + g * 20, lA2: 30, head: 10 }} />
    <Crane x={540} y={1450 - g * 60} s={1.1} c="#ffd6e0" still /></g>;
};
// 47 "…đường… ánh…": he unfolds it — "Em vẫn chờ anh"
const C47 = () => {
  const f = useCurrentFrame();
  const o = ease(f, 10, 50);
  return <g><Bg top="#7a6aa8" bot="#ffe0c8" /><circle cx={540} cy={1000} r={460} fill="url(#soft)" opacity={0.5} />
    <BigHand x={300} y={1700} rot={30} s={1.1} /><BigHand x={780} y={1700} rot={-30} s={1.1} />
    <g transform="translate(540,1080)"><Crane x={0} y={0} s={1.4 * (1 - o)} c="#ffd6e0" still /><g opacity={o}><rect x={-300} y={-160} width={600} height={320} fill="#fff0f4" /><Txt x={0} y={-20} t="Em vẫn chờ anh" s={64} anchor="middle" c="#c0305a" /><path transform="translate(0,80) scale(0.35)" d={HeartP} fill="#e8607a" /></g></g></g>;
};
// 48 "cơn mưa…": sun-shower and a rainbow; they laugh under one umbrella
const C48 = () => {
  const f = useCurrentFrame();
  return <g><Bg top="#7aaae8" bot="#fff0e0" /><g opacity={0.7}>{["#ff6b6b", "#ffb84a", "#ffe08a", "#7cd67a", "#6ab0ff", "#a080ff"].map((c, i) => <path key={i} d={`M-100,1500 A${760 - i * 30},${760 - i * 30} 0 0 1 ${1180},1500`} stroke={c} strokeWidth={30} fill="none" transform={`translate(0,${i * 30})`} />)}</g>
    <Flowers y={1500} /><Rain3 o={0.25} lens={false} />
    <Him x={420} y={GY} s={ST} quiet rim={WARM} pose={{ rA1: -145, rA2: 10, rHold: <Umb c="#e8607a" />, head: Math.sin(f / 6) * 4 }} /><She x={690} y={GY} s={ST} smile={1} rim={WARM} pose={{ head: -8 + Math.sin(f / 6) * 4 }} /></g>;
};
// 49 "sáng đầy sương": misty morning field, their silhouettes small
const C49 = () => (
  <g><Bg top="#c8d4f0" bot="#fff4e8" /><Mountains /><Flowers y={1450} />{[0, 1, 2].map((i) => <rect key={i} y={1250 + i * 120} width={W} height={160} fill="#fff" opacity={0.35} />)}
    <Him x={600} y={1560} s={0.6} back quiet pose={{ lA1: 20 }} /><She x={490} y={1560} s={0.6} back pose={{ rA1: -20 }} /></g>
);
// 50 outro: the cranes rise; the title asks its question one last time
const C50 = () => {
  const f = useCurrentFrame();
  const t = ease(f, 20, 50, 0, 1, Easing.out(Easing.back(1.4)));
  return <g><Bg top="#8a9ae0" bot="#ffe0d0" /><Rays x={540} y={1200} c="#fff1c2" o={0.4} /><Flowers y={1550} />
    <Him x={620} y={1780} s={0.9} back quiet pose={{ lA1: 20 }} rim={WARM} /><She x={480} y={1780} s={0.9} back pose={{ rA1: -20 }} rim={WARM} /><Flock n={10} y={800} s={0.5} sp={5} />
    <g transform={`translate(540,0) scale(${t}) translate(-540,0)`} opacity={t}><Title text="Anh Đã Xứng Đáng" y={360} s={0.85} c="#fff" stroke="#3a4766" /><Title text="Với Em Chưa?" y={490} s={0.85} c="#ffe0ec" stroke="#3a4766" />
      <Heart x={540} y={600} s={0.35} c="#e8607a" /></g></g>;
};

// ---------- anime FX ----------
const rnd = (n: number) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };
// focus lines (shuchusen), re-drawn every 2 frames so they flicker
export const Speed: React.FC<{ x?: number; y?: number; o?: number; n?: number; r0?: number; c?: string }> = ({ x = 540, y = 960, o = 1, n = 70, r0 = 380, c = "#fff" }) => {
  const f = Math.floor(useCurrentFrame() / 2);
  return <g opacity={o}>{Array.from({ length: n }).map((_, i) => {
    const a = (i / n) * Math.PI * 2 + rnd(i + f * 97) * 0.08, r1 = r0 + rnd(i * 3 + f) * 260, w = 4 + rnd(i * 7 + f) * 14, ca = Math.cos(a), sa = Math.sin(a);
    return <path key={i} d={`M${x + ca * r1},${y + sa * r1} L${x + ca * 1800 - sa * w},${y + sa * 1800 + ca * w} L${x + ca * 1800 + sa * w},${y + sa * 1800 - ca * w} Z`} fill={c} opacity={0.45 + rnd(i + f) * 0.45} />; })}</g>;
};
// horizontal speed streaks
export const Streaks: React.FC<{ o?: number; dir?: 1 | -1; c?: string }> = ({ o = 0.6, dir = 1, c = "#fff" }) => {
  const f = useCurrentFrame();
  return <g opacity={o}>{Array.from({ length: 24 }).map((_, i) => { const len = 200 + rnd(i) * 500, x = ((f * (70 + rnd(i * 5) * 70) + i * 331) % (W + len * 2)) - len;
    return <rect key={i} x={dir > 0 ? W - x : x - len} y={(i * 97) % H} width={len} height={3 + rnd(i * 9) * 6} rx={3} fill={c} />; })}</g>;
};
// twinkling four-point sparkles
export const Kira: React.FC<{ n?: number; x?: number; y?: number; w?: number; h?: number; c?: string; o?: number }> = ({ n = 12, x = 0, y = 0, w = W, h = H, c = "#fff", o = 1 }) => {
  const f = useCurrentFrame();
  return <g opacity={o}>{Array.from({ length: n }).map((_, i) => { const t = (Math.sin(f / 6 + i * 1.7) + 1) / 2, s = (8 + rnd(i) * 18) * t, cx = x + rnd(i * 13) * w, cy = y + rnd(i * 29) * h;
    return <path key={i} d={`M${cx},${cy - s * 3} Q${cx},${cy} ${cx + s * 3},${cy} Q${cx},${cy} ${cx},${cy + s * 3} Q${cx},${cy} ${cx - s * 3},${cy} Q${cx},${cy} ${cx},${cy - s * 3} Z`} fill={c} opacity={0.4 + t * 0.6} />; })}</g>;
};
// big anime cumulus with a shaded underside
const PUFFS = [[-180, 40, 110], [-60, -30, 150], [80, 0, 130], [200, 50, 100], [0, 60, 140]];
const Cumulus: React.FC<{ x: number; y: number; s?: number; c?: string; sh?: string }> = ({ x, y, s = 1, c = "#fff", sh = "#c8d4f0" }) => {
  const f = useCurrentFrame();
  return <g transform={`translate(${x + f * 0.4},${y}) scale(${s})`}>{PUFFS.map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy + 18} r={r} fill={sh} />)}{PUFFS.map(([cx, cy, r], i) => <circle key={`h${i}`} cx={cx} cy={cy} r={r * 0.95} fill={c} />)}</g>;
};
// soft bloom around the light source (ghost circles read as grey haze, so only the core is kept)
const Flare: React.FC<{ x: number; y: number }> = ({ x, y }) => <g style={{ mixBlendMode: "screen" }}>{([[0, 240, "#fff6d0", 0.3], [0, 120, "#fff", 0.35]] as const).map(([k, r, c, o], i) =>
  <circle key={i} cx={x + (540 - x) * 2 * k} cy={y + (960 - y) * 2 * k} r={r} fill={c} opacity={o} />)}</g>;
// anime-style shout caption: slams in big, settles with a shake
export const Kan: React.FC<{ t: string; y?: number; at?: number; c?: string; s?: number; rot?: number }> = ({ t, y = 420, at = 0, c = "#fff", s = 120, rot = -6 }) => {
  const f = useCurrentFrame() - at;
  if (f < 0) return null;
  const k = interpolate(f, [0, 5, 9], [2.2, 0.92, 1], clamp), sh = f < 8 ? (rnd(f) - 0.5) * 18 : 0;
  return <g transform={`translate(${540 + sh},${y}) rotate(${rot}) scale(${k})`} opacity={Math.min(1, f / 3)}>
    <text textAnchor="middle" fontSize={s} fontFamily={TITLE} fontWeight={800} fontStyle="italic" fill={c} stroke="#14182c" strokeWidth={s * 0.18} strokeLinejoin="round" paintOrder="stroke">{t}</text></g>;
};
// N8 "anh vẫn sẽ đi tìm kiếm em": extreme close-up, wind in his face, focus lines — the decision
const N8 = () => {
  const f = useCurrentFrame();
  return <g><Bg top="#0a1236" bot="#3a4a8a" /><Streaks o={0.35} dir={-1} c="#bcd0ff" /><Speed o={0.85} r0={520} c="#e8f0ff" />
    <Him x={540} y={4060 + Math.sin(f / 3) * 6} s={5.4} pose={{ head: -3 }} /><Rain3 o={0.4} wind={16} /></g>;
};

// ---------- 60s cut: "he strives to be worthy of her" + "he searches for her everywhere" ----------
// N1 "chưa từng ngủ quên": 3 a.m., still at the desk — books stacked high, laptop glow on his face
const N1 = () => {
  const f = useCurrentFrame();
  return <Cam from={[0, 0, 1.08]} to={[0, -30, 1]}><Bg top="#0e1230" bot="#262a4a" /><Window x={620} y={240} w={360} h={520} /><Clock x={260} y={420} r={90} t={3 + f / 60} />
    <Him x={540} y={1960} s={1.45} quiet pose={{ head: 6, lA1: 40, lA2: -90, rA1: -40, rA2: 90 }} />
    <rect x={40} y={1440} width={1000} height={44} rx={10} fill="#8a6a5a" /><rect x={40} y={1484} width={1000} height={440} fill="#5a3e30" />
    {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={90 - (i % 2) * 8} y={1400 - i * 44} width={240} height={40} rx={4} fill={["#c94a4a", "#3a6fd8", "#e8b84a", "#4aa86a", "#9a6ad8", "#d87a3a"][i]} />)}
    {[0, 1, 2, 3].map((i) => <rect key={`b${i}`} x={760 + (i % 2) * 6} y={1400 - i * 44} width={220} height={40} rx={4} fill={["#4a6a9a", "#c98a4a", "#6a4a8a", "#3a8a8a"][i]} />)}
    <path d="M380,1440 L700,1440 L680,1250 L400,1250 Z" fill="#2a2e44" /><rect x={410} y={1262} width={260} height={160} fill="#9fd0ff" opacity={0.85} />
    <circle cx={540} cy={1250} r={360} fill="#9fd0ff" opacity={0.1} />
    {[0, 1, 2].map((i) => <rect key={`c${i}`} x={720} y={1360 - i * 3} width={50} height={70} rx={8} fill="#f4f0e8" />)}<Txt x={540} y={1360} t="Cố lên!" s={44} c="#1a2a4a" anchor="middle" /></Cam>;
};
// N2 "nếu anh đã có đôi tay…": night shift on a building site — floodlight, welding sparks, a box lifted on his shoulders
const N2 = () => {
  const f = useCurrentFrame();
  const up = ease(f, 0, 30);
  return <g><Bg top="#0c0e22" bot="#2a2a44" />
    {[0, 1, 2, 3].map((i) => <g key={i}><rect x={80 + i * 260} y={300} width={22} height={1300} fill="#3a3e58" /></g>)}{[0, 1, 2, 3, 4].map((i) => <rect key={`h${i}`} x={60} y={380 + i * 260} width={960} height={18} fill="#3a3e58" />)}
    <path d="M840,120 L1080,120 L1080,160 L840,160 Z M960,160 L960,1600" stroke="#e8b84a" strokeWidth={14} fill="#e8b84a" />
    <circle cx={180} cy={260} r={40} fill="#fff6d0" /><path d="M180,260 L-100,1900 L900,1900 Z" fill="#fff6d0" opacity={0.12} />
    {Array.from({ length: 14 }).map((_, i) => { const t = ((f * 2 + i * 7) % 30) / 30; return <circle key={i} cx={820 + Math.cos(i * 1.7) * t * 160} cy={640 + Math.sin(i * 2.3) * t * 80 + t * t * 220} r={5} fill="#ffd27a" opacity={1 - t} />; })}<circle cx={820} cy={640} r={24} fill="#cfe8ff" opacity={0.5 + 0.5 * Math.sin(f * 2)} />
    <Floor y={1640} c="#2e2a36" /><Txt x={800} y={1600} t="Ca đêm 22:00–6:00" s={40} c="#e8b84a" anchor="middle" />
    <Him x={460} y={1880} s={1.3} quiet pose={{ lA1: 140 + up * 10, lA2: -20, rA1: -140 - up * 10, rA2: 20, head: -4 }} />
    <g transform={`translate(460,${1880 - (610 + up * 28) * 1.3})`}><rect x={-150} y={-120} width={300} height={130} rx={8} fill="#b8864a" /><rect x={-150} y={-70} width={300} height={22} fill="#e8d6a8" /></g>
    {[0, 1].map((i) => { const t = ((f + i * 25) % 50) / 50; return <ellipse key={`s${i}`} cx={430 + i * 70} cy={1880 - 560 * 1.3 + t * 60} rx={6} ry={10} fill="#bfe0ff" opacity={1 - t} />; })}<Speed o={0.9 - up * 0.6} x={460} y={900} c="#fff6d0" /><Kan t="CỐ LÊN!" y={330} at={8} c="#ffd166" />
    <Rain3 o={0.45} /></g>;
};
// N3 "dù cho thế giới…": he pastes "TÌM EM" posters along the wet street; strangers pass by under black umbrellas
const Poster: React.FC<{ x: number; y: number; r?: number; s?: number }> = ({ x, y, r = 0, s = 1 }) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}><rect x={-110} y={-150} width={220} height={300} fill="#f6f0e2" /><Txt x={0} y={-100} t="TÌM EM" s={44} c="#c0303a" anchor="middle" />
    <circle cx={0} cy={-10} r={52} fill="#f3d6bd" /><path d="M-60,0 Q-64,-80 0,-74 Q64,-80 60,0 L60,60 L40,10 L-40,10 L-60,60 Z" fill="#4a2a26" /><circle cx={-18} cy={-8} r={6} fill="#3a2a2a" /><circle cx={18} cy={-8} r={6} fill="#3a2a2a" /><path d="M-12,22 Q0,30 12,22" stroke="#c06060" strokeWidth={4} fill="none" />
    <rect x={-80} y={86} width={160} height={10} fill="#8a8a8a" /><rect x={-60} y={108} width={120} height={10} fill="#8a8a8a" /></g>
);
const N3 = () => {
  const f = useCurrentFrame();
  return <Cam from={[0, 0, 1.08]} to={[40, 0, 1]}><Bg top="#0a0e26" bot="#262a52" /><Neon y={1300} dim={0.7} />
    <rect x={0} y={700} width={W} height={980} fill="#2a2a3e" />{[[130, 900, -4], [360, 860, 3], [880, 920, -2], [620, 1250, 5], [150, 1300, 2]].map(([x, y, r], i) => <Poster key={i} x={x} y={y} r={r} s={0.8} />)}
    <Wet y={1680} lights={[[300, "#ff5fa2"], [800, "#4fd8ff"]]} />
    {[0, 1, 2].map((i) => { const x = ((f * 9 + i * 520) % 1700) - 300; return <g key={i} transform={`translate(${x},0)`} style={{ filter: "brightness(0)" }} opacity={0.8}>{heWalk(f * 1.8 + i, 1.0, 0, 1760)}<path d="M-120,1140 Q0,1060 120,1140 Z" fill="#0a0a14" /><line x1={0} y1={1140} x2={0} y2={1340} stroke="#0a0a14" strokeWidth={8} /></g>; })}
    <Poster x={720} y={1040} r={ease(f, 0, 20, -12, -2)} s={1.05} />
    <Him x={500} y={1880} s={1.3} quiet pose={{ rA1: -112, rA2: -10, head: -8 }} /><Kan t="TÌM EM!" y={330} at={10} c="#ff8fab" />
    <Rain3 /></Cam>;
};
// N4 "anh vẫn sẽ đi tìm kiếm em": a wall map, red string running city to city, crossed-out pins — the line keeps growing
const N4 = () => {
  const f = useCurrentFrame();
  const pins: [number, number, string][] = [[520, 420, "Hà Nội"], [600, 800, "Huế"], [700, 980, "Đà Nẵng"], [780, 1260, "Đà Lạt"], [560, 1460, "Sài Gòn"], [300, 1560, "Cần Thơ"]];
  const p = ease(f, 0, 40) * (pins.length - 1);
  return <Cam from={[0, -80, 1.1]} to={[0, 60, 1.02]}><rect width={W} height={H} fill="#3a2e28" /><rect x={60} y={200} width={960} height={1560} fill="#e8dcc0" />
    <path d="M480,260 Q620,380 560,520 Q700,700 640,900 Q820,1080 820,1300 Q760,1500 520,1580 Q340,1640 260,1560 Q420,1420 600,1360 Q700,1120 600,1000 Q520,760 480,600 Q400,400 480,260 Z" fill="#a8c890" stroke="#6a8a5a" strokeWidth={4} />
    <path d="M60,200 L1020,200" stroke="#cfc0a0" strokeWidth={4} />
    <polyline points={pins.slice(0, Math.floor(p) + 1).map(([x, y]) => `${x},${y}`).concat(Math.floor(p) < pins.length - 1 ? [`${pins[Math.floor(p)][0] + (pins[Math.floor(p) + 1][0] - pins[Math.floor(p)][0]) * (p % 1)},${pins[Math.floor(p)][1] + (pins[Math.floor(p) + 1][1] - pins[Math.floor(p)][1]) * (p % 1)}`] : []).join(" ")} stroke="#d02030" strokeWidth={6} fill="none" />
    {pins.map(([x, y, n], i) => <g key={i} opacity={i <= p + 0.5 ? 1 : 0.4}><circle cx={x} cy={y} r={18} fill="#d02030" /><circle cx={x - 5} cy={y - 5} r={6} fill="#fff" opacity={0.6} /><Txt x={x + 30} y={y + 12} t={n} s={38} c="#3a2a2a" />
      {i < p - 0.5 && <path d={`M${x - 26},${y - 26} L${x + 26},${y + 26} M${x + 26},${y - 26} L${x - 26},${y + 26}`} stroke="#2a2a2a" strokeWidth={6} />}</g>)}
    <Txt x={540} y={300} t="Em ở đâu?" s={64} c="#3a2a2a" anchor="middle" />
    <Him x={230} y={2150} s={1.4} back quiet pose={{ rA1: -120 }} /><circle cx={540} cy={960} r={700} fill="#ffcf8a" opacity={0.08} /></Cam>;
};
// N5 "vì anh vẫn mong đợi": crossing the desert at noon, footprints trailing behind
const N5 = () => {
  const f = useCurrentFrame();
  const x = 300 + f * 3;
  return <Cam from={[0, 0, 1]} to={[60, 0, 1.06]}><Bg top="#3a7ad8" bot="#ffe0a0" /><circle cx={820} cy={360} r={120} fill="#fff6c8" /><Rays x={820} y={360} c="#fff6c8" o={0.4} />
    <path d="M-100,1200 Q300,1050 600,1180 Q900,1300 1200,1150 L1200,1920 L-100,1920 Z" fill="#e8b878" /><path d="M-100,1450 Q400,1300 800,1460 Q1000,1520 1200,1420 L1200,1920 L-100,1920 Z" fill="#d89a5a" />
    {Array.from({ length: 10 }).map((_, i) => { const px = x - 40 - i * 60; return px > -40 && <ellipse key={i} cx={px} cy={1700 + (i % 2) * 18} rx={16} ry={6} fill="#a8703f" opacity={0.6} />; })}
    {heWalk(f * 1.2, 1.15, x, 1700)}<Cumulus x={200} y={700} s={0.8} /><Flare x={820} y={360} /><rect width={W} height={H} fill="#ffb060" opacity={0.08 + 0.04 * Math.sin(f / 5)} /></Cam>;
};
// N6 "một ngày nào đó": blizzard on the pass, leaning into the wind
const N6 = () => {
  const f = useCurrentFrame();
  return <g><Bg top="#6a7aa8" bot="#e8eef8" /><Mountains cam={f * 2} /><path d="M-100,1500 Q500,1380 1200,1520 L1200,1920 L-100,1920 Z" fill="#f4f6fa" />
    {heWalk(f * 1, 1.2, 380 + f * 2, 1720)}<Leaves c="#fff" snow n={60} /><Rain3 o={0.5} wind={22} lens={false} /><Streaks o={0.55} dir={-1} /><rect width={W} height={H} fill="#fff" opacity={0.15} /></g>;
};
// N7 "dù cho mai sau bao đời": he walks past the empty bench through all four seasons
const N7 = () => {
  const f = useCurrentFrame();
  const q = Math.min(3, Math.floor(f / 48));
  return <Cam from={[0, 0, 1]} to={[0, 40, 1.06]}><Bg top={["#8ab0e0", "#5aa0e8", "#b07a5a", "#7a88a8"][q]} bot={["#ffe0ec", "#e8f6ff", "#f6c890", "#e8eef8"][q]} />
    <Mountains /><Floor y={1540} c={["#9ad27a", "#6cbf4e", "#c9963e", "#f4f6fa"][q]} />
    <Tree x={850} y={1580} c={["#f4b6c8", "#4faa3e", "#e8762a", "#fff"][q]} s={1.3} bare={q === 3} /><Tree x={160} y={1520} c={["#f8c8d8", "#5cb84a", "#f09040", "#fff"][q]} s={0.8} bare={q === 3} />
    <g transform="translate(560,1640) scale(0.9)"><rect x={-260} y={-300} width={520} height={40} rx={10} fill="#8a5a3a" /><rect x={-260} y={-190} width={520} height={46} rx={10} fill="#a8703f" /><rect x={-240} y={-150} width={30} height={150} fill="#5a3a26" /><rect x={210} y={-150} width={30} height={150} fill="#5a3a26" /></g>
    {heWalk(f * 1.3, 1.2, ((f % 48) / 48) * 900 + 90, 1860, q % 2 ? -1 : 1)}
    <Leaves c={["#ffb3c6", "#7cc35e", "#e88a3a", "#fff"][q]} snow={q === 3} n={28} />
    <Txt x={540} y={360} t={["Xuân", "Hạ", "Thu", "Đông"][q]} s={96} c="#fff" anchor="middle" /></Cam>;
};

// cut times are song seconds, on the sung phrase starts
const CUTS: [React.FC, number, Enter][] = [
  [C1, 63.6, "fade"], [C2, 67.6, "zoom"], [C3, 70.3, "cut"], [C4, 71.5, "fade"], [C5, 75.2, "slide"],
  [C6, 78.8, "flash"], [C7, 82.2, "zoom"], [C8, 84.3, "whip"], [C9, 86.4, "fade"], [C10, 88.4, "zoom"], [C11, 91.5, "fade"], [C12, 94.1, "fade"],
  [C13, 100.4, "zoom"], [C14, 103.7, "fade"],
  [C15, 110.4, "slide"], [C16, 114.7, "whip"], [C17, 118.9, "whip"], [C18, 123.2, "fade"],
  [C19, 127.6, "zoom"], [C20, 131.3, "fade"], [C21, 134.4, "fade"], [C22, 136.2, "cut"], [C23, 138.4, "fade"],
  [C24, 142.0, "slide"], [C25, 147.0, "whip"], [C26, 149.6, "fade"], [C27, 153.3, "cut"],
  [C28, 156.5, "flash"], [C29, 161.2, "cut"], [C30, 162.4, "whip"], [C31, 164.6, "zoom"], [C32, 166.5, "fade"], [C33, 169.7, "fade"], [C34, 172.2, "fade"],
  [C35, 174.5, "slide"], [C36, 178.2, "fade"], [C37, 181.8, "zoom"], [C38, 188.3, "flash"], [C39, 192.4, "cut"],
  [C40, 196.5, "zoom"], [C41, 201.1, "fade"], [C42, 204.9, "flash"], [C43, 210.0, "fade"], [C44, 214.1, "slide"], [C45, 219.9, "zoom"],
  [C46, 222.4, "fade"], [C47, 226.0, "zoom"], [C48, 229.6, "fade"], [C49, 234.0, "fade"], [C50, 238.0, "fade"],
];
const CUTS60: [React.FC, number, Enter][] = [
  [C1, 63.6, "fade"], [C2, 67.6, "zoom"], [N1, 70.3, "cut"], [N2, 71.5, "flash"], [C4, 73.3, "fade"], [C27, 75.0, "slide"],
  [N3, 78.8, "flash"], [C7, 82.2, "zoom"], [N8, 84.3, "flash"], [N4, 85.2, "whip"], [C9, 86.4, "fade"], [N5, 88.4, "whip"], [N6, 90.0, "whip"], [C11, 91.5, "fade"], [N7, 94.1, "fade"],
  [C13, 100.4, "zoom"], [C14, 103.7, "fade"], [C30, 110.4, "slide"], [C31, 113.4, "whip"], [C32, 116.6, "fade"], [C18, 118.6, "fade"],
];
const toScenes = (cuts: typeof CUTS) => cuts.map(([C, at, enter], i) => ({ C, at: A(at), enter, zoom: (i % 2 ? [1, 1.04] : [1.04, 1]) as [number, number] }));
const SCENES = CUTS.map(([C, at, enter], i) => ({ C, at: A(at), enter, zoom: (i % 2 ? [1, 1.04] : [1.04, 1]) as [number, number] }));

const usePunch = () => {
  const t = useCurrentFrame() / FPS;
  let last = -9;
  for (const b of BEATS10) { if (b <= t) last = b; else break; }
  const chorus = (t > A(78.8) && t < A(110)) || (t > A(156.5) && t < A(188)) || t > A(204.9);
  return 1 + (chorus ? 0.01 : 0.004) * Math.exp(-(t - last) * 9);
};

const Hook10: React.FC<{ short?: boolean }> = ({ short }) => {
  const SC = short ? toScenes(CUTS60) : SCENES, END = short ? 123.6 : END_FULL;
  useFonts();
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${usePunch()})` }}>
        {SC.map((s, i) => {
          const from = fr(s.at);
          const to = i + 1 < SC.length ? fr(SC[i + 1].at) + T : fr(A(END));
          return (
            <Sequence key={i} from={from} durationInFrames={to - from}>
              <AtCtx.Provider value={from}>
                <SceneWrap enter={s.enter} zoom={s.zoom}><Defs /><Defs9 /><s.C /></SceneWrap>
              </AtCtx.Provider>
            </Sequence>
          );
        })}
      </AbsoluteFill>
      <Polish />
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [fr(A(END)) - 45, fr(A(END))], [0, 1], clamp) }} />
      <Audio src={staticFile("song9.mp3")} trimBefore={fr(START)}
        volume={(v) => interpolate(v, [0, 15, fr(A(END)) - 60, fr(A(END))], [0, 1, 1, 0], clamp)} />
    </AbsoluteFill>
  );
};

export const Hook10Composition = () => (
  <Composition id="AnhDaXungDangV2" component={Hook10} durationInFrames={fr(A(END_FULL))} fps={FPS} width={W} height={H} />
);
export const Hook10ShortComposition = () => (
  <Composition id="AnhDaXungDang60" component={Hook10} defaultProps={{ short: true }} durationInFrames={fr(A(123.6))} fps={FPS} width={W} height={H} />
);
