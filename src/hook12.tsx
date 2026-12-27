import React, { createContext, useContext } from "react";
import { AbsoluteFill, Audio, Composition, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Enter, SceneWrap } from "./Composition";
import { BEATS12 } from "./beats12";
import { ENV12 } from "./env12";
import { HeartP, Polish } from "./hook2";
import { clamp, ease, Rays, Title, useFonts } from "./hook6";
import { Defs, HER, HIM, Heart, Stars } from "./hook7";
import { LampOn, Moon, Txt } from "./hook8";
import { BigHand, Bg, BusStop, Defs9, Tree, Umb, Window } from "./hook9";
import { Cam, Kira, Mountains } from "./hook10";
import { Man, ManSide, Woman, WomanSide } from "./rig";

// "Và Thế Giới Đã Mất Đi Một Người Cô Đơn" — 0:11 to 2:05, a freezing winter. He walks the snow alone; she wraps her
// red scarf around him, and the cold world slowly turns warm. "The world lost a lonely person" = he is not alone any
// more. Motif: the red scarf (her warmth) — first hers, then his, at the end one long scarf around them both.
const FPS = 30;
const W = 1080;
const H = 1920;
const T = 12;
const START = 11.0;
const END = 125.5;
const fr = (t: number) => Math.round(t * FPS);
const A = (t: number) => t - START;

const AtCtx = createContext(0);
const useAbs = () => useContext(AtCtx) + useCurrentFrame();
const useLvl = () => ENV12[Math.min(ENV12.length - 1, useAbs())] ?? 0;
const rnd = (n: number) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };

// ---------- cast: winter coats, one look each; her 0.95× on the same ground ----------
const HE12 = { ...HIM, jacket: "#46506e", jacketShade: "#363e58", shirt: "#e8e4dc", pants: "#2a2e40", shoe: "#3a3030" };
const SHE12 = { ...HER, dress: "#f3ece2", shoe: "#a86a5a" };
const K = 0.95;
const COLD = { filter: "drop-shadow(0 0 10px rgba(190,220,255,0.55))" };
const WARM = { filter: "drop-shadow(0 0 14px rgba(255,200,140,0.65))" };
const RED = "#d8323e";
// the red scarf, drawn over the neck (local units; man neck ≈ -470, woman ≈ -380)
const Scarf: React.FC<{ y: number; tail?: number }> = ({ y, tail = 1 }) => {
  const f = useCurrentFrame();
  return <g transform={`translate(0,${y})`}><rect x={-56} y={-20} width={112} height={42} rx={20} fill={RED} /><rect x={-56} y={-6} width={112} height={8} fill="#a8202a" opacity={0.6} />
    <path d={`M18,14 L44,14 L${48 + Math.sin(f / 9) * 6 * tail},${120 * tail} L${22 + Math.sin(f / 9) * 6 * tail},${124 * tail} Z`} fill={RED} /><path d={`M24,${110 * tail} L46,${108 * tail}`} stroke="#fff" strokeWidth={4} opacity={0.5} /></g>;
};
// puffs of breath in the cold air
const Breath: React.FC<{ x: number; y: number; dir?: 1 | -1; s?: number }> = ({ x, y, dir = 1, s = 1 }) => {
  const f = useCurrentFrame();
  return <g>{[0, 1].map((k) => { const t = ((f + k * 22) % 44) / 44; return <circle key={k} cx={x + dir * t * 70 * s} cy={y - t * 30 * s} r={(10 + t * 26) * s} fill="#fff" opacity={(1 - t) * 0.45} />; })}</g>;
};
const Him: React.FC<{ x: number; y: number; s: number; pose?: object; back?: boolean; quiet?: boolean; scarf?: boolean; breath?: boolean; rim?: object }> = ({ x, y, s, pose = {}, back, quiet, scarf, breath, rim = COLD }) => {
  const lvl = useLvl();
  return <g style={rim}><Man x={x} y={y} s={s} outfit={HE12} back={back} pose={pose} sing={!quiet && lvl > 0.08 ? lvl : undefined} />
    {scarf && <g transform={`translate(${x},${y}) scale(${s})`}><Scarf y={-470} /></g>}{breath && !back && <Breath x={x + 30 * s} y={y - 530 * s} s={s} />}</g>;
};
const She: React.FC<{ x: number; y: number; s: number; pose?: object; smile?: number; back?: boolean; scarf?: boolean; breath?: boolean; rim?: object }> = ({ x, y, s, pose = {}, smile = 0.6, back, scarf = false, breath, rim = WARM }) =>
  <g style={rim}><Woman x={x} y={y} s={s * K} outfit={SHE12} back={back} pose={pose} smile={smile} />
    {scarf && <g transform={`translate(${x},${y}) scale(${s * K})`}><Scarf y={-382} tail={0.8} /></g>}{breath && !back && <Breath x={x - 26 * s} y={y - 440 * s * K} dir={-1} s={s} />}</g>;
const heWalk = (step: number, s: number, x: number, y: number, dir: 1 | -1 = 1, scarf = false) => <g style={COLD}><ManSide x={x} y={y} s={s} dir={dir} step={step} outfit={HE12} />
  {scarf && <g transform={`translate(${x},${y}) scale(${s * dir},${s})`}><Scarf y={-470} /></g>}</g>;
const sheWalk = (step: number, s: number, x: number, y: number, dir: 1 | -1 = 1, hold?: React.ReactNode) => <g style={WARM}><WomanSide x={x} y={y} s={s * K} dir={dir} step={step} outfit={SHE12} hold={hold} />
</g>;

// ---------- winter kit ----------
// three depths of falling snow
const Snow: React.FC<{ n?: number; o?: number; wind?: number; gold?: number }> = ({ n = 80, o = 1, wind = 0.6, gold = 0 }) => {
  const f = useCurrentFrame();
  return <g opacity={o}>{Array.from({ length: n }).map((_, i) => { const l = i % 3, y = ((f * (1.2 + l * 1.4) + rnd(i) * 2200) % 2100) - 100, x = ((rnd(i * 7) * 1300 + Math.sin(f / 30 + i) * 30 * (l + 1) + f * wind * (l + 1)) % 1300) - 110;
    return <circle key={i} cx={x} cy={y} r={3 + l * 3.5} fill={rnd(i * 3) < gold ? "#ffd98a" : "#fff"} opacity={0.45 + l * 0.22} />; })}</g>;
};
// snowy ground with soft drifts and glints
const SnowGround: React.FC<{ y: number; c?: string; sh?: string }> = ({ y, c = "#eef3fb", sh = "#c2cfe6" }) => {
  const f = useCurrentFrame();
  return <g><path d={`M0,${y} Q270,${y - 30} 540,${y} T1080,${y} L1080,1920 L0,1920 Z`} fill={c} /><path d={`M0,${y + 40} Q300,${y + 10} 600,${y + 50} T1080,${y + 30} L1080,${y + 70} L0,${y + 80} Z`} fill={sh} opacity={0.5} />
    {Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={rnd(i * 5) * W} cy={y + 60 + rnd(i * 11) * (H - y - 80)} r={3} fill="#fff" opacity={0.4 + 0.6 * Math.abs(Math.sin(f / 8 + i))} />)}</g>;
};
// row of snow-roofed houses; warm 0..1 lights the windows, chimneys smoke
const Town: React.FC<{ y: number; warm?: number; cam?: number; s?: number }> = ({ y, warm = 0.3, cam = 0, s = 1 }) => {
  const f = useCurrentFrame();
  return <g transform={`translate(${-cam},${y}) scale(${s}) translate(0,${-y})`}>{Array.from({ length: 8 }).map((_, i) => { const x = i * 170 - 60, h = 260 + ((i * 97) % 160), c = ["#3a4466", "#4a3e58", "#34405a", "#46405e"][i % 4];
    return <g key={i}><rect x={x} y={y - h} width={160} height={h} fill={c} /><path d={`M${x - 14},${y - h} L${x + 80},${y - h - 90} L${x + 174},${y - h} Z`} fill="#2a2e48" /><path d={`M${x - 18},${y - h + 4} L${x + 80},${y - h - 94} L${x + 178},${y - h + 4} L${x + 160},${y - h + 12} L${x + 80},${y - h - 72} L${x},${y - h + 12} Z`} fill="#f4f7fc" />
      <rect x={x + 110} y={y - h - 70} width={24} height={50} fill="#2a2e48" /><rect x={x + 106} y={y - h - 76} width={32} height={10} fill="#f4f7fc" />
      {[0, 1, 2].map((k) => { const t = ((f + k * 30 + i * 11) % 90) / 90; return <circle key={k} cx={x + 122 + t * 40} cy={y - h - 80 - t * 160} r={10 + t * 24} fill="#c8d0e0" opacity={(1 - t) * 0.35} />; })}
      {Array.from({ length: Math.floor(h / 110) * 2 }).map((_, k) => { const lit = rnd(i * 20 + k) < warm; return <g key={`w${k}`}><rect x={x + 26 + (k % 2) * 66} y={y - h + 40 + Math.floor(k / 2) * 110} width={42} height={56} fill={lit ? "#ffc870" : "#1e2440"} opacity={lit ? 0.9 : 1} style={lit ? { filter: "drop-shadow(0 0 14px #ffb050)" } : undefined} /><rect x={x + 24 + (k % 2) * 66} y={y - h + 92 + Math.floor(k / 2) * 110} width={46} height={8} fill="#f4f7fc" /></g>; })}</g>; })}</g>;
};
const ColdSky: React.FC<{ warm?: number }> = ({ warm = 0 }) => <g><Bg top={warm > 0.5 ? "#2a2a5a" : "#0e1a3a"} bot={warm > 0.5 ? "#c88a8a" : "#5a6e9e"} /><Stars n={60} moon={false} /></g>;
// aurora ribbons
const Aurora: React.FC<{ o?: number; heart?: number }> = ({ o = 1, heart = 0 }) => {
  const f = useCurrentFrame();
  return <g opacity={o} style={{ filter: "blur(6px)" }}>{[0, 1, 2].map((k) => <path key={k} d={`M-100,${420 + k * 90} ${Array.from({ length: 7 }).map((_, i) => `Q${i * 200 + 50},${380 + k * 90 + Math.sin(f / 25 + i + k) * 90} ${i * 200 + 150},${420 + k * 90}`).join(" ")}`} stroke={["#5affc0", "#6ad0ff", "#c08aff"][k]} strokeWidth={70 - k * 15} fill="none" opacity={0.35} />)}
    {heart > 0 && <path d={HeartP} transform={`translate(540,620) scale(${heart * 4.2})`} fill="none" stroke="#7affd0" strokeWidth={6} opacity={heart * 0.8} />}</g>;
};
const Snowman: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c }) => <g transform={`translate(${x},${y}) scale(${s})`}><circle cy={-90} r={100} fill="#f4f7fc" /><circle cy={-240} r={72} fill="#f4f7fc" /><circle cy={-360} r={52} fill="#f4f7fc" />
  <circle cx={-18} cy={-370} r={7} fill="#2a2a2a" /><circle cx={18} cy={-370} r={7} fill="#2a2a2a" /><path d="M0,-356 L40,-348 L0,-342 Z" fill="#f08a3a" /><circle cy={-250} r={7} fill="#2a2a2a" /><circle cy={-215} r={7} fill="#2a2a2a" />
  {c && <rect x={-56} y={-312} width={112} height={26} rx={12} fill={c} />}</g>;
const Lantern: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => <g transform={`translate(${x},${y}) scale(${s})`} style={{ filter: "drop-shadow(0 0 24px #ffb050)" }}><path d="M-34,-50 L34,-50 L26,40 L-26,40 Z" fill="#ffb860" /><ellipse cy={40} rx={26} ry={8} fill="#ffe0a0" /><circle cy={30} r={10} fill="#fff4d0" /></g>;
// a set of footprints from (x0,y0) towards (x1,y1)
const Steps: React.FC<{ x0: number; y0: number; x1: number; y1: number; n: number; p: number; c?: string }> = ({ x0, y0, x1, y1, n, p, c = "#b4c2dc" }) => <g>{Array.from({ length: n }).map((_, i) => { const t = i / n; if (t > p) return null; const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, side = i % 2 ? 1 : -1;
  return <ellipse key={i} cx={x + side * 10 * (1 - Math.abs(x1 - x0) / 2000)} cy={y + side * 8} rx={13} ry={7} fill={c} transform={`rotate(${Math.atan2(y1 - y0, x1 - x0) * 57.3},${x},${y})`} />; })}</g>;
// warm interior wash
const Glow: React.FC<{ o?: number }> = ({ o = 0.15 }) => <rect width={W} height={H} fill="#ffb070" opacity={o} />;

// ---------- scenes ----------
// 1 intro: the frozen town at night — the title, snow drifting down
const W1 = () => {
  const f = useCurrentFrame();
  const t = ease(f, 0, 20);
  return <Cam from={[0, -60, 1.08]} to={[0, 0, 1]}><ColdSky /><Moon x={800} y={420} r={90} /><Town y={1500} warm={0.15} /><SnowGround y={1500} /><LampOn x={260} y={1560} on={1} s={1} />
    <Snow /><g opacity={t}><Title text="Và Thế Giới Đã Mất Đi" y={560} s={0.68} c="#fff" stroke="#2a3a6a" /><Title text="Một Người Cô Đơn" y={680} s={0.82} c="#dbe8ff" stroke="#2a3a6a" /></g></Cam>;
};
// 2 "nhẹ nhàng…": he walks the snowy street alone, breath fogging; couples' windows glow behind
const W2 = () => {
  const f = useCurrentFrame();
  return <Cam from={[0, 0, 1.06]} to={[40, 0, 1]}><ColdSky /><Town y={1420} warm={0.5} cam={f * 0.8} /><SnowGround y={1420} /><Steps x0={-40} y0={1760} x1={300 + f * 2.2} y1={1760} n={20} p={1} />
    {heWalk(f * 1.0, 1.15, 320 + f * 2.2, 1820)}<Snow /><rect width={W} height={H} fill="#3a5a9a" opacity={0.12} /></Cam>;
};
// 3 "…nắng mây đang trôi": a single snowflake settles on his open palm
const Flake: React.FC<{ x: number; y: number; s?: number; r?: number }> = ({ x, y, s = 1, r = 0 }) => <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`} stroke="#fff" strokeWidth={5} strokeLinecap="round" style={{ filter: "drop-shadow(0 0 10px #cfe6ff)" }}>
  {[0, 60, 120].map((a) => <g key={a} transform={`rotate(${a})`}><line x1={0} y1={-60} x2={0} y2={60} /><path d="M-14,-40 L0,-28 L14,-40 M-14,40 L0,28 L14,40" fill="none" /></g>)}</g>;
const W3 = () => {
  const f = useCurrentFrame();
  const t = ease(f, 0, 70, 0, 1, Easing.out(Easing.quad));
  return <g><Bg top="#1a2a50" bot="#5a6e9e" />{Array.from({ length: 12 }).map((_, i) => <circle key={i} cx={rnd(i * 3) * W} cy={rnd(i * 9) * 1300} r={40 + rnd(i) * 70} fill="#cfe0ff" opacity={0.1} />)}
    <BigHand x={540} y={1800} rot={0} s={1.5} curl={0.1} sleeve="#46506e" /><Flake x={540 + (1 - t) * 160} y={400 + t * 820} s={0.8} r={f * 2} /><Snow n={40} o={0.6} /></g>;
};
// 4 "đôi mắt anh chìm vào…": he looks up into the falling snow, lamp light on his face
const W4 = () => {
  return <Cam from={[0, 40, 1.1]} to={[0, 0, 1]}><ColdSky /><LampOn x={820} y={1900} on={1} s={1.4} /><circle cx={820} cy={760} r={360} fill="#ffcf8a" opacity={0.12} />
    <Him x={460} y={2700} s={2.6} pose={{ head: -12 }} breath /><Snow n={90} /><Kira n={6} x={200} y={200} w={700} h={600} o={0.6} /></Cam>;
};
// 5 "…giọt chuyến bao": the frozen bus stop — he waits alone as snow piles on the roof
const W5 = () => {
  return <g><ColdSky /><Town y={1380} warm={0.35} /><SnowGround y={1560} /><BusStop x={420} y={1640} s={1.15} /><path d="M150,1150 Q420,1110 690,1150 L690,1170 L150,1170 Z" fill="#f4f7fc" />
    <Him x={420} y={1840} s={1.2} quiet pose={{ head: 6, nod: 0.3 }} breath /><Snow /><Txt x={420} y={1000} t="Chuyến cuối 22:40" s={36} c="#ffcf8a" anchor="middle" /></g>;
};
// 6 "để lại những dấu…": two trails of footprints in the snow come together under the lamp
const W6 = () => {
  const f = useCurrentFrame();
  const p = ease(f, 0, 90);
  return <Cam from={[0, 0, 1]} to={[0, -120, 1.12]}><Bg top="#3a4a7a" bot="#c8d4ec" /><SnowGround y={600} c="#eaf0fa" />
    <Steps x0={-40} y0={1900} x1={500} y1={1100} n={16} p={p} /><Steps x0={1120} y0={1800} x1={580} y1={1100} n={16} p={p} c="#d2b4c2" />
    <LampOn x={540} y={1060} on={1} s={1.1} /><circle cx={540} cy={560} r={300} fill="#ffcf8a" opacity={0.18} /><Snow n={50} /></Cam>;
};
// 7 "ngày ta đến bên nhau": under the lamp she takes off her red scarf and wraps it around him
const W7 = () => {
  const f = useCurrentFrame();
  const g = ease(f, 25, 75);
  return <g><ColdSky warm={0} /><Town y={1420} warm={0.5} /><SnowGround y={1420} /><LampOn x={150} y={1560} on={1} s={1} />
    <Him x={380} y={1860} s={1.45} quiet scarf={g > 0.6} pose={{ head: 6 }} breath /><She x={700} y={1860} s={1.45} scarf={g < 0.4} smile={0.8} pose={{ lA1: 40 + g * 60, lA2: -40, head: -8 }} />
    {g > 0.35 && g < 0.65 && <path d={`M${700 - g * 300},1240 Q${560},1180 ${420},1200`} stroke={RED} strokeWidth={30} fill="none" strokeLinecap="round" />}
    <Snow n={60} /><Glow o={g * 0.12} /></g>;
};
// 8 "nhẹ nhàng những câu ca…": inside the café window, she draws a heart in the frost
const W8 = () => {
  const f = useCurrentFrame();
  const d = ease(f, 15, 70);
  return <g><rect width={W} height={H} fill="#5a3a3a" /><rect x={0} y={0} width={W} height={1300} fill="#ffcf9a" opacity={0.35} /><Glow o={0.2} />
    <rect x={60} y={200} width={960} height={900} fill="#d8e6f8" opacity={0.55} />{Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={60 + rnd(i) * 960} cy={200 + rnd(i * 3) * 900} r={8 + rnd(i * 5) * 20} fill="#fff" opacity={0.4} />)}
    <path d={HeartP} transform="translate(540,620) scale(3)" fill="none" stroke="#5a7aa8" strokeWidth={4} strokeDasharray={600} strokeDashoffset={600 * (1 - d)} />
    <She x={330} y={1900} s={1.4} smile={1} pose={{ rA1: -100, rA2: -30, head: -6 }} /><Him x={760} y={1900} s={1.4} quiet scarf pose={{ head: -8 }} />
    <rect x={60} y={1080} width={960} height={50} fill="#8a5a4a" /><rect x={420} y={1000} width={70} height={80} rx={10} fill="#f4f0e8" /><path d="M440,990 q10,-30 0,-60 M470,990 q10,-30 0,-60" stroke="#fff" strokeWidth={4} fill="none" opacity={0.5} /></g>;
};
// 9 instrumental: the whole town inside a snow globe, flakes swirling
const W9 = () => {
  const f = useCurrentFrame();
  return <g><Bg top="#1a1a3a" bot="#3a2a4a" /><ellipse cx={540} cy={1560} rx={360} ry={70} fill="#2a1e2a" /><path d="M200,1520 L880,1520 L820,1700 L260,1700 Z" fill="#6a3a2a" />
    <clipPath id="globe12"><circle cx={540} cy={1060} r={440} /></clipPath><g clipPath="url(#globe12)"><Bg top="#2a3a6a" bot="#8aa0d0" /><Town y={1380} warm={0.7} /><SnowGround y={1380} />
      <g transform={`rotate(${f * 1.5},540,1060)`}><Snow n={60} wind={0} /></g></g>
    <circle cx={540} cy={1060} r={440} fill="none" stroke="#e8f0ff" strokeWidth={8} opacity={0.6} /><path d="M300,800 Q380,700 480,680" stroke="#fff" strokeWidth={16} fill="none" opacity={0.4} strokeLinecap="round" /></g>;
};
// 10 chorus "và thế giới đã mất đi một người cô đơn": the plaza tree lights up and the whole town goes warm as he spins her
const W10 = () => {
  const f = useCurrentFrame();
  const w = ease(f, 0, 40);
  const sp = Math.sin(f / 8);
  return <Cam from={[0, 0, 1.12]} to={[0, 0, 1]}><ColdSky warm={w} /><Town y={1360} warm={0.2 + w * 0.8} /><SnowGround y={1360} c="#f6f2ee" />
    <g transform="translate(540,1380)"><path d="M0,-760 L-260,0 L260,0 Z" fill="#1e5a3a" /><rect x={-24} y={0} width={48} height={60} fill="#4a2e22" />{Array.from({ length: 26 }).map((_, i) => { const t = rnd(i * 3), x = (rnd(i * 7) - 0.5) * 2 * t * 240, y = -760 + t * 740;
      return <circle key={i} cx={x} cy={y} r={10} fill={["#ffd166", "#ff6a7a", "#fff"][i % 3]} opacity={w * (0.6 + 0.4 * Math.sin(f / 4 + i))} />; })}<path d="M0,-800 l12,30 l32,0 l-26,20 l10,32 l-28,-20 l-28,20 l10,-32 l-26,-20 l32,0 Z" fill="#ffd166" opacity={w} /></g>
    <Him x={420 + sp * 20} y={1860} s={1.3} scarf pose={{ rA1: -110, rA2: -10 }} /><She x={640 - sp * 30} y={1860} s={1.3} smile={1} pose={{ lA1: 110, lA2: 10, lean: sp * 6 }} />
    <Snow gold={w * 0.6} /><Glow o={w * 0.12} /></Cam>;
};
// 11 "…người cô đơn": his old lonely shadow beside them dissolves into snowflakes
const W11 = () => {
  const f = useCurrentFrame();
  const p = ease(f, 10, 70);
  return <g><Bg top="#2a2a5a" bot="#c8a0a8" /><SnowGround y={1500} c="#f6f2ee" />
    <g opacity={0.55 * (1 - p)} transform={`translate(0,${-p * 120})`} style={{ filter: `blur(${p * 10}px)` }}><Man x={250} y={1860} s={1.25} outfit={{ ...HE12, jacket: "#1a1e30", jacketShade: "#141828", pants: "#141828", shirt: "#2a2e40" }} back pose={{ nod: 0.6 }} /></g>
    {p > 0 && Array.from({ length: 30 }).map((_, i) => { const t = Math.max(0, p - rnd(i) * 0.5) * 2; return <circle key={i} cx={250 + (rnd(i * 3) - 0.5) * 300} cy={1300 + rnd(i * 5) * 500 - t * 500} r={6} fill="#fff" opacity={Math.min(1, t) * (1 - Math.min(1, t))} />; })}
    <Him x={600} y={1860} s={1.3} quiet scarf pose={{ head: 4 }} /><She x={820} y={1860} s={1.3} smile={1} pose={{ head: -8 }} /><Snow n={50} gold={0.3} /></g>;
};
// 12 "người ta đã có anh để em được yêu thương nhiều hơn": he cups her cold hands and breathes warmth into them
const W12 = () => {
  const f = useCurrentFrame();
  return <g><Bg top="#3a2a4a" bot="#a8708a" />{Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={rnd(i * 3) * W} cy={200 + rnd(i * 9) * 1200} r={40 + rnd(i) * 80} fill={i % 2 ? "#ffd09a" : "#ffb0c0"} opacity={0.15} />)}
    <BigHand x={540} y={1640} rot={0} s={0.85} curl={0.5} sleeve="#f3ece2" skin="#f3d6bd" /><BigHand x={420} y={1500} rot={30} s={1.2} curl={0.6} sleeve="#46506e" /><BigHand x={660} y={1500} rot={-30} s={1.2} curl={0.6} sleeve="#46506e" />
    <Breath x={540} y={1120} s={2} /><circle cx={540} cy={1200} r={260} fill="#ffcf8a" opacity={0.12 + 0.05 * Math.sin(f / 6)} /><Snow n={30} o={0.6} /></g>;
};
// 13 "…nhiều hơn": walking across the snowy bridge over the frozen river, lanterns along the rail
const W13 = () => {
  const f = useCurrentFrame();
  return <Cam from={[0, 0, 1]} to={[0, -40, 1.08]}><ColdSky /><Moon x={260} y={380} r={80} /><Town y={1180} warm={0.7} s={0.8} /><rect y={1180} width={W} height={740} fill="#a8c0e0" /><rect y={1180} width={W} height={740} fill="#fff" opacity={0.25} />
    {Array.from({ length: 6 }).map((_, i) => <ellipse key={i} cx={rnd(i) * W} cy={1300 + i * 90} rx={180} ry={10} fill="#fff" opacity={0.4} />)}
    <rect y={1560} width={W} height={60} fill="#5a4a5a" /><rect y={1540} width={W} height={24} fill="#f4f7fc" />{[100, 360, 620, 880].map((x) => <g key={x}><rect x={x} y={1400} width={14} height={160} fill="#3a3040" /><Lantern x={x + 7} y={1380} s={0.7} /></g>)}
    <g transform={`translate(${f * 1.6 - 60},0)`}>{heWalk(f * 1.0 + 3, 1.0, 560, 1560, 1, true)}{sheWalk(f * 1.0, 1.0, 420, 1560, 1, <Umb c={RED} />)}</g><Snow /></Cam>;
};
// 14 "thế giới đã mất đi một đời khổ": a frozen heart of ice melts into a warm one
const W14 = () => {
  const f = useCurrentFrame();
  const m = ease(f, 10, 80);
  return <g><Bg top="#1a2a50" bot={m > 0.5 ? "#c88a8a" : "#5a6e9e"} /><Rays x={540} y={900} c="#ffe0b0" o={m * 0.4} />
    <g transform="translate(540,900) scale(5)"><path d={HeartP} fill="#bfe0ff" opacity={1 - m} stroke="#fff" strokeWidth={1.5} /><path d={HeartP} fill="#ff5a6a" opacity={m} style={{ filter: "drop-shadow(0 0 6px #ff8a8a)" }} />
      <path d="M-30,-40 L-10,-10 L-24,10 M20,-50 L8,-20 L26,0" stroke="#fff" strokeWidth={1.4} fill="none" opacity={1 - m} /></g>
    {Array.from({ length: 10 }).map((_, i) => { const t = ((f * 0.03 + rnd(i)) % 1); return <ellipse key={i} cx={420 + rnd(i * 3) * 240} cy={1200 + t * 400} rx={6} ry={10} fill="#cfe6ff" opacity={m * (1 - t)} />; })}<Snow n={40} gold={m} /></g>;
};
// 15 "mất đi hai trái tim (cô đơn)": two heart lanterns drift together over the snow field and become one light
const W15 = () => {
  const f = useCurrentFrame();
  const t = ease(f, 0, 120);
  return <g><ColdSky warm={1} /><Mountains /><SnowGround y={1400} c="#f6f2ee" />
    <Heart x={240 + t * 260} y={900 - t * 200} s={0.5} c="#ff7a8a" /><Heart x={840 - t * 260} y={950 - t * 250} s={0.5} c="#ffb070" /><circle cx={540} cy={700} r={t * 200} fill="#ffcf8a" opacity={t > 0.95 ? 0.4 : 0} />
    <Him x={420} y={1820} s={0.9} back quiet scarf /><She x={620} y={1820} s={0.9} back /><Snow n={50} gold={0.4} /></g>;
};
// 16 instrumental: skating on the frozen lake under the aurora
const W16 = () => {
  const f = useCurrentFrame();
  const x = 540 + Math.sin(f / 30) * 260;
  return <g><Bg top="#06102a" bot="#2a4a6a" /><Stars n={80} moon={false} /><Aurora /><Mountains /><rect y={1350} width={W} height={570} fill="#7aa0c8" /><rect y={1350} width={W} height={570} fill="#fff" opacity={0.2} />
    <g opacity={0.3} transform="translate(0,2700) scale(1,-1)"><Aurora /></g>{Array.from({ length: 5 }).map((_, i) => <path key={i} d={`M${100 + i * 180},${1500 + i * 60} q120,-30 240,0`} stroke="#fff" strokeWidth={3} fill="none" opacity={0.5} />)}
    {heWalk(f * 0.4, 1.0, x - 90, 1740, Math.cos(f / 30) > 0 ? 1 : -1, true)}{sheWalk(f * 0.4, 1.0, x + 90, 1740, Math.cos(f / 30) > 0 ? 1 : -1)}<Snow n={40} o={0.6} /></g>;
};
// 17 "như không tin đôi mình yêu nhau": they build a pair of snowmen side by side, one with a red scarf
const W17 = () => {
  return <g><Bg top="#7a9ad0" bot="#e8eef8" /><Mountains /><SnowGround y={1350} /><Tree x={900} y={1380} c="#fff" s={1.1} bare /><Tree x={120} y={1360} c="#fff" s={0.8} bare />
    <Snowman x={460} y={1560} s={0.85} c={RED} /><Snowman x={640} y={1560} s={0.75} c="#f3ece2" />
    <Him x={220} y={1860} s={1.25} scarf pose={{ rA1: -60, rA2: -40 }} /><She x={860} y={1860} s={1.25} smile={1} pose={{ lA1: 60, lA2: 40, head: -6 }} /><Snow n={50} /></g>;
};
// 18 "hãy cho ta một nồng nàn": the cabin in the snow, seen from outside — cold blue night, warm window, the two of them inside
const W18 = () => {
  const f = useCurrentFrame();
  return <Cam from={[0, 60, 1.12]} to={[0, 0, 1]}><ColdSky /><Mountains /><SnowGround y={1500} />
    <rect x={160} y={820} width={760} height={700} fill="#5a3a2a" /><path d="M120,830 L540,500 L960,830 Z" fill="#3a2a2a" /><path d="M110,840 L540,490 L970,840 L940,860 L540,540 L140,860 Z" fill="#f4f7fc" />
    <rect x={300} y={960} width={480} height={360} fill="#ffc070" style={{ filter: "drop-shadow(0 0 40px #ffb050)" }} /><g clipPath="url(#cab18)"><clipPath id="cab18"><rect x={300} y={960} width={480} height={360} /></clipPath>
      <circle cx={700} cy={1280} r={90} fill="#ff8a3a" opacity={0.6 + 0.2 * Math.sin(f / 3)} /><Him x={450} y={1640} s={0.75} quiet scarf pose={{ head: 8 }} rim={WARM} /><She x={590} y={1640} s={0.75} smile={1} pose={{ head: -10 }} /></g>
    <rect x={300} y={960} width={480} height={360} fill="none" stroke="#3a2a22" strokeWidth={18} /><line x1={540} y1={960} x2={540} y2={1320} stroke="#3a2a22" strokeWidth={12} /><rect x={290} y={1310} width={500} height={24} fill="#f4f7fc" />
    {[0, 1, 2].map((k) => { const t = ((f + k * 30) % 90) / 90; return <circle key={k} cx={820 + t * 50} cy={560 - t * 200} r={16 + t * 30} fill="#c8d0e0" opacity={(1 - t) * 0.4} />; })}<rect x={790} y={560} width={50} height={140} fill="#3a2a2a" />
    <Snow /></Cam>;
};
// 19 "trong tim đập lên…": the heart under his coat glows and pulses, melting the snow around his feet
const W19 = () => {
  const f = useCurrentFrame();
  const beat = Math.pow(Math.max(0, Math.sin(f / 5)), 6);
  return <g><Bg top="#1a2a50" bot="#5a6e9e" /><SnowGround y={1600} /><ellipse cx={540} cy={1880} rx={200 + f * 1.2} ry={40 + f * 0.3} fill="#8aa86a" opacity={0.6} />
    <Him x={540} y={2500} s={2.2} scarf pose={{ head: -4 }} /><circle cx={600} cy={1720} r={90 + beat * 50} fill="#ff5a6a" opacity={0.35} /><g transform={`translate(600,1720) scale(${1.6 + beat * 0.3})`}><path d={HeartP} fill="#ff5a6a" style={{ filter: "drop-shadow(0 0 20px #ff8a8a)" }} /></g><Snow n={40} gold={0.4} /></g>;
};
// 20 "chìm vào sự yêu thương, sự quan tâm": he holds the red umbrella over her as the snow thickens
const W20 = () => (
  <g><ColdSky /><Town y={1420} warm={0.8} /><SnowGround y={1420} /><LampOn x={940} y={1560} on={1} s={1} />
    <Him x={400} y={1860} s={1.45} quiet scarf pose={{ rA1: -145, rA2: 10, rHold: <Umb c={RED} /> }} breath /><She x={690} y={1860} s={1.45} smile={1} pose={{ head: -8 }} breath /><Snow n={110} /></g>
);
// 21 "tìm thấy ánh mắt": close on their faces, eyes meeting, snow bokeh in between
const W21 = () => {
  const f = useCurrentFrame();
  return <g><Bg top="#3a2a4a" bot="#8a6a8a" />{Array.from({ length: 16 }).map((_, i) => <circle key={i} cx={rnd(i * 3) * W} cy={rnd(i * 9) * H} r={20 + rnd(i) * 60} fill="#fff" opacity={0.12 + 0.05 * Math.sin(f / 9 + i)} />)}
    <Him x={250} y={3300} s={4.3} quiet scarf pose={{ head: 4 }} /><She x={860} y={3150} s={4.3} smile={0.8} pose={{ head: -4 }} /><Snow n={30} o={0.5} /></g>;
};
// 22 "trái tim trong tay": she gives him a hand-knitted red heart
const W22 = () => {
  const f = useCurrentFrame();
  const t = ease(f, 0, 30, 0, 1, Easing.out(Easing.back(1.5)));
  return <g><Bg top="#4a3a5a" bot="#d8a8a8" />
    <BigHand x={380} y={1700} rot={20} s={1.2} curl={0.2} sleeve="#46506e" /><BigHand x={700} y={1640} rot={-40} s={1.1} curl={0.3} sleeve="#f3ece2" skin="#f3d6bd" />
    <g transform={`translate(${620 - t * 140},${1180 - t * 20}) scale(${2.2})`}><path d={HeartP} fill={RED} />{Array.from({ length: 5 }).map((_, i) => <path key={i} d={`M${-40 + i * 20},-40 l8,10 l8,-10`} stroke="#a8202a" strokeWidth={3} fill="none" transform={`translate(0,${i % 2 * 10})`} />)}</g>
    <Kira n={8} x={300} y={900} w={500} h={500} c="#fff6d0" /><Snow n={30} o={0.5} /></g>;
};
// 23 "cảm ơn vì đã đến bên và yêu…": sunrise over the white hills, holding hands
const W23 = () => {
  const f = useCurrentFrame();
  return <Cam from={[0, 80, 1.1]} to={[0, 0, 1]}><Bg top="#6a7ac8" bot="#ffc8a0" /><circle cx={540} cy={1150} r={160 + f * 0.3} fill="#ffe0a0" /><Rays x={540} y={1150} c="#fff1c2" o={0.4} />
    <path d="M-100,1300 Q300,1180 600,1300 T1200,1260 L1200,1920 L-100,1920 Z" fill="#f2e8ee" /><path d="M-100,1500 Q400,1400 800,1520 T1300,1480 L1300,1920 L-100,1920 Z" fill="#fbf6f4" />
    <Him x={460} y={1800} s={1.05} back quiet scarf rim={WARM} pose={{ rA1: -14 }} /><She x={620} y={1800} s={1.05} back pose={{ lA1: 14 }} /><Snow n={30} gold={0.7} o={0.7} /></Cam>;
};
// 24 "…một ngày": snowball fight — a throw, a burst, laughing
const W24 = () => {
  const f = useCurrentFrame();
  const t = ease(f, 10, 34);
  const hit = f > 34;
  return <g><Bg top="#8ab0e0" bot="#eef4fb" /><Tree x={540} y={1380} c="#fff" s={1.2} bare /><SnowGround y={1350} />
    <Him x={250} y={1860} s={1.3} scarf pose={{ rA1: f < 12 ? -150 : -60, rA2: f < 12 ? -20 : 10 }} /><She x={830} y={1860} s={1.3} smile={1} pose={{ lA1: 30, rA1: -30, head: hit ? -14 : 0 }} />
    {!hit && <circle cx={300 + t * 500} cy={1250 - Math.sin(t * Math.PI) * 300} r={30} fill="#fff" stroke="#c2cfe6" strokeWidth={4} />}
    {hit && Array.from({ length: 14 }).map((_, i) => { const k = Math.min(1, (f - 34) / 14); return <circle key={i} cx={800 + Math.cos(i) * k * 160} cy={1260 + Math.sin(i * 1.3) * k * 120} r={12 * (1 - k * 0.5)} fill="#fff" opacity={1 - k} />; })}<Snow n={40} /></g>;
};
// 25 chorus "thế giới đã mất đi một người cô đơn": the aurora curls into a heart above the mountains as they hold each other
const W25 = () => {
  const f = useCurrentFrame();
  return <Cam from={[0, 0, 1.15]} to={[0, -30, 1]}><Bg top="#06102a" bot="#3a4a7a" /><Stars n={90} moon={false} /><Aurora heart={ease(f, 20, 80)} /><Mountains /><SnowGround y={1450} />
    <Him x={480} y={1860} s={1.35} quiet scarf pose={{ rA1: -60, rA2: -60, head: 8 }} /><She x={620} y={1860} s={1.35} smile={1} pose={{ lA1: 60, lA2: 60, head: -10 }} /><Snow n={50} gold={0.3} /></Cam>;
};
// 26 (callback) the same bus stop — no longer alone: two of them, warm light, two cups of cocoa
const W26 = () => (
  <g><ColdSky warm={1} /><Town y={1380} warm={0.9} /><SnowGround y={1560} c="#f6f2ee" /><BusStop x={540} y={1640} s={1.15} /><path d="M270,1150 Q540,1110 810,1150 L810,1170 L270,1170 Z" fill="#f4f7fc" />
    <Him x={440} y={1840} s={1.2} quiet scarf pose={{ rA1: -40, rA2: 100, rHold: <rect x={-20} y={-30} width={40} height={50} rx={6} fill="#f4f0e8" /> }} /><She x={650} y={1840} s={1.2} smile={1} pose={{ head: -8, lA1: 40, lA2: -100 }} />
    <Txt x={540} y={1000} t="Chuyến cuối 22:40" s={36} c="#ffcf8a" anchor="middle" /><Snow /><Glow o={0.1} /></g>
);
// 27 "vì giờ đã có anh để em được yêu": one long red scarf wound around both of them as they walk
const W27 = () => {
  const f = useCurrentFrame();
  return <Cam from={[0, 0, 1]} to={[60, 0, 1.06]}><ColdSky warm={1} /><Town y={1420} warm={0.9} cam={f * 1.2} /><SnowGround y={1420} c="#f6f2ee" />
    {sheWalk(f * 1.0, 1.25, 400, 1840)}{heWalk(f * 1.0 + 3, 1.25, 600, 1840, 1, true)}<path d={`M430,${1840 - 380 * 1.25 * K} Q500,${1840 - 400} 590,${1840 - 470 * 1.25}`} stroke={RED} strokeWidth={30} fill="none" strokeLinecap="round" />
    <Snow gold={0.3} /><Glow o={0.08} /></Cam>;
};
// 28 instrumental: lanterns rise from the snow field into the night
const W28 = () => {
  const f = useCurrentFrame();
  return <g><Bg top="#0e1a3a" bot="#5a4a7a" /><Stars n={70} moon={false} /><Mountains /><SnowGround y={1450} />
    {Array.from({ length: 16 }).map((_, i) => { const t = ((f * 0.006 + rnd(i)) % 1); return <Lantern key={i} x={100 + rnd(i * 3) * 880 + Math.sin(f / 30 + i) * 20} y={1500 - t * 1400} s={0.3 + rnd(i * 5) * 0.5} />; })}
    <Him x={460} y={1860} s={1.1} back quiet scarf pose={{ rA1: -150 }} /><She x={620} y={1860} s={1.1} back pose={{ lA1: 150 }} /><Lantern x={540} y={1300 - ease(f, 0, 120) * 700} s={0.9} /></g>;
};
// 29 "thế giới đã mất đi một đời khổ": she writes "Anh + Em" in the frosted window — behind it the two of them, warm
const W29 = () => {
  const f = useCurrentFrame();
  const n = Math.floor(ease(f, 10, 70, 0, 8));
  return <g><rect width={W} height={H} fill="#ffcf9a" /><Glow o={0.3} /><She x={380} y={1950} s={1.5} smile={1} pose={{ head: -6 }} /><Him x={720} y={1950} s={1.5} quiet scarf pose={{ head: -8 }} rim={WARM} />
    <rect width={W} height={H} fill="#dbe8f8" opacity={0.7} />{Array.from({ length: 60 }).map((_, i) => <circle key={i} cx={rnd(i) * W} cy={rnd(i * 3) * H} r={10 + rnd(i * 5) * 26} fill="#fff" opacity={0.35} />)}
    <text x={540} y={900} textAnchor="middle" fontSize={160} fontFamily="'Caveat', 'Baloo 2', cursive" fill={RED} stroke="#fff" strokeWidth={3} opacity={0.95}>{"Anh + Em".slice(0, n)}</text>
    <Window x={0} y={0} w={W} h={H} sky="transparent" /></g>;
};
// 30 pull back: the whole snowy town lit window by window, the two of them tiny on the street
const W30 = () => {
  const f = useCurrentFrame();
  return <Cam from={[0, 300, 1.4]} to={[0, 0, 1]}><ColdSky warm={1} /><Moon x={800} y={360} r={100} /><Town y={1300} warm={0.3 + ease(f, 0, 90) * 0.7} /><Town y={1500} warm={ease(f, 0, 90)} s={1.2} /><SnowGround y={1500} c="#f6f2ee" />
    {heWalk(f * 0.8 + 3, 0.5, 560, 1780, 1, true)}{sheWalk(f * 0.8, 0.5, 500, 1780)}<Snow gold={0.4} /></Cam>;
};
// 31 "rồi trời mất đi trái tim…": a falling snowflake turns into a heart — the title returns
const W31 = () => {
  const f = useCurrentFrame();
  const m = ease(f, 20, 60);
  return <g><Bg top="#2a2a5a" bot="#c88a8a" /><Town y={1600} warm={1} /><SnowGround y={1600} c="#f6f2ee" />
    <g opacity={1 - m}><Flake x={540} y={700 + f * 2} s={1.4} r={f * 2} /></g><g opacity={m} transform={`translate(540,${760 + f * 1.2}) scale(${1.6 + m})`}><path d={HeartP} fill="#ff5a6a" style={{ filter: "drop-shadow(0 0 14px #ffa0a0)" }} /></g>
    <g opacity={ease(f, 70, 95)}><Title text="Và Thế Giới Đã Mất Đi" y={330} s={0.68} c="#fff" stroke="#8a3a4a" /><Title text="Một Người Cô Đơn" y={450} s={0.82} c="#ffe0ec" stroke="#8a3a4a" /></g><Snow n={60} gold={0.5} /></g>;
};

// cut times are song seconds, on the sung phrase starts
const CUTS: [React.FC, number, Enter][] = [
  [W1, 11.0, "fade"], [W2, 12.0, "fade"], [W3, 15.5, "fade"], [W4, 19.9, "zoom"], [W5, 24.6, "fade"],
  [W6, 27.8, "fade"], [W7, 31.3, "zoom"], [W8, 34.9, "fade"], [W9, 38.4, "zoom"],
  [W10, 41.7, "flash"], [W11, 45.5, "fade"], [W12, 48.0, "fade"], [W13, 52.5, "slide"], [W14, 56.2, "zoom"], [W15, 60.0, "fade"], [W16, 66.2, "fade"],
  [W17, 69.9, "slide"], [W18, 73.3, "fade"], [W19, 77.4, "zoom"], [W20, 80.4, "fade"], [W21, 83.2, "fade"], [W22, 86.9, "pop"], [W23, 90.8, "fade"], [W24, 95.0, "whip"],
  [W25, 98.6, "flash"], [W26, 101.5, "fade"], [W27, 105.3, "slide"], [W28, 108.6, "fade"], [W29, 112.7, "fade"], [W30, 115.6, "zoom"], [W31, 119.8, "fade"],
];
const SCENES = CUTS.map(([C, at, enter], i) => ({ C, at: A(at), enter, zoom: (i % 2 ? [1, 1.04] : [1.04, 1]) as [number, number] }));

const usePunch = () => {
  const t = useCurrentFrame() / FPS;
  let last = -9;
  for (const b of BEATS12) { if (b <= t) last = b; else break; }
  const chorus = (t > A(41.7) && t < A(66)) || t > A(98.6);
  return 1 + (chorus ? 0.008 : 0.003) * Math.exp(-(t - last) * 9);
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
      <Polish />
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [end - 45, end], [0, 1], clamp) }} />
      <Audio src={staticFile("song11.mp3")} trimBefore={fr(START)} volume={(v) => interpolate(v, [0, 15, end - 60, end], [0, 1, 1, 0], clamp)} />
    </AbsoluteFill>
  );
};

export const Hook12Composition = () => (
  <Composition id="TheGioiMatDiNguoiCoDon" component={Hook12} durationInFrames={fr(A(END))} fps={FPS} width={W} height={H} />
);
