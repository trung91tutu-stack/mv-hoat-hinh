import React from "react";
import { interpolate, Easing, useCurrentFrame } from "remotion";

// Articulated flat characters. Feet at (0,0); angles in degrees, 0 = limb hanging straight down,
// positive = rotates the limb's end toward -x (SVG clockwise).
export const COL = {
  skin: "#efcfae",
  skinShade: "#d9ad8a",
  hairM: "#1a1a22",
  hairMHi: "#3a3a4a",
  jacket: "#d9c29c",
  jacketShade: "#bfa47c",
  shirt: "#1e1f27",
  pants: "#23252f",
  shoe: "#0e0e12",
  hairF: "#7a4126",
  hairFHi: "#9c5a36",
  dress: "#1c1c24",
  hairStyle: "spiky", // "spiky" | "fringe" (soft bangs falling over the forehead)
  glam: false,
  collar: "", // school uniform collar colour (empty = none)
  eyes: false, // big sparkly anime eyes (off = the faceless look)
  iris: "#6a3a2a", // iris colour for `eyes`
  uniform: false, // school uniform: short-sleeve shirt (jacket / dress colour) with pocket + badge, tucked in
  skirt: "", // woman with uniform: pleated skirt colour (empty = trousers in `legs`)
  bag: "", // backpack colour (straps in front, pack on the back view)
  gown: "", // woman: floor-length wedding skirt colour (empty = none)
  veil: false, // woman: bridal veil + pearl tiara
  bow: "", // man: bow tie colour + boutonniere (empty = none)
  legs: "", // woman: trouser colour under the tunic (áo dài / uniform); empty = bare legs // woman: stage look (sequin dress, tulle, belt, heels, earrings, hair clip, hair highlights)
};

// soft drop shadow + warm rim light from the top-left, so flat characters sit in painted backgrounds
export const CHAR_FX = (
  <defs>
    <filter id="charFx" filterUnits="userSpaceOnUse" x={-420} y={-980} width={840} height={1080}>
      {/* shortcut: unblurred offset shadow — a blurred one made renders ~5x slower */}
      <feOffset in="SourceAlpha" dx={12} dy={10} result="so" />
      <feFlood floodColor="#1a0b1f" floodOpacity={0.22} />
      <feComposite in2="so" operator="in" result="shadow" />
      <feOffset in="SourceAlpha" dx={6} dy={5} result="off" />
      <feComposite in="SourceAlpha" in2="off" operator="out" result="rim" />
      <feFlood floodColor="#ffd9a8" floodOpacity={0.7} />
      <feComposite in2="rim" operator="in" result="rimc" />
      <feMerge><feMergeNode in="shadow" /><feMergeNode in="SourceGraphic" /><feMergeNode in="rimc" /></feMerge>
    </filter>
  </defs>
);

export type Outfit = Partial<typeof COL>;

export type Pose = {
  bob?: number; // px, body up/down
  lean?: number; // deg, whole body
  head?: number; // deg tilt
  nod?: number; // 0..1 head drops forward (sad)
  lA1?: number; lA2?: number; // left arm shoulder / elbow
  rA1?: number; rA2?: number; // right arm
  lLift?: number; rLift?: number; // 0..1 leg lift (front-view walking)
  rHold?: React.ReactNode; rHoldTilt?: number; // prop in right hand, kept upright + tilt
  opacity?: number;
};

const Limb: React.FC<{
  x: number; y: number; a1: number; a2: number; l1: number; l2: number; w: number;
  c: string; shade: string; end: React.ReactNode; hold?: React.ReactNode; holdTilt?: number;
}> = ({ x, y, a1, a2, l1, l2, w, c, shade, end, hold, holdTilt = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${a1})`}>
    <rect x={-w / 2} y={-w / 2} width={w} height={l1 + w} rx={w / 2} fill={c} />
    <rect x={w / 6} y={-w / 2} width={w / 3} height={l1 + w} rx={w / 6} fill={shade} opacity={0.5} />
    <g transform={`translate(0,${l1}) rotate(${a2})`}>
      <rect x={-w / 2 + 1} y={-w / 2} width={w - 2} height={l2 + w / 2} rx={(w - 2) / 2} fill={c} />
      <rect x={w / 6} y={-w / 2} width={w / 3} height={l2 + w / 2} rx={w / 6} fill={shade} opacity={0.5} />
      <g transform={`translate(0,${l2})`}>
        {end}
        {hold && <g transform={`rotate(${-(a1 + a2) + holdTilt})`}>{hold}</g>}
      </g>
    </g>
  </g>
);

const Leg: React.FC<{ x: number; lift: number; c: string; shade: string; shoe: string; w: number; len: number }> = ({
  x, lift, c, shade, shoe, w, len,
}) => {
  // front view: a lifted leg reads as a shorter leg (knee comes toward camera), hip stays put
  const up = lift * 40;
  return (
    <g transform={`translate(${x},0)`}>
      <rect x={-w / 2} y={-len} width={w} height={len - up} rx={w / 2.4} fill={c} />
      <rect x={w / 8} y={-len} width={w / 3} height={len - up} rx={w / 6} fill={shade} opacity={0.45} />
      <ellipse cx={x < 0 ? -6 : 6} cy={-up - 4} rx={w * 0.75} ry={11} fill={shoe} />
    </g>
  );
};

// anime eye centred at (x,y): white, gradient iris, pupil, two catch-lights, lash line; blinks every few seconds
const Eye: React.FC<{ x: number; y: number; r: number; iris: string; lash: string; side: 1 | -1; lashes?: boolean; seed?: number }> = ({ x, y, r, iris, lash, side, lashes, seed = 0 }) => {
  const f = useCurrentFrame();
  const ph = (f + seed * 37) % 110;
  const open = ph < 4 ? 1 - Math.sin((ph / 4) * Math.PI) * 0.92 : 1;
  const id = `iris${iris.slice(1)}`;
  return (
    <g transform={`translate(${x},${y}) scale(1,${open})`}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a0e0a" /><stop offset="0.55" stopColor={iris} /><stop offset="1" stopColor="#f2c27a" /></linearGradient></defs>
      <ellipse rx={r * 0.95} ry={r * 1.15} fill="#fff" />
      <ellipse cy={r * 0.08} rx={r * 0.8} ry={r * 1.05} fill={`url(#${id})`} />
      <ellipse cy={r * 0.1} rx={r * 0.36} ry={r * 0.5} fill="#120806" />
      <circle cx={-r * 0.32 * side} cy={-r * 0.42} r={r * 0.36} fill="#fff" />
      <circle cx={r * 0.3 * side} cy={r * 0.45} r={r * 0.16} fill="#fff" opacity={0.9} />
      {/* lash line hugs the top of the eye, a little heavier at the outer corner */}
      <path d={`M${-r * 0.98 * side},${-r * 0.45} Q${-r * 0.2 * side},${-r * 1.45} ${r * 1.02 * side},${-r * 0.62}`} fill="none" stroke={lash} strokeWidth={r * 0.24} strokeLinecap="round" />
      {lashes && <path d={`M${r * 0.98 * side},${-r * 0.6} q${r * 0.3 * side},${-r * 0.05} ${r * 0.42 * side},${-r * 0.32} M${r * 0.78 * side},${-r * 0.88} q${r * 0.2 * side},${-r * 0.12} ${r * 0.26 * side},${-r * 0.42}`} fill="none" stroke={lash} strokeWidth={r * 0.14} strokeLinecap="round" />}
      {/* soft raised brow keeps the expression gentle */}
      <path d={`M${-r * 0.8 * side},${-r * 2.0} Q${r * 0.1 * side},${-r * 2.45} ${r * 0.95 * side},${-r * 2.05}`} fill="none" stroke={lash} strokeOpacity={0.55} strokeWidth={r * 0.16} strokeLinecap="round" />
    </g>
  );
};

// school-uniform bits: short sleeve cap following the shoulder angle, chest badge, backpack
const Sleeve: React.FC<{ x: number; y: number; a: number; w: number; l: number; c: string }> = ({ x, y, a, w, l, c }) => (
  <g transform={`translate(${x},${y}) rotate(${a})`}><rect x={-w / 2} y={-w / 2} width={w} height={l + w / 2} rx={w / 3} fill={c} /><rect x={-w / 2} y={l - 6} width={w} height={6} fill="#000" opacity={0.12} /></g>
);
const Badge: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}><rect x={-22} y={-9} width={44} height={18} rx={3} fill="#2a5bd7" /><rect x={-22} y={-9} width={14} height={18} rx={3} fill="#c62a35" /></g>
);
const Pack: React.FC<{ c: string; y: number; w: number; h: number }> = ({ c, y, w, h }) => (
  <g><rect x={-w / 2} y={y} width={w} height={h} rx={26} fill={c} /><rect x={-w / 2 + 16} y={y + h * 0.45} width={w - 32} height={h * 0.4} rx={14} fill="#000" opacity={0.15} /><rect x={-20} y={y - 14} width={40} height={20} rx={8} fill={c} /></g>
);
const Straps: React.FC<{ c: string; x: number; top: number; bot: number }> = ({ c, x, top, bot }) => (
  <g stroke={c} strokeWidth={12} strokeLinecap="round"><line x1={-x} y1={top} x2={-x - 6} y2={bot} /><line x1={x} y1={top} x2={x + 6} y2={bot} /></g>
);

export const Man: React.FC<{ x: number; y: number; s?: number; pose?: Pose; breathe?: boolean; back?: boolean; outfit?: Outfit; sing?: number }> = ({
  x, y, s = 1, pose = {}, breathe = true, back = false, outfit, sing,
}) => {
  const o = { ...COL, ...outfit };
  const f = useCurrentFrame();
  const {
    bob = 0, lean = 0, head = 0, nod = 0, lA1 = 6, lA2 = -4, rA1 = -6, rA2 = 4, lLift = 0, rLift = 0,
    rHold, rHoldTilt = 0, opacity = 1,
  } = pose;
  const br = breathe ? Math.sin(f / 18) : 0;
  const LEG = 240;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={opacity} filter="url(#charFx)">
      <ellipse cx={0} cy={4} rx={95} ry={16} fill="#000" opacity={0.28} />
      <g transform={`rotate(${lean},0,0)`}>
        <Leg x={-22} lift={lLift} c={o.pants} shade="#000" shoe={o.shoe} w={40} len={LEG} />
        <Leg x={22} lift={rLift} c={o.pants} shade="#000" shoe={o.shoe} w={40} len={LEG} />
        <g transform={`translate(0,${bob - Math.max(lLift, rLift) * 6 + br * 1.5})`}>
          {/* arms behind torso edge */}
          <Limb x={-70} y={-462} a1={lA1} a2={lA2} l1={112} l2={108} w={34} c={o.uniform ? o.skin : o.jacket} shade={o.uniform ? o.skinShade : o.jacketShade}
            end={<circle r={17} fill={o.skin} />} />
          {o.uniform && <Sleeve x={-70} y={-462} a={lA1} w={46} l={70} c={o.jacket} />}
          {/* torso */}
          <g transform={`translate(0,-250) scale(1,${1 + br * 0.008}) translate(0,250)`}>
            <path d="M-80,-470 Q-86,-360 -74,-236 L74,-236 Q86,-360 80,-470 Q0,-492 -80,-470 Z" fill={o.jacket} />
            <path d="M30,-478 Q84,-470 80,-470 Q86,-360 74,-236 L40,-236 Z" fill={o.jacketShade} opacity={0.6} />
            {back ? (
              o.bag ? <Pack c={o.bag} y={-450} w={130} h={190} /> : <path d="M0,-470 L0,-240" stroke={o.jacketShade} strokeWidth={5} />
            ) : o.uniform ? (
              <>
                <line x1={0} y1={-470} x2={0} y2={-250} stroke={o.jacketShade} strokeWidth={4} />
                {[-440, -390, -340, -290].map((by) => <circle key={by} cx={0} cy={by} r={4} fill={o.jacketShade} />)}
                <rect x={-62} y={-420} width={40} height={44} rx={4} fill="none" stroke={o.jacketShade} strokeWidth={4} />
                <Badge x={42} y={-410} />
                <rect x={-80} y={-250} width={160} height={16} rx={4} fill="#2c2c34" />
                <rect x={-10} y={-252} width={20} height={20} rx={3} fill="#c9b27a" />
                {o.collar && <path d="M-44,-486 L0,-472 L-10,-440 Z M44,-486 L0,-472 L10,-440 Z" fill={o.collar} />}
                {o.bag && <Straps c={o.bag} x={58} top={-478} bot={-300} />}
              </>
            ) : (
              <>
                <path d="M-26,-480 L26,-480 L22,-238 L-22,-238 Z" fill={o.shirt} />
                <path d="M-26,-480 L-46,-420 L-30,-330 L-22,-238" fill="none" stroke={o.jacketShade} strokeWidth={6} />
                <path d="M26,-480 L46,-420 L30,-330 L22,-238" fill="none" stroke={o.jacketShade} strokeWidth={6} />
                <rect x={-44} y={-262} width={88} height={14} rx={4} fill="#2c2c34" />
                <rect x={-8} y={-264} width={16} height={18} rx={3} fill="#c9b27a" />
                {o.collar && <path d="M-44,-486 L0,-472 L-10,-440 Z M44,-486 L0,-472 L10,-440 Z" fill={o.collar} />}
                {o.bow && <g><path d="M0,-468 L-26,-482 L-26,-452 Z M0,-468 L26,-482 L26,-452 Z" fill={o.bow} /><circle cy={-468} r={7} fill={o.bow} />
                  <g transform="translate(-52,-420)"><circle r={13} fill="#fff" /><circle r={6} fill="#ffd6e0" /><path d="M4,10 L12,30" stroke="#5a9a4a" strokeWidth={4} /></g></g>}
              </>
            )}
          </g>
          <Limb x={70} y={-462} a1={rA1} a2={rA2} l1={112} l2={108} w={34} c={o.uniform ? o.skin : o.jacket} shade={o.uniform ? o.skinShade : o.jacketShade}
            end={<circle r={17} fill={o.skin} />} hold={rHold} holdTilt={rHoldTilt} />
          {o.uniform && <Sleeve x={70} y={-462} a={rA1} w={46} l={70} c={o.jacket} />}
          {/* head */}
          <g transform={`translate(0,${-488 + nod * 22}) rotate(${head + nod * 8}) scale(1,${1 - nod * 0.06})`}>
            <rect x={-15} y={-26} width={30} height={34} fill={o.skinShade} />
            <ellipse cx={-50} cy={-66} rx={9} ry={14} fill={o.skinShade} />
            <ellipse cx={50} cy={-66} rx={9} ry={14} fill={o.skinShade} />
            <ellipse cx={0} cy={-72} rx={50} ry={60} fill={o.skin} />
            <path d="M22,-126 Q60,-90 44,-30 Q30,-12 0,-12 Q36,-60 22,-126 Z" fill={o.skinShade} opacity={0.45} />
            {o.hairStyle === "fringe" ? (
              back ? (
                <path d="M-56,-60 Q-68,-140 -30,-162 Q0,-178 30,-162 Q68,-140 56,-60 Q44,-44 26,-52 Q14,-38 0,-48 Q-14,-38 -26,-52 Q-44,-44 -56,-60 Z" fill={o.hairM} />
              ) : (
                <g transform={`rotate(${Math.sin(f / 16) * 1.2},0,-130)`}>
                  {/* textured crop: messy volume on top, tight sides, uneven pointed locks falling over the forehead */}
                  <path d="M-54,-84 Q-68,-120 -52,-142 Q-48,-168 -18,-164 Q2,-180 24,-166 Q54,-166 60,-132 Q68,-108 54,-86 L48,-98 Q46,-84 40,-72 Q38,-90 30,-102 Q24,-84 12,-66 Q16,-90 6,-106 Q-2,-90 -14,-76 Q-8,-96 -18,-108 Q-26,-92 -38,-80 Q-34,-98 -42,-106 Q-50,-96 -54,-84 Z" fill={o.hairM} />
                  <path d="M-30,-150 Q-10,-160 4,-150 M14,-158 Q34,-160 44,-140 M-44,-128 Q-36,-140 -24,-136" fill="none" stroke={o.hairMHi} strokeWidth={6} strokeLinecap="round" opacity={0.75} />
                </g>
              )
            ) : (
              <>
                <path
                  d="M-54,-78 L-66,-120 L-42,-112 L-48,-152 L-18,-130 L-10,-170 L12,-134 L34,-162 L40,-126 L68,-138 L58,-90 L48,-104 Q10,-118 -24,-108 L-40,-96 Z"
                  fill={o.hairM}
                />
                <path d="M-18,-130 L-10,-170 L12,-134 Z M34,-162 L40,-126 L22,-132 Z" fill={o.hairMHi} opacity={0.8} />
                {back && <path d="M-52,-90 Q-56,-30 -30,-18 Q0,-8 30,-18 Q56,-30 52,-90 Q0,-140 -52,-90 Z" fill={o.hairM} />}
              </>
            )}
            {o.eyes && !back && (
              <g>
                <Eye x={-20} y={-56} r={9} iris={o.iris} lash={o.hairM} side={-1} seed={3} />
                <Eye x={20} y={-56} r={9} iris={o.iris} lash={o.hairM} side={1} seed={3} />
                {sing !== undefined ? <ellipse cx={0} cy={-29} rx={6 + sing * 3} ry={2 + sing * 9} fill="#6a2a2a" />
                  : <path d="M-10,-30 Q0,-23 10,-30" fill="none" stroke="#8a4a3a" strokeWidth={4} strokeLinecap="round" />}
              </g>
            )}
          </g>
        </g>
      </g>
    </g>
  );
};

export const Woman: React.FC<{ x: number; y: number; s?: number; pose?: Pose; wind?: number; outfit?: Outfit; back?: boolean; smile?: number; sing?: number }> = ({
  x, y, s = 1, pose = {}, wind = 1, outfit, back = false, smile, sing,
}) => {
  const o = { ...COL, ...outfit };
  const f = useCurrentFrame();
  const { bob = 0, lean = 0, head = 0, nod = 0, lA1 = 4, lA2 = -2, rA1 = -4, rA2 = 2, opacity = 1, rHold, rHoldTilt = 0 } = pose;
  const sw = Math.sin(f / 14) * 10 * wind;
  const sw2 = Math.sin(f / 14 + 1) * 14 * wind;
  const br = Math.sin(f / 18);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={opacity} filter="url(#charFx)">
      <ellipse cx={0} cy={4} rx={70} ry={13} fill="#000" opacity={0.25} />
      <g transform={`rotate(${lean},0,0)`}>
        <g transform={`translate(0,${bob + br * 1.2})`}>
          {/* back hair, sways */}
          <g transform={`translate(0,${-452 + nod * 18}) rotate(${head + nod * 6})`}>
            <path
              d={`M-58,-70 C-96,20 ${-104 + sw},110 ${-80 + sw2},180 Q-40,200 0,190 Q40,200 ${80 + sw2},180 C${104 + sw},110 96,20 58,-70 Z`}
              fill={o.hairF}
            />
            {o.veil && <path d={`M-46,-110 C-120,0 ${-150 + sw},240 ${-170 + sw2},430 Q0,470 ${170 + sw2},430 C${150 + sw},240 120,0 46,-110 Z`} fill="#fff" opacity={0.42} />}
            <path d={`M30,-60 C70,20 ${74 + sw},110 ${60 + sw2},176 Q70,180 ${80 + sw2},180 C${104 + sw},110 96,20 58,-70 Z`} fill="#000" opacity={0.18} />
            {o.glam && (
              <g fill="none" stroke={o.hairFHi} strokeLinecap="round" opacity={0.85}>
                <path d={`M-44,-40 C-74,30 ${-86 + sw},110 ${-66 + sw2},176`} strokeWidth={7} />
                <path d={`M-24,-30 C-50,40 ${-56 + sw},120 ${-40 + sw2},184`} strokeWidth={4} />
                <path d={`M44,-40 C74,30 ${86 + sw},110 ${66 + sw2},176`} strokeWidth={5} opacity={0.6} />
                {/* soft curls at the ends */}
                <path d={`M${-84 + sw2},176 q-14,18 6,26 M${84 + sw2},176 q14,18 -6,26 M${-20 + sw2},192 q-10,16 6,22`} strokeWidth={8} stroke={o.hairF} />
              </g>
            )}
          </g>
          {(() => {
            const pants = o.legs && !(o.uniform && o.skirt);
            return <>
              <rect x={pants ? -34 : -30} y={-206} width={pants ? 30 : 22} height={200} rx={10} fill={pants ? o.legs : o.skin} />
              <rect x={pants ? 4 : 8} y={-206} width={pants ? 30 : 22} height={200} rx={10} fill={pants ? o.legs : o.skin} />
              {o.uniform && o.skirt && <><rect x={-31} y={-56} width={24} height={46} rx={6} fill="#fff" /><rect x={7} y={-56} width={24} height={46} rx={6} fill="#fff" /></>}
            </>;
          })()}
          <ellipse cx={-20} cy={-6} rx={18} ry={9} fill={o.shoe} />
          <ellipse cx={20} cy={-6} rx={18} ry={9} fill={o.shoe} />
          {o.glam && <g fill="#d8b35a"><rect x={-38} y={-14} width={6} height={14} /><rect x={32} y={-14} width={6} height={14} /><ellipse cx={-20} cy={-10} rx={16} ry={5} /><ellipse cx={20} cy={-10} rx={16} ry={5} /></g>}
          <Limb x={-50} y={-430} a1={lA1} a2={lA2} l1={100} l2={96} w={24} c={o.skin} shade={o.skinShade}
            end={<circle r={13} fill={o.skin} />} />
          {o.uniform && <Sleeve x={-50} y={-430} a={lA1} w={36} l={58} c={o.dress} />}
          {o.uniform ? (
            <g>
              {o.skirt
                ? <><path d={`M-50,-264 L50,-264 L${74 + sw * 0.2},-140 Q0,-128 ${-74 + sw * 0.2},-140 Z`} fill={o.skirt} />
                    <path d={`M-25,-262 L${-38 + sw * 0.2},-136 M0,-262 L${sw * 0.2},-130 M25,-262 L${38 + sw * 0.2},-136`} stroke="#000" strokeWidth={3} opacity={0.25} /></>
                : <path d="M-50,-264 L50,-264 L38,-190 L-38,-190 Z" fill={o.legs || o.pants} />}
              <path d="M-46,-440 L46,-440 L52,-252 L-52,-252 Z" fill={o.dress} />
              <path d="M16,-440 L46,-440 L52,-252 L26,-252 Z" fill="#000" opacity={0.12} />
              <line x1={0} y1={-430} x2={0} y2={-254} stroke="#000" strokeOpacity={0.15} strokeWidth={3} />
              {[-405, -360, -315].map((by) => <circle key={by} cx={0} cy={by} r={3.5} fill="#000" opacity={0.2} />)}
              <rect x={-52} y={-262} width={104} height={12} rx={4} fill="#2c2c34" />
              {!back && <Badge x={-26} y={-392} s={0.8} />}
              {o.bag && (back ? <Pack c={o.bag} y={-420} w={110} h={160} /> : <Straps c={o.bag} x={40} top={-444} bot={-300} />)}
            </g>
          ) : <>
          <path d={`M-48,-440 L48,-440 L${80 + sw * 0.3},-190 Q0,-176 ${-80 + sw * 0.3},-190 Z`} fill={o.dress} />
          <path d={`M18,-440 L48,-440 L${80 + sw * 0.3},-190 L44,-186 Z`} fill="#000" opacity={0.3} />
          {o.gown && <g>
            <path d={`M-52,-340 L52,-340 C84,-200 ${140 + sw * 0.3},-70 ${158 + sw * 0.4},0 Q0,22 ${-158 + sw * 0.4},0 C-140,-70 -84,-200 -52,-340 Z`} fill={o.gown} />
            <path d={`M20,-340 L52,-340 C84,-200 ${140 + sw * 0.3},-70 ${158 + sw * 0.4},0 L70,8 Z`} fill="#000" opacity={0.08} />
            <path d={`M-30,-320 Q${-70 + sw * 0.3},-150 ${-90 + sw * 0.4},4 M24,-320 Q${50 + sw * 0.3},-150 ${70 + sw * 0.4},8`} stroke="#000" strokeOpacity={0.07} strokeWidth={4} fill="none" />
            <path d={`M${-158 + sw * 0.4},0 ${Array.from({ length: 10 }).map((_, i) => `q16,14 32,0`).join(" ")}`} fill="none" stroke="#fff" strokeWidth={5} opacity={0.8} />
            <rect x={-52} y={-350} width={104} height={14} rx={6} fill="#f6e7c8" />
          </g>}
          {/* the wide skirt would hide the left arm drawn behind it: draw it again on top */}
          {o.gown && <Limb x={-50} y={-430} a1={lA1} a2={lA2} l1={100} l2={96} w={24} c={o.skin} shade={o.skinShade} end={<circle r={13} fill={o.skin} />} />}
          </>}
          <path d="M-48,-440 Q0,-420 48,-440" fill="none" stroke="#333342" strokeWidth={4} />
          {o.collar && !back && <path d="M-34,-446 L0,-430 L-8,-402 Z M34,-446 L0,-430 L8,-402 Z" fill={o.collar} />}
          {o.glam && (
            <g>
              {/* tulle overskirt, belt, sequins that twinkle */}
              <path d={`M-58,-330 L58,-330 L${104 + sw * 0.5},-176 Q0,-150 ${-104 + sw * 0.5},-176 Z`} fill="#fff" opacity={0.22} />
              <path d={`M-40,-300 L${-80 + sw * 0.4},-180 M0,-300 L${sw * 0.4},-168 M40,-300 L${80 + sw * 0.4},-180`} stroke="#000" strokeWidth={3} opacity={0.12} />
              <rect x={-58} y={-346} width={116} height={16} rx={6} fill="#d8b35a" />
              <circle cx={0} cy={-338} r={10} fill="#fff6c2" />
              <path d="M-48,-440 Q-24,-410 0,-428 Q24,-410 48,-440" fill="none" stroke="#d8b35a" strokeWidth={4} />
              {Array.from({ length: 18 }).map((_, i) => {
                const tw = Math.max(0, Math.sin(f / 4 + i * 1.9));
                return <circle key={i} cx={-36 + ((i * 29) % 72)} cy={-424 + ((i * 47) % 84)} r={1.5 + tw * 3} fill="#fff" opacity={0.3 + tw * 0.7} />;
              })}
              {Array.from({ length: 10 }).map((_, i) => {
                const tw = Math.max(0, Math.sin(f / 5 + i * 2.7));
                return <circle key={i} cx={-70 + ((i * 37) % 140) + sw * 0.3} cy={-300 + ((i * 53) % 110)} r={1 + tw * 2.5} fill="#fff" opacity={tw} />;
              })}
            </g>
          )}
          <Limb x={50} y={-430} a1={rA1} a2={rA2} l1={100} l2={96} w={24} c={o.skin} shade={o.skinShade}
            end={<circle r={13} fill={o.skin} />} hold={rHold} holdTilt={rHoldTilt} />
          {o.uniform && <Sleeve x={50} y={-430} a={rA1} w={36} l={58} c={o.dress} />}
          <g transform={`translate(0,${-452 + nod * 18}) rotate(${head + nod * 6})`}>
            <rect x={-12} y={-20} width={24} height={30} fill={o.skinShade} />
            <ellipse cx={0} cy={-62} rx={42} ry={52} fill={o.skin} />
            <path d="M16,-108 Q50,-80 38,-28 Q26,-12 0,-12 Q30,-56 16,-108 Z" fill={o.skinShade} opacity={0.4} />
            {/* fringe + side locks */}
            <path d="M-50,-60 C-56,-140 56,-140 50,-60 C38,-104 -6,-112 -50,-60 Z" fill={o.hairF} />
            <path d={`M-50,-70 C-62,-20 ${-60 + sw * 0.4},30 ${-46 + sw * 0.5},60 L-36,10 Z`} fill={o.hairF} />
            <path d={`M50,-70 C62,-20 ${60 + sw * 0.4},30 ${46 + sw * 0.5},60 L36,10 Z`} fill={o.hairF} />
            <path d="M-20,-118 C10,-126 34,-110 40,-90" fill="none" stroke={o.hairFHi} strokeWidth={6} strokeLinecap="round" />
            {o.veil && <g fill="#fffaf0">{[-36, -24, -12, 0, 12, 24, 36].map((tx, i) => <circle key={i} cx={tx} cy={-112 - Math.cos(tx / 40) * 8} r={i === 3 ? 7 : 4.5} />)}</g>}
            {o.eyes && !back && (
              <g>
                <Eye x={-18} y={-60} r={12.5} iris={o.iris} lash="#2a1410" side={-1} lashes />
                <Eye x={18} y={-60} r={12.5} iris={o.iris} lash="#2a1410" side={1} lashes />
              </g>
            )}
            {o.glam && !back && (
              <g>
                {/* wispy bangs, a star clip, drop earrings that swing */}
                <path d="M-36,-98 Q-32,-90 -35,-82 M-14,-106 Q-11,-96 -15,-88 M10,-106 Q9,-96 13,-88 M30,-98 Q29,-90 33,-82" fill="none" stroke={o.hairF} strokeWidth={6} strokeLinecap="round" />
                <path transform="translate(-34,-112) scale(0.5)" d="M0,-22 L6,-7 L22,-6 L10,4 L14,20 L0,11 L-14,20 L-10,4 L-22,-6 L-6,-7 Z" fill="#ffd166" stroke="#fff" strokeWidth={2} />
                {[-42, 42].map((ex) => (
                  <g key={ex} transform={`translate(${ex},-46) rotate(${Math.sin(f / 9 + ex) * 12})`}>
                    <line y2={16} stroke="#d8b35a" strokeWidth={2} /><circle cy={20} r={5} fill="#fff6c2" /><circle cy={20} r={10} fill="#fff6c2" opacity={0.3} />
                  </g>
                ))}
              </g>
            )}
            {smile !== undefined && !back && (
              <g>
                <path d={`M-14,-36 Q0,${-36 + smile * 14} 14,-36`} fill="none" stroke="#8a3b3b" strokeWidth={4} strokeLinecap="round" />
                <ellipse cx={o.eyes ? -29 : -24} cy={o.eyes ? -40 : -48} rx={10} ry={6} fill="#ff8fa3" opacity={Math.max(0, smile) * 0.7} />
                <ellipse cx={o.eyes ? 29 : 24} cy={o.eyes ? -40 : -48} rx={10} ry={6} fill="#ff8fa3" opacity={Math.max(0, smile) * 0.7} />
              </g>
            )}
            {/* singing: mouth opens with the vocal level (0..1) */}
            {sing !== undefined && !back && (
              <g>
                <ellipse cx={0} cy={-32} rx={7 + sing * 4} ry={2 + sing * 11} fill="#6a2232" />
                <ellipse cx={o.eyes ? -29 : -24} cy={o.eyes ? -40 : -50} rx={10} ry={6} fill="#ff8fa3" opacity={0.35 + sing * 0.3} />
                <ellipse cx={o.eyes ? 29 : 24} cy={o.eyes ? -40 : -50} rx={10} ry={6} fill="#ff8fa3" opacity={0.35 + sing * 0.3} />
              </g>
            )}
            {back && <path d={`M-52,-70 C-56,-130 56,-130 52,-70 C60,0 ${50 + sw},80 ${40 + sw2},150 L${-40 + sw2},150 C${-50 + sw},80 -60,0 -52,-70 Z`} fill={o.hairF} />}
            {back && o.veil && <path d={`M-48,-110 C-110,0 ${-140 + sw},240 ${-160 + sw2},430 Q0,460 ${160 + sw2},430 C${140 + sw},240 110,0 48,-110 Z`} fill="#fff" opacity={0.45} />}
          </g>
        </g>
      </g>
    </g>
  );
};

// keyframed pose: [[frame, Pose], ...] eased between keys
export const usePose = (keys: [number, Pose][]): Pose => {
  const f = useCurrentFrame();
  const nums = ["bob", "lean", "head", "nod", "lA1", "lA2", "rA1", "rA2", "lLift", "rLift", "rHoldTilt"] as const;
  const out: Record<string, number> = {};
  for (const k of nums) {
    const vals = keys.map(([, p]) => (p[k] ?? DEFAULTS[k]) as number);
    out[k] = keys.length === 1 ? vals[0] : interpolate(f, keys.map(([t]) => t), vals, {
      extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic),
    });
  }
  return out as Pose;
};
const DEFAULTS: Record<string, number> = { bob: 0, lean: 0, head: 0, nod: 0, lA1: 6, lA2: -4, rA1: -6, rA2: 4, lLift: 0, rLift: 0, rHoldTilt: 0 };

// front-view walk cycle for a given frame
export const walk = (f: number, speed = 1): Pose => {
  const p = (f * speed) / 7;
  return {
    lLift: Math.max(0, Math.sin(p)),
    rLift: Math.max(0, -Math.sin(p)),
    bob: -Math.abs(Math.sin(p)) * 6,
    lA1: 6 + Math.sin(p) * 14, lA2: -10,
    rA1: -6 + Math.sin(p) * 14, rA2: 10,
    lean: Math.sin(p) * 1.5,
  };
};

// Side-view man (faces +x; dir=-1 faces left) with a real walk cycle. step = frame counter while walking.
export const ManSide: React.FC<{ x: number; y: number; s?: number; dir?: 1 | -1; step?: number; nod?: number; outfit?: Outfit }> = ({
  x, y, s = 1, dir = 1, step, nod = 0, outfit,
}) => {
  const o = { ...COL, ...outfit };
  const moving = step !== undefined;
  const p = moving ? step / 5 : 0;
  // legs swing opposite each other; the knee bends while the leg travels forward
  const thigh = (ph: number) => -26 * Math.sin(ph);
  const knee = (ph: number) => (moving ? 6 + 42 * Math.max(0, Math.cos(ph)) : 2);
  const arm = (ph: number) => 22 * Math.sin(ph);
  const bob = moving ? -5 * Math.cos(2 * p) : 0;
  const shoe = <ellipse cx={16} cy={4} rx={30} ry={12} fill={o.shoe} />;
  const leg = (ph: number, back: boolean) => (
    <Limb x={0} y={-250} a1={thigh(ph)} a2={knee(ph)} l1={122} l2={116} w={40}
      c={back ? "#1a1c24" : o.pants} shade="#000" end={<g />} hold={shoe} />
  );
  const armL = (ph: number, back: boolean) => (
    <Limb x={-4} y={-458} a1={arm(ph)} a2={-14 - Math.max(0, -arm(ph)) * 0.6} l1={110} l2={106} w={32}
      c={back ? o.jacketShade : o.jacket} shade={o.jacketShade} end={<circle r={16} fill={back ? o.skinShade : o.skin} />} />
  );
  return (
    <g transform={`translate(${x},${y}) scale(${s * dir},${s})`} filter="url(#charFx)">
      <ellipse cx={0} cy={4} rx={80} ry={14} fill="#000" opacity={0.28} />
      <g transform={`translate(0,${bob})`}>
        {armL(p + Math.PI, true)}
        {leg(p + Math.PI, true)}
        {leg(p, false)}
        {/* torso, slight forward lean */}
        <g transform="rotate(-3,0,-250)">
          <path d="M-46,-474 Q-56,-360 -44,-234 L48,-234 Q58,-360 46,-474 Q0,-490 -46,-474 Z" fill={o.jacket} />
          <path d="M28,-474 L46,-474 Q58,-360 48,-234 L34,-234 Z" fill={o.shirt} />
          <path d="M-46,-474 Q-56,-360 -44,-234 L-20,-234 Q-30,-360 -22,-478 Z" fill={o.jacketShade} opacity={0.6} />
          <rect x={-44} y={-262} width={92} height={14} rx={4} fill="#2c2c34" />
        </g>
        {/* head in profile */}
        <g transform={`translate(4,${-488 + nod * 20}) rotate(${nod * 14})`}>
          <rect x={-14} y={-26} width={28} height={34} fill={o.skinShade} />
          <ellipse cx={0} cy={-72} rx={46} ry={58} fill={o.skin} />
          <path d="M42,-80 Q58,-66 44,-56 Z" fill={o.skin} />
          <ellipse cx={-8} cy={-68} rx={9} ry={14} fill={o.skinShade} />
          {o.hairStyle === "fringe" ? (
            <>
              <path d="M-46,-50 Q-62,-110 -42,-142 Q-22,-174 10,-164 Q46,-162 54,-122 Q58,-104 50,-92 Q50,-80 46,-70 Q40,-88 34,-98 Q30,-82 22,-72 Q22,-92 14,-104 Q6,-94 -2,-90 Q-12,-104 -22,-100 Q-30,-80 -34,-50 Z" fill={o.hairM} />
              <path d="M-30,-148 Q-6,-164 20,-152 M-40,-120 Q-30,-136 -14,-134" fill="none" stroke={o.hairMHi} strokeWidth={6} strokeLinecap="round" opacity={0.75} />
            </>
          ) : (
            <>
              <path d="M-48,-70 L-74,-96 L-50,-104 L-70,-136 L-36,-130 L-38,-164 L-6,-140 L8,-172 L22,-136 L48,-150 L44,-112 Q20,-124 -10,-112 L-30,-96 Z"
                fill={o.hairM} />
              <path d="M-38,-164 L-6,-140 L-30,-134 Z M8,-172 L22,-136 L4,-140 Z" fill={o.hairMHi} opacity={0.8} />
            </>
          )}
        </g>
        {armL(p, false)}
      </g>
    </g>
  );
};

// 2D cartoon turn: the old view squashes horizontally, then the new one unfolds (t: 0 -> 1)
export const Turn: React.FC<{ x: number; t: number; from: React.ReactNode; to: React.ReactNode }> = ({ x, t, from, to }) => {
  if (t <= 0) return <>{from}</>;
  if (t >= 1) return <>{to}</>;
  // flip at the midpoint so the body never goes see-through
  const k = t < 0.5 ? 1 - 1.4 * t : 0.3 + 1.4 * (t - 0.5);
  return <g transform={`translate(${x},0) scale(${k},1) translate(${-x},0)`}>{t < 0.5 ? from : to}</g>;
};

// Side-view woman (faces +x; dir=-1 faces left), same walk cycle as ManSide.
export const WomanSide: React.FC<{ x: number; y: number; s?: number; dir?: 1 | -1; step?: number; outfit?: Outfit; hold?: React.ReactNode }> = ({
  x, y, s = 1, dir = 1, step, outfit, hold,
}) => {
  const o = { ...COL, ...outfit };
  const moving = step !== undefined;
  const p = moving ? step / 5 : 0;
  const thigh = (ph: number) => -22 * Math.sin(ph);
  const knee = (ph: number) => (moving ? 6 + 36 * Math.max(0, Math.cos(ph)) : 2);
  const arm = (ph: number) => 18 * Math.sin(ph);
  const bob = moving ? -4 * Math.cos(2 * p) : 0;
  const sw = Math.sin((step ?? 0) / 6) * 8;
  const shoe = <ellipse cx={10} cy={3} rx={18} ry={8} fill={o.shoe} />;
  const leg = (ph: number, back: boolean) => (
    <Limb x={0} y={-200} a1={thigh(ph)} a2={knee(ph)} l1={98} l2={96} w={22}
      c={back ? o.skinShade : o.skin} shade={o.skinShade} end={<g />} hold={shoe} />
  );
  const armL = (ph: number, back: boolean, h?: React.ReactNode) => (
    <Limb x={0} y={-428} a1={arm(ph)} a2={-10} l1={98} l2={94} w={22}
      c={back ? o.skinShade : o.skin} shade={o.skinShade} end={<circle r={12} fill={back ? o.skinShade : o.skin} />} hold={h} />
  );
  return (
    <g transform={`translate(${x},${y}) scale(${s * dir},${s})`} filter="url(#charFx)">
      <ellipse cx={0} cy={4} rx={60} ry={12} fill="#000" opacity={0.25} />
      <g transform={`translate(0,${bob})`}>
        {/* long hair flows behind */}
        <path d={`M-10,-560 C-70,-540 -80,-440 ${-70 + sw},-330 Q-40,-300 -10,-340 Q-20,-440 20,-520 Z`} fill={o.hairF} />
        {o.veil && <path d={`M0,-560 C-90,-520 ${-150 + sw},-300 ${-200 + sw * 2},-90 Q-120,-60 -40,-120 Q-30,-400 20,-540 Z`} fill="#fff" opacity={0.45} />}
        {armL(p + Math.PI, true)}
        {leg(p + Math.PI, true)}
        {leg(p, false)}
        <path d={`M-30,-440 L30,-440 L${62 + sw * 0.4},-190 Q0,-180 ${-58 + sw * 0.4},-190 Z`} fill={o.dress} />
        {o.gown && <path d={`M-32,-340 L32,-340 C60,-200 ${100 + sw},-60 ${118 + sw},0 Q0,14 ${-110 + sw},0 C-90,-80 -56,-200 -32,-340 Z`} fill={o.gown} />}
        <rect x={-10} y={-470} width={22} height={34} fill={o.skinShade} />
        <ellipse cx={4} cy={-512} rx={40} ry={50} fill={o.skin} />
        <path d="M38,-520 Q50,-508 38,-500 Z" fill={o.skin} />
        <path d="M-40,-520 C-46,-580 30,-590 46,-530 C20,-556 -10,-548 -20,-500 Z" fill={o.hairF} />
        {armL(p, false, hold)}
      </g>
    </g>
  );
};
