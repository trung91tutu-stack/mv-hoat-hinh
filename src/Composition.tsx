import React from "react";
import {
  AbsoluteFill,
  Audio,
  useVideoConfig,
  Img,
  staticFile,
  Composition,
  Easing,
  interpolate,
  Sequence,
  useCurrentFrame,
} from "remotion";
import { CHAR_FX, Man, ManSide, Turn, Woman, usePose, walk } from "./rig";

const FPS = 30;
// final chorus of the live version; line onsets found by ASR, snapped to the nearest beat (117 BPM)
const AUDIO_START = 134.38;
const END = 50.12;
const T = 15; // transition overlap
const W = 1080;
const H = 1920;

const C = {
  skin: "#e9c6a3",
  hairM: "#15151a",
  jacket: "#d6bf98",
  black: "#1b1b21",
  hairF: "#7c4426",
  pink: "#ff8fb1",
  amber: "#ffb35c",
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------- characters (feet at 0,0) ----------
// ---------- backgrounds ----------
export const Bokeh: React.FC<{ color: string; n?: number; seed?: number }> = ({ color, n = 14, seed = 1 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const r = 30 + ((i * 37 + seed * 11) % 70);
        const cx = (i * 263 + seed * 97) % W;
        const cy = ((i * 419 + seed * 53) % 1300) + Math.sin((f + i * 20) / 40) * 20;
        return <circle key={i} cx={cx} cy={cy} r={r} fill={color} opacity={0.08 + (i % 4) * 0.04} />;
      })}
    </g>
  );
};

const Rain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: 60 }).map((_, i) => {
        const x = (i * 173) % W;
        const y = ((i * 311 + f * 40) % (H + 200)) - 100;
        return <line key={i} x1={x} y1={y} x2={x - 10} y2={y + 60} stroke="#9fb4e0" strokeWidth={3} opacity={0.35} />;
      })}
    </g>
  );
};

// ---------- props ----------
const Glass: React.FC<{ x: number; y: number; s?: number; fill?: number }> = ({ x, y, s = 1, fill = 0.5 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d={`M-60,${-160 + 160 * (1 - fill)} L60,${-160 + 160 * (1 - fill)} L50,0 L-50,0 Z`} fill={C.amber} opacity={0.75} />
    <path d="M-64,-170 L64,-170 L52,0 L-52,0 Z" fill="#ffffff" opacity={0.12} stroke="#fff3" strokeWidth={4} />
  </g>
);

const Phone: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <g transform="translate(540,1000)">
    <rect x={-80} y={200} width={160} height={400} rx={60} fill={C.skin} />
    <rect x={-230} y={-430} width={460} height={860} rx={60} fill="#111" />
    <rect x={-206} y={-400} width={412} height={800} rx={40} fill="#1c2340" />
    {children}
  </g>
);

export const Hearts: React.FC<{ n?: number }> = ({ n = 8 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const x = 150 + ((i * 211) % 780);
        const y = 1300 - ((f * 3 + i * 140) % 1000);
        return (
          <path key={i} transform={`translate(${x},${y}) scale(${1 + (i % 3) * 0.4})`}
            d="M0,10 C-20,-10 -20,-26 0,-14 C20,-26 20,-10 0,10 Z" fill={C.pink} opacity={0.7} />
        );
      })}
    </g>
  );
};

// ---------- scenes ----------
const S = (f: number, a: number, b: number, d: number) =>
  interpolate(f, [0, d], [a, b], { ...clamp, easing: Easing.inOut(Easing.quad) });

// 1. "hơn một năm trôi qua": warm memory of the two -> on the vocal (f=60) colour drains to cold blue,
// she fades like a ghost, calendar pages tear off and fly away, he is left alone, head down
const LINE1 = 60; // first vocal, 2s lead-in
const S1 = () => {
  const f = useCurrentFrame();
  const t = interpolate(f, [LINE1, LINE1 + 50], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const torn = Math.max(0, Math.min(12, Math.floor((f - LINE1) / 6) + 1));
  const him = usePose([[0, { head: -8, lA1: 22, lA2: -32 }], [LINE1 + 20, { head: -8, lA1: 22, lA2: -32 }], [LINE1 + 55, { lA1: 6, head: 4 }], [170, { nod: 1 }]]);
  return (
    <g>
      <rect x={110} y={620} width={220} height={240} rx={12} fill="#f1e7d0" />
      <rect x={110} y={620} width={220} height={60} rx={12} fill="#c44d4d" />
      <text x={220} y={810} fontSize={110} fontWeight={800} textAnchor="middle" fill="#2a2a2a" fontFamily="Inter">{Math.min(12, torn + 1)}</text>
      <Hearts n={Math.round(6 * (1 - t))} />
      <Woman x={540} y={1600 - t * 30} s={1.25} wind={0.6} pose={{ head: 12, lean: 3, opacity: 1 - t }} />
      <Man x={700} y={1600} s={1.3} pose={him} />
      {Array.from({ length: torn }).map((_, i) => {
        const g = f - (LINE1 + i * 6);
        return (
          <rect key={i} x={-110} y={-90} width={220} height={180} rx={8} fill="#f1e7d0" stroke="#d8cbb0" strokeWidth={3}
            opacity={interpolate(g, [0, 40], [1, 0], clamp)}
            transform={`translate(${220 + g * (14 + (i % 3) * 4)},${770 - g * 6 + g * g * 0.12}) rotate(${g * (8 + i)})`} />
        );
      })}
      {/* colour grade: warm memory -> cold present */}
      <rect width={W} height={H} fill="#ffb35c" opacity={0.22 * (1 - t)} style={{ mixBlendMode: "soft-light" }} />
      <rect width={W} height={H} fill="#ff9a4a" opacity={0.12 * (1 - t)} />
      <rect width={W} height={H} fill="#2b4a8a" opacity={0.22 * t} style={{ mixBlendMode: "multiply" }} />
    </g>
  );
};

// 2. "mẹ vẫn thế cứ tiếc đôi ta": mother's hands hold the couple photo, thumb strokes it, a tear falls on the glass
const MomHand: React.FC<{ side: 1 | -1 }> = ({ side }) => (
  <g transform={`scale(${side},1)`}>
    <rect x={180} y={-40} width={300} height={130} rx={60} fill="#7a2f3a" />
    <ellipse cx={190} cy={20} rx={70} ry={58} fill={C.skin} />
    <ellipse cx={150} cy={-30} rx={44} ry={20} fill={C.skin} transform="rotate(-20,150,-30)" />
  </g>
);
const S2 = () => {
  const f = useCurrentFrame();
  const d = useVideoConfig().durationInFrames;
  const thumb = Math.sin(f / 9) * 40;
  const dropY = interpolate(f, [18, 38], [-900, -330], { ...clamp, easing: Easing.in(Easing.quad) });
  const splash = interpolate(f, [38, 60], [0, 1], clamp);
  return (
    <g transform={`translate(540,1150) rotate(${S(f, -3, 1, d)}) scale(${S(f, 1, 1.06, d)})`}>
      <rect x={-300} y={-420} width={600} height={760} rx={14} fill="#c9a46a" />
      <rect x={-264} y={-384} width={528} height={688} fill="#f6e9d2" />
      <circle cx={0} cy={-120} r={190} fill={C.amber} opacity={0.3} />
      <Woman x={-80} y={240} s={0.95} wind={0} pose={{ head: 10, lean: 2 }} />
      <Man x={80} y={240} s={0.92} breathe={false} pose={{ head: -6, lA1: 20, lA2: -30 }} />
      <rect x={-264} y={-384} width={528} height={688} fill="#fff" opacity={0.08} />
      <path d="M-264,-384 L-60,-384 L-264,-80 Z" fill="#fff" opacity={0.12} />
      {f < 38 && <path transform={`translate(30,${dropY})`} d="M0,-26 C10,-8 16,4 16,12 A16,16 0 0 1 -16,12 C-16,4 -10,-8 0,-26 Z" fill="#cfe6ff" opacity={0.9} />}
      {f >= 38 && (
        <g transform="translate(30,-330)" opacity={1 - splash}>
          <ellipse rx={16 + splash * 70} ry={6 + splash * 24} fill="none" stroke="#cfe6ff" strokeWidth={4} />
          <ellipse rx={14} ry={8} fill="#cfe6ff" opacity={0.7} />
        </g>
      )}
      <MomHand side={-1} />
      <g transform="translate(0,260)"><MomHand side={1} /></g>
      <ellipse cx={-150 + thumb} cy={-10} rx={34} ry={22} fill={C.skin} opacity={0.95} />
    </g>
  );
};

// 3-4. tattoo close-up. 3: a laser pen sweeps the inked heart and the ink vanishes along its path.
// 4 ("chẳng thể phôi pha"): the erased heart redraws itself in glowing pink with the two of them inside.
const HEART = "M0,120 C-150,20 -170,-90 -90,-120 C-40,-138 -8,-104 0,-80 C8,-104 40,-138 90,-120 C170,-90 150,20 0,120 Z";
const TAT = { x: 470, y: 960 };
const laserAt = (u: number) => {
  const rows = 5;
  const row = Math.min(rows - 1, Math.floor(u * rows));
  const fr = u * rows - row;
  return { x: TAT.x - 150 + 300 * (row % 2 ? 1 - fr : fr), y: TAT.y - 110 + row * 52 };
};
const ForeArm: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <g transform="translate(540,1000) scale(1.3) rotate(-10) translate(-540,-960)">
    <path d="M-60,800 L760,830 Q840,840 860,880 L860,1050 Q840,1090 760,1095 L-60,1120 Z" fill={C.skin} />
    <path d="M-60,1040 L760,1060 Q840,1062 860,1050 L860,1095 L-60,1120 Z" fill="#d9ad8a" opacity={0.6} />
    {/* hand */}
    <ellipse cx={930} cy={965} rx={110} ry={100} fill={C.skin} />
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={1000} y={880 + i * 48} width={130} height={40} rx={20} fill={C.skin} stroke="#d9ad8a" strokeWidth={3} />
    ))}
    <ellipse cx={900} cy={860} rx={70} ry={30} fill={C.skin} stroke="#d9ad8a" strokeWidth={3} transform="rotate(-30,900,860)" />
    {/* rolled jacket sleeve */}
    <path d="M-120,760 L120,770 Q150,960 120,1150 L-120,1160 Z" fill={C.jacket} />
    <path d="M90,770 L130,770 Q160,960 130,1150 L90,1150 Z" fill="#bfa47c" />
    {children}
  </g>
);
const Tattoo: React.FC<{ opacity?: number }> = ({ opacity = 1 }) => (
  <g transform={`translate(${TAT.x},${TAT.y})`} opacity={opacity}>
    <path d={HEART} fill="#262a3a" />
    <text y={10} fontSize={92} textAnchor="middle" fontWeight={800} fill={C.skin} fontFamily="Inter" fontStyle="italic">Em</text>
    <text y={175} fontSize={40} textAnchor="middle" fontWeight={700} fill="#262a3a" fontFamily="Inter">14.02</text>
  </g>
);
const S3 = () => {
  const f = useCurrentFrame();
  const d = useVideoConfig().durationInFrames;
  const u = (k: number) => interpolate(k, [6, d - 8], [0, 1], clamp);
  const pts = Array.from({ length: Math.max(0, Math.min(f, d - 8) - 5) }, (_, k) => laserAt(u(k + 6)));
  const tip = laserAt(u(f));
  const on = f >= 6 && f <= d - 8;
  return (
    <g>
      <rect width={W} height={H} fill="#14111a" />
      <Bokeh color={C.pink} seed={5} n={8} />
      <ForeArm>
        <defs>
          <mask id="erase">
            <rect width={W} height={H} fill="#fff" />
            {pts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={58} fill="#000" />)}
          </mask>
        </defs>
        <g mask="url(#erase)"><Tattoo /></g>
        <g transform={`translate(${TAT.x},${TAT.y})`}><path d={HEART} fill="#262a3a" opacity={0.08} /></g>
        {pts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={40} fill="#ff7a7a" opacity={0.05} />)}
        {on && (
          <g>
            <circle cx={tip.x} cy={tip.y} r={46} fill="#ff4d6d" opacity={0.35} />
            <circle cx={tip.x} cy={tip.y} r={16} fill="#fff" />
            {[0, 1, 2, 3, 4].map((i) => {
              const a = (f * 47 + i * 73) % 360;
              const r = 30 + ((f * 13 + i * 29) % 40);
              return <circle key={i} cx={tip.x + Math.cos(a) * r} cy={tip.y + Math.sin(a) * r} r={4} fill="#ffd0a0" />;
            })}
            {/* laser pen */}
            <g transform={`translate(${tip.x},${tip.y}) rotate(-35)`}>
              <rect x={-14} y={-200} width={28} height={50} fill="#aab" />
              <rect x={-26} y={-560} width={52} height={370} rx={18} fill="#3a3f55" />
              <rect x={-26} y={-560} width={16} height={370} rx={8} fill="#5a6180" />
              <line x1={0} y1={-150} x2={0} y2={0} stroke="#ff4d6d" strokeWidth={6} opacity={0.8} />
            </g>
          </g>
        )}
      </ForeArm>
    </g>
  );
};
const S4 = () => {
  const f = useCurrentFrame();
  const draw = interpolate(f, [4, 34], [1, 0], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const glow = interpolate(f, [20, 50], [0, 1], clamp);
  return (
    <g>
      <rect width={W} height={H} fill="#14111a" />
      <Bokeh color={C.pink} seed={5} n={10} />
      <circle cx={540} cy={900} r={620} fill={C.pink} opacity={glow * 0.12} />
      <ForeArm>
        <g transform={`translate(${TAT.x},${TAT.y})`}>
          <path d={HEART} fill="#262a3a" opacity={0.08} />
          {[28, 16].map((w, i) => (
            <path key={i} d={HEART} fill="none" stroke={C.pink} strokeWidth={w} opacity={(i ? 0.9 : 0.25) * (1 - draw * 0.2)}
              pathLength={1} strokeDasharray="1" strokeDashoffset={draw} strokeLinecap="round" />
          ))}
          <path d={HEART} fill={C.pink} opacity={glow * 0.22} />
          <g opacity={glow} transform="scale(0.16)">
            <Woman x={-90} y={520} wind={0.5} pose={{ head: 12, lean: 3 }} />
            <Man x={90} y={520} breathe={false} pose={{ head: -8, lA1: 22, lA2: -32 }} />
          </g>
        </g>
      </ForeArm>
      <Hearts n={8} />
    </g>
  );
};

// 5. at the bar again: walks in behind the counter, lifts the glass, drinks, sets it down
const HeldGlass: React.FC<{ fill?: number }> = ({ fill = 0.6 }) => <Glass x={0} y={58} s={0.62} fill={fill} />;
const S5 = () => {
  const f = useCurrentFrame();
  const IN = 34; // walk-in frames
  const pose = usePose([
    [IN, { rA1: -24, rA2: 14 }],
    [IN + 12, { rA1: -24, rA2: 14, nod: 0.3 }],
    [IN + 34, { rA1: -125, rA2: -128, rHoldTilt: -15, head: -6 }],
    [IN + 62, { rA1: -128, rA2: -132, rHoldTilt: -55, head: -14, lean: -2 }],
    [IN + 84, { rA1: -24, rA2: 14, nod: 0.6 }],
  ]);
  return (
    <g>
      <Turn x={540} t={interpolate(f, [IN - 4, IN + 8], [0, 1], clamp)}
        from={<ManSide x={interpolate(f, [0, IN], [-120, 540], clamp)} y={1610} s={1.25} step={f < IN ? f : undefined} />}
        to={<Man x={540} y={1610} s={1.25} pose={{ ...pose, rHold: <HeldGlass /> }} />} />
      <rect y={1330} width={W} height={590} fill="#2a1405" opacity={0.94} />
      <rect y={1318} width={W} height={18} fill="#5a3214" />
      {f < IN && <Glass x={610} y={1322} s={0.62} fill={0.6} />}
    </g>
  );
};

// 6. "nhớ tới em": she appears inside the glass, hair floating
const S6 = () => {
  const f = useCurrentFrame();
  const pose = usePose([[0, { head: 6, rA1: -10 }], [60, { head: -6, rA1: -30, rA2: -40, bob: -10 }]]);
  return (
    <g>
      <Glass x={540} y={1500} s={4.2} fill={0.65} />
      <Woman x={540} y={1380 + Math.sin(f / 20) * 8} s={1} wind={1.6} pose={{ ...pose, opacity: interpolate(f, [8, 40], [0, 0.6], clamp) }} />
    </g>
  );
};

// 7. "phone cho em": raises the phone to his ear, it rings
const Ph = () => (
  <g transform="rotate(10)">
    <rect x={-20} y={-44} width={40} height={78} rx={8} fill="#111" />
    <rect x={-16} y={-38} width={32} height={64} rx={5} fill="#4a5a9a" />
  </g>
);
const S7 = () => {
  const f = useCurrentFrame();
  const pose = usePose([[0, { rA1: -20, rA2: -60, head: 0 }], [22, { rA1: -125, rA2: -126, head: 10 }], [70, { rA1: -125, rA2: -126, head: 14, nod: 0.3 }]]);
  return (
    <g>
      <Man x={540} y={1650} s={1.6} pose={{ ...pose, rHold: <Ph /> }} />
      {f > 26 && [0, 1, 2].map((i) => {
        const p = ((f + i * 10) % 30) / 30;
        return <circle key={i} cx={700} cy={760} r={30 + p * 90} fill="none" stroke={C.pink} strokeWidth={6} opacity={(1 - p) * 0.8} />;
      })}
    </g>
  );
};

// 8. "anh vẫn yêu em": same phone, bubble types out
const S8 = () => {
  const f = useCurrentFrame();
  const msg = "Anh vẫn yêu em";
  const n = Math.floor(interpolate(f, [4, 36], [0, msg.length], clamp));
  return (
    <g>
      <Phone>
        <rect x={-170} y={-60} width={340} height={110} rx={40} fill={C.pink} />
        <text x={0} y={14} fontSize={42} textAnchor="middle" fill="#fff" fontWeight={700} fontFamily="Inter">{msg.slice(0, n)}</text>
      </Phone>
      <Hearts n={5} />
    </g>
  );
};

// 9. "bấm chuông nhà em": walking toward camera through the rain
const S9 = () => {
  const f = useCurrentFrame();
  return (
    <g>
      <Rain />
      <Man x={540} y={interpolate(f, [0, 75], [1500, 1640])} s={interpolate(f, [0, 75], [1.0, 1.3])} pose={walk(f, 1.2)} />
    </g>
  );
};

// 10. walks up to her door, presses the bell, then backs away head down
const S10 = () => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 22, 58, 90], [-60, 300, 300, 120], clamp);
  const pose = usePose([[22, {}], [32, { rA1: -95, rA2: -12, head: -4 }], [50, { rA1: -95, rA2: -12, head: -4 }], [62, { rA1: -6, rA2: 4, nod: 0.8 }]]);
  const s = 1.15;
  const bx = 300 + 290 * s;
  const by = 1640 - 470 * s;
  return (
    <g>
      <Rain />
      {f > 32 && f < 56 &&
        [0, 1].map((i) => {
          const p = ((f + i * 8) % 16) / 16;
          return <circle key={i} cx={bx} cy={by} r={20 + p * 60} fill="none" stroke="#ffd27a" strokeWidth={4} opacity={1 - p} />;
        })}
      {f < 40 ? (
        <Turn x={x} t={interpolate(f, [20, 30], [0, 1], clamp)}
          from={<ManSide x={x} y={1640} s={s} step={f < 22 ? f : undefined} />}
          to={<Man x={x} y={1640} s={s} pose={pose} />} />
      ) : (
        <Turn x={x} t={interpolate(f, [54, 64], [0, 1], clamp)}
          from={<Man x={x} y={1640} s={s} pose={pose} />}
          to={<ManSide x={x} y={1640} s={s} dir={-1} step={f > 58 ? f : undefined} nod={0.8} />} />
      )}
    </g>
  );
};

// 11. "không uống thêm": pushes the glass away along the counter, then drops his head
const S11 = () => {
  const f = useCurrentFrame();
  const pose = usePose([[0, { rA1: -24, rA2: 14 }], [18, { rA1: -24, rA2: 14 }], [34, { rA1: -58, rA2: -14, lean: 2 }], [60, { rA1: -10, rA2: 6, nod: 1, lA1: 10 }]]);
  const gx = interpolate(f, [18, 34, 75], [610, 760, 1300], { ...clamp, easing: Easing.out(Easing.quad) });
  return (
    <g>
      <Man x={480} y={1610} s={1.25} pose={pose} />
      <rect y={1330} width={W} height={590} fill="#2a1405" opacity={0.94} />
      <rect y={1318} width={W} height={18} fill="#5a3214" />
      <Glass x={gx} y={1322} s={0.85} fill={0.6} />
    </g>
  );
};

// 12. "vì em là lý do số một": she leans on him, then fades; he is left alone, head down
const S12 = () => {
  const f = useCurrentFrame();
  const d = useVideoConfig().durationInFrames;
  const her = usePose([[0, { head: 0 }], [30, { head: 14, lean: 3, rA1: -20, rA2: -30 }]]);
  const him = usePose([[0, { head: 0 }], [30, { head: -8, lA1: 20, lA2: -30 }], [d * 0.55, { head: -8, lA1: 20, lA2: -30 }], [d - 10, { nod: 0.9, lA1: 6 }]]);
  return (
    <g>
      <Bokeh color={C.pink} seed={8} />
      <Woman x={450} y={1500} s={1.2} wind={1.3} pose={{ ...her, opacity: interpolate(f, [d * 0.45, d - 5], [1, 0], clamp) }} />
      <Man x={610} y={1500} s={1.2} pose={him} />
      <Hearts n={6} />
    </g>
  );
};

// 13. outro "làm cho anh không thể say": walks to the window, turns his back to us, her ghost appears in the
// night sky with stars forming a heart, he reaches for the glass; she dissolves, rain starts, camera pulls away
const STAR_HEART = Array.from({ length: 22 }, (_, i) => {
  const a = (i / 22) * Math.PI * 2;
  return { x: 16 * Math.sin(a) ** 3, y: -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) };
});
const S13 = () => {
  const f = useCurrentFrame();
  const d = useVideoConfig().durationInFrames;
  const WALK = 60;
  const ghost = interpolate(f, [100, 150, 230, 290], [0, 0.85, 0.85, 0], clamp);
  const heart = interpolate(f, [110, 160], [0, 1], clamp);
  const fall = interpolate(f, [230, 320], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const rain = interpolate(f, [240, 280], [0, 1], clamp);
  const pose = usePose([[WALK, { nod: 0.4 }], [WALK + 30, { head: -4 }], [150, { rA1: -160, rA2: -12, head: -6 }], [230, { rA1: -160, rA2: -12, head: -6 }], [270, { nod: 0.9 }]]);
  return (
    <g>
      {/* ghost + star heart in the window */}
      <g>
        <defs>
          <radialGradient id="ghostGlow">
            <stop offset="0" stopColor="#dbe8ff" stopOpacity={0.8} />
            <stop offset="1" stopColor="#dbe8ff" stopOpacity={0} />
          </radialGradient>
        </defs>
        <circle cx={560} cy={860} r={320} fill="url(#ghostGlow)" opacity={ghost * 0.7} />
        {STAR_HEART.map((p, i) => (
          <circle key={i} cx={560 + p.x * 9} cy={760 + p.y * 9 + fall * (300 + (i % 5) * 80)} r={8 + (i % 3) * 3}
            fill="#fff6d8" opacity={heart * (1 - fall)} />
        ))}
        <Woman x={560} y={1090} s={0.62} wind={1.5} pose={{ head: 10, rA1: -20, rA2: -30, opacity: ghost }} />
      </g>
      <g opacity={rain}><Rain /></g>
      <Turn x={560} t={interpolate(f, [WALK - 2, WALK + 12], [0, 1], clamp)}
        from={<ManSide x={interpolate(f, [0, WALK], [1180, 560], clamp)} y={1650} s={1.15} dir={-1} step={f < WALK ? f : undefined} nod={0.5} />}
        to={<Man x={560} y={1650} s={1.15} back pose={pose} />} />
      <rect width={W} height={H} fill="#000" opacity={interpolate(f, [d - 90, d], [0, 1], clamp)} />
    </g>
  );
};

export type Enter = "fade" | "zoom" | "slide" | "cut" | "flash" | "whip" | "pop";
const SCENES: { C: React.FC; at: number; bg?: string; blur?: number; enter: Enter; zoom: [number, number] }[] = [
  { C: S1, at: 0, bg: "room", enter: "fade", zoom: [1.15, 1] }, // Đã hơn một năm trôi qua (lead-in 2s)
  { C: S2, at: 5.83, bg: "table", blur: 8, enter: "zoom", zoom: [1, 1.1] }, // Mà mẹ vẫn thế cứ tiếc đôi ta
  { C: S3, at: 7.87, enter: "fade", zoom: [1, 1.05] }, // Xoá cả hình xăm trên da
  { C: S4, at: 9.94, enter: "cut", zoom: [1.05, 1.15] }, // Chuyện tình mình cũng chẳng thể phôi pha
  { C: S5, at: 11.96, bg: "bar", enter: "fade", zoom: [1, 1.08] }, // Chắc cũng đã lâu anh không muốn say mà
  { C: S6, at: 16.0, bg: "bar", blur: 10, enter: "zoom", zoom: [1, 1.1] }, // Cuối cùng là hôm nay anh lại nhớ tới em
  { C: S7, at: 19.44, bg: "room", blur: 18, enter: "slide", zoom: [1, 1.05] }, // Có thể sẽ phone cho em
  { C: S8, at: 21.99, bg: "room", blur: 18, enter: "cut", zoom: [1.05, 1.12] }, // Và sẽ lại nói anh vẫn yêu em
  { C: S9, at: 23.99, bg: "street", enter: "flash", zoom: [1, 1.2] }, // Bấm chuông nhà em trong đêm
  { C: S10, at: 26.01, bg: "door", enter: "slide", zoom: [1, 1.1] }, // Và hàng ngàn thứ biết chắc không nên
  { C: S11, at: 28.49, bg: "bar", enter: "zoom", zoom: [1.1, 1] }, // Hứa trong lòng anh sẽ không uống thêm được
  { C: S12, at: 31.51, bg: "memory", enter: "fade", zoom: [1, 1.12] }, // Vì em là lý do số một
  { C: S13, at: 37.73, bg: "room", enter: "fade", zoom: [1.12, 0.95] }, // làm cho anh không thể say (outro)
];
const fr = (t: number) => Math.round(t * FPS);

export const SceneWrap: React.FC<{ enter: Enter; zoom: [number, number]; bg?: string; blur?: number; children: React.ReactNode }> = ({
  enter, zoom, bg, blur = 0, children,
}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, T], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const cam = S(f, zoom[0], zoom[1], useVideoConfig().durationInFrames);
  const opacity = enter === "fade" || enter === "zoom" ? p : 1;
  const enterScale = enter === "zoom" ? interpolate(p, [0, 1], [1.35, 1]) : 1;
  const tx = enter === "slide" ? interpolate(p, [0, 1], [W, 0]) : enter === "whip" ? interpolate(f, [0, 8], [W * 0.7, 0], clamp) : 0;
  const flash = enter === "flash" ? interpolate(f, [0, 10], [1, 0], clamp) : 0;
  // whip: fast slide with motion blur; pop: springs in from small with a slight spin
  const mblur = enter === "whip" ? interpolate(f, [0, 8], [40, 0], clamp) : 0;
  const pop = enter === "pop" ? interpolate(f, [0, 12], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.8)) }) : 1;
  return (
    <AbsoluteFill style={{
      opacity, filter: mblur ? `blur(${mblur}px)` : undefined,
      transform: `translateX(${tx}px) scale(${cam * enterScale * (0.6 + 0.4 * pop)}) rotate(${(1 - pop) * -8}deg)`,
    }}>
      {bg && (
        // scale from top-left pushes the generator's bottom-right watermark out of frame
        <Img src={staticFile(`bg/${bg}.jpg`)} style={{
          position: "absolute", width: W, height: H, objectFit: "cover", transformOrigin: "0 0",
          transform: "scale(1.08)",
          filter: `blur(${blur}px) brightness(0.85)`,
        }} />
      )}
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ position: "absolute" }}>{CHAR_FX}{children}</svg>
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
    </AbsoluteFill>
  );
};

export const MyComponent: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {SCENES.map((s, i) => {
      const from = fr(s.at);
      const to = i + 1 < SCENES.length ? fr(SCENES[i + 1].at) + T : fr(END);
      return (
        <Sequence key={i} from={from} durationInFrames={to - from}>
          <SceneWrap enter={s.enter} zoom={s.zoom} bg={s.bg} blur={s.blur}><s.C /></SceneWrap>
        </Sequence>
      );
    })}
    <Audio
      src={staticFile("song.mp3")}
      trimBefore={fr(AUDIO_START)}
      volume={(f) => interpolate(f, [0, 8, fr(END) - 75, fr(END)], [0, 1, 1, 0], clamp)}
    />
  </AbsoluteFill>
);

export const MyComposition = () => (
  <Composition
    id="KhongTheSay"
    component={MyComponent}
    durationInFrames={fr(END)}
    fps={FPS}
    width={W}
    height={H}
  />
);
