import React, { createContext, useContext } from "react";
import { AbsoluteFill, Audio, Composition, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Enter, SceneWrap } from "./Composition";
import { BEATS9 } from "./beats9";
import { ENV9 } from "./env9";
import { HeartP, Polish } from "./hook2";
import { clamp, ease, HAND, Rays, Title, useFonts } from "./hook6";
import { Bench, Defs, Heart, HER, HIM, Night, Rain, Spin } from "./hook7";
import { Clock, LampOn, Moon, Txt } from "./hook8";
import { Man, ManSide, Outfit, Woman, WomanSide } from "./rig";

// "Anh Đã Xứng Đáng Với Em Chưa?" — he didn't listen, she left; he grows up, keeps her letters, waits in the rain,
// searches to the end of the horizon, and finally holds the umbrella over her. Song 16.6s → 113.0s.
// Rules from feedback: one outfit each for the whole video, her always 0.95× his scale on the same ground line,
// and clean sets — a gradient plus one focal prop per scene, no clutter.
const FPS = 30;
const W = 1080;
const H = 1920;
const T = 12;
const START = 16.6;
const END = 113.0;
const fr = (t: number) => Math.round(t * FPS);
const A = (t: number) => t - START;

const AtCtx = createContext(0);
const useAbs = () => useContext(AtCtx) + useCurrentFrame();
const useLvl = () => ENV9[Math.min(ENV9.length - 1, useAbs())] ?? 0;

// ---------- cast: one look each, all video ----------
export const HE: Outfit = { ...HIM, jacket: "#3a4766", jacketShade: "#2c3752", shirt: "#f4f5fa", pants: "#2a3046", shoe: "#1e2232" };
export const SHE: Outfit = { ...HER, dress: "#f2d2c6", shoe: "#c98a9a" };
export const K = 0.95; // her scale relative to his
const Him: React.FC<{ x: number; y: number; s: number; pose?: object; back?: boolean; quiet?: boolean }> = ({ x, y, s, pose = {}, back, quiet }) => {
  const lvl = useLvl();
  return <Man x={x} y={y} s={s} outfit={HE} back={back} pose={pose} sing={!quiet && lvl > 0.08 ? lvl : undefined} />;
};
// she is drawn at K × the scene's scale s, standing on the same ground line
const She: React.FC<{ x: number; y: number; s: number; pose?: object; smile?: number; back?: boolean }> = ({ x, y, s, pose = {}, smile = 0.4, back }) =>
  <Woman x={x} y={y} s={s * K} outfit={SHE} back={back} pose={pose} smile={smile} />;
const heWalk = (step: number, s: number, x: number, y: number, dir: 1 | -1 = 1) => <ManSide x={x} y={y} s={s} dir={dir} step={step} outfit={HE} />;
const sheWalk = (step: number, s: number, x: number, y: number, dir: 1 | -1 = 1, hold?: React.ReactNode) => <WomanSide x={x} y={y} s={s * K} dir={dir} step={step} outfit={SHE} hold={hold} />;

// ---------- clean sets ----------
export const Bg: React.FC<{ top: string; bot: string }> = ({ top, bot }) => <Night top={top} bot={bot} />;
export const Floor: React.FC<{ y: number; c: string }> = ({ y, c }) => <g><rect y={y} width={W} height={H - y} fill={c} /><rect y={y} width={W} height={8} fill="#fff" opacity={0.1} /></g>;
// warm sepia + vignette marks a memory
export const Memory = () => <g><rect width={W} height={H} fill="#d8a070" opacity={0.22} /><rect width={W} height={H} fill="url(#vig9)" /></g>;
export const Defs9 = () => <defs><radialGradient id="vig9"><stop offset="0.55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.55} /></radialGradient></defs>;
export const Umb: React.FC<{ c?: string }> = ({ c = "#3a6fd8" }) => (
  <g><line x1={0} y1={30} x2={0} y2={-250} stroke="#3a3040" strokeWidth={8} /><path d="M-210,-240 Q0,-420 210,-240 Q158,-262 105,-240 Q52,-262 0,-240 Q-52,-262 -105,-240 Q-158,-262 -210,-240 Z" fill={c} /></g>
);
export const Tear: React.FC<{ x: number; y: number; s?: number; p?: number }> = ({ x, y, s = 1, p = 0 }) => {
  const f = useCurrentFrame();
  const t = ((f + p) % 36) / 36;
  return <ellipse cx={x} cy={y + t * 90 * s} rx={7 * s} ry={11 * s} fill="#bfe3ff" opacity={1 - t} />;
};
export const Window: React.FC<{ x: number; y: number; w: number; h: number; sky?: string }> = ({ x, y, w, h, sky = "#1a2346" }) => {
  const f = useCurrentFrame();
  return <g><rect x={x} y={y} width={w} height={h} fill={sky} />
    {Array.from({ length: 14 }).map((_, i) => { const yy = y + ((f * (3 + (i % 3)) + i * 97) % h); return <path key={i} d={`M${x + 20 + (i * 73) % (w - 40)},${yy} q-4,20 0,34`} stroke="#9fb4e0" strokeWidth={4} fill="none" opacity={0.6} />; })}
    <rect x={x} y={y} width={w} height={h} fill="none" stroke="#c9b8a8" strokeWidth={18} /><line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + h} stroke="#c9b8a8" strokeWidth={10} /></g>;
};
export const Envelope: React.FC<{ x: number; y: number; r?: number; s?: number; open?: number }> = ({ x, y, r = 0, s = 1, open = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}><rect x={-120} y={-80} width={240} height={160} rx={8} fill="#fff8ec" stroke="#d8c4a8" strokeWidth={4} />
    <path d={`M-120,-80 L0,${-80 + 90 * (1 - 2 * open)} L120,-80`} fill="#f4e6d0" stroke="#d8c4a8" strokeWidth={4} /><path transform="translate(0,20) scale(0.16)" d={HeartP} fill="#e8607a" /></g>
);
export const BusStop: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}><rect x={-260} y={-620} width={520} height={30} rx={8} fill="#4a5470" /><rect x={-250} y={-590} width={12} height={590} fill="#4a5470" /><rect x={238} y={-590} width={12} height={590} fill="#4a5470" />
    <rect x={-230} y={-560} width={460} height={380} fill="#9fb4e0" opacity={0.2} /><rect x={300} y={-700} width={14} height={700} fill="#4a5470" /><circle cx={307} cy={-720} r={40} fill="#3a6fd8" /><text x={307} y={-706} fontSize={40} textAnchor="middle" fill="#fff" fontFamily={HAND}>B</text></g>
);
export const BusV: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}><rect x={-340} y={-330} width={680} height={290} rx={30} fill="#e8eef8" /><rect x={-340} y={-160} width={680} height={24} fill="#3a6fd8" />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={-310 + i * 150} y={-300} width={130} height={110} rx={10} fill="#3a4a6a" />)}
    {[-220, 220].map((wx, i) => <g key={i}><circle cx={wx} cy={-40} r={50} fill="#2a2a34" /><circle cx={wx} cy={-40} r={20} fill="#999" /></g>)}</g>
);
// one big hand for close-ups; (x,y) is the wrist, rot points the fingers
export const BigHand: React.FC<{ x: number; y: number; rot: number; s?: number; sleeve?: string; skin?: string; curl?: number }> = ({ x, y, rot, s = 1, sleeve = "#3a4766", skin = "#f1d2b4", curl = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-80} y={0} width={160} height={900} fill={sleeve} /><rect x={-86} y={0} width={172} height={50} rx={14} fill={sleeve} />
    <ellipse cx={0} cy={-80} rx={88} ry={100} fill={skin} />
    {[-54, -18, 18, 54].map((fx, i) => <rect key={i} x={fx - 15} y={-250 + Math.abs(fx) * 0.6 + curl * 90} width={30} height={150 - curl * 80} rx={15} fill={skin} />)}
    <rect x={70} y={-150} width={30} height={110} rx={15} fill={skin} transform="rotate(35,85,-60)" />
  </g>
);
export const Leaves: React.FC<{ c: string; n?: number; snow?: boolean }> = ({ c, n = 18, snow }) => {
  const f = useCurrentFrame();
  return <g>{Array.from({ length: n }).map((_, i) => { const y = ((f * (3 + (i % 3)) + i * 151) % (H + 100)) - 50, x = (i * 197) % W + Math.sin(f / 15 + i) * 40;
    return snow ? <circle key={i} cx={x} cy={y} r={7} fill="#fff" opacity={0.9} /> : <ellipse key={i} cx={x} cy={y} rx={14} ry={8} fill={c} transform={`rotate(${f * 4 + i * 30},${x},${y})`} />; })}</g>;
};
export const Tree: React.FC<{ x: number; y: number; c: string; s?: number; bare?: boolean }> = ({ x, y, c, s = 1, bare }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}><path d="M-20,0 L-14,-300 L14,-300 L20,0 Z" fill="#6a4a3a" /><path d="M0,-220 L-90,-330 M0,-260 L80,-360" stroke="#6a4a3a" strokeWidth={14} />
    {!bare && <g><circle cx={0} cy={-400} r={150} fill={c} /><circle cx={-110} cy={-330} r={100} fill={c} /><circle cx={110} cy={-340} r={105} fill={c} /></g>}</g>
);

// ---------- scenes ----------
export const ST = 1.45; // standard two-shot scale
export const GY = 1880; // standard ground line
// 0 intro: rain on the window, the title
const S0 = () => {
  const f = useCurrentFrame();
  return <g><Bg top="#0e1430" bot="#2a3458" /><Window x={140} y={380} w={800} h={1100} /><Rain n={40} o={0.3} />
    <g opacity={ease(f, 15, 40)}><Title text="Anh Đã Xứng Đáng" y={1660} s={0.85} c="#f4f5fa" stroke="#3a4766" /><Title text="Với Em Chưa?" y={1790} s={0.85} c="#bfe3ff" stroke="#3a4766" /></g></g>;
};
// 1 "Có lẽ là anh vẫn chưa quên": alone by the rainy window, her photo in his hand
const S1 = () => {
  const f = useCurrentFrame();
  return <g><Bg top="#141a38" bot="#2e3658" /><Window x={540} y={300} w={460} h={760} /><Floor y={1500} c="#262a40" />
    <Him x={420} y={2180} s={2.0} pose={{ rA1: -40, rA2: -110, head: 10 + Math.sin(f / 20) * 2, rHold: <g transform="rotate(-8)"><rect x={-60} y={-90} width={120} height={140} fill="#fff" /><rect x={-50} y={-80} width={100} height={100} fill="#f2d2c6" /></g> }} /></g>;
};
// 2 "kể từ giây phút chúng ta chia ly" (memory): she steps out with her suitcase, the door closing
const S2 = () => {
  const f = useCurrentFrame();
  const close = ease(f, 40, 90);
  return <g><Bg top="#3a3046" bot="#5a4a58" /><Floor y={1640} c="#4a3c44" />
    <rect x={560} y={540} width={400} height={1100} fill="#1a1a2a" /><rect x={560} y={540} width={400} height={1100} fill="none" stroke="#8a6a5a" strokeWidth={20} />
    <g transform={`translate(${ease(f, 0, 60, 760, 900)},0)`}><She x={0} y={1640} s={1.1} back pose={{ rA1: -10, rHold: <rect x={-60} y={0} width={120} height={170} rx={16} fill="#8a5a5a" /> }} /></g>
    <rect x={560 + 400 * (1 - close)} y={540} width={400 * close} height={1100} fill="#7a5a4a" />
    <Him x={250} y={GY} s={ST} quiet pose={{ lA1: 30 * (1 - close), nod: close * 0.4 }} /><Memory /></g>;
};
// 3 "vì anh quá ngông chẳng nghe một lời em nói" (memory): she pleads, he turns away into his phone
const S3 = () => {
  const f = useCurrentFrame();
  return <g><Bg top="#3a3046" bot="#5a4a58" /><Floor y={1640} c="#4a3c44" />
    <She x={340} y={GY} s={ST} pose={{ rA1: -60 - Math.sin(f / 6) * 15, rA2: -40, lA1: 20, head: 6 }} smile={0} />
    <Him x={720} y={GY} s={ST} back quiet pose={{ lA1: 20 }} />
    {[0, 1, 2].map((i) => { const p = ease(f, i * 14, i * 14 + 8); return <g key={i} opacity={p * (f > i * 14 + 30 ? 0.35 : 1)} transform={`translate(${300 + i * 40},${620 - i * 150})`}><ellipse rx={150} ry={56} fill="#fff" /><Txt x={0} y={14} t={["Anh nghe em...", "Em buồn lắm", "Anh ơi..."][i]} s={40} anchor="middle" /></g>; })}
    <Memory /></g>;
};
// 4 "cứ mặc kệ rồi rời đi" (memory): he walks off, she is left standing in the street
const S4 = () => {
  const f = useCurrentFrame();
  return <g><Bg top="#2e2a44" bot="#58485e" /><Floor y={1700} c="#3e3448" /><LampOn x={260} y={1700} on={1} s={0.9} />
    <She x={300} y={1780} s={1.0} pose={{ rA1: -50, rA2: -20 }} smile={0} />
    {heWalk(f * 1.4, 1.0, 560 + f * 4.5, 1780)}<Memory /></g>;
};
// 5 "để lại niềm đau với em": she sits alone on a bench in the rain
const S5 = () => (
  <g><Bg top="#1a2040" bot="#3a4060" /><Floor y={1660} c="#2a2e44" /><Rain n={60} o={0.45} />
    <Bench x={540} y={1700} s={1.1} /><She x={540} y={1860} s={1.5} pose={{ nod: 0.6, lA1: 30, lA2: -100, rA1: -30, rA2: 100 }} smile={0} />
    <Tear x={515} y={1150} s={1.3} /><Tear x={570} y={1150} s={1.3} p={18} /></g>
);
// 6 "em xem mình như là thứ sai lầm nhất": their photo tears in two
const S6 = () => {
  const f = useCurrentFrame();
  const t = ease(f, 15, 45, 0, 1, Easing.out(Easing.cubic));
  return <g><Bg top="#1a1a2e" bot="#2e2a40" />
    {[-1, 1].map((sd) => <g key={sd} transform={`translate(${540 + sd * t * 120},${900 + t * 60}) rotate(${sd * t * 14})`}>
      <clipPath id={`tear${sd}`}><path d={sd < 0 ? "M-320,-400 L10,-400 L-20,-200 L20,0 L-10,200 L15,400 L-320,400 Z" : "M10,-400 L320,-400 L320,400 L15,400 L-10,200 L20,0 L-20,-200 Z"} /></clipPath>
      <g clipPath={`url(#tear${sd})`}><rect x={-300} y={-380} width={600} height={760} fill="#fff" /><rect x={-270} y={-350} width={540} height={560} fill="#f4c6a0" />
        <Man x={90} y={190} s={0.62} outfit={HE} pose={{ lA1: 40 }} /><Woman x={-90} y={190} s={0.62 * K} outfit={SHE} pose={{ rA1: -40 }} smile={1} /></g></g>)}</g>;
};
// 7 "giờ biết là đã quá muộn rồi": he runs to the stop — the bus is already pulling away
const S7 = () => {
  const f = useCurrentFrame();
  return <g><Bg top="#141a38" bot="#3a4468" /><Floor y={1700} c="#262a40" /><Rain n={50} o={0.35} /><BusStop x={300} y={1700} />
    <BusV x={ease(f, 0, 90, 700, 1500, Easing.in(Easing.quad))} y={1720} />
    {f < 40 ? heWalk(f * 3, 1.0, -100 + f * 12, 1780) : <Him x={380} y={1780} s={1.0} quiet pose={{ lA1: 60, lA2: 0, lean: -4 }} />}</g>;
};
// 8 "từng đêm vẫn mơ rằng mai này sẽ trọn đôi": he dreams of them together; the dream fades
const S8 = () => {
  const f = useCurrentFrame();
  const fade = ease(f, 70, 110);
  return <g><Bg top="#10142e" bot="#262c50" /><Moon x={540} y={420} r={110} />
    <g opacity={1 - fade}><circle cx={540} cy={1100} r={420} fill="url(#soft)" opacity={0.6} />
      <Him x={640} y={1500} s={1.0} quiet pose={{ lA1: 40 }} /><She x={440} y={1500} s={1.0} pose={{ rA1: -40 }} smile={1} /><Heart x={540} y={760} s={0.4} /></g>
    <rect x={140} y={1600} width={800} height={160} rx={30} fill="#3a4060" /><rect x={140} y={1560} width={220} height={80} rx={30} fill="#5a6488" />
    <path d="M300,1590 Q620,1540 940,1600 L940,1680 L300,1680 Z" fill="#4a5478" /><Txt x={300} y={1480} t="z z" s={60} c="#fff" /></g>;
};
// 9 "giờ đây tâm tư này": he works late at a desk lamp, determined to change
const S9 = () => {
  const f = useCurrentFrame();
  return <g><Bg top="#141830" bot="#2a2e4a" /><Floor y={1640} c="#262838" />
    <circle cx={760} cy={1100} r={360} fill="#ffe9a8" opacity={0.12} /><rect x={520} y={1300} width={500} height={24} fill="#8a6a5a" /><rect x={540} y={1324} width={18} height={316} fill="#6a4a3a" /><rect x={980} y={1324} width={18} height={316} fill="#6a4a3a" />
    <path d="M880,1300 L880,1120 L800,1060" stroke="#3a3a4a" strokeWidth={10} fill="none" /><path d="M740,1040 L860,1040 L820,1100 L780,1100 Z" fill="#ffd166" />
    <Him x={600} y={1660} s={1.2} pose={{ rA1: -70 + Math.sin(f / 4) * 8, rA2: -70, head: 12 }} />
    <Clock x={300} y={620} r={110} t={f / 10} /></g>;
};
// 10 "phải đợi lâu ở đằng sau đôi hàng mi": close-up, a tear held back
const S10 = () => (
  <g><Bg top="#1a2040" bot="#3a4468" /><Him x={540} y={4300} s={5.6} pose={{ head: -3 }} /><Tear x={430} y={900} s={2} /></g>
);
// 11 "ước sẽ luôn đặt em ở trên": (wish) he holds the umbrella over her, letting the rain fall on himself
const S11 = () => (
  <g><Bg top="#2a3460" bot="#6a6a98" /><Rain n={60} o={0.4} /><Floor y={1700} c="#3a4060" />
    <Him x={380} y={GY} s={ST} pose={{ rA1: -145, rA2: 10, rHold: <Umb c="#e8607a" />, head: 8 }} />
    <She x={690} y={GY} s={ST} pose={{ head: -10 }} smile={1} />
    <circle cx={540} cy={1200} r={500} fill="url(#soft)" opacity={0.25} /></g>
);
// 12 "những khi cần lâu ở bên": (wish) sunset bench, her head on his shoulder
const S12 = () => (
  <g><Bg top="#5a5a98" bot="#f6b78a" /><circle cx={540} cy={1300} r={180} fill="#ffcf7a" /><Floor y={1640} c="#6a5a78" />
    <Bench x={545} y={1700} s={1.1} /><Him x={620} y={1860} s={1.3} quiet pose={{ lA1: 40 }} /><She x={450} y={1860} s={1.3} pose={{ head: 18 }} smile={1} /></g>
);
// 13 "sẽ chẳng buông lời cay nghiệt khiến em khóc": (wish) close — he gently wipes her tears
const S13 = () => {
  const f = useCurrentFrame();
  return <g><Bg top="#3a3a6a" bot="#c9a0b8" />
    <She x={380} y={2700} s={2.4} pose={{ head: 8 }} smile={ease(f, 20, 50)} />
    <Him x={760} y={2700} s={2.4} quiet pose={{ lA1: 75 + Math.sin(f / 10) * 5, lA2: 40, head: 10 }} /></g>;
};
// 14 "anh vẫn giữ những dòng thư": a box of her letters, opened one by one
const S14 = () => {
  const f = useCurrentFrame();
  return <g><Bg top="#2a2438" bot="#4a3a48" />
    <rect x={190} y={1000} width={700} height={520} rx={20} fill="#a8703f" /><rect x={210} y={1020} width={660} height={480} rx={14} fill="#7a4a2a" />
    {[0, 1, 2, 3].map((i) => <Envelope key={i} x={330 + i * 140} y={1280 + (i % 2) * 40} r={(i % 2 ? 8 : -6)} s={0.9} />)}
    <g transform={`translate(0,${ease(f, 10, 40, 0, -420, Easing.out(Easing.cubic))})`}><Envelope x={540} y={1200} s={1.4} open={ease(f, 40, 60)} />
      <rect x={400} y={1100 - ease(f, 55, 80) * 220} width={280} height={300} fill="#fffaf0" opacity={ease(f, 50, 60)} /><Txt x={430} y={1160 - ease(f, 55, 80) * 220} t="Gửi anh," s={44} c="#5a3a3a" /></g>
    <BigHand x={980} y={1700} rot={-50} s={0.9} /></g>;
};
// 15 "ước mơ được đón về giữa trời mưa": waiting at the bus stop in the rain, umbrella ready
const S15 = () => (
  <g><Bg top="#141a38" bot="#3a4468" /><Floor y={1700} c="#262a40" /><Rain n={60} o={0.4} /><BusStop x={560} y={1700} s={1.1} />
    <Him x={560} y={1860} s={1.25} pose={{ rA1: -150, rA2: 10, rHold: <Umb /> }} /></g>
);
// 16 "chưa từng ngủ quên": 3 a.m., awake by the window, letters spread out
const S16 = () => {
  const f = useCurrentFrame();
  return <g><Bg top="#0e1230" bot="#1e2444" /><Window x={140} y={300} w={420} h={600} /><Clock x={820} y={520} r={110} t={3 + f / 60} />
    <Floor y={1640} c="#1e2034" /><Him x={540} y={2000} s={1.5} pose={{ rA1: -50, rA2: -100, head: 12, rHold: <Envelope x={0} y={-40} s={0.55} open={1} /> }} /></g>;
};
// 17 "nếu anh đã có đôi tay không còn như em đã thấy": his hands, now steady, hold out a small bouquet
const S17 = () => {
  const f = useCurrentFrame();
  const up = ease(f, 0, 30, 0, 1, Easing.out(Easing.cubic));
  return <g><Bg top="#3a3a6a" bot="#8a7aa8" /><circle cx={540} cy={900} r={420} fill="url(#soft)" opacity={0.35} />
    <g transform={`translate(0,${(1 - up) * 300})`}>
      <BigHand x={420} y={1500} rot={12} curl={0.6} /><BigHand x={660} y={1500} rot={-12} curl={0.6} />
      <g transform="translate(540,1180)">{[[-60, -90, "#e8607a"], [0, -130, "#fff"], [60, -90, "#f4a0b8"], [-30, -170, "#ffd6e0"], [40, -175, "#e8607a"]].map(([x, y, c], i) => <g key={i}><line x1={0} y1={120} x2={x as number} y2={y as number} stroke="#4f8a4a" strokeWidth={8} /><circle cx={x as number} cy={y as number} r={48} fill={c as string} /><circle cx={x as number} cy={y as number} r={18} fill="#ffd166" opacity={0.6} /></g>)}
        <path d="M-90,60 L90,60 L40,200 L-40,200 Z" fill="#f4e6d0" /></g></g></g>;
};
// 18 "thì liệu em có muốn được nắm bàn tay": his hand reaches out toward her, far down the road
const S18 = () => {
  const f = useCurrentFrame();
  const r = ease(f, 0, 40);
  return <g><Bg top="#2a3460" bot="#c9a0b8" /><Floor y={1300} c="#4a4a70" /><path d="M440,1300 L640,1300 L1080,1920 L0,1920 Z" fill="#5a5a80" />
    <She x={540} y={1340} s={0.32} pose={{ head: -6 }} />
    <BigHand x={620 + (1 - r) * 200} y={1950} rot={-20 + r * 10} s={1.3} curl={0} /></g>;
};
// 19 chorus "dù cho thế giới…": tiny him, walking a long road to the horizon in the rain
const S19 = () => {
  const f = useCurrentFrame();
  return <g><Bg top="#1a2244" bot="#5a5a88" /><Rain n={50} o={0.3} /><Floor y={1150} c="#3a3e5e" /><path d="M520,1150 L560,1150 L900,1920 L180,1920 Z" fill="#4a4e70" />
    {Array.from({ length: 6 }).map((_, i) => { const p = ((f / 40 + i / 6) % 1); return <rect key={i} x={538 - p * 8} y={1160 + p * p * 760} width={4 + p * 16} height={8 + p * 40} fill="#fff" opacity={0.5} />; })}
    <Man x={560} y={1500} s={0.38} outfit={HE} back pose={{ lLift: Math.max(0, Math.sin(f / 6)), rLift: Math.max(0, -Math.sin(f / 6)) }} /></g>;
};
// 20 "làm cho trái tim anh xa rời": split — him in the rain here, her in the sun far away
const S20 = () => {
  const f = useCurrentFrame();
  const s = ease(f, 0, 14);
  return <g><clipPath id="s9L"><rect width={540 * s} height={H} /></clipPath><clipPath id="s9R"><rect x={1080 - 540 * s} width={540 * s} height={H} /></clipPath><rect width={W} height={H} fill="#000" />
    <g clipPath="url(#s9L)"><Bg top="#141a38" bot="#3a4468" /><Rain n={30} o={0.4} /><Floor y={1640} c="#262a40" /><Him x={270} y={1900} s={1.3} pose={{ nod: 0.3, head: 10 }} /></g>
    <g clipPath="url(#s9R)"><Bg top="#7aa8e0" bot="#ffe0c0" /><circle cx={900} cy={500} r={90} fill="#ffd27a" /><Floor y={1640} c="#c9b0a0" /><She x={810} y={1900} s={1.3} pose={{ head: -10 }} smile={0.4} /></g>
    <rect x={536} width={8} height={H} fill="#fff" opacity={s} /></g>;
};
// 21 "anh vẫn sẽ đi tìm kiếm em": he runs through the rain, umbrella in hand
const S21 = () => {
  const f = useCurrentFrame();
  return <g><Bg top="#141a38" bot="#3a4468" /><Rain n={70} o={0.45} /><Floor y={1700} c="#262a40" />
    <g transform={`translate(${-(f * 18) % 600},0)`}>{[0, 1, 2, 3].map((i) => <LampOn key={i} x={i * 600 + 200} y={1700} on={1} s={0.9} />)}</g>
    {heWalk(f * 3.2, 1.25, 540, 1860)}</g>;
};
// 22 "dù là cuối chân trời": the cliff at the end of the world, sun on the sea
const S22 = () => (
  <g><Bg top="#3a4a88" bot="#f6b78a" /><circle cx={540} cy={1150} r={150} fill="#ffd27a" /><Rays x={540} y={1150} c="#fff1c2" o={0.35} />
    <rect y={1150} width={W} height={770} fill="#4a6aa8" />{Array.from({ length: 8 }).map((_, i) => <rect key={i} x={540 - 120 + i * 12} y={1170 + i * 30} width={240 - i * 24} height={8} fill="#ffe9a8" opacity={0.7 - i * 0.07} />)}
    <path d="M0,1500 L620,1460 Q700,1500 680,1920 L0,1920 Z" fill="#3a3458" /><Him x={540} y={1490} s={0.7} back quiet pose={{ rA1: -150, rA2: 20 }} /></g>
);
// 23 "vì anh vẫn mong đợi một ngày nào đó": crossing the bridge at night, still searching
const S23 = () => {
  const f = useCurrentFrame();
  return <g><Bg top="#0e1230" bot="#2a3458" /><Moon x={800} y={420} r={100} /><rect y={1450} width={W} height={470} fill="#1a2346" />
    <rect y={1380} width={W} height={30} fill="#4a5470" />{Array.from({ length: 12 }).map((_, i) => <rect key={i} x={i * 96} y={1280} width={10} height={100} fill="#4a5470" />)}<rect y={1280} width={W} height={10} fill="#4a5470" />
    {heWalk(f * 1.5, 0.75, 200 + f * 4, 1390)}</g>;
};
// 24 "sẽ lại được ở bên đời": (wish) walking side by side under one umbrella
const S24 = () => {
  const f = useCurrentFrame();
  return <g><Bg top="#4a5a98" bot="#e0b8c8" /><Rain n={30} o={0.25} /><Floor y={1700} c="#6a6a90" />
    <g transform={`translate(${-60 + f * 2.5},0)`}>{heWalk(f * 1.3 + 3, 1.25, 560, 1880)}{sheWalk(f * 1.3, 1.25, 400, 1880, 1, <Umb c="#e8607a" />)}</g></g>;
};
// 25 "dù cho mai sau bao đời": the same bench through four seasons; he keeps waiting
const S25 = () => {
  const f = useCurrentFrame();
  const q = Math.min(3, Math.floor(f / 50));
  const tree = ["#f4b6c8", "#6abf5a", "#e88a3a", "#fff"][q];
  return <g><Bg top={["#8ab0e0", "#6aa8e8", "#c08a6a", "#8a98b8"][q]} bot={["#ffe0ec", "#e8f6ff", "#f6d0a0", "#e8eef8"][q]} />
    <Floor y={1640} c={["#9ad27a", "#7cc35e", "#c9a06a", "#f4f6fa"][q]} /><Tree x={820} y={1660} c={tree} s={1.2} bare={q === 3} />
    <Leaves c={["#ffb3c6", "#7cc35e", "#e88a3a", "#fff"][q]} snow={q === 3} />
    <Bench x={420} y={1700} s={1.1} /><Him x={420} y={1860} s={1.3} quiet pose={{ lA1: 20, rA1: -20, head: 8 }} />
    <Txt x={540} y={360} t={["Xuân", "Hạ", "Thu", "Đông"][q]} s={90} c="#fff" anchor="middle" /></g>;
};
// 26 "cùng cơn mưa đang rơi": across the rainy street, under a lamp — it's her
const S26 = () => {
  const f = useCurrentFrame();
  const see = ease(f, 20, 50);
  return <g><Bg top="#10162e" bot="#2e3858" /><Rain n={80} o={0.5} /><Floor y={1500} c="#1e2238" />
    {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={i * 200 + 20} y={1580} width={120} height={22} fill="#fff" opacity={0.35} />)}
    <LampOn x={760} y={1500} on={1} s={0.8} /><She x={820} y={1500} s={0.75} pose={{ head: -6 }} />
    <Him x={260} y={2000} s={1.6} back pose={{ rA1: -150, rA2: 10, rHold: <Umb />, head: -see * 10 }} /></g>;
};
// 27 "với tất cả tình yêu ở đây": he crosses and holds the umbrella over her
const S27 = () => {
  const f = useCurrentFrame();
  const g = ease(f, 0, 40);
  return <g><Bg top="#1a2244" bot="#4a4a78" /><Rain n={70} o={0.45 * (1 - g * 0.3)} /><Floor y={1700} c="#2a2e48" />
    <Him x={380} y={GY} s={ST} pose={{ rA1: -145, rA2: 10, rHold: <Umb />, head: 8 }} />
    <She x={690} y={GY} s={ST} pose={{ head: -12 }} smile={g * 0.6} /></g>;
};
// 28 "anh đã xứng với em…": close — she looks up into his eyes
const S28 = () => {
  const f = useCurrentFrame();
  return <g><Bg top="#2a3466" bot="#8a7aa8" /><Rain n={40} o={0.3} />
    <She x={390} y={2700} s={2.4} pose={{ head: -14 }} smile={ease(f, 20, 60)} /><Him x={720} y={2680} s={2.45} pose={{ head: 10 }} />
    <circle cx={540} cy={1000} r={360} fill="url(#soft)" opacity={0.3} /></g>;
};
// 29 "hãy chờ": the rain stops, light breaks through — she smiles; the title asks the question
const S29 = () => {
  const f = useCurrentFrame();
  const clear = ease(f, 0, 40);
  const t = ease(f, 25, 45, 0, 1, Easing.out(Easing.back(1.5)));
  return <g><Bg top="#3a4a88" bot="#ffd6c0" /><g opacity={1 - clear}><Rain n={60} o={0.4} /></g><Rays x={540} y={700} c="#fff1c2" o={0.4 * clear} /><Floor y={1700} c="#7a6a90" />
    <Spin x={400} t={ease(f, 10, 40)} front={<She x={400} y={GY} s={ST} pose={{ rA1: -60 }} smile={1} />} back={<She x={400} y={GY} s={ST} back pose={{ rA1: -60 }} />} />
    <Him x={680} y={GY} s={ST} quiet pose={{ lA1: 60, rA1: -150, rA2: 10, rHold: <Umb /> }} />
    <g transform={`translate(540,0) scale(${t}) translate(-540,0)`} opacity={t}><Title text="Anh Đã Xứng Đáng" y={330} s={0.85} c="#fff" stroke="#3a4766" /><Title text="Với Em Chưa?" y={460} s={0.85} c="#ffe0ec" stroke="#3a4766" /></g></g>;
};

// cut times are song seconds, on the sung phrase starts
const CUTS: [React.FC, number, Enter][] = [
  [S0, 16.6, "fade"], [S1, 19.6, "fade"], [S2, 23.6, "fade"], [S3, 27.1, "cut"], [S4, 31.0, "slide"], [S5, 35.0, "fade"], [S6, 38.5, "zoom"],
  [S7, 42.6, "whip"], [S8, 45.3, "fade"], [S9, 49.7, "fade"], [S10, 53.2, "zoom"], [S11, 55.9, "flash"], [S12, 58.0, "fade"], [S13, 60.3, "zoom"],
  [S14, 64.7, "fade"], [S15, 67.6, "slide"], [S16, 70.3, "cut"], [S17, 71.5, "zoom"], [S18, 75.2, "fade"],
  [S19, 78.8, "flash"], [S20, 82.2, "cut"], [S21, 84.3, "whip"], [S22, 86.4, "zoom"], [S23, 88.4, "slide"], [S24, 91.5, "fade"], [S25, 94.1, "fade"],
  [S26, 100.4, "flash"], [S27, 103.7, "zoom"], [S28, 107.1, "fade"], [S29, 109.8, "pop"],
];
const SCENES = CUTS.map(([C, at, enter], i) => ({ C, at: A(at), enter, zoom: (i % 2 ? [1, 1.05] : [1.05, 1]) as [number, number] }));

// gentle beat breathing — this is a ballad
const usePunch = () => {
  const t = useCurrentFrame() / FPS;
  let last = -9;
  for (const b of BEATS9) { if (b <= t) last = b; else break; }
  return 1 + (t > A(78.8) ? 0.01 : 0.004) * Math.exp(-(t - last) * 9);
};

const Hook9: React.FC = () => {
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
                <SceneWrap enter={s.enter} zoom={s.zoom}><Defs /><Defs9 /><s.C /></SceneWrap>
              </AtCtx.Provider>
            </Sequence>
          );
        })}
      </AbsoluteFill>
      <Polish />
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [fr(A(END)) - 30, fr(A(END))], [0, 1], clamp) }} />
      <Audio src={staticFile("song9.mp3")} trimBefore={fr(START)}
        volume={(v) => interpolate(v, [0, 15, fr(A(END)) - 45, fr(A(END))], [0, 1, 1, 0], clamp)} />
    </AbsoluteFill>
  );
};

export const Hook9Composition = () => (
  <Composition id="AnhDaXungDangVoiEmChua" component={Hook9} durationInFrames={fr(A(END))} fps={FPS} width={W} height={H} />
);
