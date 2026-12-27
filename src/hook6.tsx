import React, { useEffect, useState } from "react";
import {
  AbsoluteFill, Audio, Composition, continueRender, delayRender, Easing, interpolate, OffthreadVideo, Sequence, staticFile,
  useCurrentFrame, useVideoConfig,
} from "remotion";
import { Enter, SceneWrap } from "./Composition";
import { BEATS6 } from "./beats6";
import { Bouquet, HeartP, Polish, Sparkles } from "./hook2";
import { Man, ManSide, Outfit, Turn, Woman, WomanSide } from "./rig";

// "Người Gieo Mầm Xanh" — a farewell to the school told by the characters; the real photos are small keepsakes.
// Song 12.5s → 92s (verse 1 + first chorus).
const FPS = 30;
const W = 1080;
const H = 1920;
const T = 12;
const START = 12.5;
const END = 79.5;
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const fr = (t: number) => Math.round(t * FPS);
export const ease = (f: number, a: number, b: number, from = 0, to = 1, e = Easing.inOut(Easing.quad)) =>
  interpolate(f, [a, b], [from, to], { ...clamp, easing: e });
export const HAND = "Patrick Hand, sans-serif";
export const TITLE = "'Baloo 2', sans-serif"; // quoted: a family name with a digit is invalid unquoted

// ---------- fonts (handwriting + rounded title, both with Vietnamese glyphs) ----------
const VI = "U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB";
const LATIN_EXT = "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1E00-1E9F,U+1EF2-1EFF,U+20A0-20AB,U+20AD-20C0";
const LATIN = "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2212";
const FONTS: [string, string, string, string][] = [
  ["Patrick Hand", "patrick-hand-latin-400-normal.woff2", LATIN, "400"],
  ["Patrick Hand", "patrick-hand-latin-ext-400-normal.woff2", LATIN_EXT, "400"],
  ["Patrick Hand", "patrick-hand-vietnamese-400-normal.woff2", VI, "400"],
  ["Baloo 2", "baloo-2-latin-800-normal.woff2", LATIN, "800"],
  ["Baloo 2", "baloo-2-latin-ext-800-normal.woff2", LATIN_EXT, "800"],
  ["Baloo 2", "baloo-2-vietnamese-800-normal.woff2", VI, "800"],
];
export const useFonts = () => {
  const [h] = useState(() => delayRender("fonts"));
  useEffect(() => {
    Promise.all(FONTS.map(([fam, file, range, weight]) =>
      new FontFace(fam, `url(${staticFile(`fonts/${file}`)})`, { unicodeRange: range, weight }).load().then((ff) => document.fonts.add(ff)),
    )).then(() => continueRender(h));
  }, [h]);
};

// ---------- photos ----------
const DIM: Record<number, [number, number, number, number]> = {
  1: [0, 0, 1080, 686], 2: [0, 0, 1080, 719], 3: [0, 0, 1080, 576], 4: [0, 0, 1080, 810], 5: [0, 230, 887, 1410], // 5: phone screenshot, UI cropped off
  6: [0, 0, 1079, 720], 7: [0, 0, 1080, 810], 8: [0, 0, 1080, 810], 9: [0, 0, 1079, 809], 10: [0, 0, 1080, 810],
  11: [0, 0, 1080, 810], 12: [0, 0, 1080, 810], 13: [0, 0, 1080, 607], 14: [0, 0, 1080, 719], 15: [0, 0, 1080, 647],
};
const FULL: Record<number, [number, number]> = { 5: [887, 1920] };
// photo n cropped to fill w×h; zoom k > 1 pushes in (Ken Burns), (px,py) = focus 0..1
const Pic: React.FC<{ n: number; x: number; y: number; w: number; h: number; k?: number; px?: number; py?: number }> = ({ n, x, y, w, h, k = 1, px = 0.5, py = 0.5 }) => {
  const [ox, oy, iw, ih] = DIM[n];
  const [fw, fh] = FULL[n] ?? [iw, ih];
  const s = Math.max(w / iw, h / ih);
  const cw = w / s / k, ch = h / s / k;
  return (
    <svg x={x} y={y} width={w} height={h} viewBox={`${ox + (iw - cw) * px} ${oy + (ih - ch) * py} ${cw} ${ch}`} preserveAspectRatio="xMidYMid slice">
      <image href={staticFile(`school_anime/${n}.jpg`)} width={fw} height={fh} />
    </svg>
  );
};
// polaroid with a handwritten caption, centred at (0,0)
const Polaroid: React.FC<{ n: number; w: number; h: number; cap?: string; k?: number; px?: number; py?: number }> = ({ n, w, h, cap, k, px, py }) => (
  <g>
    <rect x={-w / 2 - 22} y={-h / 2 - 22} width={w + 44} height={h + 130} rx={6} fill="#000" opacity={0.25} transform="translate(14,16)" />
    <rect x={-w / 2 - 22} y={-h / 2 - 22} width={w + 44} height={h + 130} rx={6} fill="#fffdf6" />
    <Pic n={n} x={-w / 2} y={-h / 2} w={w} h={h} k={k} px={px} py={py} />
    {cap && <text y={h / 2 + 72} textAnchor="middle" fontSize={60} fill="#3a3a5a" fontFamily={HAND}>{cap}</text>}
  </g>
);
const Tape: React.FC<{ x: number; y: number; r?: number; c?: string }> = ({ x, y, r = -8, c = "#ffe08a" }) => (
  <rect x={x - 80} y={y - 24} width={160} height={48} fill={c} opacity={0.75} transform={`rotate(${r},${x},${y})`} />
);

// ---------- anime set pieces ----------
export const Cloud: React.FC<{ x: number; y: number; s?: number; c?: string; sh?: string }> = ({ x, y, s = 1, c = "#ffffff", sh = "#cfe0f5" }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {[[-120, 10, 70], [-50, -30, 95], [50, -45, 110], [140, 0, 75], [0, 20, 90]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={c} />)}
    <path d="M-190,40 Q0,90 215,40 Q200,80 0,95 Q-180,85 -190,40 Z" fill={sh} />
  </g>
);
export const Sky: React.FC<{ mode?: "day" | "gold" | "night" }> = ({ mode = "day" }) => {
  const f = useCurrentFrame();
  const g = { day: ["#3d8ee6", "#8fc8f5", "#e8f6ff"], gold: ["#5a78c8", "#f6b78a", "#ffe9c2"], night: ["#0b1030", "#2a2060", "#6a3a8a"] }[mode];
  return (
    <g>
      <defs><linearGradient id={`sky-${mode}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={g[0]} /><stop offset="0.55" stopColor={g[1]} /><stop offset="1" stopColor={g[2]} /></linearGradient></defs>
      <rect width={W} height={H} fill={`url(#sky-${mode})`} />
      {mode === "night"
        ? Array.from({ length: 80 }).map((_, i) => <circle key={i} cx={(i * 263) % W} cy={(i * 419) % 1200} r={1.5 + (i % 3)} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(f / 12 + i))} />)
        : [[150, 260, 1.1], [760, 180, 1.4], [520, 520, 0.9], [960, 640, 1.0], [100, 760, 0.8]].map(([x, y, s], i) => (
          <Cloud key={i} x={((x + f * (0.4 + i * 0.15)) % (W + 500)) - 100} y={y} s={s} c={mode === "gold" ? "#fff4e6" : "#fff"} sh={mode === "gold" ? "#f3c6a8" : "#cfe0f5"} />
        ))}
    </g>
  );
};
export const Rays: React.FC<{ x: number; y: number; c?: string; o?: number }> = ({ x, y, c = "#fff6d8", o = 0.3 }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x},${y}) rotate(${f * 0.15})`} opacity={o}>
      <circle r={180} fill={c} opacity={0.7} />
      {Array.from({ length: 14 }).map((_, i) => <path key={i} transform={`rotate(${i * (360 / 14)})`} d="M-26,0 L26,0 L120,1600 L-120,1600 Z" fill={c} opacity={0.35} />)}
    </g>
  );
};
// falling flame-tree (phượng) petals or green leaves
export const Petals: React.FC<{ n?: number; c?: string[]; speed?: number }> = ({ n = 26, c = ["#e8402e", "#ff6b3d", "#c92a2a"], speed = 1 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const y = ((f * (2.5 + (i % 4)) * speed + i * 173) % (H + 200)) - 100;
        const x = ((i * 211 + Math.sin(f / 20 + i) * 80 + y * 0.15) % (W + 100)) - 50;
        return <ellipse key={i} cx={x} cy={y} rx={14} ry={8} fill={c[i % c.length]} transform={`rotate(${f * (3 + (i % 5)) + i * 40},${x},${y})`} opacity={0.9} />;
      })}
    </g>
  );
};
const Phuong: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const f = useCurrentFrame();
  const sway = Math.sin(f / 30) * 6;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path d="M-30,0 Q-20,-200 -60,-380 M-30,0 Q0,-220 60,-400 M-30,0 Q-40,-160 -180,-300" stroke="#5a3a26" strokeWidth={40} fill="none" strokeLinecap="round" />
      <path d="M-50,0 L-10,0 L0,-260 L-40,-260 Z" fill="#5a3a26" />
      <g transform={`translate(${sway},0)`}>
        {Array.from({ length: 34 }).map((_, i) => {
          const a = (i * 137.5 * Math.PI) / 180, r = 60 + (i % 7) * 40;
          return <circle key={i} cx={Math.cos(a) * r * 1.6 - 40} cy={-430 + Math.sin(a) * r * 0.7} r={70 - (i % 4) * 8} fill={i % 3 === 0 ? "#3f7a3a" : i % 3 === 1 ? "#e8402e" : "#ff6b3d"} />;
        })}
        {Array.from({ length: 20 }).map((_, i) => <circle key={i} cx={-300 + ((i * 97) % 560)} cy={-560 + ((i * 53) % 260)} r={18} fill="#ffb199" opacity={0.7} />)}
      </g>
    </g>
  );
};
// the school: yellow blocks, white pillars, red tiled roof, brick-red yard
const School: React.FC<{ y?: number }> = ({ y = 1150 }) => (
  <g>
    <rect x={-20} y={y - 420} width={W + 40} height={420} fill="#f3d27e" />
    <path d={`M-40,${y - 420} L${W + 40},${y - 420} L${W},${y - 500} L0,${y - 500} Z`} fill="#c8503a" />
    <rect x={-20} y={y - 430} width={W + 40} height={14} fill="#a8402e" />
    {Array.from({ length: 2 }).map((_, r) => Array.from({ length: 9 }).map((_, c) => (
      <g key={`${r}-${c}`}><rect x={30 + c * 118} y={y - 380 + r * 190} width={74} height={110} fill="#9cc3e6" /><rect x={30 + c * 118} y={y - 380 + r * 190} width={74} height={20} fill="#fff" opacity={0.4} /></g>
    )))}
    {Array.from({ length: 10 }).map((_, c) => <rect key={c} x={10 + c * 118} y={y - 420} width={14} height={420} fill="#fff6e0" />)}
    <rect x={-20} y={y - 230} width={W + 40} height={16} fill="#fff6e0" />
    <rect y={y} width={W} height={H - y} fill="#d9876a" />
    {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} x2={W} y1={y + 40 + i * 70} y2={y + 40 + i * 70} stroke="#c97659" strokeWidth={4} />)}
  </g>
);
const Classroom: React.FC<{ board?: boolean }> = ({ board = true }) => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect width={W} height={H} fill="#f3e6cf" />
      <rect y={1400} width={W} height={520} fill="#c89a6a" />
      {Array.from({ length: 8 }).map((_, i) => <line key={i} x1={i * 150} x2={i * 150 - 200} y1={1400} y2={H} stroke="#b58758" strokeWidth={6} />)}
      {/* window with the flame tree outside */}
      <g>
        <defs><clipPath id="win"><rect x={760} y={260} width={300} height={760} /></clipPath></defs>
        <g clipPath="url(#win)"><Sky /><Phuong x={980} y={1150} s={0.9} /></g>
        <rect x={760} y={260} width={300} height={760} fill="none" stroke="#fff" strokeWidth={22} />
        <rect x={899} y={260} width={22} height={760} fill="#fff" /><rect x={760} y={630} width={300} height={22} fill="#fff" />
      </g>
      {board && <g><rect x={60} y={420} width={640} height={560} rx={8} fill="#8a5a34" /><rect x={80} y={440} width={600} height={520} fill="#2f5d4a" /><rect x={80} y={940} width={600} height={20} fill="#6a4426" /></g>}
      {/* sunlight shafts */}
      <path d={`M760,260 L1060,260 L${500 + Math.sin(f / 40) * 10},1920 L${100 + Math.sin(f / 40) * 10},1920 Z`} fill="#fff4c8" opacity={0.18} />
      {[0, 1].map((r) => [0, 1, 2].map((c) => <g key={`${r}${c}`} transform={`translate(${120 + c * 300},${1430 + r * 220})`}><rect x={-120} y={0} width={240} height={30} fill="#9a6a3e" /><rect x={-110} y={30} width={14} height={120} fill="#6a4426" /><rect x={96} y={30} width={14} height={120} fill="#6a4426" /></g>))}
    </g>
  );
};
const Chalk: React.FC<{ d: string; o?: number }> = ({ d, o = 0.85 }) => <path d={d} fill="none" stroke="#f4f1e6" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
export const Star: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = "#ffd166" }) => (
  <path transform={`translate(${x},${y}) scale(${s})`} d="M0,-30 L9,-9 L30,-8 L13,6 L19,28 L0,15 L-19,28 L-13,6 L-30,-8 L-9,-9 Z" fill={c} />
);
const PaperPlane: React.FC<{ x: number; y: number; r?: number; s?: number }> = ({ x, y, r = -15, s = 1 }) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
    <path d="M0,0 L120,-30 L40,20 Z" fill="#fff" /><path d="M40,20 L120,-30 L50,40 Z" fill="#dfe8f5" /><path d="M40,20 L48,46 L60,30 Z" fill="#c4d2e6" />
  </g>
);
export const Title: React.FC<{ text: string; y: number; s?: number; c?: string; stroke?: string; o?: number }> = ({ text, y, s = 1, c = "#fff", stroke = "#2a6bd6", o = 1 }) => (
  <g transform={`translate(540,${y}) scale(${s})`} opacity={o}>
    <text textAnchor="middle" fontSize={110} fontFamily={TITLE} fontWeight={800} fill="none" stroke={stroke} strokeWidth={22} strokeLinejoin="round">{text}</text>
    <text textAnchor="middle" fontSize={110} fontFamily={TITLE} fontWeight={800} fill={c}>{text}</text>
  </g>
);

// ---------- students & teachers (flat characters in the school's uniforms) ----------
const SKIN = { skin: "#f1d2b4", skinShade: "#dcb08e" };
const HAIRF = { hairF: "#1c1412", hairFHi: "#3a2a22" };
const UNI: Record<string, Outfit> = {
  wm: { ...SKIN, uniform: true, jacket: "#f7f7f5", jacketShade: "#c9c9c2", shirt: "#f7f7f5", pants: "#1d2029", collar: "#c62a35", bag: "#3a6fd8" },
  wmr: { ...SKIN, uniform: true, jacket: "#f7f7f5", jacketShade: "#c9c9c2", shirt: "#f7f7f5", pants: "#a8202c", collar: "#c62a35", bag: "#2a2a34" },
  wf: { ...SKIN, ...HAIRF, uniform: true, dress: "#f7f7f5", skirt: "#24305a", collar: "#c62a35", bag: "#ff8fab" },
  wfr: { ...SKIN, ...HAIRF, uniform: true, dress: "#f7f7f5", legs: "#a8202c", collar: "#c62a35", bag: "#7ac7b0" },
  bm: { ...SKIN, uniform: true, jacket: "#2a5bd7", jacketShade: "#1f47ab", shirt: "#2a5bd7", pants: "#1d2029", collar: "#1f47ab" },
  bf: { ...SKIN, ...HAIRF, uniform: true, dress: "#2a5bd7", legs: "#1d2029", collar: "#1f47ab", bag: "#f2b632" },
  tm: { ...SKIN, jacket: "#bcd6f2", jacketShade: "#93b4d8", shirt: "#bcd6f2", pants: "#22252e" },
};
const aoDai = (c: string): Outfit => ({ ...SKIN, ...HAIRF, dress: c, legs: "#f4f1ea" });
const Flag = () => <g transform="translate(0,-40)"><rect x={-4} y={-200} width={8} height={240} fill="#8a6a44" /><rect x={4} y={-200} width={150} height={100} fill="#da251d" /><path transform="translate(79,-150) scale(1.1)" d="M0,-30 L9,-9 L30,-8 L13,6 L19,28 L0,15 L-19,28 L-13,6 L-30,-8 L-9,-9 Z" fill="#ffde00" /></g>;
const Can = () => <g transform="translate(10,-10)"><rect x={-40} y={-40} width={70} height={60} rx={10} fill="#4fa3d1" /><path d="M30,-30 L90,-60 L94,-50 L34,-14 Z" fill="#4fa3d1" /><path d="M-40,-30 Q-70,-10 -40,10" stroke="#3a86b3" strokeWidth={8} fill="none" /></g>;
type Pose = "v" | "wave" | "salute" | "hold" | "idle" | "back";
type Kid = [number, number, number, string, Pose?, React.ReactNode?]; // x, y, scale, outfit key (or áo dài colour "#…"), pose, held prop
const Crowd: React.FC<{ kids: Kid[]; at?: number }> = ({ kids, at = 0 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {[...kids].sort((a, b) => a[1] - b[1]).map(([x, y, sc, k, pose = "idle", hold], i) => {
        const pop = ease(f, at + i * 2, at + i * 2 + 10, 0, 1, Easing.out(Easing.back(2)));
        if (pop <= 0) return null;
        const ph = f / 7 + i * 1.7;
        const p = {
          v: { rA1: -150, rA2: -30 + Math.sin(ph) * 8, head: Math.sin(ph / 2) * 5 },
          wave: { rA1: -150, rA2: -20 + Math.sin(ph * 2) * 30 },
          salute: { rA1: -128, rA2: -105 },
          hold: { rA1: -60, rA2: -50, rHold: hold },
          idle: { head: Math.sin(ph / 2) * 4 },
          back: {},
        }[pose];
        const female = k.startsWith("#") || k.endsWith("f") || k.endsWith("fr");
        const o = k.startsWith("#") ? aoDai(k) : UNI[k];
        const bob = -Math.abs(Math.sin(ph / 1.5)) * 4;
        return (
          <g key={i} transform={`translate(${x},${y}) scale(${pop}) translate(${-x},${-y})`}>
            {female
              ? <Woman x={x} y={y} s={sc} outfit={o} back={pose === "back"} smile={pose === "back" ? undefined : 1} pose={{ ...p, bob }} />
              : <Man x={x} y={y} s={sc} outfit={{ ...o, hairStyle: i % 2 ? "fringe" : "spiky" }} back={pose === "back"} pose={{ ...p, bob }} />}
          </g>
        );
      })}
    </g>
  );
};

// ======================= scenes =======================
// V1 outro: the drone shot over the school (from the sample clip); `film` gives it a projected-reel look
const Aerial: React.FC<{ from: number; title: string; sub: string; rate?: number; film?: boolean }> = ({ from, title, sub, rate = 1, film }) => {
  const f = useCurrentFrame();
  const d = useVideoConfig().durationInFrames;
  const pop = ease(f, 10, 24, 0, 1, Easing.out(Easing.back(2)));
  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ position: "absolute" }}><Sky /></svg>
      {/* crop keeps the clip's corner watermark outside the frame */}
      <div style={{ position: "absolute", left: 40, top: 560, width: 1000, height: 760, overflow: "hidden", borderRadius: 36, border: "10px solid #fff", boxShadow: "0 20px 60px rgba(0,0,0,0.35)" }}>
        <OffthreadVideo src={staticFile("school/sample.mp4")} trimBefore={fr(from)} playbackRate={rate} muted
          style={{ position: "absolute", left: -120, top: -40, width: 1650, height: 928, transform: `scale(${1 + f / d * 0.08})`, transformOrigin: "40% 40%", filter: film ? "sepia(0.55) contrast(1.05)" : undefined }} />
      </div>
      {film && <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ position: "absolute" }}><FilmOverlay y0={560} y1={1320} /></svg>}
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ position: "absolute" }}>
        <Cloud x={160} y={1360} s={1.3} /><Cloud x={900} y={1400} s={1.1} /><Cloud x={920} y={520} s={0.9} />
        <Title text={title} y={360} s={pop * 0.8} />
        <text x={540} y={470} textAnchor="middle" fontSize={64} fontFamily={HAND} fill="#fff" opacity={ease(f, 20, 34)} stroke="#2a6bd6" strokeWidth={10} paintOrder="stroke" strokeLinejoin="round">{sub}</text>
        <Petals n={14} />
      </svg>
    </AbsoluteFill>
  );
};
// V0 hook: the school is sketched in pencil line by line, a brush paints the colour in, then the class pops up
const draw = (p: number) => ({ pathLength: 1, strokeDasharray: "1 1", strokeDashoffset: 1 - Math.max(0, Math.min(1, p)) });
const V0 = () => {
  const f = useCurrentFrame();
  const Y = 1300;
  const wins = Array.from({ length: 18 }).map((_, i) => [30 + (i % 9) * 118, Y - 380 + Math.floor(i / 9) * 190]);
  const wp = ease(f, 10, 36, 0, wins.length, Easing.linear);
  const cur = Math.min(wins.length - 1, Math.floor(wp));
  const pen = [wins[cur][0] + 74 * Math.min(1, (wp % 1) * 2), wins[cur][1] + 110 * Math.max(0, (wp % 1) * 2 - 1)];
  const paint = ease(f, 36, 62, 0, 1, Easing.inOut(Easing.cubic));
  const sk = { fill: "none", stroke: "#3a3a4a", strokeWidth: 5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const pop = ease(f, 58, 72, 0, 1, Easing.out(Easing.back(2)));
  return (
    <g>
      <rect width={W} height={H} fill="#fbf6ea" />
      {Array.from({ length: 40 }).map((_, i) => <line key={i} x1={0} x2={W} y1={i * 50} y2={i * 50} stroke="#e8dcc0" strokeWidth={2} />)}
      {/* pencil line art */}
      <g opacity={1 - paint * 0.6}>
        <path d={`M-20,${Y - 420} H1100 V${Y} H-20 Z`} {...sk} {...draw(ease(f, 0, 14))} />
        <path d={`M-40,${Y - 420} L1120,${Y - 420} L1080,${Y - 500} L0,${Y - 500} Z`} {...sk} {...draw(ease(f, 4, 16))} />
        {Array.from({ length: 10 }).map((_, c) => <path key={c} d={`M${17 + c * 118},${Y - 420} V${Y}`} {...sk} strokeWidth={3} {...draw(ease(f, 8 + c, 16 + c))} />)}
        {wins.map(([x, y], i) => <path key={i} d={`M${x},${y} h74 v110 h-74 Z`} {...sk} strokeWidth={4} {...draw(wp - i)} />)}
        <path d={`M0,${Y} H1080 M0,${Y + 120} Q540,${Y + 90} 1080,${Y + 120}`} {...sk} {...draw(ease(f, 14, 26))} />
        <path d="M540,820 V560 M540,560 h110 v70 h-110" {...sk} {...draw(ease(f, 20, 32))} />
        <path d="M120,1310 Q110,1100 150,950 M150,950 C40,960 0,860 60,800 C40,720 140,660 200,700 C240,620 360,650 350,740 C430,760 420,880 330,900 C300,960 220,960 150,950" {...sk} {...draw(ease(f, 16, 36))} />
        <path d="M720,300 c-60,0 -70,-70 -10,-80 c10,-60 100,-70 120,-10 c60,-20 100,40 50,90 Z" {...sk} {...draw(ease(f, 24, 36))} />
        <circle cx={220} cy={260} r={70} {...sk} {...draw(ease(f, 26, 36))} />
      </g>
      {f < 36 && <g transform={`translate(${pen[0]},${pen[1]}) rotate(-35)`}>
        <rect x={-10} y={-150} width={20} height={130} fill="#ffcf3f" stroke="#3a3a4a" strokeWidth={3} /><path d="M-10,-20 L0,0 L10,-20 Z" fill="#f1d2a4" stroke="#3a3a4a" strokeWidth={3} /><rect x={-10} y={-170} width={20} height={22} rx={4} fill="#ff8fab" />
      </g>}
      {/* colour painted in by a sweeping brush */}
      <defs><clipPath id="paint"><path d={`M0,0 H${paint * 1300 - 100} Q${paint * 1300 - 60},960 ${paint * 1300 - 140},1920 H0 Z`} /></clipPath></defs>
      <g clipPath="url(#paint)">
        <Sky /><Rays x={220} y={260} o={0.4} />
        <School y={Y} />
        <Phuong x={150} y={Y + 10} s={0.9} />
        <rect x={536} y={560} width={8} height={260} fill="#8a6a44" />
        <rect x={544} y={560} width={110} height={70} fill="#da251d" /><path transform="translate(599,595) scale(0.8)" d="M0,-30 L9,-9 L30,-8 L13,6 L19,28 L0,15 L-19,28 L-13,6 L-30,-8 L-9,-9 Z" fill="#ffde00" />
      </g>
      {paint > 0 && paint < 1 && <rect x={paint * 1300 - 160} y={0} width={60} height={H} fill="#fff" opacity={0.35} />}
      <Title text="Mái Trường Mến Yêu" y={400} s={pop * 0.8} />
      <text x={540} y={510} textAnchor="middle" fontSize={64} fontFamily={HAND} fill="#fff" stroke="#2a6bd6" strokeWidth={10} paintOrder="stroke" opacity={ease(f, 66, 78)}>THPT Đức Tân</text>
      <Crowd at={60} kids={[[300, 1900, 1.25, "wf", "wave"], [560, 1910, 1.3, "wm", "v"], [820, 1900, 1.25, "bf", "wave"]]} />
      {paint >= 1 && <Petals n={14} />}
    </g>
  );
};

// ---------- farewell helpers: the characters carry each scene, photos are keepsakes around them ----------
// speech bubble whose text types in; tail points down to the speaker at (tx,ty)
const Bubble: React.FC<{ x: number; y: number; tx: number; ty: number; text: string; at: number; until?: number; w?: number; fs?: number; c?: string }> = ({ x, y, tx, ty, text, at, until = 1e9, w = 600, fs = 64, c = "#fff" }) => {
  const f = useCurrentFrame();
  const pop = ease(f, at, at + 10, 0, 1, Easing.out(Easing.back(2))) * ease(f, until, until + 8, 1, 0);
  if (pop <= 0) return null;
  const n = Math.floor(ease(f, at + 4, at + 4 + text.length * 1.6, 0, text.length, Easing.linear));
  const h = fs * 1.9;
  return (
    <g transform={`translate(${x},${y}) scale(${pop}) translate(${-x},${-y})`}>
      <path d={`M${x - 40},${y + h / 2 - 4} L${tx},${ty} L${x + 40},${y + h / 2 - 4} Z`} fill={c} />
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={h / 2} fill={c} stroke="#2a3a5a" strokeOpacity={0.12} strokeWidth={4} />
      <text x={x} y={y + fs * 0.35} textAnchor="middle" fontSize={fs} fontFamily={HAND} fill="#2a3a5a">{text.slice(0, n)}</text>
    </g>
  );
};
// small keepsake polaroid (photo stays secondary): centred at (x,y), sways gently
const Mini: React.FC<{ n: number; x: number; y: number; r?: number; at?: number; w?: number; cap?: string; px?: number; py?: number }> = ({ n, x, y, r = -6, at = 0, w = 300, cap, px, py }) => {
  const f = useCurrentFrame();
  const pop = ease(f, at, at + 12, 0, 1, Easing.out(Easing.back(2)));
  const s = w / 300;
  return (
    <g transform={`translate(${x},${y}) rotate(${r + Math.sin(f / 25 + n) * 1.5}) scale(${pop * s * 0.5})`}>
      <Polaroid n={n} w={600} h={450} cap={cap} k={1 + f * 0.001} px={px} py={py} />
      <Tape x={0} y={-245} r={-4} c={["#ffe08a", "#ffb3c6", "#a8e6cf"][n % 3]} />
    </g>
  );
};
const talk = (f: number, from: number, to: number) => (f >= from && f <= to ? Math.abs(Math.sin(f / 2.6)) * 0.7 : undefined);

// P1 "Ai thuở bé cũng đã từng ước": the last day — she looks back at the school, then turns to us
const P1 = () => {
  const f = useCurrentFrame();
  const t = ease(f, 70, 92);
  const s = 1.55;
  return (
    <g>
      <Sky mode="gold" />
      <Rays x={540} y={700} c="#ffe08a" o={0.35} />
      <School y={1300} />
      <Phuong x={140} y={1330} s={0.9} />
      {[0, 1].map((i) => <PaperPlane key={i} x={((f * (5 + i * 3) + i * 600) % 1500) - 300} y={360 + i * 260 - f * 0.6} s={0.8} r={-12} />)}
      <Mini n={10} x={540} y={330} r={-4} at={20} w={520} cap="ngày đầu tiên" />
      <Turn x={540} t={t}
        from={<Woman x={540} y={1900} s={s} outfit={UNI.wf} back pose={{ head: -6 + Math.sin(f / 20) * 3, bob: Math.sin(f / 12) * 3 }} />}
        to={<Woman x={540} y={1900} s={s} outfit={UNI.wf} smile={talk(f, 100, 150) === undefined ? 1 : undefined} sing={talk(f, 100, 150)} pose={{ head: 6, rA1: -150, rA2: -20 + Math.sin(f / 4) * 25 }} />} />
      <Bubble x={540} y={720} tx={560} ty={960} text="Ngày cuối cùng rồi…" at={8} until={86} w={640} />
      <Bubble x={540} y={720} tx={600} ty={960} text="Tạm biệt trường nhé!" at={96} w={640} c="#fff4d6" />
      <Petals n={18} />
    </g>
  );
};
// P2 "sau này mình lớn sẽ…": empty classroom, he writes the farewell on the board while she watches
const P2 = () => {
  const f = useCurrentFrame();
  const draw = ease(f, 6, 70, 0, 1, Easing.linear);
  const msg = "Tạm biệt lớp mình ♡";
  return (
    <g>
      <Classroom />
      <Mini n={9} x={380} y={210} r={-3} at={20} w={430} />
      <text x={380} y={640} textAnchor="middle" fontSize={78} fontFamily={HAND} fill="#f4f1e6">{msg.slice(0, Math.floor(draw * msg.length))}</text>
      <g opacity={ease(f, 60, 80)}><Chalk d="M140,760 q40,-50 80,0 q40,50 80,0 q40,-50 80,0" /><Star x={600} y={780} s={0.8} c="#f4f1e6" /></g>
      <Man x={300} y={1880} s={1.45} back outfit={{ ...UNI.wm, hairStyle: "spiky" }} pose={{ rA1: -150 + Math.sin(f / 3) * 8, rA2: -10, head: -4 }} />
      <Woman x={780} y={1900} s={1.5} outfit={UNI.wf} smile={talk(f, 50, 90) === undefined ? 1 : undefined} sing={talk(f, 50, 90)} pose={{ head: -10, lA1: 30, lA2: -70 }} />
      <Bubble x={720} y={980} tx={760} ty={1130} text="Đừng quên nhau nha!" at={48} w={600} fs={58} />
      <Petals n={8} />
    </g>
  );
};
// P3 "…ra làm sao, sống thế nào": signing each other's white shirts — the classic last-day keepsake
const P3 = () => {
  const f = useCurrentFrame();
  const notes = [["thi tốt nhé!", 380, 1250, -4, 10], ["nhớ nhau nha ♡", 380, 1320, 3, 35], ["12A mãi đỉnh!", 380, 1390, -3, 60], ["Hà ✿", 380, 1460, 4, 85]] as const;
  return (
    <g>
      <Sky />
      <School y={1250} />
      <Phuong x={960} y={1300} s={1.0} />
      <Mini n={7} x={300} y={330} r={-6} at={24} w={460} cap="lớp mình ★" />
      <Man x={380} y={1900} s={1.5} back outfit={{ ...UNI.wm, bag: "", hairStyle: "fringe" }} pose={{ head: 8, bob: Math.sin(f / 10) * 2 }} />
      {notes.map(([t, x, y, r, at], i) => (
        <text key={i} x={x} y={y} fontSize={34} fontFamily={HAND} fill={["#2a4ac8", "#c8203f", "#2a8a4a", "#7a3ab0"][i]} transform={`rotate(${r},${x},${y})`} textAnchor="middle">
          {t.slice(0, Math.floor(ease(f, at, at + 24, 0, t.length, Easing.linear)))}
        </text>
      ))}
      <Woman x={760} y={1900} s={1.45} outfit={UNI.wfr} smile={1} pose={{ rA1: -112 + Math.sin(f / 2.5) * 5, rA2: -40, head: -8, rHold: <rect x={-5} y={-50} width={10} height={60} rx={4} fill="#2a4ac8" /> }} />
      <Bubble x={640} y={820} tx={720} ty={1000} text="Ký tên lên áo nè!" at={14} w={560} fs={58} />
      <Petals n={14} />
    </g>
  );
};
// P4 "Tôi ngày xưa cũng đã từng ước": she hugs the lưu bút notebook, a tiny photo tucked inside
const Notebook: React.FC<{ open?: number }> = ({ open = 0 }) => (
  <g transform="translate(0,-40)">
    <rect x={-110} y={-80} width={220} height={160} rx={10} fill="#ff8fab" />
    <rect x={-100} y={-70} width={200} height={140} rx={8} fill="#fff6fa" />
    <path transform="translate(0,-4) scale(0.35)" d={HeartP} fill="#ff4d7d" />
    <text y={56} textAnchor="middle" fontSize={26} fontFamily={HAND} fill="#c8406a">Lưu bút</text>
    {open > 0 && <rect x={-100} y={-70} width={200 * open} height={140} fill="#fffdf6" />}
  </g>
);
const P4 = () => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect width={W} height={H} fill="#ffe9ef" />
      {Array.from({ length: 30 }).map((_, i) => <line key={i} x1={0} x2={W} y1={120 + i * 64} y2={120 + i * 64} stroke="#f7c9d6" strokeWidth={3} />)}
      {Array.from({ length: 14 }).map((_, i) => {
        const y = ((f * (1.5 + (i % 3)) + i * 160) % 2100) - 100;
        return <path key={i} transform={`translate(${(i * 157) % W},${H - y}) scale(0.25) rotate(${Math.sin(f / 15 + i) * 20})`} d={HeartP} fill={["#ff8fab", "#ffc2d1", "#ff4d7d"][i % 3]} opacity={0.6} />;
      })}
      <Mini n={14} x={540} y={260} r={-3} at={20} w={460} cap="tri ân ✿" />
      <Woman x={500} y={1900} s={1.65} outfit={UNI.bf} smile={talk(f, 40, 100) === undefined ? 1 : undefined} sing={talk(f, 40, 100)}
        pose={{ head: 8 + Math.sin(f / 18) * 4, rA1: -50, rA2: -70, rHold: <Notebook />, bob: Math.sin(f / 14) * 3 }} />
      <Bubble x={560} y={640} tx={520} ty={950} text="Viết lưu bút cho tớ nha!" at={36} w={720} fs={60} />
      <Sparkles x={400} y={1150} r={260} n={6} />
    </g>
  );
};
// P5 "sau này mình lớn sẽ đi muôn nơi…": on the bus out of the school gate, two friends wave from the window
const P5 = () => {
  const f = useCurrentFrame();
  return (
    <g>
      <Sky />
      {Array.from({ length: 8 }).map((_, i) => <g key={i} transform={`translate(${((i * 260 - f * 14) % 2080 + 2080) % 2080 - 300},1000)`}><circle r={110} fill="#3f8a4a" /><rect x={-14} y={60} width={28} height={80} fill="#5a3a26" /></g>)}
      {/* bus body with a wide window */}
      <rect x={0} y={760} width={W} height={1160} fill="#f2b632" />
      <defs><clipPath id="bw"><rect x={70} y={860} width={940} height={720} rx={40} /></clipPath></defs>
      <rect x={70} y={860} width={940} height={720} rx={40} fill="#cfe8f7" />
      <g clipPath="url(#bw)">
        <Woman x={330} y={1980} s={1.5} outfit={UNI.bf} smile={talk(f, 30, 90) === undefined ? 1 : undefined} sing={talk(f, 30, 90)} pose={{ rA1: -150, rA2: -20 + Math.sin(f / 3) * 30, head: 6 }} />
        <Man x={740} y={1990} s={1.5} outfit={{ ...UNI.bm, hairStyle: "spiky" }} pose={{ lA1: 150, lA2: 20 + Math.sin(f / 3 + 1) * 30, head: -6 }} />
        <path d="M70,860 L400,860 L120,1580 L70,1580 Z" fill="#fff" opacity={0.18} />
      </g>
      <rect x={70} y={860} width={940} height={720} rx={40} fill="none" stroke="#c98a12" strokeWidth={26} />
      <rect x={0} y={1640} width={W} height={60} fill="#d99a1a" />
      <Mini n={12} x={300} y={300} r={-5} at={30} w={420} />
      <Bubble x={680} y={650} tx={420} ty={900} text="Tạm biệt cổng trường!" at={24} w={640} />
    </g>
  );
};
// P6 "…khắp phương trời": walking the corridor one last time, hand-drawn trip postcards pinned on the wall
const P6 = () => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect width={W} height={H} fill="#f3d27e" />
      <rect y={1500} width={W} height={420} fill="#d9876a" />
      {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={20 + i * 200 - ((f * 2) % 200)} y={200} width={26} height={1300} fill="#fff6e0" />)}
      <rect x={120} y={360} width={840} height={520} rx={10} fill="#a8794a" />
      <rect x={140} y={380} width={800} height={480} fill="#c69a64" />
      <Mini n={8} x={340} y={600} r={-5} w={360} cap="Bếp Hoàng Cầm" />
      <Mini n={13} x={740} y={610} r={5} at={10} w={360} cap="Bảo tàng" />
      <WomanSide x={-100 + f * 5.5} y={1880} s={1.25} outfit={UNI.bf} step={f} />
      <ManSide x={-330 + f * 5.5} y={1880} s={1.3} outfit={UNI.bm} step={f + 7} />
      <Bubble x={540} y={1000} tx={Math.min(560, -60 + f * 5.5)} ty={1180} text="Nhớ những chuyến đi ghê…" at={20} w={720} fs={58} />
    </g>
  );
};
// P7 "Rồi cuộc đời đã đưa tôi đi rất xa": three friends under the old tree, a tiny photo hangs from a branch
const P7 = () => {
  return (
    <g>
      <Sky mode="gold" />
      <Rays x={760} y={-60} c="#fff6d0" o={0.45} />
      <rect y={1560} width={W} height={360} fill="#7aa34a" />
      <Phuong x={560} y={1600} s={2.2} />
      <line x1={800} y1={480} x2={800} y2={640} stroke="#fff" strokeWidth={4} />
      <Mini n={5} x={800} y={780} r={0} at={20} w={360} py={0.7} />
      <Crowd kids={[[260, 1880, 1.25, "wf", "back"], [540, 1900, 1.3, "wm", "back"], [820, 1880, 1.25, "wfr", "back"]]} />
      <Bubble x={540} y={300} tx={540} ty={1100} text="Rồi mỗi đứa một nơi…" at={40} w={660} />
      <Petals n={34} />
    </g>
  );
};
// P8 "người ước mơ giờ đã trót xa…": the teacher stays at the classroom door, waving as we leave
const P8 = () => {
  const f = useCurrentFrame();
  const away = ease(f, 0, 200, 0, 1, Easing.linear);
  return (
    <g>
      <Classroom board={false} />
      <rect width={W} height={H} fill="#ffb877" opacity={0.18} />
      <rect x={200} y={500} width={420} height={900} fill="#6a4426" />
      <rect x={220} y={520} width={380} height={880} fill="#fff4dc" />
      <Mini n={11} x={870} y={640} r={4} w={380} />
      
      <Woman x={410} y={1500} s={1.35} outfit={aoDai("#3f8f6a")} smile={0.6} pose={{ rA1: -150, rA2: -20 + Math.sin(f / 5) * 25, head: 6 }} />
      <Crowd kids={[[300 - away * 60, 1880 + away * 20, 1.1 - away * 0.2, "wf", "back"], [700 + away * 60, 1890 + away * 20, 1.15 - away * 0.2, "wm", "back"]]} />
      <Bubble x={500} y={330} tx={420} ty={650} text="Đi đường cẩn thận nhé các em" at={20} w={860} fs={58} c="#f4fff4" />
      <Petals n={10} />
    </g>
  );
};
// P9 "Và tôi gieo mầm xanh ấy cho cuộc đời": teacher and students plant a farewell tree together
const P9 = () => {
  const f = useCurrentFrame();
  const g = ease(f, 0, 90, 0, 1, Easing.out(Easing.cubic));
  return (
    <g>
      <Sky />
      <Rays x={540} y={300} o={0.4} />
      <rect y={1560} width={W} height={360} fill="#6a4a2e" /><path d="M0,1560 Q270,1520 540,1560 T1080,1560 L1080,1600 L0,1600 Z" fill="#4f8a3a" />
      <path d={`M540,1580 Q${520 + g * 20},${1580 - g * 200} 540,${1580 - g * 420}`} stroke="#5a3a26" strokeWidth={8 + g * 22} fill="none" strokeLinecap="round" />
      {[[-1, 0.4], [1, 0.55], [-1, 0.7], [1, 0.85]].map(([s, p], i) => g > p && (
        <ellipse key={i} cx={540 + s * 60} cy={1580 - p * 420} rx={60 * ease(g, p, p + 0.12)} ry={26 * ease(g, p, p + 0.12)} fill="#5aa84a" transform={`rotate(${s * -30},${540 + s * 60},${1580 - p * 420})`} />
      ))}
      <Mini n={15} x={290} y={290} r={-6} at={30} w={440} />
      <Woman x={250} y={1880} s={1.35} outfit={aoDai("#2a6bd6")} smile={1} pose={{ rA1: -70, rA2: -40, rHold: <Can />, head: 8 }} />
      {Array.from({ length: 8 }).map((_, i) => { const d = (f * 3 + i * 9) % 40; return <circle key={i} cx={420 + d * 2.4} cy={1240 + d * d * 0.2} r={7} fill="#7cc7f0" opacity={f < 100 ? 1 - d / 40 : 0} />; })}
      <Crowd at={10} kids={[[790, 1880, 1.3, "wf", "wave"], [960, 1900, 1.25, "wm", "idle"]]} />
      <Bubble x={660} y={720} tx={780} ty={1000} text="Gieo một mầm xanh…" at={20} w={600} />
      <text x={540} y={1790} textAnchor="middle" fontSize={64} fontFamily={HAND} fill="#fff" opacity={ease(f, 60, 80)}>🌱</text>
    </g>
  );
};
// P10 "và tưới lên cao vời, đến một ngày tương lai": wishes folded into paper planes and thrown to the sky
const P10 = () => {
  const f = useCurrentFrame();
  const throwT = (at: number) => ease(f, at, at + 14);
  return (
    <g>
      <Sky mode="gold" />
      <Rays x={540} y={500} c="#ffe08a" o={0.5} />
      <School y={1450} />
      {[[300, 1080, 20], [540, 1050, 34], [800, 1080, 48]].map(([x, y, at], i) => f > at && (
        <PaperPlane key={i} x={x + (f - at) * (6 + i * 2)} y={y - (f - at) * (7 + i)} s={0.9} r={-30} />
      ))}
      <Mini n={1} x={540} y={290} r={4} at={30} w={480} cap="khai giảng" />
      {[[270, "wf", 20], [540, "wm", 34], [810, "wfr", 48]].map(([x, k, at], i) => {
        const t = throwT(at as number);
        const female = (k as string).includes("f");
        const p = { rA1: -60 - t * 100, rA2: -60 + t * 50, head: -10 * t };
        return female
          ? <Woman key={i} x={x as number} y={1900} s={1.2} outfit={UNI[k as string]} smile={1} pose={p} />
          : <Man key={i} x={x as number} y={1910} s={1.25} outfit={{ ...UNI[k as string], hairStyle: "spiky" }} pose={p} />;
      })}
      <Bubble x={540} y={640} tx={540} ty={980} text="Bay cao lên nhé ước mơ!" at={60} w={720} />
    </g>
  );
};
// P11 "rồi mầm xanh kia sẽ toả bóng râm…": under the flame tree she gives the teacher flowers
const P11 = () => {
  const f = useCurrentFrame();
  return (
    <g>
      <Sky />
      <School y={1300} />
      <Phuong x={820} y={1400} s={1.6} />
      <Mini n={2} x={300} y={300} r={-6} at={20} w={440} cap="tri ân ♡" />
      <Woman x={790} y={1900} s={1.45} outfit={aoDai("#e86a9a")} smile={talk(f, 70, 130) === undefined ? 1 : undefined} sing={talk(f, 70, 130)} pose={{ lA1: 40 + ease(f, 40, 60) * 30, lA2: -60, head: -6 }} />
      <Woman x={ease(f, 0, 40, 160, 390)} y={1910} s={1.35} outfit={UNI.wf} smile={1} pose={{ rA1: -60 - ease(f, 20, 40) * 20, rA2: -30, rHold: <Bouquet />, head: 6 }} />
      <Bubble x={480} y={700} tx={380} ty={1030} text="Em cảm ơn cô ạ!" at={24} until={66} w={560} />
      <Bubble x={600} y={700} tx={780} ty={1000} text="Cố lên nhé em!" at={74} w={520} c="#fff0f6" />
      {f > 60 && <path transform={`translate(600,${1150 - (f - 60) * 2}) scale(0.5)`} d={HeartP} fill="#ff4d7d" opacity={Math.max(0, 1 - (f - 60) / 60)} />}
      <Petals n={40} />
    </g>
  );
};
// P12 "ai rồi cùng bước qua cuộc đời…": arm in arm, the class walks out of the gate into the light
const P12 = () => {
  const f = useCurrentFrame();
  const pop = ease(f, 10, 26, 0, 1, Easing.out(Easing.back(2)));
  return (
    <g>
      <Sky />
      <Rays x={540} y={900} o={0.45} />
      <School y={1350} />
      {/* gate */}
      <rect x={150} y={900} width={60} height={560} fill="#c8402e" /><rect x={870} y={900} width={60} height={560} fill="#c8402e" />
      <rect x={110} y={860} width={860} height={90} rx={10} fill="#c8402e" />
      <text x={540} y={922} textAnchor="middle" fontSize={50} fontFamily={TITLE} fontWeight={800} fill="#ffde00">THPT ĐỨC TÂN</text>
      <Mini n={3} x={540} y={630} r={3} at={30} w={380} />
      <Crowd kids={[[230, 1900, 1.2, "bf", "back"], [430, 1910, 1.25, "bm", "back"], [650, 1900, 1.2, "bf", "back"], [860, 1910, 1.25, "bm", "back"]]} />
      {/* linked arms */}
      {[0, 1, 2].map((i) => <path key={i} d={`M${290 + i * 215},${1560} q60,30 120,0`} stroke={SKIN.skin} strokeWidth={26} fill="none" strokeLinecap="round" />)}
      <Title text="Thanh Xuân" y={250} s={pop} />
      <text x={540} y={370} textAnchor="middle" fontSize={64} fontFamily={HAND} fill="#2a4a8a" opacity={ease(f, 24, 40)}>mình cùng bước tiếp nhé ✦</text>
      <Petals n={16} />
    </g>
  );
};
// P13 "thế giới sẽ thật đẹp…": the farewell night — the class dances with flags on stage, fireworks
const Firework: React.FC<{ x: number; y: number; at: number; c: string }> = ({ x, y, at, c }) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > 36) return null;
  const p = f / 36;
  return <g>{Array.from({ length: 16 }).map((_, i) => { const a = (i / 16) * Math.PI * 2; return <line key={i} x1={x + Math.cos(a) * p * 180} y1={y + Math.sin(a) * p * 180} x2={x + Math.cos(a) * p * 240} y2={y + Math.sin(a) * p * 240 + p * 30} stroke={c} strokeWidth={8} strokeLinecap="round" opacity={1 - p} />; })}</g>;
};
const P13 = () => {
  const f = useCurrentFrame();
  return (
    <g>
      <Sky mode="night" />
      {[[240, 320, 0, "#ffd166"], [820, 260, 12, "#ff8fab"], [540, 200, 26, "#8ecae6"], [300, 480, 44, "#fff"], [800, 520, 58, "#ff6b3d"], [540, 380, 76, "#ffd166"], [200, 260, 92, "#a8e6cf"]].map(([x, y, at, c], i) => (
        <Firework key={i} x={x as number} y={y as number} at={at as number} c={c as string} />
      ))}
      <rect x={0} y={1500} width={W} height={420} fill="#3a2a4a" />
      <rect x={0} y={1490} width={W} height={20} fill="#ffd166" />
      <Mini n={6} x={540} y={640} r={0} w={520} />
      {Array.from({ length: 40 }).map((_, i) => {
        const y = ((f * (5 + (i % 4)) + i * 97) % 1900) - 100;
        return <rect key={i} x={(i * 131 + Math.sin(f / 9 + i) * 40) % W} y={y} width={14} height={24} fill={["#ffd166", "#ff8fab", "#8ecae6", "#fff"][i % 4]} transform={`rotate(${f * 8 + i * 30},${(i * 131) % W},${y})`} />;
      })}
      <Crowd kids={[[220, 1880, 1.15, "#f2f0ea", "hold", <Flag />], [540, 1900, 1.2, "#2a6bd6", "hold", <Flag />], [860, 1880, 1.15, "#f2f0ea", "hold", <Flag />]]} />
      <text x={540} y={1080} textAnchor="middle" fontSize={84} fontFamily={HAND} fill="#fff">đêm chia tay ✨</text>
    </g>
  );
};
// projector look shared by the rewind reel and the drone outro: sprocket strips, grain, flicker
const FilmOverlay: React.FC<{ y0?: number; y1?: number }> = ({ y0 = 0, y1 = H }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {[0, W - 70].map((x) => <g key={x}><rect x={x} y={y0} width={70} height={y1 - y0} fill="#140d08" />
        {Array.from({ length: Math.ceil((y1 - y0) / 64) + 2 }).map((_, i) => <rect key={i} x={x + 20} y={y0 + ((i * 64 + f * 9) % (y1 - y0 + 64)) - 32} width={30} height={38} rx={6} fill="#f1e2bf" opacity={0.85} />)}</g>)}
      {Array.from({ length: 50 }).map((_, i) => <circle key={i} cx={(i * 211 + f * 97) % W} cy={y0 + ((i * 137 + f * 53) % (y1 - y0))} r={1 + (i % 3)} fill="#fff" opacity={0.25} />)}
      {f % 9 < 2 && <line x1={(f * 131) % W} x2={(f * 131) % W + 6} y1={y0} y2={y1} stroke="#fff" strokeWidth={2} opacity={0.3} />}
      <rect x={0} y={y0} width={W} height={y1 - y0} fill="#ffdca0" opacity={0.06 + 0.05 * Math.abs(Math.sin(f * 1.7))} />
    </g>
  );
};
// P14 "nếu như một ngày ta mỉm cười buông tay ở dưới tán cây mình": the memory reel rewinds back to the first day
const REEL = [10, 9, 7, 14, 12, 8, 13, 5, 11, 4, 15, 1, 2, 3, 6];
const P14 = () => {
  const f = useCurrentFrame();
  const PITCH = 700;
  const cur = ease(f, 0, 120, REEL.length - 1, 0, Easing.inOut(Easing.cubic));
  const stop = ease(f, 118, 132);
  const tc = Math.max(0, Math.round(cur * 37));
  return (
    <g>
      <rect width={W} height={H} fill="#1a120a" />
      <g style={{ filter: `sepia(${0.6 - stop * 0.4}) contrast(1.05)` }}>
        {REEL.map((n, i) => {
          const y = 860 + (i - cur) * PITCH;
          if (y < -500 || y > H + 500) return null;
          const fade = i === 0 ? 1 : 1 - stop;
          return (
            <g key={i} opacity={fade}>
              <rect x={70} y={y - 330} width={940} height={PITCH} fill="#0e0905" />
              <Pic n={n} x={100} y={y - 300} w={880} h={620} />
              <rect x={100} y={y - 300} width={880} height={620} fill="none" stroke="#000" strokeWidth={6} />
            </g>
          );
        })}
      </g>
      <FilmOverlay />
      <g opacity={1 - stop}>
        <rect x={0} y={0} width={W} height={220} fill="#1a120a" opacity={0.85} />
        <rect x={0} y={1700} width={W} height={220} fill="#1a120a" opacity={0.85} />
        <text x={110} y={150} fontSize={64} fontFamily={TITLE} fontWeight={800} fill="#fff" opacity={f % 20 < 12 ? 1 : 0.3}>◀◀ tua lại</text>
        <text x={970} y={150} textAnchor="end" fontSize={50} fontFamily={TITLE} fill="#ffe9c2">{`00:${String(Math.floor(tc / 30)).padStart(2, "0")}:${String(tc % 30).padStart(2, "0")}`}</text>
        <text x={540} y={1800} textAnchor="middle" fontSize={64} fontFamily={HAND} fill="#ffe9c2">thước phim kỷ niệm…</text>
      </g>
      <g opacity={stop}>
        <text x={540} y={340} textAnchor="middle" fontSize={70} fontFamily={HAND} fill="#ffe9c2">▶ ngày đầu tiên ấy</text>
        <Title text="Tạm biệt nhé!" y={1290} s={ease(f, 124, 140, 0, 1, Easing.out(Easing.back(2)))} stroke="#c8402e" />
        <text x={540} y={1400} textAnchor="middle" fontSize={66} fontFamily={HAND} fill="#fff" stroke="#7a2a1a" strokeWidth={10} paintOrder="stroke" strokeLinejoin="round" opacity={ease(f, 134, 148)}>mái trường thân yêu ♡</text>
      </g>
      {f > 126 && <Crowd at={126} kids={[[220, 1990, 0.75, "wf", "wave"], [420, 2000, 0.77, "wm", "wave"], [640, 1995, 0.77, "#3f8f6a", "wave"], [860, 2000, 0.75, "bf", "wave"]]} />}
      <rect width={W} height={H} fill="#fff" opacity={ease(f, 116, 120) * ease(f, 120, 132, 1, 0) * 0.6} />
    </g>
  );
};
// slowed so it ends before the clip cuts to an unrelated shot at 13.9s
const V1 = () => <Aerial from={12.0} rate={0.6} film title="Đức Tân" sub="mãi là thanh xuân của chúng ta" />;

const A = (t: number) => t - START;
type S = { C: React.FC; at: number; enter: Enter; zoom: [number, number]; video?: boolean };
const SCENES: S[] = [
  { C: V0, at: 0, enter: "fade", zoom: [1, 1.04] },
  { C: P1, at: A(15.6), enter: "flash", zoom: [1.04, 1] }, // Ai thuở bé cũng đã từng ước
  { C: P2, at: A(21.6), enter: "slide", zoom: [1, 1.05] }, // sau này mình lớn sẽ…
  { C: P3, at: A(25.1), enter: "pop", zoom: [1, 1.04] }, // …ra làm sao, sống thế nào
  { C: P4, at: A(30.4), enter: "fade", zoom: [1.04, 1] }, // Tôi ngày xưa cũng đã từng ước
  { C: P5, at: A(36.0), enter: "whip", zoom: [1, 1.04] }, // sau này mình lớn sẽ đi muôn nơi
  { C: P6, at: A(40.4), enter: "slide", zoom: [1.04, 1] }, // khắp phương trời
  { C: P7, at: A(45.2), enter: "fade", zoom: [1, 1.03] }, // Rồi cuộc đời đã đưa tôi đi rất xa
  { C: P8, at: A(52.2), enter: "fade", zoom: [1.03, 1] }, // người ước mơ giờ đã trót xa… người xa quê
  { C: P9, at: A(59.3), enter: "flash", zoom: [1, 1.05] }, // Và tôi gieo mầm xanh ấy cho cuộc đời
  { C: P10, at: A(64.0), enter: "whip", zoom: [1, 1.04] }, // và tưới lên cao vời, đến một ngày tương lai
  { C: P11, at: A(68.6), enter: "fade", zoom: [1.05, 1] }, // rồi mầm xanh kia sẽ toả bóng râm chờ trên các con đường
  { C: P12, at: A(74.6), enter: "pop", zoom: [1, 1.04] }, // ai rồi cùng bước qua cuộc đời, để lại những hành trang
  { C: P13, at: A(79.6), enter: "flash", zoom: [1, 1.05] }, // thế giới sẽ thật đẹp
  { C: P14, at: A(83.3), enter: "zoom", zoom: [1, 1.02] }, // nếu như một ngày ta mỉm cười buông tay dưới tán cây mình
  { C: V1, at: A(89.1), enter: "fade", zoom: [1, 1], video: true },
];

const usePunch = () => {
  const t = useCurrentFrame() / FPS;
  let last = -9;
  for (const b of BEATS6) { if (b <= t) last = b; else break; }
  return 1 + 0.008 * Math.exp(-(t - last) * 9);
};

const Hook6: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${usePunch()})` }}>
        {SCENES.map((s, i) => {
          const from = fr(s.at);
          const to = i + 1 < SCENES.length ? fr(SCENES[i + 1].at) + T : fr(END);
          return (
            <Sequence key={i} from={from} durationInFrames={to - from}>
              {s.video ? <AbsoluteFill style={{ opacity: interpolate(useCurrentFrame() - from, [0, T], [0, 1], clamp) }}><s.C /></AbsoluteFill>
                : <SceneWrap enter={s.enter} zoom={s.zoom}><s.C /></SceneWrap>}
            </Sequence>
          );
        })}
      </AbsoluteFill>
      <Polish />
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(useCurrentFrame(), [fr(END) - 30, fr(END)], [0, 1], clamp) }} />
      <Audio src={staticFile("song6.mp3")} trimBefore={fr(START)}
        volume={(f) => interpolate(f, [0, 10, fr(END) - 45, fr(END)], [0, 1, 1, 0], clamp)} />
    </AbsoluteFill>
  );
};

export const Hook6Composition = () => (
  <Composition id="NguoiGieoMamXanh" component={Hook6} durationInFrames={fr(END)} fps={FPS} width={W} height={H} />
);
