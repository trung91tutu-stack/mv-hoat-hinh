import React from "react";
import { AbsoluteFill, Audio, Composition, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Enter, SceneWrap } from "./Composition";
import { BEATS3 } from "./beats3";
import { Bag, Bouquet, Gift, HeartP, Polaroid, Polish, Sparkles } from "./hook2";
import { Man, ManSide, Outfit, Turn, Woman, WomanSide, usePose } from "./rig";

// "Đáng Lý Anh Nên Yêu Em Hơn" — chorus, verse, chorus. Line onsets from ASR (video time = song time - 9.0).
const FPS = 30;
const W = 1080;
const H = 1920;
const T = 12;
const AUDIO_START = 9.0; // 1.76s of intro before "Đáng lý anh nên yêu em hơn"
const END = 83.5; // after the second chorus ("…trong tay anh có" ends ~89.9 song time)
const VOX = 1.76;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const fr = (t: number) => Math.round(t * FPS);
const ease = (f: number, a: number, b: number, from = 0, to = 1, e = Easing.inOut(Easing.quad)) =>
  interpolate(f, [a, b], [from, to], { ...clamp, easing: e });

const HIM: Outfit = { jacket: "#3d4a5c", jacketShade: "#2a3442", shirt: "#e8e4dc", pants: "#262a33", hairStyle: "fringe" };
const HER: Outfit = { dress: "#e89aa6", hairF: "#3b2219", hairFHi: "#5a3424" };
const RICH: Outfit = { jacket: "#c9a24a", jacketShade: "#a8842f", shirt: "#18181e", pants: "#18181e" };
const GROUND = 1620;

// ---------- shared pieces ----------
// shortcut: only bg3/rainstreet was generated (free image API rate-limited); the rest reuse earlier backgrounds. Regenerate bg3/* to upgrade.
const BG: Record<string, string> = {
  rainstreet: "bg3/rainstreet", airport: "bg2/city", skyclouds: "bg2/clouds", apartment: "bg/room", carnight: "bg2/city",
  clockdream: "bg2/clouds", greysky: "bg2/storm", parkbench: "bg2/winter", stage: "bg/bar", busstop: "bg/street",
};
// the background drifts slowly on its own so the characters read as a separate, nearer layer (parallax)
const Img: React.FC<{ name: string; blur?: number }> = ({ name, blur = 0 }) => {
  const f = useCurrentFrame();
  return (
    <image href={staticFile(`${BG[name] ?? name}.jpg`)} width={W * 1.07} height={H * 1.07}
      transform={`translate(${-Math.min(f, 240) * 0.25},${Math.sin(f / 45) * 10 - 10})`}
      preserveAspectRatio="xMidYMid slice" style={blur ? { filter: `blur(${blur}px)` } : undefined} />
  );
};
// beat pulse 1 -> 0 after each beat, in scene time (scene start comes from context)
const AtCtx = React.createContext(0);
const useBeat = () => {
  const t = React.useContext(AtCtx) + useCurrentFrame() / FPS;
  let last = -9;
  for (const b of BEATS3) { if (b <= t) last = b; else break; }
  return Math.exp(-(t - last) * 7);
};
// colour grade: multiply tint over the whole frame
export const Grade: React.FC<{ c: string; o: number }> = ({ c, o }) => (
  <rect width={W} height={H} fill={c} opacity={o} style={{ mixBlendMode: "multiply" }} />
);

// slanted rain streaks plus splash rings on the ground
export const Rain: React.FC<{ n?: number; wind?: number; ground?: number; o?: number }> = ({ n = 70, wind = 0.25, ground = GROUND + 40, o = 0.55 }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={o}>
      {Array.from({ length: n }).map((_, i) => {
        const sp = 55 + (i % 5) * 12;
        const y = ((i * 397 + f * sp) % (H + 300)) - 200;
        const x = ((i * 211) % (W + 300)) - 150 + y * wind;
        const len = 50 + (i % 4) * 25;
        return <line key={i} x1={x} y1={y} x2={x + len * wind} y2={y + len} stroke="#cfe3ff" strokeWidth={i % 3 ? 2.5 : 4} strokeLinecap="round" />;
      })}
      {Array.from({ length: 14 }).map((_, i) => {
        const p = ((f + i * 7) % 14) / 14;
        return <ellipse key={i} cx={(i * 389) % W} cy={ground + (i % 4) * 60} rx={8 + p * 40} ry={2 + p * 9}
          fill="none" stroke="#dce9ff" strokeWidth={3} opacity={1 - p} />;
      })}
    </g>
  );
};

// white flash + forked bolt at the given frames (scene-relative)
const Lightning: React.FC<{ at: number[]; x?: number }> = ({ at, x = 760 }) => {
  const f = useCurrentFrame();
  const d = Math.min(...at.map((a) => (f >= a ? f - a : 99)));
  if (d > 8) return null;
  const k = d < 2 ? 1 : interpolate(d, [2, 8], [0.7, 0], clamp);
  return (
    <g opacity={k}>
      <rect width={W} height={H} fill="#e6eeff" opacity={0.55} style={{ mixBlendMode: "screen" }} />
      <path d={`M${x},0 L${x - 60},260 L${x + 10},300 L${x - 90},620 M${x - 40},280 L${x + 70},420`} fill="none" stroke="#fff" strokeWidth={9} strokeLinejoin="round" />
    </g>
  );
};

// mirror image in the wet ground
export const Reflect: React.FC<{ y?: number; children: React.ReactNode }> = ({ y = GROUND, children }) => (
  <g transform={`translate(0,${2 * y + 8}) scale(1,-1)`} opacity={0.22}>{children}</g>
);

// tears rolling down a faceless cheek and dripping off (front view by default; side view uses dir)
export const Tear: React.FC<{ x: number; y: number; s: number; from?: number; side?: 1 | -1 }> = ({ x, y, s, from = 0, side }) => {
  const f = useCurrentFrame() - from;
  if (f < 0) return null;
  const cx = x + (side ? side * 22 : 20) * s;
  return (
    <g>
      {[0, 1].map((i) => {
        const p = ((f + i * 19) % 38) / 38;
        const slide = Math.min(p / 0.55, 1);
        const fall = Math.max(0, p - 0.55) / 0.45;
        const ty = y - 548 * s + slide * 50 * s + fall * fall * 190 * s;
        return (
          <g key={i}>
            <path d={`M${cx},${y - 548 * s} L${cx},${y - 548 * s + slide * 50 * s}`} stroke="#bfe0ff" strokeWidth={3 * s} opacity={0.5 * (1 - fall)} />
            <path transform={`translate(${cx},${ty}) scale(${s * 0.55})`} d="M0,-14 C6,-4 9,2 9,6 A9,9 0 0 1 -9,6 C-9,2 -6,-4 0,-14 Z" fill="#d6ecff" opacity={1 - fall * 0.8} />
          </g>
        );
      })}
    </g>
  );
};

const Letterbox: React.FC<{ k: number }> = ({ k }) => (
  <g>
    <rect width={W} height={260 * k} fill="#000" />
    <rect y={H - 260 * k} width={W} height={260 * k} fill="#000" />
  </g>
);

// umbrella held in the hand, canopy ~400 above it
const Umbrella: React.FC<{ c?: string }> = ({ c = "#2b2f3a" }) => (
  <g>
    <line x1={0} y1={30} x2={0} y2={-400} stroke="#555" strokeWidth={8} />
    <path d="M10,30 Q10,50 -10,50" fill="none" stroke="#555" strokeWidth={8} />
    <path d="M-280,-380 Q0,-600 280,-380 Q240,-410 186,-380 Q140,-410 94,-380 Q46,-410 0,-380 Q-46,-410 -94,-380 Q-140,-410 -186,-380 Q-240,-410 -280,-380 Z" fill={c} />
    <path d="M0,-380 Q0,-520 0,-520 M-94,-380 Q-60,-500 0,-520 M94,-380 Q60,-500 0,-520" stroke="#ffffff" strokeOpacity={0.12} strokeWidth={6} fill="none" />
  </g>
);

const Phone: React.FC<{ glow?: number }> = ({ glow = 1 }) => (
  <g transform="translate(0,-40)">
    <circle r={90} fill="#ffd9e4" opacity={0.25 * glow} />
    <rect x={-26} y={-48} width={52} height={96} rx={10} fill="#16161c" />
    <rect x={-21} y={-42} width={42} height={84} rx={6} fill="#ffc6d6" opacity={glow} />
    <path transform="translate(0,-2) scale(0.22)" d={HeartP} fill="#ff4d7d" opacity={glow} />
  </g>
);

const Bills = () => (
  <g>
    {[-24, -8, 8, 24].map((r, i) => (
      <g key={i} transform={`rotate(${r})`}>
        <rect x={-46} y={-210} width={92} height={200} rx={8} fill={i % 2 ? "#5fae6e" : "#6cbf7b"} stroke="#3f8a4f" strokeWidth={4} />
        <circle cx={0} cy={-110} r={24} fill="none" stroke="#3f8a4f" strokeWidth={5} />
      </g>
    ))}
    <rect x={-70} y={-150} width={140} height={90} rx={12} fill="#e6c15a" transform="rotate(-12)" />
  </g>
);

// ======================= chorus 1 =======================
// A1 lead-in: he walks into the rain alone; on the vocal lightning hits, he turns and looks at her photo on his phone
const A1 = () => {
  const f = useCurrentFrame();
  const v = fr(VOX);
  const x = ease(f, 0, v - 4, -120, 540, Easing.out(Easing.quad));
  const t = ease(f, v - 4, v + 6);
  const him = (
    <Man x={540} y={GROUND} s={1.35} outfit={HIM}
      pose={{ nod: ease(f, v + 6, v + 30, 0.2, 0.75), rA1: -20, rA2: -110, rHold: <Phone glow={ease(f, v + 4, v + 14)} />, lA1: 4 }} />
  );
  return (
    <g>
      <Img name="rainstreet" />
      <Grade c="#5a6b9a" o={0.35} />
      <Reflect><Turn x={540} t={t} from={<ManSide x={x} y={GROUND} s={1.35} outfit={HIM} step={f < v - 4 ? f : undefined} nod={0.3} />} to={him} /></Reflect>
      <Turn x={540} t={t} from={<ManSide x={x} y={GROUND} s={1.35} outfit={HIM} step={f < v - 4 ? f : undefined} nod={0.3} />} to={him} />
      {/* ghost of her beside him, dissolving */}
      <g opacity={ease(f, v + 8, v + 18, 0, 0.55) * ease(f, v + 26, v + 36, 1, 0)}>
        <Woman x={300} y={GROUND} s={1.15} outfit={HER} smile={0.8} pose={{ head: 10 }} />
      </g>
      <Tear x={540} y={GROUND} s={1.35} from={v + 12} />
      <Rain />
      <Lightning at={[v - 2, v + 14]} />
      <PhotoPhone k={ease(f, v + 30, v + 44, 0, 1, Easing.inOut(Easing.cubic))} from={[798, 1005]} crack={ease(f, v + 48, v + 54)} />
    </g>
  );
};

// close-up of his phone: their old photo fills the screen, then the glass cracks
const PhotoPhone: React.FC<{ k: number; from: [number, number]; crack: number }> = ({ k, from, crack }) => {
  if (k <= 0) return null;
  const x = from[0] + (540 - from[0]) * k;
  const y = from[1] + (960 - from[1]) * k;
  return (
    <g transform={`translate(${x},${y}) scale(${0.1 + 0.9 * k})`}>
      <rect x={-290} y={-540} width={580} height={1080} rx={70} fill="#16161c" />
      <defs><clipPath id="scr"><rect x={-260} y={-510} width={520} height={1020} rx={50} /></clipPath></defs>
      <g clipPath="url(#scr)">
        <rect x={-260} y={-510} width={520} height={1020} fill="#ffb98a" />
        <circle cx={0} cy={-150} r={170} fill="#ffe7a6" />
        <rect x={-260} y={200} width={520} height={320} fill="#f6dfb0" />
        <Woman x={-90} y={330} s={0.75} outfit={HER} smile={1} pose={{ head: 12, lean: 3, rA1: -20 }} />
        <Man x={90} y={330} s={0.78} outfit={HIM} breathe={false} pose={{ head: -8, lA1: 20 }} />
        <path transform="translate(0,-380) scale(0.8)" d={HeartP} fill="#ff4d7d" />
        <path d="M-260,-120 L-60,-60 L10,-200 L90,40 L260,-10 M10,-200 L60,-420 M90,40 L40,300" fill="none" stroke="#fff"
          strokeWidth={8} strokeDasharray="1400" strokeDashoffset={1400 * (1 - crack)} opacity={crack > 0 ? 1 : 0} />
        <rect x={-260} y={-510} width={520} height={1020} fill="#3d4f80" opacity={crack * 0.35} />
      </g>
    </g>
  );
};

// A2 "Bé ơi sao anh bay hơn năm nghìn cây": a plane draws a long dotted path, the distance counts to 5.000 km
const Plane = () => (
  <g>
    <path d="M-110,0 Q-110,-22 -80,-22 L90,-14 Q130,-10 140,0 Q130,10 90,14 L-80,22 Q-110,22 -110,0 Z" fill="#f4f6fb" />
    <path d="M-10,-14 L-60,-110 L-30,-110 L40,-14 Z M-10,14 L-60,110 L-30,110 L40,14 Z" fill="#d6dbe8" />
    <path d="M-100,-10 L-130,-60 L-110,-60 L-80,-10 Z" fill="#d6dbe8" />
    {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={-40 + i * 24} cy={-4} r={5} fill="#7aa2d6" />)}
  </g>
);
const A2 = () => {
  const f = useCurrentFrame();
  const d = useVideoConfig().durationInFrames;
  const p = ease(f, 0, d - 8, 0, 1, Easing.inOut(Easing.cubic));
  const pt = (q: number) => [80 + q * 920, 1500 - q * 900 - Math.sin(q * Math.PI) * 260];
  const [px, py] = pt(p);
  const [qx, qy] = pt(Math.min(1, p + 0.01));
  const km = Math.round(p * 5000);
  return (
    <g>
      <Img name="skyclouds" />
      {Array.from({ length: 40 }).map((_, i) => {
        const q = i / 40;
        if (q > p) return null;
        const [x, y] = pt(q);
        return <circle key={i} cx={x} cy={y} r={7} fill="#fff" opacity={0.85} />;
      })}
      <path transform="translate(80,1500) scale(0.9)" d={HeartP} fill="#ff4d7d" />
      {[0, 1, 2].map((i) => {
        const cx = W + 400 - ((f * (22 + i * 9) + i * 520) % (W + 900));
        return (
          <g key={i} transform={`translate(${cx},${500 + i * 520}) scale(${1.4 + i * 0.5})`} opacity={0.85}>
            <ellipse rx={160} ry={60} fill="#fff" /><circle cx={-60} cy={-40} r={70} fill="#fff" /><circle cx={50} cy={-50} r={85} fill="#fff" />
          </g>
        );
      })}
      <g transform={`translate(${px},${py}) rotate(${(Math.atan2(qy - py, qx - px) * 180) / Math.PI}) scale(1.3)`}><Plane /></g>
      <text x={540} y={440} fontSize={150} fontWeight={900} textAnchor="middle" fill="#fff" fontFamily="Inter"
        stroke="#e2577a" strokeWidth={10} paintOrder="stroke">{km.toLocaleString("de-DE")} km</text>
    </g>
  );
};

// A3 "để đừng nghe câu nói đó": she shouts, a jagged bubble; he covers his ears; the bubble shatters
const A3 = () => {
  const f = useCurrentFrame();
  const d = useVideoConfig().durationInFrames;
  const shatter = ease(f, d - 16, d, 0, 1, Easing.out(Easing.cubic));
  const pop = ease(f, 2, 10, 0, 1, Easing.out(Easing.back(2.5)));
  const shake = Math.sin(f * 2.2) * 6 * (1 - shatter);
  return (
    <g>
      <Img name="apartment" />
      <Grade c="#8a7aa8" o={0.25} />
      <Woman x={300} y={GROUND} s={1.2} outfit={HER} smile={-0.8} wind={1.4}
        pose={{ rA1: -100 + Math.sin(f / 2) * 20, rA2: -30, lA1: 40, lA2: 80, head: -6 }} />
      {[0, 1, 2, 3].map((i) => {
        const p = ((f + i * 9) % 36) / 36;
        return <path key={i} d={`M${420 + p * 330},${900 - p * 160} q60,${150 + p * 120} 0,${300 + p * 240}`} fill="none" stroke="#ffe0ea" strokeWidth={10} strokeLinecap="round" opacity={(1 - p) * 0.8} />;
      })}
      <Man x={780 + ease(f, 4, 30, 0, 90)} y={GROUND} s={1.3} outfit={HIM} pose={{ lA1: 150, lA2: 60, rA1: -150, rA2: -60, nod: 0.5, lean: -3 - Math.max(0, Math.sin(f / 2.2)) * 5 }} />
      <g transform={`translate(${520 + shake},620) scale(${pop})`}>
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (i / 8) * Math.PI * 2;
          return (
            <g key={i} transform={`translate(${Math.cos(a) * shatter * 500},${Math.sin(a) * shatter * 500}) rotate(${shatter * (i % 2 ? 90 : -90)})`}
              opacity={1 - shatter}>
              <path d={`M0,0 L${Math.cos(a) * 260},${Math.sin(a) * 200} L${Math.cos(a + 0.785) * 260},${Math.sin(a + 0.785) * 200} Z`} fill="#fff" stroke="#e2577a" strokeWidth={6} />
            </g>
          );
        })}
        <text y={50} fontSize={170} fontWeight={900} textAnchor="middle" fill="#e2577a" fontFamily="Inter" opacity={1 - shatter}>!!!</text>
      </g>
    </g>
  );
};

// A4 "người từng nhận lỗi thay cho em bao nỗi đau": he holds the umbrella over her and takes the rain himself
const A4 = () => {
  const f = useCurrentFrame();
  const beat = useBeat();
  return (
    <g>
      <Img name="rainstreet" />
      <Grade c="#4d5f8f" o={0.35} />
      <Reflect>
        <Woman x={420} y={GROUND} s={1.15} outfit={HER} smile={-0.2} pose={{ head: -8 }} />
        <Man x={640} y={GROUND} s={1.3} outfit={HIM} pose={{ nod: 0.5 }} />
      </Reflect>
      <Woman x={420} y={GROUND} s={1.15} outfit={HER} smile={-0.6} wind={1.3} pose={{ head: 8, lA1: 20, lA2: 90, rA1: -95 + Math.sin(f / 3) * 14, rA2: -25 }} />
      <Man x={640 + Math.sin(f * 1.9) * 2} y={GROUND} s={1.3} outfit={HIM}
        pose={{ nod: 0.3 + beat * 0.5, rA1: -30, rA2: -150, rHold: <Umbrella />, rHoldTilt: -24 - beat * 4, lean: 2 }} />
      {Array.from({ length: 6 }).map((_, i) => {
        const y = 850 + ((f * 30 + i * 40) % 260);
        return <path key={i} transform={`translate(${780 + (i % 3) * 16},${y})`} d="M0,-14 C6,-4 9,2 9,6 A9,9 0 0 1 -9,6 C-9,2 -6,-4 0,-14 Z" fill="#cfe3ff" opacity={0.9} />;
      })}
      {/* extra rain falling only on him */}
      {Array.from({ length: 12 }).map((_, i) => {
        const y = 700 + ((f * 40 + i * 83) % 900);
        return <line key={i} x1={680 + (i % 4) * 28} y1={y} x2={686 + (i % 4) * 28} y2={y + 50} stroke="#cfe3ff" strokeWidth={4} opacity={0.8} />;
      })}
      <Tear x={640} y={GROUND + 20} s={1.3} from={20} />
      <Rain />
      <Lightning at={[fr(1.7)]} x={880} />
    </g>
  );
};

// A5 "anh là ai để vui lòng em": he offers flowers, she turns her back and folds her arms
const A5 = () => {
  const f = useCurrentFrame();
  const t = ease(f, 14, 26);
  const her = { lA1: 40, lA2: 110, rA1: -40, rA2: -110 };
  const offer = { ...usePose([[0, { rA1: 20, rA2: -90, head: 4 }], [12, { rA1: 75, rA2: 20, lean: -4, head: 8 }], [30, { rA1: 70, rA2: 20, lean: -3 }], [52, { rA1: 15, rA2: 10, nod: 0.7 }]]), rHold: <Bouquet /> };
  return (
    <g>
      <Img name="carnight" />
      <Grade c="#3a2a4a" o={0.3} />
      <Turn x={360} t={t} from={<Woman x={360} y={GROUND} s={1.2} outfit={HER} smile={-0.4} pose={her} />}
        to={<Woman x={360} y={GROUND} s={1.2} outfit={HER} back pose={her} />} />
      <Man x={ease(f, 0, 12, 820, 740)} y={GROUND} s={1.3} outfit={HIM} pose={offer} />
      {f > 26 && [0, 1, 2, 3].map((i) => {
        const g = f - 26 - i * 6;
        return g > 0 ? <circle key={i} cx={560 + i * 14 + Math.sin(g / 4) * 20} cy={1330 + g * 6} r={12} fill={["#ff5d8f", "#ffd166", "#ff8fab", "#fff"][i]} /> : null;
      })}
    </g>
  );
};

// A6 "anh chỉ cần một người nào đó yêu em / không cần gì": a rich guy struts in with a gift; she turns to him, he fades grey
const A6 = () => {
  const f = useCurrentFrame();
  const rx = ease(f, 0, 30, 1250, 820, Easing.out(Easing.quad));
  const wx = ease(f, 26, 54, 440, 640, Easing.linear);
  const fade = ease(f, 34, 70);
  return (
    <g>
      <Img name="carnight" />
      <Turn x={rx} t={ease(f, 30, 40)} from={<ManSide x={rx} y={GROUND} s={1.3} outfit={RICH} dir={-1} step={f < 30 ? f : undefined} />}
        to={<Man x={rx} y={GROUND} s={1.3} outfit={RICH} pose={{ lA1: 70, lA2: -30, head: 6, rHold: <Bag /> }} />} />
      {f < 26 ? <Woman x={440} y={GROUND} s={1.2} outfit={HER} back pose={{ lA1: 40, lA2: 110, rA1: -40, rA2: -110 }} />
        : f < 54 ? <WomanSide x={wx} y={GROUND} s={1.2} outfit={HER} step={f} />
        : <Woman x={wx} y={GROUND} s={1.2} outfit={HER} smile={1} wind={1.3} pose={{ rA1: -70, rA2: -40, head: -12, lean: -3 }} />}
      {f > 38 && <Sparkles x={680} y={1000} r={200} n={7} color="#ffe08a" />}
      <g opacity={1 - fade * 0.6} style={{ filter: `grayscale(${fade})` }}>
        <Man x={170} y={GROUND} s={1.2} outfit={HIM} pose={{ nod: 0.4 + fade * 0.4, rA1: -4, rA2: 4 }} />
      </g>
      <g opacity={fade}>
        <ellipse cx={170} cy={560} rx={150} ry={50} fill="#5b6070" /><circle cx={110} cy={540} r={60} fill="#5b6070" /><circle cx={220} cy={530} r={70} fill="#5b6070" />
        {Array.from({ length: 10 }).map((_, i) => {
          const y = 600 + ((f * 34 + i * 97) % 1000);
          return <line key={i} x1={80 + (i % 5) * 45} y1={y} x2={84 + (i % 5) * 45} y2={y + 46} stroke="#cfe3ff" strokeWidth={4} opacity={0.8} />;
        })}
      </g>
    </g>
  );
};

// A7 "nhớ anh như ta từng yêu ngay trước đây": a warm polaroid of the happy couple drops in, sepia
const A7 = () => {
  const f = useCurrentFrame();
  const drop = ease(f, 0, 16, -1000, 0, Easing.out(Easing.back(1.3)));
  const drop2 = ease(f, 22, 36, -1000, 0, Easing.out(Easing.back(1.3)));
  return (
    <g>
      <Img name="bg2/vintage" blur={4} />
      <g transform={`translate(380,${1250 + drop2}) rotate(10) scale(0.7)`}>
        <Polaroid>
          <rect x={-260} y={-320} width={520} height={520} fill="#ffcf8a" />
          <path transform="translate(0,-80) scale(1.8)" d={HeartP} fill="#ff8fab" />
        </Polaroid>
      </g>
      <g transform={`translate(600,${820 + drop}) rotate(${-5 + ease(f, 16, 80, 0, 5)}) scale(${ease(f, 16, 90, 1, 1.35)})`}>
        <Polaroid>
          <rect x={-260} y={-320} width={520} height={520} fill="#9ad0f0" />
          <rect x={-260} y={60} width={520} height={140} fill="#f6dfb0" />
          <path d={`M-260,${60 + Math.sin(f / 6) * 8} Q0,${40 + Math.sin(f / 6) * 8} 260,${60 + Math.sin(f / 6) * 8} L260,80 L-260,80 Z`} fill="#bfe6ff" />
          <circle cx={150} cy={-200} r={60} fill="#ffd166" />
          {[0, 1, 2].map((i) => <circle key={i} cx={((i * 200 - f * 3) % 600) + 300} cy={150 + (i % 2) * 20} r={5} fill="#d9bd8a" />)}
          <WomanSide x={-50} y={150} s={0.5} outfit={HER} step={f} />
          <ManSide x={50} y={150} s={0.52} outfit={HIM} step={f + 2} />
          {[0, 1].map((i) => {
            const g = (f + i * 20) % 40;
            return <path key={i} transform={`translate(${i ? 40 : -30},${-170 - g * 3}) scale(${0.3 + g / 120})`} d={HeartP} fill="#ff4d7d" opacity={1 - g / 40} />;
          })}
        </Polaroid>
      </g>
      <rect width={W} height={H} fill="#c69c6d" opacity={0.22} style={{ mixBlendMode: "multiply" }} />
    </g>
  );
};

// A8 "tình yêu của em bây giờ dành cho thứ trong tay anh có": her heart, on a ribbon, follows the money in his hand
const A8 = () => {
  const f = useCurrentFrame();
  const d = useVideoConfig().durationInFrames;
  const hx = 700 + Math.sin(f / 11) * 200;
  const hy = 1100 + Math.cos(f / 15) * 80;
  const lx = 700 + Math.sin((f - 7) / 11) * 200;
  const ly = 1100 + Math.cos((f - 7) / 15) * 80 - 330;
  const chest: [number, number] = [260, GROUND - 1.1 * 380];
  return (
    <g>
      <Img name="bg2/boutique" blur={6} />
      <Grade c="#a07a3a" o={0.2} />
      <Woman x={260} y={GROUND} s={1.1} outfit={HER} smile={1} pose={{ head: -14, rA1: -70, rA2: -30, lean: -3 }} />
      <path d={`M${chest[0] + 20},${chest[1]} Q${(chest[0] + lx) / 2},${Math.max(chest[1], ly) + 120} ${lx},${ly + 50}`} fill="none" stroke="#ff4d7d" strokeWidth={6} />
      <path transform={`translate(${lx},${ly}) scale(${1.3 + Math.max(0, Math.sin(f / 3)) * 0.12})`} d={HeartP} fill="#ff4d7d" />
      {/* his arm reaching in from the right */}
      <g transform={`translate(${hx},${hy})`}>
        <rect x={60} y={-60} width={700} height={130} rx={60} fill={HIM.jacket as string} />
        <rect x={40} y={-52} width={60} height={114} rx={16} fill={HIM.shirt as string} />
        <ellipse cx={0} cy={0} rx={90} ry={70} fill="#efcfae" />
        <Bills />
        <rect x={-80} y={-30} width={120} height={40} rx={20} fill="#efcfae" />
      </g>
      <Sparkles x={hx} y={hy - 140} r={160} n={6} color="#ffe08a" />
      <rect width={W} height={H} fill="#000" opacity={ease(f, d - 10, d, 0, 0.4)} />
    </g>
  );
};

// I1 interlude: he walks away alone past the bus stop, reflected in the puddles
const I1 = () => {
  const f = useCurrentFrame();
  const x = ease(f, 0, 70, 200, 700, Easing.out(Easing.quad));
  const him = (
    <Turn x={700} t={ease(f, 70, 80)} from={<ManSide x={x} y={GROUND} s={1.3} outfit={HIM} step={f < 70 ? f * 0.8 : undefined} nod={0.7} />}
      to={<Man x={700} y={GROUND} s={1.3} outfit={HIM} pose={{ nod: 0.55, head: 10 }} />} />
  );
  return (
    <g>
      <Img name="busstop" />
      <Grade c="#3d4f80" o={0.35} />
      <g opacity={ease(f, 60, 76, 0, 0.35) * ease(f, 88, 110, 1, 0)}><Woman x={250} y={GROUND} s={1.1} outfit={HER} back /></g>
      <Reflect>{him}</Reflect>
      {him}
      {f > 80 && <Tear x={700} y={GROUND + 12} s={1.3} from={82} />}
      <Rain n={90} />
    </g>
  );
};

// ======================= verse =======================
// V1 "tất cả thời gian trong anh chỉ xoay quanh em": he orbits around her like a clock hand
const V1 = () => {
  const f = useCurrentFrame();
  const d = useVideoConfig().durationInFrames;
  const a = f / 13 - Math.PI / 2;
  const depth = Math.sin(a);
  const ox = 540 + Math.cos(a) * 330;
  const dir: 1 | -1 = Math.sin(a) > 0 ? -1 : 1;
  const him = <ManSide x={ox} y={GROUND - 40 + depth * 70} s={1.1 + depth * 0.18} outfit={HIM} dir={dir} step={f} />;
  return (
    <g>
      <Img name="clockdream" />
      <g transform="translate(540,800)" opacity={0.85}>
        <circle r={430} fill="none" stroke="#fff6e0" strokeWidth={14} />
        {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={-6} y={-420} width={12} height={46} fill="#fff6e0" transform={`rotate(${i * 30})`} />)}
        <line y2={-360} stroke="#fff6e0" strokeWidth={18} strokeLinecap="round" transform={`rotate(${f * 12})`} />
        <line y2={-240} stroke="#ffd166" strokeWidth={24} strokeLinecap="round" transform={`rotate(${f * 1.5})`} />
        <circle r={26} fill="#ffd166" />
      </g>
      <ellipse cx={540} cy={GROUND - 30} rx={360} ry={80} fill="none" stroke="#fff" strokeOpacity={0.3} strokeWidth={6} strokeDasharray="20 20" />
      {depth < 0 && him}
      <g opacity={ease(f, d - 40, d - 10, 1, 0)}><Woman x={540} y={GROUND - 30} s={1.15} outfit={HER} smile={0.9} wind={1.2} pose={{ head: Math.cos(a) * 10 }} /></g>
      {f > d - 30 && <Sparkles x={540} y={1100} r={160} n={6} color="#ffffff" />}
      {depth >= 0 && him}
    </g>
  );
};

// V2 "khi cơn mưa ngoài trời đầy giông em luôn có tay anh": storm, he shelters her, she smiles
const V2 = () => {
  const f = useCurrentFrame();
  const gust = Math.sin(f / 7) * 0.6 + Math.sin(f / 3.1) * 0.4;
  const gone = ease(useCurrentFrame(), useVideoConfig().durationInFrames - 40, useVideoConfig().durationInFrames - 14);
  return (
    <g>
      <Img name="bg2/storm" />
      <g opacity={1 - gone}><Woman x={440} y={GROUND} s={1.15} outfit={HER} smile={0.9} wind={2.2} pose={{ head: 10, lean: 3, rA1: -20, rA2: -40 }} /></g>
      {gone > 0 && gone < 1 && <Sparkles x={440} y={1250} r={120 + gone * 120} n={7} color="#ffe7b0" />}
      <Man x={640} y={GROUND} s={1.3} outfit={HIM} pose={{ head: -8, rA1: -30, rA2: -150, rHold: <Umbrella c="#e2577a" />, rHoldTilt: -20 + gust * 16, lA1: 30, lA2: -60, lean: -gust * 4 }} />
      {[0, 1, 2].map((i) => {
        const x = ((f * 28 + i * 380) % (W + 600)) - 300;
        return <path key={i} d={`M${x},${700 + i * 260} q120,-40 240,0 t240,0`} fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.35} />;
      })}
      <Rain n={100} wind={0.4} />
      <Lightning at={[8, fr(1.9)]} x={300} />
      <circle cx={500} cy={1150} r={260} fill="#ffcf8a" opacity={(0.12 + Math.sin(f / 6) * 0.03) * (1 - gone)} />
      <rect width={W} height={H} fill="#d9a05a" opacity={0.22 * (1 - gone)} style={{ mixBlendMode: "multiply" }} />
    </g>
  );
};

// V3 "đâu muốn thấy em phải chờ lâu nên là anh phải đi nhanh": he runs, the city streaks by, she waits checking her watch
const V3 = () => {
  const f = useCurrentFrame();
  const d = useVideoConfig().durationInFrames;
  const off = (Math.min(f, d - 14) * 45) % W;
  const herX = ease(f, d - 34, d - 10, W + 200, 820, Easing.out(Easing.quad));
  return (
    <g>
      <g transform={`translate(${-off},0)`}><Img name="bg2/city" blur={6} /></g>
      <g transform={`translate(${W - off},0)`}><Img name="bg2/city" blur={6} /></g>
      {Array.from({ length: 16 }).map((_, i) => {
        const y = 300 + ((i * 113) % 1300);
        const x = W - ((f * 90 + i * 173) % (W + 400));
        return <line key={i} x1={x} y1={y} x2={x + 260} y2={y} stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.55} />;
      })}
      <ManSide x={420 + ease(f, d - 30, d - 8, 0, 160)} y={GROUND} s={1.3} outfit={HIM} step={f < d - 14 ? f * 2.4 : undefined} nod={ease(f, d - 14, d, 0, 0.7)} />
      <g opacity={ease(f, d - 34, d - 26, 0, 0.45) * ease(f, d - 22, d - 8, 1, 0)}>
        <Woman x={herX} y={GROUND} s={1.15} outfit={HER} smile={-0.2} pose={{ rA1: -40, rA2: -110, head: -10, lA1: 10 }} />
      </g>
    </g>
  );
};

// V4 "cũng chẳng thể khiến cho bầu trời kia xanh thêm": he paints the grey sky blue; the grey rolls back in
const V4 = () => {
  const f = useCurrentFrame();
  const d = useVideoConfig().durationInFrames;
  const paint = ease(f, 4, d * 0.55);
  const fade = ease(f, d * 0.6, d - 4);
  const sweep = Math.sin(f / 6) * 32;
  return (
    <g>
      <Img name="greysky" />
      <path d="M-50,520 C200,380 420,640 640,470 S980,380 1150,520" fill="none" stroke="#7cc4ff" strokeWidth={170} strokeLinecap="round"
        strokeDasharray="1600" strokeDashoffset={1600 * (1 - paint)} opacity={0.85 * (1 - fade)} />
      <rect width={W} height={900} fill="#8b8f99" opacity={fade * 0.35} />
      <Man x={620} y={GROUND} s={1.3} outfit={HIM} pose={{ rA1: -150 + Math.sin(f / 6) * 14, rA2: -20, head: -14, bob: Math.abs(Math.sin(f / 6)) * 8,
        rHold: <g><line x1={0} y1={40} x2={0} y2={-640} stroke="#8a6a44" strokeWidth={12} /><rect x={-80} y={-700} width={160} height={60} rx={20} fill="#7cc4ff" /></g>,
        rHoldTilt: sweep, nod: fade * 0.7 }} />
    </g>
  );
};

// V5 "làm sao để ta bên nhau mà lại không thấy trái tim nặng nề": a stone heart on a chain drags him down
const V5 = () => {
  const f = useCurrentFrame();
  const sink = ease(f, 6, 70, 0, 1);
  const beat = useBeat();
  const hy = 1460 + sink * 90 + beat * 18;
  return (
    <g>
      <Img name="parkbench" />
      <Grade c="#4a5470" o={0.3} />
      <Woman x={360} y={GROUND} s={1.15} outfit={HER} smile={-0.1} pose={{ head: -6, rA1: -30, rA2: -100, rHold: <Phone /> }} />
      <Man x={680} y={GROUND} s={1.3} outfit={HIM} pose={{ rA1: -8, rA2: 0, lean: 2 + sink * 5 + beat * 3, nod: 0.3 + sink * 0.5, bob: sink * 14 + beat * 6 }} />
      <line x1={790} y1={1300 + sink * 14} x2={800} y2={hy - 90} stroke="#888" strokeWidth={8} strokeDasharray="14 8" />
      <g transform={`translate(800,${hy}) scale(1.6) rotate(${Math.sin(f / 9) * 3})`}>
        <path d={HeartP} fill="#7d8492" stroke="#585e6b" strokeWidth={5} />
        <path d="M-10,-40 L6,-10 L-8,10 L4,40" fill="none" stroke="#454a55" strokeWidth={4} />
      </g>
      <path d={`M680,${GROUND + 20} l60,8 l40,-10 l50,12 l60,-6`} fill="none" stroke="#2a2a30" strokeWidth={5} opacity={sink} />
      {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={800 + (i - 2) * 50 * (1.4 - beat)} cy={GROUND + 10 - (1 - beat) * 30} r={14} fill="#c9c1b4" opacity={beat * 0.7} />)}
    </g>
  );
};

// V6 "ta gặp vài giây thôi mà lại quên hết đi…": an hourglass pours fast; she breezes past him and is gone
const V6 = () => {
  const f = useCurrentFrame();
  const d = useVideoConfig().durationInFrames;
  const s = ease(f, 0, d, 0, 1, Easing.linear);
  const x = interpolate(f, [0, d], [-150, 1250]);
  return (
    <g>
      <Img name="bg2/city" blur={3} />
      <Grade c="#55608a" o={0.3} />
      <g transform="translate(540,560)">
        <path d="M-200,-300 L200,-300 L20,0 L200,300 L-200,300 L-20,0 Z" fill="#fff" opacity={0.25} stroke="#fff6e0" strokeWidth={10} />
        <path d={`M${-200 * (1 - s)},${-300 + 300 * s} L${200 * (1 - s)},${-300 + 300 * s} L0,0 Z`} fill="#f3c98b" />
        <path d={`M${-200 * s},${300 - 300 * s} L${200 * s},${300 - 300 * s} L200,300 L-200,300 Z`} fill="#f3c98b" />
        <line x1={0} y1={0} x2={0} y2={300} stroke="#f3c98b" strokeWidth={8} opacity={s < 1 ? 1 : 0} />
        <rect x={-240} y={-330} width={480} height={34} rx={10} fill="#8a6a44" />
        <rect x={-240} y={296} width={480} height={34} rx={10} fill="#8a6a44" />
      </g>
      <Man x={760} y={GROUND} s={1.3} outfit={HIM} pose={{ head: x > 760 ? -14 : 14, rA1: 70, rA2: 20, rHold: <Bouquet /> }} />
      <WomanSide x={x} y={GROUND} s={1.15} outfit={HER} step={f * 1.6} hold={<Phone />} />
    </g>
  );
};

// V7 "em thì đâu quan tâm cảm xúc của anh là gì": his feelings fly to her and bounce off her phone glow
const FEEL = ["💔", "🥺", "😢", "💬", "❤️"];
const V7 = () => {
  const f = useCurrentFrame();
  return (
    <g>
      <Img name="apartment" />
      <Grade c="#6a5a8a" o={0.25} />
      <Woman x={320} y={GROUND} s={1.2} outfit={HER} smile={0.3} pose={{ nod: 0.5, rA1: -30, rA2: -120, rHold: <Phone /> }} />
      <circle cx={360} cy={1150} r={240} fill="#bfe6ff" opacity={0.12 + Math.sin(f / 4) * 0.04} />
      <Man x={800} y={GROUND} s={1.3} outfit={HIM} pose={{ lA1: 60, lA2: -40, head: -6 }} />
      {FEEL.map((e, i) => {
        const g = f - i * 14;
        if (g < 0) return null;
        const p = Math.min(g / 18, 1);
        const back = Math.max(0, g - 18);
        const x = 700 - p * 220 + back * 9;
        const y = 1000 - i * 40 - Math.sin(p * Math.PI) * 120 + back * back * 0.6;
        return (
          <g key={i} transform={`translate(${x},${y}) rotate(${back * 12})`} opacity={interpolate(back, [10, 24], [1, 0], clamp)}>
            <circle r={62} fill="#fff" opacity={0.92} />
            <text y={26} fontSize={70} textAnchor="middle">{e}</text>
          </g>
        );
      })}
    </g>
  );
};

// V8 "làm như có mỗi anh làm sai": spotlight on him, fingers point from both sides, red X stamps land on the beat
const Finger: React.FC<{ c: string }> = ({ c }) => (
  <g>
    <rect x={-520} y={-55} width={420} height={110} rx={50} fill={c} />
    <rect x={-130} y={-75} width={160} height={150} rx={55} fill="#efcfae" />
    <rect x={0} y={-72} width={190} height={44} rx={22} fill="#efcfae" />
  </g>
);
const Spot: React.FC<{ k?: number }> = ({ k = 1 }) => (
  <g>
    <rect width={W} height={H} fill="#000" opacity={0.55 * k} />
    <path d="M420,0 L660,0 L900,1700 L180,1700 Z" fill="#fff6d8" opacity={0.18 * k} />
    <ellipse cx={540} cy={1640} rx={360} ry={70} fill="#fff6d8" opacity={0.3 * k} />
  </g>
);
const V8 = () => {
  const f = useCurrentFrame();
  const inL = ease(f, 0, 12, -300, 0, Easing.out(Easing.back(1.5)));
  const inR = ease(f, 6, 18, 300, 0, Easing.out(Easing.back(1.5)));
  return (
    <g>
      <Img name="stage" />
      <Spot />
      <Man x={540} y={GROUND} s={1.35} outfit={HIM} pose={{ nod: 0.7, lA1: 10, rA1: -10 }} />
      <g transform={`translate(${260 + inL},900) rotate(14)`}><Finger c={HER.dress as string} /></g>
      <g transform={`translate(${820 + inR},1150) scale(-1,1) rotate(14)`}><Finger c={RICH.jacket as string} /></g>
      {[10, 27, 44].map((at, i) => {
        const k = ease(f, at, at + 6, 2.2, 1, Easing.out(Easing.cubic));
        return f >= at ? (
          <g key={i} transform={`translate(${300 + i * 240},${450 + (i % 2) * 160}) rotate(${-12 + i * 10}) scale(${k})`}>
            <text y={75} fontSize={220} fontWeight={900} textAnchor="middle" fill="#e0263f" fontFamily="Inter" opacity={0.9}>✕</text>
          </g>
        ) : null;
      })}
    </g>
  );
};

// V9 "…về điều… ố ồ": the spotlight flickers, he sinks, rain falls only inside the light
const V9 = () => {
  const f = useCurrentFrame();
  const flick = f % 23 < 2 ? 0.4 : 1;
  return (
    <g>
      <Img name="stage" />
      <Spot k={flick} />
      <rect width={W} height={H} fill="#000" opacity={ease(f, 0, 60, 0, 0.35)} />
      <Man x={540} y={GROUND} s={1.35} outfit={HIM} pose={{ nod: 1, lean: 3, lA1: 2, lA2: -2, rA1: -2, rA2: 2 }} />
      <g clipPath="url(#spotclip)"><Rain n={50} wind={0.05} o={0.5} /></g>
      <defs><clipPath id="spotclip"><path d="M420,0 L660,0 L900,1700 L180,1700 Z" /></clipPath></defs>
    </g>
  );
};

// V10 "là do anh quá yêu thế nên em như này": he keeps stacking gifts; she sits higher and higher, crowned
const V10 = () => {
  const f = useCurrentFrame();
  const n = Math.min(7, 1 + Math.floor(f / 13));
  const top = GROUND - n * 105;
  const cols = [["#ff5d8f", "#ffd166"], ["#8ecae6", "#fff"], ["#c3b1e1", "#fff"], ["#ffd166", "#e0475b"]];
  return (
    <g>
      <Img name="bg2/gifts" blur={5} />
      <Grade c="#a07a5a" o={0.15} />
      {Array.from({ length: n }).map((_, i) => (
        <g key={i} transform={`translate(${330 + (i % 2 ? 10 : -10)},${GROUND - 50 - i * 105}) scale(1.35)`}><Gift c={cols[i % 4][0]} r={cols[i % 4][1]} /></g>
      ))}
      <Woman x={330} y={top - 4} s={0.95} outfit={HER} smile={1} wind={1.2} pose={{ rA1: -150, rA2: -10, head: -6 }} />
      <path transform={`translate(330,${top - 0.95 * 700})`} d="M-50,0 L-60,-60 L-25,-30 L0,-75 L25,-30 L60,-60 L50,0 Z" fill="#e6c15a" />
      <Sparkles x={330} y={top - 560} r={110} n={5} color="#ffe08a" />
      <Man x={770} y={GROUND} s={1.3} outfit={HIM} pose={{ rA1: -160, rA2: -10, lA1: 160, lA2: 10, bob: Math.abs(Math.sin(f / 6)) * 10, lean: 4,
        rHold: <g transform="translate(-60,-40)"><Gift c="#06d6a0" r="#fff" /></g> }} />
    </g>
  );
};

// V11 "đúng, anh phải nói câu này": letterbox closes in, he straightens up in the spotlight, light bursts on the chorus
const V11 = () => {
  const f = useCurrentFrame();
  const d = useVideoConfig().durationInFrames;
  const up = ease(f, 10, 60);
  const pose = usePose([[0, { nod: 0.9, bob: 30 }], [50, { nod: 0, bob: 0, lA1: 14, lA2: -20, rA1: -14, rA2: 20 }]]);
  return (
    <g>
      <Img name="stage" />
      <Spot k={0.6 + up * 0.6} />
      <Man x={540} y={GROUND} s={1.35} outfit={HIM} pose={pose} />
      {Array.from({ length: 30 }).map((_, i) => (
        <circle key={i} cx={540 + Math.sin(i * 7.3) * 300} cy={1600 - ((f * (4 + (i % 5)) + i * 61) % 1300)} r={3 + (i % 3)} fill="#fff6d8" opacity={0.6} />
      ))}
      <Letterbox k={ease(f, 0, 40)} />
      <rect width={W} height={H} fill="#fff" opacity={ease(f, d - T - 10, d - T, 0, 1, Easing.in(Easing.quad))} />
    </g>
  );
};

// ======================= chorus 2 =======================
// C1 "Đáng lý anh nên yêu em hơn": at the airport window, back to us, a plane lifts off into the rain
const C1 = () => {
  const f = useCurrentFrame();
  const px = ease(f, 0, 70, 200, 900, Easing.in(Easing.quad));
  const py = ease(f, 0, 70, 1000, 620, Easing.in(Easing.quad));
  return (
    <g>
      <Img name="airport" />
      <Grade c="#3d4f80" o={0.3} />
      <g transform={`translate(${px},${py}) rotate(-18) scale(0.7)`}>
        <Plane />
        <circle cx={140} cy={0} r={10} fill={f % 10 < 5 ? "#ff4d4d" : "#fff"} />
      </g>
      {Array.from({ length: 18 }).map((_, i) => {
        const x = (i * 157) % W;
        const y = ((i * 331 + f * (3 + (i % 4))) % 1500) + 100;
        return <path key={i} d={`M${x},${y - 60} Q${x + 4},${y - 20} ${x},${y} A10,10 0 1 0 ${x + 1},${y}`} fill="#dbe9ff" opacity={0.35} stroke="#dbe9ff" strokeWidth={6} />;
      })}
      <Man x={540} y={1760} s={1.5} outfit={HIM} back pose={{ lA1: 4, rA1: -150, rA2: -20, nod: 0.2 }} />
    </g>
  );
};

// C2 "bé biết em là sao anh bay hơn năm nghìn cây": through the plane window, clouds rush past, 5.000 km
const C2 = () => {
  const f = useCurrentFrame();
  const d = useVideoConfig().durationInFrames;
  const km = Math.round(ease(f, 0, d - 10, 0, 5000, Easing.inOut(Easing.cubic)));
  const pan = (f * 14) % W;
  return (
    <g>
      <defs><clipPath id="win"><rect x={260} y={440} width={560} height={860} rx={280} /></clipPath></defs>
      <g clipPath="url(#win)">
        <g transform={`translate(${-pan},0)`}><Img name="skyclouds" /></g>
        <g transform={`translate(${W - pan},0)`}><Img name="skyclouds" /></g>
        <path d="M260,1150 L820,980 L820,1060 L260,1240 Z" fill="#dfe4ee" />
      </g>
      <path fillRule="evenodd" d={`M0,0 H${W} V${H} H0 Z M540,440 a280,280 0 0 1 280,280 v300 a280,280 0 0 1 -560,0 v-300 a280,280 0 0 1 280,-280 Z`} fill="#e9e4dc" />
      <rect x={260} y={440} width={560} height={860} rx={280} fill="none" stroke="#cfc8bd" strokeWidth={40} />
      <text x={540} y={1560} fontSize={140} fontWeight={900} textAnchor="middle" fill="#3d4a5c" fontFamily="Inter">{km.toLocaleString("de-DE")} km</text>
      <path transform="translate(540,1700) scale(0.6)" d={HeartP} fill="#e2577a" opacity={ease(f, d - 20, d, 1, 0.2)} />
    </g>
  );
};

// C3 "để đừng nghe câu nói đó": her call comes in; his thumb declines it, the screen goes dark
const C3 = () => {
  const f = useCurrentFrame();
  const press = f >= 20;
  const ring = (f % 12) / 12;
  return (
    <g>
      <Img name="busstop" blur={10} />
      <g transform="translate(540,1000) rotate(-6)">
        <rect x={-270} y={-520} width={540} height={1040} rx={60} fill="#16161c" />
        <rect x={-245} y={-495} width={490} height={990} rx={44} fill={press ? "#0d0d12" : "#2a2238"} />
        {!press && (
          <g>
            <circle cy={-200} r={130 + ring * 80} fill="none" stroke="#ff8fab" strokeWidth={6} opacity={1 - ring} />
            <circle cy={-200} r={120} fill="#ff8fab" />
            <path transform="translate(0,-205) scale(1.1)" d={HeartP} fill="#fff" />
            <text y={30} fontSize={64} fontWeight={800} textAnchor="middle" fill="#fff" fontFamily="Inter">Em ❤</text>
            <circle cx={-130} cy={330} r={62} fill="#e0263f" /><circle cx={130} cy={330} r={62} fill="#2ecc71" />
          </g>
        )}
        {/* thumb */}
        <g transform={`translate(${interpolate(f, [8, 20], [-40, -130], clamp)},${interpolate(f, [8, 20], [620, 360], clamp)})`}>
          <rect x={-55} y={-40} width={110} height={360} rx={55} fill="#efcfae" />
        </g>
      </g>
    </g>
  );
};

// C4 "người từng nhận lỗi thay cho em bao nỗi đau": he hands her the umbrella and walks off into the rain
const C4 = () => {
  const f = useCurrentFrame();
  const give = 34;
  const x = ease(f, give + 6, 112, 640, 1250, Easing.in(Easing.quad));
  const leaving = f > give + 6;
  const him = leaving ? <ManSide x={x} y={GROUND} s={1.3} outfit={HIM} step={f} nod={0.6} />
    : <Man x={640} y={GROUND} s={1.3} outfit={HIM} pose={{ nod: 0.5, rA1: -30, rA2: -150, rHold: f < give ? <Umbrella /> : undefined, rHoldTilt: -24 }} />;
  const her = <Woman x={420} y={GROUND} s={1.15} outfit={HER} smile={-0.3} pose={{ head: leaving ? 14 : -8, rA1: -30, rA2: -150, rHold: f >= give ? <Umbrella /> : undefined, rHoldTilt: 0 }} />;
  return (
    <g>
      <Img name="rainstreet" />
      <Grade c="#4d5f8f" o={0.4} />
      <Reflect>{her}{him}</Reflect>
      {her}
      {him}
      <Rain n={90} />
    </g>
  );
};

// C5 "anh là ai để vui lòng em": she walks off with the rich guy, shopping bag in hand; he stays with wilting flowers
const C5 = () => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 60], [460, 900]);
  return (
    <g>
      <Img name="carnight" />
      <Grade c="#3a2a4a" o={0.3} />
      <WomanSide x={x} y={GROUND} s={1.15} outfit={HER} step={f} hold={<Bag />} />
      <ManSide x={x + 170} y={GROUND} s={1.3} outfit={RICH} step={f + 3} />
      <Man x={200} y={GROUND} s={1.25} outfit={HIM} pose={{ nod: 0.7, rA1: -10, rA2: 10, rHold: <g transform={`rotate(${ease(f, 0, 40, 0, 70)})`}><Bouquet /></g> }} />
      {[0, 1, 2, 3, 4].map((i) => {
        const g = f - i * 8;
        return g > 0 ? <circle key={i} cx={290 + Math.sin(g / 4 + i) * 24} cy={1330 + g * 5} r={11} fill={["#ff5d8f", "#ffd166", "#ff8fab", "#fff", "#e0475b"][i]} opacity={0.9} /> : null;
      })}
    </g>
  );
};

// C6 "anh chỉ cần một người nào đó yêu em, không cần gì": he lets a heart balloon go; it floats up to a break in the clouds
const C6 = () => {
  const f = useCurrentFrame();
  const rise = ease(f, 24, 110, 0, 1100, Easing.in(Easing.quad));
  const hand: [number, number] = [540 + 1.3 * 150, GROUND - 1.3 * 560];
  return (
    <g>
      <Img name="parkbench" />
      <Grade c="#4a5470" o={0.25} />
      <circle cx={540} cy={180} r={300} fill="#fff3d6" opacity={ease(f, 40, 110, 0, 0.3)} />
      <line x1={hand[0]} y1={hand[1] - rise} x2={hand[0] + Math.sin(f / 8) * 30} y2={hand[1] - 380 - rise} stroke="#fff" strokeWidth={4} />
      <path transform={`translate(${hand[0] + Math.sin(f / 8) * 30},${hand[1] - 450 - rise}) scale(1.6) rotate(${Math.sin(f / 10) * 6})`} d={HeartP} fill="#ff3d6e" />
      <Man x={540} y={GROUND} s={1.3} outfit={HIM} pose={{ rA1: f < 24 ? -150 : -120, rA2: f < 24 ? -10 : -30, head: -16 }} />
    </g>
  );
};

// C7 "nhớ anh như ta từng yêu ngay trước đây": old polaroids rain down, the last one loses its colour
const C7 = () => {
  const f = useCurrentFrame();
  const d = useVideoConfig().durationInFrames;
  const grey = ease(f, d * 0.45, d - 6);
  return (
    <g>
      <Img name="bg2/vintage" blur={6} />
      {[0, 1, 2, 3, 4].map((i) => {
        const y = ease(f, i * 5, i * 5 + 20, -500, 500 + (i % 3) * 360, Easing.out(Easing.quad));
        return (
          <g key={i} transform={`translate(${170 + i * 190},${y}) rotate(${(i % 2 ? 1 : -1) * (8 + i * 3)}) scale(0.42)`}>
            <Polaroid><rect x={-260} y={-320} width={520} height={520} fill={["#ffcf8a", "#9ad0f0", "#ffc2d4", "#c3e6b0", "#e0c3f0"][i]} />
              <path transform="translate(0,-60) scale(1.8)" d={HeartP} fill="#ff8fab" /></Polaroid>
          </g>
        );
      })}
      <g transform={`translate(540,${ease(f, 18, 36, -800, 900, Easing.out(Easing.back(1.2)))}) rotate(-3) scale(1.05)`}>
        <Polaroid>
          <rect x={-260} y={-320} width={520} height={520} fill="#ffcf8a" />
          <circle cx={0} cy={-120} r={130} fill="#ffe7a6" />
          <Woman x={-60} y={150} s={0.5} outfit={HER} smile={1} pose={{ head: 12, lean: 3 }} />
          <Man x={60} y={150} s={0.52} outfit={HIM} breathe={false} pose={{ head: -8 }} />
          <rect x={-260} y={-320} width={520} height={520} fill="#808080" opacity={grey} style={{ mixBlendMode: "saturation" }} />
        </Polaroid>
      </g>
      <rect width={W} height={H} fill="#c69c6d" opacity={0.2 * (1 - grey)} style={{ mixBlendMode: "multiply" }} />
    </g>
  );
};

// C8 "tình yêu của em bây giờ dành cho thứ trong tay anh có": all he holds is a small glowing heart; the wind takes it, fade out
const C8 = () => {
  const f = useCurrentFrame();
  const d = useVideoConfig().durationInFrames;
  const t = ease(f, 10, 22);
  const go = ease(f, 50, 130, 0, 1, Easing.in(Easing.quad));
  const hand: [number, number] = [540 + 1.35 * 150, GROUND - 1.35 * 330];
  const hx = hand[0] + go * 500 + Math.sin(f / 6) * 20 * go;
  const hy = hand[1] - 70 - go * 900;
  return (
    <g>
      <Img name="busstop" />
      <Grade c="#3d4f80" o={0.35} />
      <Turn x={540} t={t} from={<Man x={540} y={GROUND} s={1.35} outfit={HIM} back pose={{ nod: 0.3 }} />}
        to={<Man x={540} y={GROUND} s={1.35} outfit={HIM} pose={{ nod: 0.6 - go * 0.6, head: -go * 14, rA1: -80, rA2: -40 }} />} />
      {f > 22 && (
        <g>
          <circle cx={hx} cy={hy} r={90} fill="#ffd9e4" opacity={0.3} />
          <path transform={`translate(${hx},${hy}) scale(0.7) rotate(${go * 40})`} d={HeartP} fill="#ff4d7d" />
          <Sparkles x={hx} y={hy} r={70} n={5} />
        </g>
      )}
      <g opacity={1 - ease(f, 70, d - 20)}><Rain n={80} /></g>
      <rect width={W} height={H} fill="#000" opacity={ease(f, d - 40, d)} />
    </g>
  );
};

const SCENES: { C: React.FC; at: number; enter: Enter; zoom: [number, number] }[] = [
  { C: A1, at: 0, enter: "fade", zoom: [1.12, 1] }, // intro + Đáng lý anh nên yêu em hơn
  { C: A2, at: 3.55, enter: "fade", zoom: [1, 1.06] }, // Bé ơi sao anh bay hơn năm nghìn cây
  { C: A3, at: 6.15, enter: "whip", zoom: [1.04, 1] }, // để đừng nghe câu nói đó
  { C: A4, at: 7.6, enter: "cut", zoom: [1, 1.1] }, // người từng nhận lỗi thay cho em bao nỗi đau
  { C: A5, at: 11.4, enter: "fade", zoom: [1.05, 1] }, // anh là ai để vui lòng em
  { C: A6, at: 13.5, enter: "cut", zoom: [1, 1.06] }, // anh chỉ cần một người nào đó yêu em, không cần gì
  { C: A7, at: 16.75, enter: "flash", zoom: [1, 1.08] }, // nhớ anh như ta từng yêu ngay trước đây
  { C: A8, at: 19.5, enter: "fade", zoom: [1.05, 1] }, // tình yêu của em bây giờ dành cho thứ trong tay anh có
  { C: I1, at: 22.9, enter: "fade", zoom: [1, 1.08] }, // interlude
  { C: V1, at: 26.4, enter: "fade", zoom: [1.06, 1] }, // thời gian trong anh chỉ xoay quanh em
  { C: V2, at: 29.4, enter: "cut", zoom: [1, 1.08] }, // khi cơn mưa ngoài trời đầy giông em luôn có tay anh
  { C: V3, at: 32.6, enter: "fade", zoom: [1, 1.04] }, // đâu muốn thấy em phải chờ lâu nên anh phải đi nhanh
  { C: V4, at: 35.3, enter: "cut", zoom: [1.05, 1] }, // cũng chẳng thể khiến cho bầu trời kia xanh thêm
  { C: V5, at: 38.5, enter: "fade", zoom: [1, 1.08] }, // làm sao để ta bên nhau mà không thấy trái tim nặng nề
  { C: V6, at: 41.7, enter: "whip", zoom: [1.04, 1] }, // ta gặp vài giây thôi mà lại quên hết đi
  { C: V7, at: 44.55, enter: "cut", zoom: [1, 1.06] }, // em thì đâu quan tâm cảm xúc của anh là gì
  { C: V8, at: 47.2, enter: "flash", zoom: [1, 1.08] }, // làm như có mỗi anh làm sai
  { C: V9, at: 49.5, enter: "fade", zoom: [1, 1.15] }, // về điều… ố ồ
  { C: V10, at: 52.1, enter: "pop", zoom: [1.05, 1] }, // là do anh quá yêu thế nên em như này
  { C: V11, at: 55.8, enter: "cut", zoom: [1, 1.25] }, // đúng, anh phải nói câu này
  { C: C1, at: 60.1, enter: "flash", zoom: [1.08, 1] }, // Đáng lý anh nên yêu em hơn
  { C: C2, at: 62.15, enter: "whip", zoom: [1, 1.06] }, // bé biết em là sao anh bay hơn năm nghìn cây
  { C: C3, at: 65.0, enter: "cut", zoom: [1, 1.08] }, // để đừng nghe câu nói đó
  { C: C4, at: 66.2, enter: "cut", zoom: [1.05, 1] }, // người từng nhận lỗi thay cho em bao nỗi đau
  { C: C5, at: 70.0, enter: "whip", zoom: [1, 1.05] }, // anh là ai để vui lòng em
  { C: C6, at: 72.0, enter: "fade", zoom: [1, 1.08] }, // anh chỉ cần một người nào đó yêu em, không cần gì
  { C: C7, at: 75.5, enter: "flash", zoom: [1.06, 1] }, // nhớ anh như ta từng yêu ngay trước đây
  { C: C8, at: 78.1, enter: "fade", zoom: [1, 1.12] }, // tình yêu của em bây giờ dành cho thứ trong tay anh có
];

// camera bumps on every beat (decaying punch-in)
const usePunch = () => {
  const t = useCurrentFrame() / FPS;
  let last = -9;
  for (const b of BEATS3) { if (b <= t) last = b; else break; }
  return 1 + 0.012 * Math.exp(-(t - last) * 9);
};
const Punch: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ transform: `scale(${usePunch()})` }}>{children}</AbsoluteFill>
);

const Hook3: React.FC<{ end: number }> = ({ end }) => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Punch>
      {SCENES.map((s, i) => {
        const from = fr(s.at);
        const to = i + 1 < SCENES.length ? fr(SCENES[i + 1].at) + T : fr(END);
        return (
          <Sequence key={i} from={from} durationInFrames={to - from}>
            <AtCtx.Provider value={s.at}><SceneWrap enter={s.enter} zoom={s.zoom}><s.C /></SceneWrap></AtCtx.Provider>
          </Sequence>
        );
      })}
    </Punch>
    <SadGrade />
    <Polish />
    <Audio src={staticFile("song3.mp3")} trimBefore={fr(AUDIO_START)}
      volume={(f) => interpolate(f, [0, 6, fr(end) - 40, fr(end)], [0, 1, 1, 0], clamp)} />
    {end < END && <FadeOut end={end} />}
  </AbsoluteFill>
);

const MEMORIES: [number, number][] = [[16.75, 19.5], [29.4, 32.6]];
const SadGrade = () => {
  const t = useCurrentFrame() / FPS;
  const warm = Math.max(...MEMORIES.map(([a, b]) => interpolate(t, [a, a + 0.4, b - 0.3, b], [0, 1, 1, 0], clamp)));
  const k = 1 - warm * 0.85;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        <rect width={W} height={H} fill="#808080" opacity={0.38 * k} style={{ mixBlendMode: "saturation" }} />
        <rect width={W} height={H} fill="#6f86b8" opacity={0.22 * k} style={{ mixBlendMode: "multiply" }} />
        <rect width={W} height={120} fill="#000" />
        <rect y={H - 120} width={W} height={120} fill="#000" />
      </svg>
    </AbsoluteFill>
  );
};

const FadeOut: React.FC<{ end: number }> = ({ end }) => (
  <AbsoluteFill style={{ background: "#000", opacity: interpolate(useCurrentFrame(), [fr(end) - 30, fr(end)], [0, 1], clamp) }} />
);

export const Hook3Composition = () => (
  <>
    <Composition id="DangLyAnhNenYeuEmHon" component={Hook3} defaultProps={{ end: END }} durationInFrames={fr(END)} fps={FPS} width={W} height={H} />
    {/* the 40-second cut for TikTok */}
    <Composition id="DangLy40" component={Hook3} defaultProps={{ end: 40 }} durationInFrames={fr(40)} fps={FPS} width={W} height={H} />
  </>
);
