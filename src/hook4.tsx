import React from "react";
import { AbsoluteFill, Audio, Composition, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Enter, Hearts, SceneWrap } from "./Composition";
import { BEATS4 } from "./beats4";
import { HeartP, Polish, Sparkles } from "./hook2";
import { Rain, Tear } from "./hook3";
import { Man, ManSide, Outfit, Turn, Woman, WomanSide, usePose, walk } from "./rig";

// "Thế Giới Của Anh" — the ballad part only (verse + pre-chorus + chorus, 0–82s of the song; the rap after it is left out).
// Through-line: his world is grey until she arrives; colour spreads from her.
const FPS = 30;
const W = 1080;
const H = 1920;
const T = 12;
const END = 84;
const GROUND = 1620;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const fr = (t: number) => Math.round(t * FPS);
const ease = (f: number, a: number, b: number, from = 0, to = 1, e = Easing.inOut(Easing.quad)) =>
  interpolate(f, [a, b], [from, to], { ...clamp, easing: e });

const HIM: Outfit = { jacket: "#5a6478", jacketShade: "#434b5c", shirt: "#f1ede6", pants: "#2c303a", hairStyle: "fringe" };
const HER: Outfit = { dress: "#f2a7b4", hairF: "#3b2219", hairFHi: "#5a3424" };

// background that drifts slowly (parallax against the characters); grey = desaturated
const Img: React.FC<{ name: string; blur?: number; grey?: number; flip?: boolean }> = ({ name, blur = 0, grey = 0, flip }) => {
  const f = useCurrentFrame();
  const fl = [blur ? `blur(${blur}px)` : "", grey ? `grayscale(${grey}) brightness(${1 - grey * 0.25})` : ""].join(" ").trim();
  return (
    <image href={staticFile(`${name}.jpg`)} width={W * 1.07} height={H * 1.07} preserveAspectRatio="xMidYMid slice"
      transform={`${flip ? `translate(${W},0) scale(-1,1) ` : ""}translate(${-Math.min(f, 240) * 0.25},${Math.sin(f / 45) * 10 - 10})`} style={fl ? { filter: fl } : undefined} />
  );
};

// ---------- winter ----------
const Snow: React.FC<{ n?: number; wind?: number; o?: number; speed?: number }> = ({ n = 60, wind = 0.3, o = 0.85, speed = 1 }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={o}>
      {Array.from({ length: n }).map((_, i) => {
        const y = ((i * 389 + f * (3 + (i % 4)) * speed) % (H + 100)) - 50;
        const x = (((i * 211 + y * wind + Math.sin(f / 14 + i) * 30) % (W + 100)) + W + 100) % (W + 100) - 50;
        return <circle key={i} cx={x} cy={y} r={3 + (i % 4) * 1.6} fill="#fff" opacity={0.6 + (i % 3) * 0.15} />;
      })}
    </g>
  );
};
const SnowGround: React.FC<{ y?: number }> = ({ y = 1580 }) => (
  <g>
    <path d={`M0,${y + 20} Q180,${y - 30} 360,${y + 10} T720,${y} T1080,${y + 10} L1080,${H} L0,${H} Z`} fill="#eef4fb" />
    <path d={`M0,${y + 60} Q270,${y + 30} 540,${y + 70} T1080,${y + 50} L1080,${H} L0,${H} Z`} fill="#dbe6f3" />
  </g>
);
const Flake: React.FC<{ s?: number; c?: string }> = ({ s = 1, c = "#fff" }) => (
  <g transform={`scale(${s})`} stroke={c} strokeWidth={5} strokeLinecap="round">
    {[0, 60, 120].map((a) => <g key={a} transform={`rotate(${a})`}><line y1={-30} y2={30} /><line y1={-18} x2={-10} y2={-26} /><line y1={-18} x2={10} y2={-26} /><line y1={18} x2={-10} y2={26} /><line y1={18} x2={10} y2={26} /></g>)}
  </g>
);

// ---------- props ----------
// his "world": a little snow globe with a house and a heart inside
const Globe: React.FC<{ lit: number; s?: number }> = ({ lit, s = 1 }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`scale(${s})`}>
      <circle cy={-90} r={170 * (0.8 + lit * 0.4)} fill="#ffe7a6" opacity={0.25 * lit} />
      <rect x={-80} y={-10} width={160} height={40} rx={10} fill="#8a6a44" />
      <circle cy={-90} r={92} fill="#cfe7ff" opacity={0.35 + lit * 0.25} stroke="#fff" strokeWidth={5} />
      <path d="M-40,-60 L-40,-100 L-10,-125 L20,-100 L20,-60 Z" fill={lit ? "#ffd9a8" : "#9aa0ab"} />
      <rect x={-22} y={-90} width={14} height={14} fill={lit > 0.3 ? "#ffd166" : "#555"} />
      <path transform="translate(40,-120) scale(0.32)" d={HeartP} fill={lit > 0.3 ? "#ff4d7d" : "#888"} />
      {Array.from({ length: 8 }).map((_, i) => (
        <circle key={i} cx={Math.sin(i * 2.1 + f / 20) * 60} cy={-90 + (((i * 23 + f * (lit ? 1 : 0)) % 140) - 70)} r={3} fill="#fff" opacity={0.8} />
      ))}
      <path d="M-50,-150 Q-30,-170 0,-172" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.6} />
    </g>
  );
};

const Stars: React.FC<{ n?: number }> = ({ n = 90 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => (
        <circle key={i} cx={(i * 263) % W} cy={(i * 419) % 1500} r={1.5 + (i % 3)} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(f / 12 + i))} />
      ))}
    </g>
  );
};
const Space = () => (
  <g>
    <defs>
      <linearGradient id="sp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b1030" /><stop offset="0.6" stopColor="#2a2060" /><stop offset="1" stopColor="#5a3a7a" /></linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#sp)" />
    <Stars />
  </g>
);

// a tiny planet; things listed in `items` pop up on it one by one
const Planet: React.FC<{ rot: number; grow?: number }> = ({ rot, grow = 0 }) => {
  const items = [
    (k: number) => <g transform={`scale(${k})`}><rect x={-10} y={-40} width={20} height={40} fill="#7a5a3a" />{[0, 1, 2].map((i) => <g key={i}><path d={`M-${70 - i * 18},${-40 - i * 55} L0,${-120 - i * 55} L${70 - i * 18},${-40 - i * 55} Z`} fill="#3f7a5a" /><path d={`M-${40 - i * 10},${-85 - i * 55} L0,${-120 - i * 55} L${40 - i * 10},${-85 - i * 55} Z`} fill="#fff" /></g>)}</g>,
    (k: number) => <g transform={`scale(${k})`}><rect x={-60} y={-90} width={120} height={90} fill="#ffe8d0" /><path d="M-78,-88 L0,-152 L78,-88 Z" fill="#fff" /><rect x={30} y={-150} width={20} height={40} fill="#8a6a44" /><circle cx={44} cy={-170} r={14} fill="#dde" opacity={0.7} /><rect x={-15} y={-50} width={30} height={50} fill="#8a6a44" /><rect x={25} y={-75} width={22} height={22} fill="#ffd166" /></g>,
    (k: number) => <g transform={`scale(${k})`}><circle cy={-40} r={42} fill="#fff" /><circle cy={-110} r={32} fill="#fff" /><path d="M0,-112 L24,-106 L0,-102 Z" fill="#ff9f43" /><rect x={-30} y={-82} width={60} height={10} rx={5} fill="#e2577a" /></g>,
    (k: number) => <g transform={`scale(${k})`}><rect x={-6} y={-160} width={12} height={160} fill="#6a6a7a" /><circle cy={-170} r={22} fill="#ffe7a6" /></g>,
  ];
  return (
    <g transform="translate(540,2080)">
      <circle r={760} fill="#ffe7c2" opacity={0.12} />
      <circle r={700} fill="#dbe6f3" />
      <circle r={700} fill="none" stroke="#ffffff" strokeWidth={40} />
      <g transform={`rotate(${rot})`}>
        {items.map((it, i) => {
          const a = -90 + (i - 1.5) * 38;
          const k = interpolate(grow * items.length - i, [0, 1], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
          return <g key={i} transform={`rotate(${a + 90}) translate(0,-700)`}>{it(grow ? k : 1)}</g>;
        })}
        {[200, 160, -150, 120].map((a, i) => <g key={i} transform={`rotate(${a}) translate(0,-700)`}><circle cy={-10} r={20} fill="#ffffff" /></g>)}
      </g>
    </g>
  );
};

const Lantern: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <circle r={70} fill="#ffb347" opacity={0.25} />
    <path d="M-28,-40 Q0,-50 28,-40 L22,30 Q0,36 -22,30 Z" fill="#ffd38a" />
    <path d="M-28,-40 Q0,-50 28,-40 L22,30 Q0,36 -22,30 Z" fill="#ff9f43" opacity={0.35} />
    <ellipse cy={30} rx={20} ry={5} fill="#ffef9f" />
  </g>
);

const Firework: React.FC<{ x: number; y: number; at: number; c: string }> = ({ x, y, at, c }) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > 40) return null;
  const rise = Math.min(f / 12, 1);
  const p = Math.max(0, (f - 12) / 28);
  return (
    <g>
      {rise < 1 && <circle cx={x} cy={1700 - (1700 - y) * rise} r={6} fill="#fff" />}
      {p > 0 && Array.from({ length: 16 }).map((_, i) => {
        const a = (i / 16) * Math.PI * 2;
        const r1 = p * 260, r0 = Math.max(0, p * 260 - 80);
        return <line key={i} x1={x + Math.cos(a) * r0} y1={y + Math.sin(a) * r0 + p * p * 60} x2={x + Math.cos(a) * r1} y2={y + Math.sin(a) * r1 + p * p * 60}
          stroke={c} strokeWidth={8} strokeLinecap="round" opacity={1 - p} />;
      })}
    </g>
  );
};

// ======================= verse =======================
// S1 "Trở về ngày ôm bao mơ mộng trong tim": alone by the night window, he holds his little world; it glows
const S1 = () => {
  const f = useCurrentFrame();
  return (
    <g>
      <Img name="bg/room" grey={0.7} />
      <rect width={W} height={H} fill="#1a1f33" opacity={0.25} />
      <Man x={540} y={GROUND} s={1.35} outfit={HIM}
        pose={{ rA1: 5, rA2: 70, lA1: -5, lA2: -70, nod: 0.35, rHold: <g transform="translate(50,-10)"><Globe lit={ease(f, 20, 60) * 0.8} s={0.75} /></g> }} />
      {Array.from({ length: 20 }).map((_, i) => (
        <circle key={i} cx={(i * 157) % W} cy={1500 - ((f * (1 + (i % 3)) + i * 97) % 1300)} r={3 + (i % 3)} fill="#ffe7a6" opacity={0.4} />
      ))}
    </g>
  );
};
// S2 "chốc bỗng trở nên lặng im": the glow dies, the dust stops in the air
const S2 = () => {
  const f = useCurrentFrame();
  const dim = ease(f, 4, 30);
  return (
    <g>
      <Img name="bg/room" grey={0.9} />
      <rect width={W} height={H} fill="#0d1020" opacity={0.3 + dim * 0.3} />
      <Man x={540} y={GROUND} s={1.35} outfit={HIM}
        pose={{ rA1: 5, rA2: 70, lA1: -5, lA2: -70, nod: 0.35 + dim * 0.5, rHold: <g transform="translate(50,-10)"><Globe lit={0.8 * (1 - dim)} s={0.75} /></g> }} />
      {Array.from({ length: 20 }).map((_, i) => (
        <circle key={i} cx={(i * 157) % W} cy={1500 - ((Math.min(f, 20) * (1 + (i % 3)) + i * 97) % 1300)} r={3 + (i % 3)} fill="#fff" opacity={0.35} />
      ))}
      <Tear x={540} y={GROUND} s={1.35} from={30} />
    </g>
  );
};
// S3 "để cho anh thấy được lúc ấy": a door opens, warm light pours across the dark floor
const S3 = () => {
  const f = useCurrentFrame();
  const open = ease(f, 6, 40, 0, 1, Easing.out(Easing.cubic));
  return (
    <g>
      <Img name="bg/door" grey={0.6} />
      <path d={`M420,760 L660,760 L${660 + open * 500},1920 L${420 - open * 500},1920 Z`} fill="#ffe2a8" opacity={0.35 * open} />
      <rect x={420} y={760} width={240} height={440} fill="#fff3cf" opacity={open * 0.9} />
      <g opacity={ease(f, 30, 50, 0, 0.9)}><Woman x={540} y={1200} s={0.62} outfit={{ ...HER, dress: "#f6dfe4" }} /></g>
      <Snow n={50} />
      <ManSide x={300} y={GROUND} s={1.3} outfit={HIM} nod={0.2 - open * 0.2} />
    </g>
  );
};
// S4 "thế giới trong anh tựa như sáng lên khi em vừa đến": she walks in; colour spreads out from her, the city lights up
const S4 = () => {
  const f = useCurrentFrame();
  const herX = ease(f, 0, 40, -120, 400, Easing.out(Easing.quad));
  const R = ease(f, 36, 140, 0, 2300, Easing.in(Easing.quad));
  const himGrey = interpolate(R, [300, 500], [1, 0], clamp);
  return (
    <g>
      <Img name="bg2/city" grey={1} />
      <SnowGround />
      <defs><clipPath id="reveal"><circle cx={herX} cy={1250} r={R} /></clipPath></defs>
      <g clipPath="url(#reveal)">
        <Img name="bg2/city" />
        <SnowGround />
        <rect width={W} height={H} fill="#ffcf8a" opacity={0.12} />
      </g>
      <circle cx={herX} cy={1250} r={R} fill="none" stroke="#fff6d8" strokeWidth={14} opacity={R > 0 && R < 2000 ? 0.6 : 0} />
      <Turn x={400} t={ease(f, 40, 50)} from={<WomanSide x={herX} y={GROUND} s={1.2} outfit={HER} step={f < 40 ? f : undefined} />}
        to={<Woman x={400} y={GROUND} s={1.2} outfit={HER} smile={1} wind={1.3} pose={{ rA1: -60, rA2: -30, head: -8 }} />} />
      <g style={{ filter: `grayscale(${himGrey})` }}>
        <Man x={720} y={GROUND} s={1.3} outfit={HIM} pose={{ nod: 0.5 * himGrey, head: 10 * (1 - himGrey) }} />
      </g>
      {f > 50 && <Sparkles x={400} y={1000} r={170} n={7} color="#fff6c2" />}
      <Snow n={60} />
    </g>
  );
};
// S5 "cả cơn giông bỗng hoá mưa tàn hoa": the storm's rain turns into falling blossoms
const S5 = () => {
  const f = useCurrentFrame();
  const k = ease(f, 40, 90);
  return (
    <g>
      <Img name="bg2/storm" />
      <g opacity={k}><Img name="bg2/winter" flip /><rect width={W} height={H} fill="#ffcf8a" opacity={0.18} /></g>
      <g opacity={k * 0.5}>{[...Array(10)].map((_, i) => <rect key={i} x={-8} y={-900} width={16} height={700} fill="#fff6d8" transform={`translate(900,0) rotate(${20 + i * 8})`} />)}</g>
      <Snow o={1 - k} n={120} wind={1.6} speed={3} />
      <Snow o={k} n={50} wind={0.1} speed={0.6} />
      {k > 0.3 && [0, 1, 2, 3, 4].map((i) => <g key={i} transform={`translate(${150 + i * 200},${500 + ((f * 2 + i * 130) % 500)}) rotate(${f * 2})`} opacity={0.8}><Flake s={0.8 + (i % 2) * 0.4} /></g>)}
      <Woman x={420} y={GROUND} s={1.2} outfit={HER} smile={1} wind={1.2} pose={{ rA1: -150 * k - 20, rA2: -10, head: -10 * k }} />
      <Man x={680} y={GROUND} s={1.3} outfit={HIM} pose={{ head: -14 * k, nod: 0.4 * (1 - k), rA1: -60 * k, rA2: -30 * k }} />
    </g>
  );
};
// S6 "vì một câu nói ấy rằng em sẽ ở bên cạnh anh cho đến cuối cùng": her words float to his heart; then they walk off toward the sunset together
const S6 = () => {
  const f = useCurrentFrame();
  const word = ease(f, 6, 50, 0, 1, Easing.inOut(Easing.cubic));
  const go = ease(f, 80, 215, 0, 1, Easing.inOut(Easing.quad));
  const s = 1.25 - go * 0.85;
  const y = GROUND - go * 330;
  const hp: [number, number] = [380 + word * 340, 900 + word * 300];
  const w = walk(f, 0.8);
  return (
    <g>
      <Img name="bg2/winter" />
      <rect width={W} height={H} fill="#ffa86b" opacity={0.28} style={{ mixBlendMode: "multiply" }} />
      <circle cx={540} cy={1150} r={320} fill="#ffd9a8" opacity={0.18} />
      <Snow n={40} speed={0.7} />
      {f < 80 ? (
        <g>
          <Woman x={400} y={GROUND} s={1.2} outfit={HER} smile={1} pose={{ head: 8, rA1: -50, rA2: -40 }} />
          <Man x={700} y={GROUND} s={1.3} outfit={HIM} pose={{ head: -6, lA1: 20, lA2: -60 }} />
          {word < 1 && <g transform={`translate(${hp[0]},${hp[1]}) scale(${0.6 + Math.sin(word * Math.PI) * 0.5})`}>
            <circle r={70} fill="#fff" opacity={0.9} /><path transform="scale(0.7)" d={HeartP} fill="#ff4d7d" /></g>}
          <circle cx={720} cy={1200} r={60 + Math.sin(f / 4) * 6} fill="#ffb3c6" opacity={ease(f, 46, 56, 0, 0.6)} />
        </g>
      ) : (
        <g>
          <Woman x={540 - 80 * s} y={y} s={s * 0.95} outfit={HER} back pose={{ bob: w.bob, lA1: 6, rA1: -40, rA2: -10 }} />
          <Man x={540 + 80 * s} y={y} s={s} outfit={HIM} back pose={{ ...w, lA1: 40, lA2: 10 }} />
          <Hearts n={4} />
        </g>
      )}
    </g>
  );
};
// S7 "ôm nhẹ cơn đau": she hugs him; the cracks in the heart on his chest close up and it glows
const S7 = () => {
  const f = useCurrentFrame();
  const heal = ease(f, 10, 60);
  return (
    <g>
      <Img name="bg/street" />
      <SnowGround y={1560} />
      <circle cx={540} cy={900} r={500} fill="#ffcf8a" opacity={0.15} />
      <Snow n={50} />
      <Man x={560} y={1600} s={1.3} outfit={HIM} pose={{ head: -10, nod: 0.3, lA1: 30, lA2: -100, rA1: -30, rA2: 100 }} />
      <Woman x={470} y={1610} s={1.15} outfit={HER} smile={1} pose={{ head: 12, lean: 4, rA1: -70, rA2: -60 }} />
      <g transform={`translate(540,640) scale(${1.6 + heal * 0.4 + Math.max(0, Math.sin(f / 5)) * 0.05})`}>
        <circle r={110} fill="#ffb3c6" opacity={0.3 * heal} />
        <path d={HeartP} fill={heal > 0.5 ? "#ff4d7d" : "#b04a5f"} />
        <path d="M-4,-40 L8,-12 L-6,10 L6,40" fill="none" stroke="#5a1f2c" strokeWidth={5} opacity={1 - heal} />
      </g>
      {heal > 0.6 && <Sparkles x={540} y={640} r={200} n={7} />}
    </g>
  );
};
// S8 "vì anh chôn sâu… con tim còn mang đầy vết": close-up of a scarred, stitched heart beating slowly in the dark
const S8 = () => {
  const f = useCurrentFrame();
  const beat = 1 + Math.max(0, Math.sin(f / 9)) ** 6 * 0.06;
  return (
    <g>
      <rect width={W} height={H} fill="#140d18" />
      <circle cx={540} cy={900} r={520} fill="#5a1f2c" opacity={0.35} />
      <g transform={`translate(540,880) scale(${6 * beat})`}>
        <path d={HeartP} fill="#a63a50" />
        <path d="M-30,-50 L-20,-30 L-34,-10 L-22,10 M20,-56 L30,-34 L18,-20 M10,0 L24,18 L12,34" fill="none" stroke="#3a0f1a" strokeWidth={2.2} strokeLinecap="round" />
        {[[-22, -20, 30], [16, 6, -25]].map(([x, y, r], i) => (
          <g key={i} transform={`translate(${x},${y}) rotate(${r})`}>
            <rect x={-14} y={-4} width={28} height={8} rx={2} fill="#efe3d0" opacity={0.9} />
            {[-8, 0, 8].map((dx) => <line key={dx} x1={dx} y1={-4} x2={dx} y2={4} stroke="#b9a88f" strokeWidth={0.8} />)}
          </g>
        ))}
      </g>
      <Rain n={40} wind={0.05} o={0.35} ground={2200} />
    </g>
  );
};
// S9 "từng đêm lẻ loi chờ": time-lapse — moons cross the sky night after night, snow piles, he keeps waiting
const S9 = () => {
  const f = useCurrentFrame();
  const night = 0.5 + 0.5 * Math.sin(f / 9);
  const m = (f % 45) / 45;
  return (
    <g>
      <Img name="bg2/winter" grey={0.5} />
      <rect width={W} height={H} fill="#0b1030" opacity={0.15 + night * 0.35} />
      <circle cx={-80 + m * 1240} cy={520 - Math.sin(m * Math.PI) * 300} r={60} fill="#f4f1de" opacity={0.9} />
      {Array.from({ length: 50 }).map((_, i) => (
        <circle key={i} cx={(i * 211 + Math.sin(f / 10 + i) * 20) % W} cy={((i * 389 + f * (3 + (i % 3))) % 1700)} r={4 + (i % 3)} fill="#fff" opacity={0.8} />
      ))}
      <Man x={540} y={GROUND} s={1.3} outfit={HIM} pose={{ nod: 0.6, lA1: 4, rA1: -4 }} />
      <ellipse cx={540} cy={GROUND + 6} rx={140} ry={20} fill="#ffffff" opacity={ease(f, 0, 130, 0, 0.8)} />
      <Tear x={540} y={GROUND} s={1.3} from={20} />
    </g>
  );
};
// S10 "…chỉ còn anh với em" + instrumental: the world falls away, just the two of them on a tiny planet among the stars
const S10 = () => {
  const f = useCurrentFrame();
  const d = useVideoConfig().durationInFrames;
  const shoot = ease(f, d - 50, d - 20);
  return (
    <g>
      <Space />
      <Planet rot={-f * 0.25} />
      <Snow n={40} speed={0.5} />
      <Woman x={470} y={1386} s={0.95} outfit={HER} smile={1} wind={1.3} pose={{ head: 10, lean: 3, rA1: -20, rA2: -10 }} />
      <Man x={600} y={1386} s={1.0} outfit={HIM} pose={{ head: -8, lA1: 20, lA2: 6 }} />
      {shoot > 0 && shoot < 1 && <line x1={900 - shoot * 700} y1={200 + shoot * 300} x2={1060 - shoot * 700} y2={140 + shoot * 300} stroke="#fff" strokeWidth={6} strokeLinecap="round" />}
    </g>
  );
};

// ======================= chorus =======================
// C1 "khi anh buông cả thế giới": he lets the glowing globe go; it floats up into the sky and becomes a star
const C1 = () => {
  const f = useCurrentFrame();
  const up = ease(f, 14, 100, 0, 1, Easing.in(Easing.quad));
  return (
    <g>
      <Img name="bg2/winter" flip />
      <rect width={W} height={H} fill="#1a1f4a" opacity={0.35 * (1 - up * 0.5)} />
      <Snow n={50} />
      <g transform={`translate(${700 + up * 60},${1080 - up * 900}) scale(${1 - up * 0.7})`}><Globe lit={1} s={0.9} /></g>
      {up > 0.8 && <Sparkles x={760} y={200} r={60} n={5} />}
      <Woman x={ease(f, 20, 60, 300, 420)} y={GROUND} s={1.15} outfit={HER} smile={1} pose={{ rA1: -60, rA2: -20, head: 6 }} />
      <Man x={700} y={GROUND} s={1.3} outfit={HIM} pose={{ ...usePose([[0, { rA1: -70, rA2: -60, lA1: 70, lA2: 60 }], [20, { rA1: -140, rA2: -20, lA1: 140, lA2: 20, head: -16 }], [70, { rA1: -6, lA1: 30, lA2: -20, head: 10 }]]) }} />
    </g>
  );
};
// C2 "em mang nụ cười đến với đời anh như mơ": she laughs; flowers burst up in rings around them, butterflies
const C2 = () => {
  const f = useCurrentFrame();
  return (
    <g>
      <Img name="bg3/rainstreet" />
      <SnowGround />
      <path d="M-20,380 Q270,520 540,400 T1100,420" fill="none" stroke="#333" strokeWidth={3} />
      {Array.from({ length: 16 }).map((_, i) => {
        const x = i * 70;
        const y = 380 + Math.sin((i / 15) * Math.PI * 2) * 60 + (i < 8 ? 40 : 10);
        const on = f > 4 + i * 3;
        return <g key={i}><circle cx={x} cy={y + 14} r={22} fill="#ffe08a" opacity={on ? 0.35 : 0} /><circle cx={x} cy={y + 14} r={9} fill={on ? ["#ffe08a", "#ff8fab", "#8ecae6"][i % 3] : "#555"} /></g>;
      })}
      {Array.from({ length: 10 }).map((_, i) => {
        const at = 8 + i * 6;
        const k = ease(f, at, at + 10, 0, 1, Easing.out(Easing.back(2.5)));
        return <g key={i} transform={`translate(${80 + ((i * 113) % 920)},${640 + ((i * 197) % 600)}) rotate(${f * 1.5 + i * 20}) scale(${k})`} opacity={0.9}><Flake s={0.7 + (i % 3) * 0.3} c={i % 2 ? "#fff" : "#cfe9ff"} /></g>;
      })}
      <Snow n={50} />
      <Woman x={420} y={GROUND} s={1.2} outfit={HER} smile={1} wind={1.5}
        pose={{ rA1: -150, rA2: -10, lA1: 150, lA2: 10, bob: -Math.abs(Math.sin(f / 6)) * 12 }} />
      <Man x={690} y={GROUND} s={1.3} outfit={HIM} pose={{ head: -12, lA1: 30, lA2: -20 }} />
      <Hearts n={5} />
    </g>
  );
};
// C3 "đêm như thơ êm đã sưởi ấm hy vọng trong trái tim": a snowy night with fireflies; she places a small light into his heart
const C3 = () => {
  const f = useCurrentFrame();
  const p = ease(f, 20, 80, 0, 1, Easing.inOut(Easing.cubic));
  const lx = 460 + p * 200;
  const ly = 1180 - Math.sin(p * Math.PI) * 120 - p * 80;
  const glow = ease(f, 80, 110);
  return (
    <g>
      <Img name="bg2/winter" />
      <Snow n={40} speed={0.6} />
      {Array.from({ length: 24 }).map((_, i) => (
        <circle key={i} cx={(i * 173 + Math.sin(f / 15 + i) * 40) % W} cy={600 + ((i * 251) % 1000) + Math.cos(f / 12 + i) * 30} r={6} fill="#fff59a" opacity={0.5 + 0.5 * Math.sin(f / 5 + i)} />
      ))}
      <Woman x={430} y={GROUND} s={1.15} outfit={HER} smile={1} pose={{ rA1: -80 + p * 20, rA2: -40, head: 8 }} />
      <Man x={680} y={GROUND} s={1.3} outfit={HIM} pose={{ head: -10, nod: 0.2 }} />
      {glow < 1 && <g transform={`translate(${lx},${ly})`}><circle r={50} fill="#ffe7a6" opacity={0.4} /><circle r={16} fill="#fff6c2" /></g>}
      <circle cx={680} cy={1100} r={40 + glow * 160} fill="#ffcf8a" opacity={glow * 0.35} />
      <path transform={`translate(680,1100) scale(${glow * 0.6})`} d={HeartP} fill="#ff4d7d" />
    </g>
  );
};
// C4 "cho ta thêm một thế giới cùng nhau": on their little planet, a tree, a house, flowers and a lamp pop up — a world built together
const C4 = () => {
  const f = useCurrentFrame();
  return (
    <g>
      <defs><linearGradient id="day" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9fb8e0" /><stop offset="1" stopColor="#f6dfe8" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#day)" />
      {[0, 1, 2].map((i) => <g key={i} transform={`translate(${((i * 420 + f * 2) % (W + 400)) - 200},${300 + i * 220})`}><ellipse rx={130} ry={45} fill="#fff" /><circle cx={-40} cy={-30} r={50} fill="#fff" /><circle cx={40} cy={-36} r={60} fill="#fff" /></g>)}
      <Planet rot={0} grow={ease(f, 4, 90, 0, 1, Easing.linear)} />
      <Snow n={50} speed={0.7} />
      <Woman x={470} y={1386} s={0.95} outfit={HER} smile={1} wind={1.2} pose={{ rA1: -70, rA2: -30 }} />
      <Man x={600} y={1386} s={1.0} outfit={HIM} pose={{ lA1: 60, lA2: -20, head: -6 }} />
    </g>
  );
};
// C5 "đắp từng ước mơ, cảm xúc dâng trào": they release sky lanterns; dozens more rise around them
const C5 = () => {
  const f = useCurrentFrame();
  return (
    <g>
      <Img name="bg2/winter" flip />
      <rect width={W} height={H} fill="#141a3a" opacity={0.4} />
      <Snow n={40} speed={0.6} />
      {Array.from({ length: 18 }).map((_, i) => {
        const at = 10 + i * 4;
        const g = f - at;
        if (g < 0) return null;
        return <Lantern key={i} x={((i * 233) % 980) + 50 + Math.sin(g / 20 + i) * 30} y={1500 - g * (8 + (i % 4))} s={0.6 + (i % 3) * 0.25} />;
      })}
      <Lantern x={560 + Math.sin(f / 15) * 10} y={1080 - ease(f, 10, 140, 0, 900, Easing.in(Easing.quad))} s={1.3} />
      <Woman x={450} y={GROUND} s={1.15} outfit={HER} smile={1} pose={{ rA1: -150, rA2: -20, head: -12 }} />
      <Man x={670} y={GROUND} s={1.3} outfit={HIM} pose={{ lA1: 150, lA2: 20, head: -14 }} />
    </g>
  );
};
// C6 "tin vào tình yêu giây phút ấy rực rỡ hơn bao điều": fireworks over the city, foreheads together, a big heart, fade to white
const C6 = () => {
  const f = useCurrentFrame();
  const d = useVideoConfig().durationInFrames;
  return (
    <g>
      <Img name="bg2/city" />
      <SnowGround />
      <rect width={W} height={H} fill="#0b1030" opacity={0.45} />
      <Snow n={60} />
      {[[300, 500, 0, "#ff8fab"], [780, 420, 14, "#ffd166"], [540, 300, 30, "#8ecae6"], [220, 360, 50, "#fff"], [860, 560, 66, "#ff4d7d"], [540, 520, 90, "#ffd166"], [320, 300, 110, "#c3b1e1"]].map(([x, y, at, c], i) => (
        <Firework key={i} x={x as number} y={y as number} at={at as number} c={c as string} />
      ))}
      <Woman x={420} y={GROUND} s={1.15} outfit={HER} smile={1} pose={{ head: 14, lean: 4, rA1: -40, rA2: -60 }} />
      <Man x={660} y={GROUND} s={1.3} outfit={HIM} pose={{ head: -12, lean: -2, lA1: 30, lA2: -40 }} />
      <path transform={`translate(550,700) scale(${ease(f, 120, 150, 0, 2.6, Easing.out(Easing.back(2)))})`} d={HeartP} fill="#ff4d7d" opacity={0.9} />
      <Hearts n={6} />
      <rect width={W} height={H} fill="#fff" opacity={ease(f, d - 45, d)} />
    </g>
  );
};

const SCENES: { C: React.FC; at: number; enter: Enter; zoom: [number, number] }[] = [
  { C: S1, at: 0, enter: "fade", zoom: [1.12, 1] }, // Trở về ngày ôm bao mơ mộng trong tim
  { C: S2, at: 7.3, enter: "fade", zoom: [1, 1.08] }, // chốc bỗng trở nên lặng im
  { C: S3, at: 9.75, enter: "fade", zoom: [1.06, 1] }, // để cho anh thấy được lúc ấy
  { C: S4, at: 11.9, enter: "cut", zoom: [1, 1.06] }, // thế giới trong anh tựa như sáng lên khi em vừa đến
  { C: S5, at: 17.6, enter: "fade", zoom: [1.05, 1] }, // cả cơn giông bỗng hoá mưa tàn
  { C: S6, at: 22.95, enter: "fade", zoom: [1, 1.06] }, // vì một câu nói ấy rằng em sẽ ở bên cạnh anh cho đến cuối cùng
  { C: S7, at: 30.3, enter: "fade", zoom: [1, 1.1] }, // ôm nhẹ cơn đau
  { C: S8, at: 32.7, enter: "fade", zoom: [1.1, 1] }, // vì anh chôn sâu trong mắt, con tim còn mang đầy vết
  { C: S9, at: 37.0, enter: "fade", zoom: [1, 1.06] }, // từng đêm lẻ loi chờ
  { C: S10, at: 41.65, enter: "fade", zoom: [1.3, 1] }, // … chỉ còn anh với em (+ instrumental)
  { C: C1, at: 51.3, enter: "flash", zoom: [1, 1.06] }, // khi anh buông cả thế giới
  { C: C2, at: 55.1, enter: "fade", zoom: [1.05, 1] }, // em mang nụ cười đến với đời anh như mơ
  { C: C3, at: 60.1, enter: "fade", zoom: [1, 1.08] }, // đêm như thơ êm đã sưởi ấm hy vọng trong trái tim
  { C: C4, at: 66.6, enter: "fade", zoom: [1.08, 1] }, // cho ta thêm một thế giới cùng nhau
  { C: C5, at: 70.4, enter: "fade", zoom: [1, 1.08] }, // đắp từng ước mơ, cảm xúc dâng trào
  { C: C6, at: 75.35, enter: "flash", zoom: [1, 1.1] }, // tin vào tình yêu giây phút ấy rực rỡ hơn bao điều
];

// the world is grey before she comes, and goes cool again in the lonely memories
const WorldGrade = () => {
  const t = useCurrentFrame() / FPS;
  const k = interpolate(t, [0, 12.5, 13.5, 32.7, 33.2, 41.4, 41.8], [1, 1, 0, 0, 0.8, 0.8, 0], clamp);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        <rect width={W} height={H} fill="#808080" opacity={0.3 * k} style={{ mixBlendMode: "saturation" }} />
        <rect width={W} height={H} fill="#7f8fb8" opacity={0.18 * k} style={{ mixBlendMode: "multiply" }} />
      </svg>
    </AbsoluteFill>
  );
};

const usePunch = () => {
  const t = useCurrentFrame() / FPS;
  let last = -9;
  for (const b of BEATS4) { if (b <= t) last = b; else break; }
  return 1 + 0.01 * Math.exp(-(t - last) * 8);
};
const Punch: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ transform: `scale(${usePunch()})` }}>{children}</AbsoluteFill>
);

const Hook4: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Punch>
      {SCENES.map((s, i) => {
        const from = fr(s.at);
        const to = i + 1 < SCENES.length ? fr(SCENES[i + 1].at) + T : fr(END);
        return (
          <Sequence key={i} from={from} durationInFrames={to - from}>
            <SceneWrap enter={s.enter} zoom={s.zoom}><s.C /></SceneWrap>
          </Sequence>
        );
      })}
    </Punch>
    <WorldGrade />
    <Polish />
    <Audio src={staticFile("song4.mp3")} volume={(f) => interpolate(f, [0, 4, fr(END) - 60, fr(END)], [0, 1, 1, 0], clamp)} />
  </AbsoluteFill>
);

export const Hook4Composition = () => (
  <Composition id="TheGioiCuaAnh" component={Hook4} durationInFrames={fr(END)} fps={FPS} width={W} height={H} />
);
