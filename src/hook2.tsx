import React from "react";
import { AbsoluteFill, Audio, Composition, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Enter, Hearts, SceneWrap } from "./Composition";
import { BEATS2 } from "./beats2";
import { Man, ManSide, Outfit, Turn, Woman, WomanSide, usePose } from "./rig";

// "Người Im Lặng Gặp Người Hay Nói" — hook + verse + first chorus. Line onsets from ASR, snapped to beats (~108 BPM).
const FPS = 30;
const W = 1080;
const H = 1920;
const T = 12;
const AUDIO_START = 15.8; // 2.2s lead-in before the drop at 17.98
const END = 74.5; // ends right before the rap ("Gọi là anh yêu đi" at 90.36)
const DROP = 2.18;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const fr = (t: number) => Math.round(t * FPS);

// shortcut: placeholder jacket colours; swap once the user sends a screenshot of the MV jacket.
const HIM: Outfit = { jacket: "#2b2d38", jacketShade: "#1a1b23", shirt: "#f3f1ec", pants: "#3a4058" };
const HER: Outfit = { dress: "#e0475b", hairF: "#5a2e1c", hairFHi: "#7d4329" };

// ---------- illustrated backgrounds ----------
const Img: React.FC<{ name: string; blur?: number }> = ({ name, blur = 0 }) => (
  <image href={staticFile(`bg2/${name}.jpg`)} width={W * 1.07} height={H * 1.07} preserveAspectRatio="xMidYMid slice"
    style={blur ? { filter: `blur(${blur}px)` } : undefined} />
);
const City = () => <Img name="city" />;
const Boutique = () => <Img name="boutique" />;
const Dream: React.FC<{ warm?: boolean; img?: string }> = ({ warm, img }) => <Img name={img ?? (warm ? "clouds" : "castle")} />;
const Beach: React.FC<{ sunset?: boolean }> = ({ sunset }) => <Img name={sunset ? "sunset" : "beach"} />;

// ---------- props ----------
export const Bag = () => (
  <g transform="translate(0,20)">
    <path d="M-34,0 Q0,-60 34,0" fill="none" stroke="#e6c15a" strokeWidth={5} />
    <rect x={-46} y={0} width={92} height={70} rx={10} fill="#16161c" />
    <path d="M-46,24 L46,24 M-46,48 L46,48 M-20,0 L-20,70 M10,0 L10,70" stroke="#2c2c36" strokeWidth={3} />
    <circle cx={0} cy={22} r={9} fill="#e6c15a" />
  </g>
);

export const Sparkles: React.FC<{ x: number; y: number; r?: number; n?: number; color?: string }> = ({ x, y, r = 120, n = 6, color = "#fff6c2" }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const a = (i / n) * Math.PI * 2 + f / 30;
        const k = 0.6 + 0.4 * Math.sin(f / 5 + i * 2);
        return (
          <path key={i} transform={`translate(${x + Math.cos(a) * r},${y + Math.sin(a) * r}) scale(${k})`}
            d="M0,-22 L5,-5 L22,0 L5,5 L0,22 L-5,5 L-22,0 L-5,-5 Z" fill={color} />
        );
      })}
    </g>
  );
};

export const Confetti: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame() - at;
  if (f < 0) return null;
  const cols = ["#ff5d8f", "#ffd166", "#06d6a0", "#8ecae6", "#fff"];
  return (
    <g>
      {Array.from({ length: 60 }).map((_, i) => {
        const a = (i * 137.5 * Math.PI) / 180;
        const v = 18 + (i % 7) * 4;
        const x = 540 + Math.cos(a) * v * f;
        const y = 900 + Math.sin(a) * v * f * 0.8 + 0.9 * f * f;
        return <rect key={i} x={x} y={y} width={16} height={26} fill={cols[i % 5]} transform={`rotate(${f * 12 + i * 20},${x},${y})`}
          opacity={interpolate(f, [30, 60], [1, 0], clamp)} />;
      })}
    </g>
  );
};

export const Gift: React.FC<{ c: string; r: string; s?: number }> = ({ c, r, s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-50} y={-40} width={100} height={80} rx={8} fill={c} />
    <rect x={-56} y={-56} width={112} height={24} rx={6} fill={c} />
    <rect x={-8} y={-56} width={16} height={96} fill={r} />
    <path d="M0,-56 C-30,-90 -50,-60 0,-56 C50,-60 30,-90 0,-56 Z" fill={r} />
  </g>
);

// ---------- scenes ----------
// 1. lead-in: she walks alone under a little rain cloud; he follows with flowers.
// On the drop ("Anh muốn thấy em cười") she turns around, the cloud bursts into confetti and sunshine, she smiles.
const Cloud: React.FC<{ burst: number }> = ({ burst }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={1 - burst} transform={`scale(${1 + burst * 0.6})`}>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const y = ((f * 9 + i * 23) % 120) + 50;
        return <line key={i} x1={-60 + i * 24} y1={y} x2={-66 + i * 24} y2={y + 26} stroke="#8ecae6" strokeWidth={5} strokeLinecap="round" />;
      })}
      <circle cx={-50} cy={0} r={46} fill="#9aa3b5" /><circle cx={10} cy={-24} r={58} fill="#9aa3b5" /><circle cx={66} cy={4} r={42} fill="#9aa3b5" />
      <rect x={-96} y={0} width={204} height={44} rx={22} fill="#9aa3b5" />
    </g>
  );
};
export const Bouquet = () => (
  <g transform="translate(0,10)">
    <path d="M-12,0 L12,0 L4,70 L-4,70 Z" fill="#7bbf6a" />
    {[[-26, -20, "#ff5d8f"], [0, -36, "#ffd166"], [26, -20, "#ff8fab"], [-12, -4, "#fff"], [14, -4, "#e0475b"]].map(([x, y, c], i) => (
      <circle key={i} cx={x as number} cy={y as number} r={20} fill={c as string} />
    ))}
  </g>
);
const S1 = () => {
  const f = useCurrentFrame();
  const drop = fr(DROP);
  const burst = interpolate(f, [drop, drop + 10], [0, 1], clamp);
  const sun = interpolate(f, [drop, drop + 14], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  const herX = interpolate(f, [0, drop - 6], [-80, 400], clamp);
  const himX = interpolate(f, [16, drop - 6], [1260, 700], clamp);
  const her = { rA1: -30, rA2: -60, lA1: 30, lA2: 60, head: -6 };
  return (
    <g>
      <City />
      <rect width={W} height={H} fill="#5b6680" opacity={0.35 * (1 - burst)} />
      <g transform={`translate(780,520) scale(${sun})`}>
        {[...Array(12)].map((_, i) => <rect key={i} x={-8} y={-200} width={16} height={60} rx={8} fill="#ffd166" transform={`rotate(${i * 30 + f * 2})`} />)}
        <circle r={110} fill="#ffd166" />
      </g>
      {f >= drop && <Hearts n={8} />}
      <Turn x={herX} t={interpolate(f, [drop - 6, drop + 4], [0, 1], clamp)}
        from={<WomanSide x={herX} y={1560} s={1.2} outfit={HER} step={f < drop - 6 ? f : undefined} />}
        to={<Woman x={herX} y={1560} s={1.2} outfit={HER} smile={interpolate(f, [drop, drop + 8], [-0.4, 1], clamp)} pose={her} wind={1.2} />} />
      <g transform={`translate(${herX},${1560 - 1.2 * 700})`}><Cloud burst={burst} /></g>
      <Turn x={himX} t={interpolate(f, [drop - 4, drop + 6], [0, 1], clamp)}
        from={<ManSide x={himX} y={1560} s={1.25} outfit={HIM} dir={-1} step={f < drop - 6 ? f : undefined} />}
        to={<Man x={himX} y={1560} s={1.25} outfit={HIM} pose={{ head: 10, lA1: 70, lA2: -40, rHold: undefined }} />} />
      {f >= drop + 2 && <g transform={`translate(${himX - 286},${1147})`}><Bouquet /></g>}
      {f >= drop && <Sparkles x={herX} y={860} r={150} />}
      <Confetti at={drop} />
      {f >= drop && <rect width={W} height={H} fill="#fff" opacity={interpolate(f, [drop, drop + 8], [0.8, 0], clamp)} />}
    </g>
  );
};

// 2. "túi Chanel trên người": she twirls in the boutique holding a quilted bag
const S2 = () => {
  const f = useCurrentFrame();
  const her = { rA1: -40, rA2: -30, lA1: 30, rHold: <Bag /> };
  const t1 = interpolate(f, [6, 18], [0, 1], clamp);
  const t2 = interpolate(f, [18, 30], [0, 1], clamp);
  const front = <Woman x={540} y={1580} s={1.4} outfit={HER} smile={1} pose={her} wind={1.6} />;
  const back = <Woman x={540} y={1580} s={1.4} outfit={HER} back pose={her} wind={1.6} />;
  return (
    <g>
      <Boutique />
      {f < 18 ? <Turn x={540} t={t1} from={front} to={back} /> : <Turn x={540} t={t2} from={back} to={front} />}
      <Sparkles x={540} y={1150} r={260} n={8} />
    </g>
  );
};

// 3. "Tay toàn là Tiffany": wrist full of bracelets, a robin-egg blue box pops open
const S3 = () => {
  const f = useCurrentFrame();
  const lid = interpolate(f, [10, 22], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  return (
    <g>
      <Img name="jewelry" blur={4} />
      <rect width={W} height={H} fill="#fde2ea" opacity={0.25} />
      {/* wrist */}
      <path d="M-60,700 L700,760 Q760,770 760,830 L760,930 Q760,990 700,995 L-60,1040 Z" fill="#efcfae" />
      {[180, 250, 320].map((x, i) => (
        <rect key={x} x={x} y={700 + i * 5} width={38} height={330} rx={19} fill="none" stroke={i % 2 ? "#e6c15a" : "#d9dde6"} strokeWidth={16} />
      ))}
      <ellipse cx={820} cy={870} rx={110} ry={95} fill="#efcfae" />
      {/* box */}
      <g transform="translate(540,1420)">
        {[...Array(10)].map((_, i) => (
          <rect key={i} x={-6} y={-520} width={12} height={360} fill="#fff6c2" opacity={lid * 0.5}
            transform={`rotate(${-60 + i * 13})`} />
        ))}
        <rect x={-170} y={-150} width={340} height={260} rx={16} fill="#81d8d0" />
        <rect x={-20} y={-150} width={40} height={260} fill="#fff" />
        <g transform={`translate(0,${-150 - lid * 160}) rotate(${-lid * 18})`}>
          <rect x={-185} y={-60} width={370} height={70} rx={14} fill="#8fe0d8" />
          <rect x={-20} y={-60} width={40} height={70} fill="#fff" />
          <path d="M0,-60 C-60,-130 -100,-70 0,-60 C100,-70 60,-130 0,-60 Z" fill="#fff" />
        </g>
        {lid > 0.5 && <circle cx={0} cy={-170} r={40} fill="none" stroke="#fff" strokeWidth={10} />}
      </g>
      <Sparkles x={540} y={1230} r={220} n={8} />
    </g>
  );
};

// 4. "nói đi bất cứ gì, babe": he opens his arms, her wishes pop up around her
const WISH = ["🚗", "💐", "💍", "✈️", "🏰", "🧸"];
const S4 = () => {
  const f = useCurrentFrame();
  const him = usePose([[0, {}], [12, { lA1: 70, lA2: -10, rA1: -70, rA2: 10, head: 6 }]]);
  return (
    <g>
      <City />
      <Woman x={380} y={1560} s={1.15} outfit={HER} smile={0.8} pose={{ rA1: -150, rA2: -10, head: -8 }} />
      <Man x={720} y={1560} s={1.25} outfit={HIM} pose={him} />
      {WISH.map((w, i) => {
        const at = 8 + i * 8;
        const k = interpolate(f, [at, at + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.back(3)) });
        const a = -Math.PI * (0.12 + i * 0.152);
        const x = 500 + Math.cos(a) * 340;
        const y = 760 + Math.sin(a) * 300;
        return (
          <g key={i} transform={`translate(${x},${y}) scale(${k})`}>
            <circle r={78} fill="#fff" opacity={0.95} />
            <text y={30} fontSize={84} textAnchor="middle">{w}</text>
          </g>
        );
      })}
    </g>
  );
};

// 5. "Anh đều có thể đem tặng em đó": gifts rain down, she throws her arms up
const S5 = () => {
  const f = useCurrentFrame();
  const cols = [["#ff5d8f", "#ffd166"], ["#8ecae6", "#fff"], ["#06d6a0", "#ff5d8f"], ["#ffd166", "#e0475b"], ["#c3b1e1", "#fff"]];
  return (
    <g>
      <Img name="gifts" />
      {Array.from({ length: 16 }).map((_, i) => {
        const x = 80 + ((i * 263) % 920);
        const y = -150 + (f - i * 3) * (26 + (i % 4) * 4);
        const land = Math.min(y, 1450 + (i % 3) * 40);
        return (
          <g key={i} transform={`translate(${x},${land}) rotate(${land < 1440 ? f * (6 + i) : (i % 2 ? 8 : -6)})`}>
            <Gift c={cols[i % 5][0]} r={cols[i % 5][1]} s={0.8 + (i % 3) * 0.3} />
          </g>
        );
      })}
      <Woman x={420} y={1560} s={1.2} outfit={HER} smile={1} wind={1.4}
        pose={{ rA1: -155, rA2: -10, lA1: 155, lA2: 10, bob: -Math.abs(Math.sin(f / 5)) * 18 }} />
      <Man x={720} y={1560} s={1.25} outfit={HIM} pose={{ lA1: 40, lA2: -80, head: 8 }} />
    </g>
  );
};

// 6. "Đem điều em mộng mơ bình phương nó": her dream bubble squares itself (x²) and doubles
const Castle = () => (
  <g>
    <rect x={-120} y={-100} width={240} height={160} fill="#fff4f8" />
    {[-120, 60].map((x) => <rect key={x} x={x} y={-180} width={60} height={240} fill="#ffd1dc" />)}
    {[-120, 60].map((x) => <path key={x} d={`M${x - 10},-180 L${x + 30},-250 L${x + 70},-180 Z`} fill="#ff8fab" />)}
    <path d="M-30,60 L-30,0 A30,30 0 0 1 30,0 L30,60 Z" fill="#c3b1e1" />
  </g>
);
const S6 = () => {
  const f = useCurrentFrame();
  const sq = interpolate(f, [26, 40], [1, 1.6], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  const two = interpolate(f, [30, 40], [0, 1], clamp);
  const pop = interpolate(f, [18, 26], [0, 1], { ...clamp, easing: Easing.out(Easing.back(3)) });
  return (
    <g>
      <Dream />
      <Woman x={540} y={1640} s={1.1} outfit={HER} smile={0.8} pose={{ head: -10, rA1: -20, rA2: -80 }} />
      {[0, 1, 2].map((i) => <circle key={i} cx={600 + i * 30} cy={1000 - i * 70} r={14 + i * 8} fill="#fff" />)}
      <g transform={`translate(540,560) scale(${sq})`}>
        <ellipse rx={300} ry={230} fill="#fff" />
        <g transform={`translate(${-two * 110},40) scale(${1 - two * 0.35})`}><Castle /></g>
        <g transform={`translate(110,40) scale(0.65)`} opacity={two}><Castle /></g>
      </g>
      <text x={860} y={420} fontSize={150} fontWeight={900} fill="#ff5d8f" fontFamily="Inter" textAnchor="middle"
        transform={`translate(860,370) scale(${pop}) translate(-860,-370)`} stroke="#fff" strokeWidth={8} paintOrder="stroke">x²</text>
    </g>
  );
};

// 7. "Nhưng tình yêu thì cứ để nó thế này đi": the gifts vanish in a puff, just the two of them holding hands
const S7 = () => {
  const f = useCurrentFrame();
  const poof = interpolate(f, [4, 16], [0, 1], clamp);
  return (
    <g>
      <Dream warm />
      {[160, 330, 760, 930].map((x, i) => (
        <g key={x} transform={`translate(${x},${1500 - (i % 2) * 30})`}>
          <g opacity={1 - poof} transform={`scale(${1 - poof * 0.5})`}><Gift c="#ff5d8f" r="#ffd166" s={0.9} /></g>
          {poof > 0 && poof < 1 && [0, 1, 2, 3].map((j) => (
            <circle key={j} cx={Math.cos(j * 1.6) * poof * 80} cy={Math.sin(j * 1.6) * poof * 60 - 20} r={36 * (1 - poof) + 10} fill="#fff" opacity={1 - poof} />
          ))}
        </g>
      ))}
      <Woman x={455} y={1600} s={1.2} outfit={HER} smile={0.9} wind={0.8} pose={{ rA1: -10, rA2: -6, head: 12, lean: 2 }} />
      <Man x={615} y={1600} s={1.25} outfit={HIM} pose={{ lA1: 10, lA2: 4, head: -8 }} />
      <Hearts n={5} />
    </g>
  );
};

// 8. "Tim anh không thể lớn hơn được": the heart on his chest swells on every beat until it fills the frame
const BEATS = [17.9, 18.46, 19.04, 19.59, 20.13];
const S8 = () => {
  const f = useCurrentFrame();
  const t = (f / FPS) + 17.9;
  let k = 1;
  BEATS.forEach((b, i) => { const d = t - b; if (d >= 0) k += (0.35 + i * 0.25) * Math.min(1, d * 6) - 0.12 * Math.max(0, Math.min(1, (d - 0.15) * 6)); });
  const d = useVideoConfig().durationInFrames;
  const grow = interpolate(f, [d - 22, d], [1, 9], { ...clamp, easing: Easing.in(Easing.cubic) });
  return (
    <g>
      <Dream warm />
      <Woman x={420} y={1600} s={1.2} outfit={HER} smile={1} pose={{ head: 10, rA1: -40, rA2: -70 }} />
      <Man x={640} y={1600} s={1.3} outfit={HIM} pose={{ head: -4, lA1: 30, lA2: -90, rA1: -30, rA2: 90 }} />
      <path transform={`translate(640,1070) scale(${k * grow * 0.55})`}
        d="M0,60 C-80,10 -90,-50 -48,-64 C-20,-72 -4,-52 0,-40 C4,-52 20,-72 48,-64 C90,-50 80,10 0,60 Z" fill="#ff3d6e" />
    </g>
  );
};

// ================= verse: "Nhớ ngày xưa…" =================
export const Polaroid: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <g>
    <rect x={-300} y={-360} width={600} height={720} fill="#fffdf6" />
    <rect x={-260} y={-320} width={520} height={520} fill="#ffe8d6" />
    <g clipPath="url(#pol)">{children}</g>
    <defs><clipPath id="pol"><rect x={-260} y={-320} width={520} height={520} /></clipPath></defs>
  </g>
);
// V1 "Nhớ ngày xưa từng mong… tình yêu chóng vánh": an old polaroid drops in, a stopwatch spins fast
const V1 = () => {
  const f = useCurrentFrame();
  const drop = interpolate(f, [0, 14], [-900, 0], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
  return (
    <g>
      <Img name="vintage" blur={3} />
      <g transform={`translate(540,${860 + drop}) rotate(-6)`}>
        <Polaroid>
          <rect x={-260} y={-320} width={520} height={520} fill="#8ecae6" />
          <rect x={-260} y={60} width={520} height={140} fill="#f6dfb0" />
          <Woman x={-80} y={150} s={0.5} outfit={HER} smile={0.6} />
          <Man x={80} y={150} s={0.52} outfit={HIM} breathe={false} pose={{ head: -6 }} />
        </Polaroid>
      </g>
      <g transform="translate(820,1460)">
        <circle r={130} fill="#fff" stroke="#3a4058" strokeWidth={14} />
        <rect x={-18} y={-170} width={36} height={40} rx={8} fill="#3a4058" />
        <line x1={0} y1={0} x2={0} y2={-100} stroke="#e0475b" strokeWidth={10} strokeLinecap="round" transform={`rotate(${f * 40})`} />
        <line x1={0} y1={0} x2={60} y2={0} stroke="#3a4058" strokeWidth={10} strokeLinecap="round" transform={`rotate(${f * 4})`} />
      </g>
      <rect width={W} height={H} fill="#c69c6d" opacity={0.18} style={{ mixBlendMode: "multiply" }} />
    </g>
  );
};
// V2 "Dập dìu như sóng đánh nhanh chóng trôi qua": a heart drawn in the sand is washed away
const V2 = () => {
  const f = useCurrentFrame();
  const d = useVideoConfig().durationInFrames;
  const wash = interpolate(f, [d * 0.35, d * 0.75], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  return (
    <g>
      <Beach />
      <path transform="translate(540,1500) scale(3)" d="M0,60 C-80,10 -90,-50 -48,-64 C-20,-72 -4,-52 0,-40 C4,-52 20,-72 48,-64 C90,-50 80,10 0,60 Z"
        fill="none" stroke="#c9a46a" strokeWidth={6} opacity={1 - wash} />
      <path d={`M0,1180 L1080,1180 L1080,${1180 + wash * 620} Q540,${1260 + wash * 640} 0,${1180 + wash * 620} Z`} fill="#74c0fc" opacity={0.85 * (1 - Math.max(0, wash - 0.7) * 3)} />
    </g>
  );
};
// V3 "Anh thì chưa chuẩn bị…": he shrugs, a sweat drop and question marks
const V3 = () => {
  const f = useCurrentFrame();
  const pose = usePose([[0, {}], [10, { lA1: 30, lA2: 100, rA1: -30, rA2: -100, head: 8, bob: -6 }]]);
  return (
    <g>
      <Beach />
      <Woman x={280} y={1600} s={1.1} outfit={HER} smile={0.3} pose={{ head: 10 }} />
      <Man x={700} y={1620} s={1.35} outfit={HIM} pose={pose} />
      {["?", "?", "?"].map((q, i) => (
        <text key={i} x={760 + i * 90} y={700 - i * 40 - Math.abs(Math.sin((f + i * 8) / 6)) * 30} fontSize={110} fontWeight={900}
          fill="#3a4058" fontFamily="Inter" opacity={interpolate(f, [6 + i * 5, 12 + i * 5], [0, 1], clamp)}>{q}</text>
      ))}
      <path transform={`translate(${770},${740 + (f % 20) * 2})`} d="M0,-26 C10,-8 16,4 16,12 A16,16 0 0 1 -16,12 C-16,4 -10,-8 0,-26 Z" fill="#8ecae6" />
    </g>
  );
};
// V4 "Với thật nhiều cảm xúc mới chen giữa đôi ta": emotion bubbles squeeze in and nudge them together
const FEEL = ["😳", "💓", "😊", "🥰", "✨"];
const V4 = () => {
  const f = useCurrentFrame();
  const close = interpolate(f, [20, 70], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  return (
    <g>
      <Beach />
      <Woman x={260 + close * 150} y={1600} s={1.15} outfit={HER} smile={0.4 + close * 0.6} pose={{ head: close * 12 }} />
      <Man x={820 - close * 160} y={1600} s={1.25} outfit={HIM} pose={{ head: -close * 8 }} />
      {FEEL.map((e, i) => {
        const at = 4 + i * 7;
        const k = interpolate(f, [at, at + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.back(3)) });
        return (
          <g key={i} transform={`translate(${540 + Math.sin(i * 2.3) * 90},${560 + i * 120 - f * 2}) scale(${k})`}>
            <circle r={70} fill="#fff" opacity={0.9} />
            <text y={28} fontSize={80} textAnchor="middle">{e}</text>
          </g>
        );
      })}
    </g>
  );
};
// V5 "Cứ như lún sâu trong nụ cười em": she beams, he sinks into the sand
const V5 = () => {
  const f = useCurrentFrame();
  const sink = interpolate(f, [10, 60], [0, 280], { ...clamp, easing: Easing.in(Easing.quad) });
  return (
    <g>
      <Beach />
      <Woman x={330} y={1620} s={1.25} outfit={HER} smile={1} wind={1.3} pose={{ head: -8, rA1: -20, rA2: -40 }} />
      <Sparkles x={330} y={900} r={130} n={6} />
      <defs><clipPath id="above"><rect width={W} height={1640} /></clipPath></defs>
      <g clipPath="url(#above)"><Man x={740} y={1630 + sink} s={1.3} outfit={HIM} pose={{ head: -10, lA1: 60, lA2: -30, rA1: -60, rA2: 30 }} /></g>
      <ellipse cx={740} cy={1640} rx={150} ry={30} fill="#e2c48a" />
      <text x={740} y={600} fontSize={90} textAnchor="middle" opacity={interpolate(f, [8, 16], [0, 1], clamp)}>😍</text>
    </g>
  );
};
// V6 "Chẳng thể bước đi khỏi nơi đây": he tries to walk away, legs spin, he goes nowhere
const V6 = () => {
  const f = useCurrentFrame();
  return (
    <g>
      <Beach />
      <Woman x={260} y={1620} s={1.2} outfit={HER} smile={1} pose={{ rA1: -60, rA2: -40, head: 8 }} />
      <ManSide x={700 + Math.sin(f / 3) * 6} y={1640} s={1.3} outfit={HIM} step={f * 2.2} />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={620 - ((f * 6 + i * 25) % 80)} cy={1630 - i * 10} r={14 - i * 3} fill="#e2c48a" />
      ))}
    </g>
  );
};
// V7 "Giờ anh chỉ muốn ở bên em thôi": sunset on the beach, side by side
const V7 = () => (
  <g>
    <Beach sunset />
    <Woman x={470} y={1620} s={1.2} outfit={HER} smile={0.9} wind={0.8} pose={{ head: 12, lean: 3, rA1: -10, rA2: -6 }} />
    <Man x={630} y={1620} s={1.25} outfit={HIM} pose={{ head: -8, lA1: 12, lA2: 4 }} />
    <Hearts n={4} />
  </g>
);

// ================= chorus: "Anh mong là anh sẽ không thay đổi…" =================
// C1: the seasons change behind them, they stay the same
const SEASONS = [{ bit: "#ffc2d4" }, { bit: "#fff6c2" }, { bit: "#e07a2f" }, { bit: "#ffffff" }];
const C1 = () => {
  const f = useCurrentFrame();
  const d = useVideoConfig().durationInFrames;
  const k = Math.min(3, Math.floor((f / d) * 4));
  const S = SEASONS[k];
  return (
    <g>
      <Img name={["spring", "summer", "autumn", "winter"][k]} />
      {Array.from({ length: 24 }).map((_, i) => (
        <circle key={i} cx={(i * 173 + f * (k === 3 ? 2 : 5)) % W} cy={(i * 311 + f * (k === 3 ? 6 : 9)) % 1500} r={k === 3 ? 9 : 7} fill={S.bit} opacity={0.9} />
      ))}
      <Woman x={455} y={1600} s={1.2} outfit={HER} smile={0.9} pose={{ rA1: -10, rA2: -6, head: 10 }} />
      <Man x={615} y={1600} s={1.25} outfit={HIM} pose={{ lA1: 10, lA2: 4, head: -6 }} />
    </g>
  );
};
// C2 "Người im lặng gặp người hay nói": she chatters, bubbles fill the screen; he answers "ừ"
const CHAT = ["Hôm nay em…", "blah blah", "rồi sao nữa?", "🤭", "anh nghe không?", "😆", "kể tiếp nè", "💬", "ăn gì đây?", "🍜"];
const C2 = () => {
  const f = useCurrentFrame();
  const d = useVideoConfig().durationInFrames;
  const talk = Math.sin(f / 2.5) > 0 ? 0.8 : 0.2;
  return (
    <g>
      <City />
      {CHAT.map((t, i) => {
        const at = 3 + i * 9;
        const k = interpolate(f, [at, at + 6], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2.5)) });
        const x = 120 + ((i * 331) % 760);
        const y = 260 + ((i * 197) % 700);
        return (
          <g key={i} transform={`translate(${x},${y}) scale(${k})`}>
            <rect x={-10} y={-60} width={t.length > 3 ? t.length * 30 + 40 : 120} height={100} rx={40} fill="#fff" />
            <text x={t.length > 3 ? 10 : 20} y={8} fontSize={44} fontWeight={700} fill="#e0475b" fontFamily="Inter">{t}</text>
          </g>
        );
      })}
      <Woman x={360} y={1600} s={1.2} outfit={HER} smile={talk} wind={1.2}
        pose={{ rA1: -40 - Math.sin(f / 4) * 30, rA2: -70, lA1: 30 + Math.sin(f / 5) * 20, lA2: 60, bob: -Math.abs(Math.sin(f / 4)) * 8 }} />
      <Man x={740} y={1600} s={1.25} outfit={HIM} pose={{ head: 6 }} />
      {f > d - 40 && (
        <g transform={`translate(800,${1600 - 1.25 * 760})`}>
          <rect x={-60} y={-50} width={120} height={80} rx={30} fill="#3a4058" />
          <text y={8} fontSize={44} textAnchor="middle" fontWeight={800} fill="#fff" fontFamily="Inter">ừ</text>
        </g>
      )}
    </g>
  );
};
// C3 "Không bên cạnh ai quá lâu giống như này đâu": walking together through city, park and beach
const C3 = () => {
  const f = useCurrentFrame();
  const d = useVideoConfig().durationInFrames;
  const pan = interpolate(f, [0, d], [0, 2 * W]);
  return (
    <g>
      <g transform={`translate(${-pan},0)`}><City /></g>
      <g transform={`translate(${W - pan},0)`}><Img name="spring" /></g>
      <g transform={`translate(${2 * W - pan},0)`}><Beach sunset /></g>
      <WomanSide x={430} y={1600} s={1.2} outfit={HER} step={f} />
      <ManSide x={620} y={1600} s={1.25} outfit={HIM} step={f + 2} />
    </g>
  );
};
// C4 "Nên mong là hai trái tim sẽ không phải đau": two hearts beat side by side inside a shield bubble
export const HeartP = "M0,60 C-80,10 -90,-50 -48,-64 C-20,-72 -4,-52 0,-40 C4,-52 20,-72 48,-64 C90,-50 80,10 0,60 Z";
const C4 = () => {
  const f = useCurrentFrame();
  const beat = 1 + Math.max(0, Math.sin(f / 4)) * 0.08;
  const shield = interpolate(f, [12, 30], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  return (
    <g>
      <Dream warm />
      <path transform={`translate(430,900) scale(${2.2 * beat})`} d={HeartP} fill="#ff5d8f" />
      <path transform={`translate(650,900) scale(${2.2 * beat}) rotate(6)`} d={HeartP} fill="#ff8fab" />
      <circle cx={540} cy={890} r={360 * shield} fill="#cfefff" opacity={0.35} stroke="#fff" strokeWidth={10} />
      <path d={`M${300},${640} A360,360 0 0 1 ${620},${560}`} fill="none" stroke="#fff" strokeWidth={14} opacity={shield * 0.8} strokeLinecap="round" />
      <g transform={`translate(${540 + f * 4},${1240 + f * 6}) rotate(${f * 4})`} opacity={interpolate(f, [10, 40], [1, 0], clamp)}>
        <rect x={-80} y={-26} width={160} height={52} rx={26} fill="#f1d3b3" /><rect x={-26} y={-26} width={52} height={52} fill="#e8c29c" />
      </g>
    </g>
  );
};
// C5 "Chưa từng yêu một ai nhiều như thế": a heart balloon so big it lifts him off the ground
const C5 = () => {
  const f = useCurrentFrame();
  const lift = interpolate(f, [30, 110], [0, 260], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const size = interpolate(f, [0, 30], [1, 2.6], { ...clamp, easing: Easing.out(Easing.back(1.5)) });
  return (
    <g>
      <Dream img="balloons" />
      <Woman x={300} y={1620} s={1.15} outfit={HER} smile={1} pose={{ head: -12, rA1: -150, rA2: -10 }} />
      <g transform={`translate(0,${-lift})`}>
        <line x1={760} y1={1600 - 1.25 * 600} x2={760} y2={620} stroke="#fff" strokeWidth={4} />
        <path transform={`translate(760,520) scale(${size * 2.2})`} d={HeartP} fill="#ff3d6e" />
        <Man x={700} y={1620} s={1.25} outfit={HIM} pose={{ rA1: -170, rA2: -4, lLift: 0.6, head: -6 }} />
      </g>
    </g>
  );
};
// C6 "Từng cố bỏ đi nhưng đâu dễ": he walks away; a red string from her pinky pulls him right back
const C6 = () => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 50, 72, 90], [560, 900, 900, 600], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const handX = 300 + 1.15 * 60;
  return (
    <g>
      <City />
      <Woman x={300} y={1600} s={1.15} outfit={HER} smile={interpolate(f, [60, 80], [-0.3, 1], clamp)} pose={{ rA1: -60, rA2: -20, head: 8 }} />
      <path d={`M${handX + 80},${1600 - 1.15 * 330} Q${(handX + x) / 2},${1300 + (f < 50 ? 40 : -60)} ${x - 70},${1600 - 1.25 * 230}`} fill="none" stroke="#e0263f" strokeWidth={12} strokeLinecap="round" />
      {f < 58 ? <ManSide x={x} y={1600} s={1.25} outfit={HIM} step={f} nod={0.3} />
        : <ManSide x={x} y={1600} s={1.25} outfit={HIM} dir={-1} step={f > 72 ? f * 1.5 : undefined} />}
    </g>
  );
};
// C7 "Nếu thế giới kia có mong chúng ta chia đôi": the screen cracks and the halves drift apart
const C7 = () => {
  const f = useCurrentFrame();
  const split = interpolate(f, [16, 60], [0, 90], { ...clamp, easing: Easing.out(Easing.cubic) });
  const crack = "M540,0 L500,300 L580,520 L490,800 L600,1100 L510,1400 L560,1920";
  return (
    <g>
      <rect width={W} height={H} fill="#1c1f2e" />
      <defs>
        <clipPath id="lh"><path d={`${crack} L0,1920 L0,0 Z`} /></clipPath>
        <clipPath id="rh"><path d={`${crack} L1080,1920 L1080,0 Z`} /></clipPath>
      </defs>
      {(["lh", "rh"] as const).map((c, i) => (
        <g key={c} transform={`translate(${(i ? 1 : -1) * split},0) rotate(${(i ? 1 : -1) * split * 0.02},540,960)`}>
          <g clipPath={`url(#${c})`}>
            <Img name="storm" />
            {i === 0 ? <Woman x={300} y={1600} s={1.2} outfit={HER} smile={-0.6} pose={{ nod: 0.5 }} />
              : <Man x={780} y={1600} s={1.25} outfit={HIM} pose={{ nod: 0.4 }} />}
          </g>
        </g>
      ))}
      <path d={crack} fill="none" stroke="#fff" strokeWidth={6} opacity={interpolate(f, [4, 16], [0, 1], clamp) * (split < 5 ? 1 : 0)} />
    </g>
  );
};
// C8 "Sẽ luôn có anh phía sau cùng em": he leaps the crack, the halves close, he holds her from behind
const C8 = () => {
  const f = useCurrentFrame();
  const join = interpolate(f, [18, 34], [90, 0], { ...clamp, easing: Easing.in(Easing.cubic) });
  const leapX = interpolate(f, [0, 20], [780, 600], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const leapY = -Math.sin(interpolate(f, [0, 20], [0, Math.PI], clamp)) * 220;
  const warm = interpolate(f, [30, 50], [0, 1], clamp);
  return (
    <g>
      <Img name="storm" />
      <g opacity={warm}><Dream warm /></g>
      <rect x={540 - join} width={join * 2} height={H} fill="#1c1f2e" />
      {f < 24 ? <ManSide x={leapX} y={1600 + leapY} s={1.25} outfit={HIM} dir={-1} />
        : <Man x={560} y={1570} s={1.3} outfit={HIM} pose={{ head: -10, lA1: 30, lA2: -100, rA1: -30, rA2: 100 }} />}
      <Woman x={470} y={1610} s={1.15} outfit={HER} smile={interpolate(f, [24, 40], [-0.4, 1], clamp)} pose={{ head: 10, lean: 3 }} />
      {f >= 34 && <Hearts n={6} />}
    </g>
  );
};
// C9 "Thề không để gì phải đổi thay": a pinky promise close-up, sparkle, fade out
const Fist: React.FC<{ c: string }> = ({ c }) => (
  <g>
    <rect x={-300} y={-70} width={260} height={140} rx={40} fill={c} />
    <rect x={-80} y={-110} width={180} height={210} rx={70} fill="#efcfae" />
    <rect x={60} y={-110} width={120} height={40} rx={20} fill="#efcfae" />
  </g>
);
const C9 = () => {
  const f = useCurrentFrame();
  const d = useVideoConfig().durationInFrames;
  const meet = interpolate(f, [0, 20], [260, 0], { ...clamp, easing: Easing.out(Easing.back(1.5)) });
  return (
    <g>
      <Dream warm />
      <g transform={`translate(${380 - meet},960)`}><Fist c={HIM.jacket as string} /></g>
      <g transform={`translate(${700 + meet},990) scale(-1,-1)`}><Fist c={HER.dress as string} /></g>
      {f > 20 && <Sparkles x={540} y={960} r={200} n={8} />}
      {f > 20 && <path transform={`translate(540,700) scale(${interpolate(f, [20, 30], [0, 1.6], clamp)})`} d={HeartP} fill="#ff3d6e" />}
      <rect width={W} height={H} fill="#fff" opacity={interpolate(f, [d - 30, d], [0, 1], clamp)} />
    </g>
  );
};

const SCENES: { C: React.FC; at: number; enter: Enter; zoom: [number, number] }[] = [
  { C: S1, at: 0, enter: "fade", zoom: [1.06, 1] }, // lead-in + Anh muốn thấy em cười
  { C: S2, at: 4.43, enter: "flash", zoom: [1, 1.08] }, // túi Chanel trên người
  { C: S3, at: 6.68, enter: "pop", zoom: [1, 1.1] }, // Tay toàn là Tiffany
  { C: S4, at: 8.91, enter: "whip", zoom: [1.05, 1] }, // nói đi bất cứ gì, babe
  { C: S5, at: 11.17, enter: "cut", zoom: [1, 1.08] }, // Anh đều có thể đem tặng em đó
  { C: S6, at: 13.42, enter: "pop", zoom: [1, 1.06] }, // Đem điều em mộng mơ bình phương nó
  { C: S7, at: 15.65, enter: "fade", zoom: [1.06, 1] }, // Nhưng tình yêu thì cứ để nó thế này đi
  { C: S8, at: 17.9, enter: "cut", zoom: [1, 1.1] }, // Tim anh không thể lớn hơn được
  { C: V1, at: 20.13, enter: "flash", zoom: [1.08, 1] }, // Nhớ ngày xưa từng mong… chóng vánh
  { C: V2, at: 22.38, enter: "whip", zoom: [1, 1.05] }, // Dập dìu như sóng đánh nhanh chóng trôi qua
  { C: V3, at: 24.63, enter: "cut", zoom: [1, 1.06] }, // Anh thì chưa chuẩn bị…
  { C: V4, at: 26.3, enter: "pop", zoom: [1.05, 1] }, // Với thật nhiều cảm xúc mới chen giữa đôi ta
  { C: V5, at: 29.11, enter: "cut", zoom: [1, 1.08] }, // Cứ như lún sâu trong nụ cười em
  { C: V6, at: 31.34, enter: "whip", zoom: [1.04, 1] }, // Chẳng thể bước đi khỏi nơi đây
  { C: V7, at: 33.59, enter: "fade", zoom: [1, 1.1] }, // Giờ anh chỉ muốn ở bên em thôi
  { C: C1, at: 36.4, enter: "flash", zoom: [1, 1.06] }, // Anh mong là anh sẽ không thay đổi
  { C: C2, at: 40.89, enter: "whip", zoom: [1.04, 1] }, // Người im lặng gặp người hay nói
  { C: C3, at: 45.37, enter: "fade", zoom: [1, 1] }, // Không bên cạnh ai quá lâu giống như này đâu
  { C: C4, at: 49.85, enter: "pop", zoom: [1, 1.08] }, // Nên mong là hai trái tim sẽ không phải đau
  { C: C5, at: 54.33, enter: "whip", zoom: [1.05, 1] }, // Chưa từng yêu một ai nhiều như thế
  { C: C6, at: 58.81, enter: "slide", zoom: [1, 1.05] }, // Từng cố bỏ đi nhưng đâu dễ
  { C: C7, at: 63.32, enter: "cut", zoom: [1, 1.06] }, // Nếu thế giới kia có mong chúng ta chia đôi
  { C: C8, at: 67.24, enter: "cut", zoom: [1.06, 1] }, // Sẽ luôn có anh phía sau cùng em
  { C: C9, at: 71.72, enter: "pop", zoom: [1, 1.08] }, // Thề không để gì phải đổi thay
];

// film look on top of everything: grain, light leak, drifting dust, vignette
export const Polish = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        <defs>
          <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 9} /><feColorMatrix type="saturate" values="0" /></filter>
          <radialGradient id="vig" cx="0.5" cy="0.5" r="0.75">
            <stop offset="0.55" stopColor="#000" stopOpacity={0} />
            <stop offset="1" stopColor="#1a0b1f" stopOpacity={0.5} />
          </radialGradient>
          <radialGradient id="leak"><stop offset="0" stopColor="#ffb38a" stopOpacity={0.5} /><stop offset="1" stopColor="#ffb38a" stopOpacity={0} /></radialGradient>
        </defs>
        <circle cx={540 + Math.sin(t * 0.5) * 520} cy={320 + Math.cos(t * 0.37) * 260} r={700} fill="url(#leak)" style={{ mixBlendMode: "screen" }} />
        {Array.from({ length: 28 }).map((_, i) => (
          <circle key={i} cx={(i * 211 + Math.sin(t + i) * 30) % W} cy={H - ((i * 397 + f * (1.5 + (i % 4))) % (H + 100))} r={2 + (i % 3) * 2}
            fill="#fff" opacity={0.35 + 0.35 * Math.sin(t * 3 + i)} />
        ))}
        <rect width={W} height={H} filter="url(#grain)" opacity={0.08} style={{ mixBlendMode: "overlay" }} />
        <rect width={W} height={H} fill="url(#vig)" />
      </svg>
    </AbsoluteFill>
  );
};

const Punch: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ transform: `scale(${usePunch()})` }}>{children}</AbsoluteFill>
);
// camera bumps on every beat (decaying punch-in)
const usePunch = () => {
  const t = useCurrentFrame() / FPS;
  let last = -9;
  for (const b of BEATS2) { if (b <= t) last = b; else break; }
  return 1 + 0.028 * Math.exp(-(t - last) * 9);
};

const Hook2: React.FC = () => (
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
    <Polish />
    <Audio src={staticFile("song2.mp3")} trimBefore={fr(AUDIO_START)}
      volume={(f) => interpolate(f, [0, 6, fr(END) - 14, fr(END)], [0, 1, 1, 0], clamp)} />
  </AbsoluteFill>
);

export const Hook2Composition = () => (
  <Composition id="NguoiImLangHook" component={Hook2} durationInFrames={fr(END)} fps={FPS} width={W} height={H} />
);
