import React from 'react';
import { GOST_STROKES } from '../drawings/gostConfig';
import { TRACTOR_CALLOUTS } from '../drawings/sheet2Data';
import { GostText } from './GostText';

export interface TractorK701VectorProps {
  x: number;
  y: number;
  scale?: number;
}

/**
 * Колесо трактора К-701 (шина 28.1R26 с 18 шевронными грунтозацепами, двумя парами колец обода,
 * планетарным редуктором и 8 болтами) 1:1 по чертежу КП 23.02.04.163-2026 КЭ.
 */
const TractorWheel: React.FC<{ cx: number; cy: number; r: number }> = ({
  cx,
  cy,
  r,
}) => {
  const M = GOST_STROKES.medium * 0.78;
  const T = GOST_STROKES.thin * 0.78;
  const H = GOST_STROKES.hairline * 0.78;
  const lugCount = 18;
  const boltCount = 8;

  const pt = (rad: number, deg: number): [number, number] => {
    const a = (deg * Math.PI) / 180;
    return [cx + rad * Math.cos(a), cy + rad * Math.sin(a)];
  };

  // 18 chevron tread blocks matching image_114bbd79.png & image_90d97368.png:
  // flat angled main pad + rounded-tip bevel toe extending slightly to outer radius r
  const lugs = Array.from({ length: lugCount }, (_, i) => {
    const baseDeg = i * (360 / lugCount) - 92;
    // Main skewed pad (straight outer chord edge)
    const [m1x, m1y] = pt(r - 3.65, baseDeg - 2.4);
    const [o1x, o1y] = pt(r - 0.65, baseDeg - 7.8);
    const [o2x, o2y] = pt(r - 1.25, baseDeg + 3.0);
    const [m2x, m2y] = pt(r - 3.65, baseDeg + 7.2);
    // Leading rounded-tip shoulder toe (reaches radius r)
    const [t1x, t1y] = pt(r - 0.55, baseDeg + 3.4);
    const [t2x, t2y] = pt(r, baseDeg + 7.2);
    const [t3x, t3y] = pt(r - 0.35, baseDeg + 11.4);
    const [t4x, t4y] = pt(r - 2.45, baseDeg + 12.2);

    const mainD = `M ${m1x.toFixed(2)} ${m1y.toFixed(2)} L ${o1x.toFixed(2)} ${o1y.toFixed(2)} L ${o2x.toFixed(2)} ${o2y.toFixed(2)} L ${m2x.toFixed(2)} ${m2y.toFixed(2)} Z`;
    const toeD = `M ${o2x.toFixed(2)} ${o2y.toFixed(2)} L ${t1x.toFixed(2)} ${t1y.toFixed(2)} Q ${t2x.toFixed(2)} ${t2y.toFixed(2)} ${t3x.toFixed(2)} ${t3y.toFixed(2)} L ${t4x.toFixed(2)} ${t4y.toFixed(2)} L ${m2x.toFixed(2)} ${m2y.toFixed(2)} Z`;

    return (
      <g key={`lug-${i}`}>
        <path
          d={mainD}
          fill="#ffffff"
          stroke="#000000"
          strokeWidth={M}
          strokeLinejoin="round"
        />
        <path
          d={toeD}
          fill="#ffffff"
          stroke="#000000"
          strokeWidth={T}
          strokeLinejoin="round"
        />
      </g>
    );
  });

  return (
    <g>
      {/* Tire sidewall base */}
      <circle cx={cx} cy={cy} r={r - 3.6} fill="#ffffff" stroke="#000000" strokeWidth={M} />
      {/* 18 chevron tread lugs */}
      {lugs}
      {/* Outer & middle rim ring pairs with clear annular gap (per image_114bbd79.png) */}
      <circle cx={cx} cy={cy} r={r * 0.625} fill="#ffffff" stroke="#000000" strokeWidth={M} />
      <circle cx={cx} cy={cy} r={r * 0.592} fill="none" stroke="#000000" strokeWidth={T} />
      <circle cx={cx} cy={cy} r={r * 0.505} fill="none" stroke="#000000" strokeWidth={M} />
      <circle cx={cx} cy={cy} r={r * 0.468} fill="none" stroke="#000000" strokeWidth={T} />

      {/* Planetary hub */}
      <circle cx={cx} cy={cy} r={r * 0.245} fill="#ffffff" stroke="#000000" strokeWidth={M} />
      <circle cx={cx} cy={cy} r={r * 0.105} fill="#ffffff" stroke="#000000" strokeWidth={M} />

      {/* 8 Lug bolts placed symmetrically between crosshairs (offset 22.5 deg) */}
      {Array.from({ length: boltCount }, (_, i) => {
        const ang = (i * 2 * Math.PI) / boltCount + Math.PI / boltCount;
        const bx = cx + r * 0.178 * Math.cos(ang);
        const by = cy + r * 0.178 * Math.sin(ang);
        return (
          <circle
            key={`bolt-${i}`}
            cx={bx}
            cy={by}
            r={0.82}
            fill="#333333"
            stroke="#000000"
            strokeWidth={T * 0.9}
          />
        );
      })}

      {/* GOST dash-dot centerlines extending outside rim rings */}
      <line
        x1={cx - r * 0.78}
        y1={cy}
        x2={cx + r * 0.78}
        y2={cy}
        stroke="#000000"
        strokeWidth={H}
        strokeDasharray="5,1.2,0.8,1.2"
      />
      <line
        x1={cx}
        y1={cy - r * 0.78}
        x2={cx}
        y2={cy + r * 0.78}
        stroke="#000000"
        strokeWidth={H}
        strokeDasharray="5,1.2,0.8,1.2"
      />
    </g>
  );
};

/**
 * Точная векторная копия чертежа трактора К-701 с 7 позиционными выносками
 * по оригиналу КП 23.02.04.163-2026 КЭ.
 */
export const TractorK701Vector: React.FC<TractorK701VectorProps> = ({
  x,
  y,
  scale = 1.32,
}) => {
  const M = GOST_STROKES.medium * 0.78;
  const T = GOST_STROKES.thin * 0.78;
  const H = GOST_STROKES.hairline * 0.78;
  const groundY = 126.5;

  // GOST 2.306 soil hatching: grouped clusters of 3 diagonal strokes along ground line
  const hatchLines: React.ReactNode[] = [];
  for (let gx = 53.0; gx <= 203.0; gx += 3.4) {
    for (let k = 0; k < 3; k++) {
      const hx = gx + k * 0.72;
      hatchLines.push(
        <line
          key={`${gx.toFixed(1)}-${k}`}
          x1={hx}
          y1={groundY}
          x2={hx - 1.4}
          y2={groundY + 2.3}
          stroke="#000000"
          strokeWidth={T * 0.9}
        />,
      );
    }
  }

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Ground line + GOST hatching */}
      <line x1={52.0} y1={groundY} x2={208.5} y2={groundY} stroke="#000000" strokeWidth={M} />
      {hatchLines}

      {/* ============================================================
          FRONT BUMPER, BELLY FRAME & HOOD (matching image_114bbd79.png)
          ============================================================ */}
      {/* Lower engine sump / belly frame under skirt (x=35.0..54.5, y=92.6..96.0) + mudguard foot step */}
      <polygon
        points="35.0,92.6 54.5,92.6 54.5,96.0 35.0,96.0"
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={M}
        strokeLinejoin="round"
      />
      <rect
        x={54.5}
        y={92.6}
        width={10.5}
        height={1.8}
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={T}
      />

      {/* Front hood & sloped radiator nose */}
      <polygon
        points="17.8,56.0 30.0,51.5 72.5,48.0 72.5,89.0 31.0,89.0 31.0,84.5 21.0,84.5"
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={M}
        strokeLinejoin="round"
      />
      {/* Top hood ridge bevel line */}
      <polyline
        points="18.3,59.6 30.2,55.3 72.5,51.8"
        fill="none"
        stroke="#000000"
        strokeWidth={T}
      />
      {/* Front nose vertical panel seam */}
      <line x1={30.0} y1={51.5} x2={31.0} y2={84.5} stroke="#000000" strokeWidth={M} />
      {/* Front grille vertical louver slot */}
      <rect
        x={26.3}
        y={63.5}
        width={1.25}
        height={13.2}
        rx={0.6}
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={M}
      />

      {/* Horizontal hood belt molding */}
      <line x1={30.6} y1={68.7} x2={72.5} y2={68.7} stroke="#000000" strokeWidth={M} />
      <line x1={30.7} y1={70.2} x2={72.5} y2={70.2} stroke="#000000" strokeWidth={M} />

      {/* Side trapezoid panel (target of callout 1) - ends cleanly above y=84.5 skirt */}
      <polygon
        points="34.2,72.0 61.5,72.0 51.8,82.8 34.2,82.8"
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={M}
        strokeLinejoin="round"
      />

      {/* Front bumper bar & skirt ending cleanly at x=53.5 (no overlap over mudguard slope) */}
      <polygon
        points="17.4,84.5 53.5,84.5 53.5,92.6 20.0,92.6 17.4,89.0"
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={M}
        strokeLinejoin="round"
      />
      <line x1={17.4} y1={87.2} x2={21.5} y2={87.2} stroke="#000000" strokeWidth={M} />
      <line x1={21.5} y1={84.5} x2={21.5} y2={92.6} stroke="#000000" strokeWidth={T} />
      <line x1={24.2} y1={84.5} x2={24.2} y2={92.6} stroke="#000000" strokeWidth={T} />
      <line x1={31.0} y1={84.5} x2={31.0} y2={92.6} stroke="#000000" strokeWidth={M} />
      {/* Dark horizontal slot centered inside front bumper face (x=24.2..31.0) */}
      <rect
        x={24.2}
        y={87.6}
        width={6.8}
        height={1.85}
        fill="#333333"
        stroke="#000000"
        strokeWidth={T}
      />

      {/* Raised cowl bulkhead behind hood (x=72.5..91.8) */}
      <rect
        x={72.5}
        y={46.5}
        width={19.5}
        height={24.5}
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={M}
      />
      <line x1={72.5} y1={48.0} x2={91.8} y2={48.0} stroke="#000000" strokeWidth={T} />

      {/* Horizontal shelf right of vertical column x=53.5..55.3 */}
      <rect
        x={53.5}
        y={84.5}
        width={1.8}
        height={8.1}
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={M}
      />
      <polygon
        points="55.3,84.5 60.5,84.5 55.3,90.0"
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={M}
        strokeLinejoin="round"
      />
      <line x1={55.3} y1={92.6} x2={61.2} y2={92.6} stroke="#000000" strokeWidth={M} />

      {/* Front mudguard / fender arch starting cleanly right of vertical strip x=55.3 */}
      <polygon
        points="55.3,89.4 69.5,73.0 94.5,73.0 103.5,78.5 110.5,86.0 113.5,95.2 109.5,95.2 103.5,83.0 93.5,75.0 70.5,75.0 55.3,91.4"
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={M}
        strokeLinejoin="round"
      />
      <polyline
        points="55.4,90.4 70.0,74.1 94.0,74.1 102.6,79.5 109.2,86.5 112.0,95.2"
        fill="none"
        stroke="#000000"
        strokeWidth={T}
      />
      {/* Rear horizontal fender brace above front wheel rear side (x=105..113.5) */}
      <line x1={105.0} y1={89.2} x2={113.5} y2={89.2} stroke="#000000" strokeWidth={M} />

      {/* ============================================================
          CENTER CHASSIS, ARTICULATION JOINT & HYDRAULIC HOSE (matching image_e26c6dd5.png)
          ============================================================ */}
      {/* Center vertical frame column under cab (2 clean panels divided at x=118.5, ends at y=100.8) */}
      <rect
        x={113.5}
        y={70.5}
        width={13.0}
        height={30.3}
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={M}
      />
      <line x1={118.5} y1={70.5} x2={118.5} y2={100.8} stroke="#000000" strokeWidth={M} />
      {/* Cab front under-bracket step (small angled wedge under front cab corner) */}
      <polygon
        points="91.8,70.5 99.5,70.5 99.5,73.2 94.5,73.2"
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={M}
        strokeLinejoin="round"
      />
      <rect
        x={99.5}
        y={70.5}
        width={14.0}
        height={2.6}
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={T}
      />

      {/* Lower longitudinal axle beam entering U-bracket with clear slot gap (y=101.8..105.0) */}
      <rect
        x={110.0}
        y={101.8}
        width={13.2}
        height={3.2}
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={M}
      />

      {/* Articulation lower U-bracket (open pocket around end of beam + lower lug, per image_e26c6dd5.png) */}
      <path
        d="M 126.5 100.6 L 132.2 100.6 L 132.2 108.8 L 121.8 108.8 L 121.8 105.6 L 124.4 105.6 L 124.4 102.0 L 126.5 102.0 Z"
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={M}
        strokeLinejoin="round"
      />

      {/* Smoothly curved L-arm lower bracket entering U-slot (target of callout 4) */}
      <path
        d="M 124.8 102.2 L 140.5 102.2 Q 142.8 102.2, 142.8 99.8 L 142.8 97.4 L 148.0 97.4 L 148.0 100.5 Q 148.0 105.8, 142.5 105.8 L 124.8 105.8 Z"
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={M}
        strokeLinejoin="round"
      />

      {/* Upper curved steering lug + piston rod + sleeve (matching image_e26c6dd5.png) */}
      <path
        d="M 126.5 85.4 L 143.5 85.4 Q 148.0 85.4, 148.0 89.8 L 148.0 91.5 L 142.8 91.5 L 142.8 89.8 Q 142.8 88.6, 141.2 88.6 L 126.5 88.6 Z"
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={M}
        strokeLinejoin="round"
      />
      {/* Piston rod from center column into cylinder sleeve */}
      <rect
        x={126.5}
        y={93.2}
        width={12.0}
        height={2.2}
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={M}
      />
      {/* Cylinder sleeve / U-clevis barrel */}
      <path
        d="M 134.8 91.2 L 148.0 91.2 L 148.0 97.4 L 134.8 97.4 L 134.8 95.8 L 139.2 95.8 L 139.2 92.8 L 134.8 92.8 Z"
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={M}
        strokeLinejoin="round"
      />

      {/* Vertical articulation hinge plate (x=148.0..151.0, y=85.4..103.5) */}
      <rect
        x={148.0}
        y={85.4}
        width={3.0}
        height={18.1}
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={M}
      />

      {/* Rear frame step & horizontal axle line to rear tire (targets of callouts 2 and 6) */}
      <rect
        x={151.0}
        y={89.2}
        width={6.8}
        height={3.6}
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={M}
      />
      <rect
        x={153.2}
        y={92.8}
        width={6.8}
        height={9.0}
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={M}
      />
      <line x1={151.0} y1={101.8} x2={160.2} y2={101.8} stroke="#000000" strokeWidth={M} />

      {/* Curved hydraulic hose (target of callout 7) connecting to rear bracket box */}
      <rect
        x={126.5}
        y={72.0}
        width={2.5}
        height={3.0}
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={M}
      />
      <path
        d="M 129.0 73.2 C 141.0 73.2, 141.5 85.0, 152.2 85.8 L 152.2 87.2 C 140.2 86.2, 139.8 74.6, 129.0 74.6 Z"
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={M}
      />

      {/* Rear bracket box with circle & overhanging flat cap plate (clear left of rear tire) */}
      <rect
        x={152.2}
        y={81.8}
        width={5.6}
        height={11.0}
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={M}
      />
      <rect
        x={149.8}
        y={80.2}
        width={9.4}
        height={1.6}
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={M}
      />
      <circle cx={155.0} cy={86.2} r={1.45} fill="#ffffff" stroke="#000000" strokeWidth={M} />

      {/* ============================================================
          REAR FENDER, 3-POINT HITCH & LIFT CYLINDER (matching image_90d97368.png)
          ============================================================ */}
      {/* Vertical hydraulic lift cylinder & upper 3-point hitch strut drawn behind rear fender */}
      <rect
        x={199.8}
        y={72.2}
        width={2.0}
        height={9.8}
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={T}
      />
      <rect
        x={198.8}
        y={62.2}
        width={4.0}
        height={10.2}
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={M}
      />
      <polygon
        points="195.6,60.2 203.4,60.2 203.4,62.2 195.4,62.2"
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={M}
        strokeLinejoin="round"
      />

      {/* Upper 3-point hitch strut seated behind fender corner + top ring eye */}
      <polygon
        points="191.4,71.2 198.0,53.5 200.0,53.8 195.7,73.2"
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={M}
        strokeLinejoin="round"
      />
      <line x1={193.4} y1={71.8} x2={198.4} y2={58.6} stroke="#000000" strokeWidth={T} />
      <rect
        x={197.0}
        y={56.2}
        width={2.6}
        height={4.8}
        transform="rotate(14 198.3 58.6)"
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={T}
      />
      <circle cx={199.8} cy={50.8} r={2.5} fill="#ffffff" stroke="#000000" strokeWidth={M} />
      <circle cx={199.8} cy={50.8} r={1.25} fill="#ffffff" stroke="#000000" strokeWidth={T} />

      {/* Rear mudguard / fender outer & inner profiles ending with perpendicular 45° chamfer */}
      <polygon
        points="157.0,91.0 166.5,70.5 191.4,70.5 210.4,89.5 208.6,91.3 190.7,72.5 167.5,72.5 159.0,91.0"
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={M}
        strokeLinejoin="round"
      />
      {/* Rear fender inner plate */}
      <polygon
        points="167.5,72.5 190.7,72.5 207.4,90.0 203.7,94.2 167.5,87.0"
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={T}
      />
      <line x1={189.8} y1={72.5} x2={189.8} y2={85.0} stroke="#000000" strokeWidth={T} />

      {/* Rear lower hitch eyelet mounted directly on 45° rear fender bevel */}
      <g transform="translate(206.4, 85.4) rotate(45)">
        {/* Mounting foot pad flush on fender slope */}
        <rect
          x={-2.2}
          y={-1.1}
          width={4.4}
          height={1.1}
          fill="#ffffff"
          stroke="#000000"
          strokeWidth={M}
        />
        {/* Stepped twin collar boss */}
        <rect
          x={-1.6}
          y={-2.5}
          width={3.2}
          height={1.4}
          fill="#ffffff"
          stroke="#000000"
          strokeWidth={M}
        />
        <rect
          x={-1.25}
          y={-3.8}
          width={2.5}
          height={1.3}
          fill="#ffffff"
          stroke="#000000"
          strokeWidth={M}
        />
        {/* Double concentric eyelet ring + 45° axis crosshairs */}
        <circle cx={0} cy={-6.4} r={2.7} fill="#ffffff" stroke="#000000" strokeWidth={M} />
        <circle cx={0} cy={-6.4} r={1.3} fill="#ffffff" stroke="#000000" strokeWidth={T} />
        <line x1={-3.8} y1={-6.4} x2={3.8} y2={-6.4} stroke="#000000" strokeWidth={H} />
        <line x1={0} y1={-2.6} x2={0} y2={-10.2} stroke="#000000" strokeWidth={H} />
      </g>

      {/* ============================================================
          EXHAUST STACK & REAR TANK BEHIND CAB
          ============================================================ */}
      {/* Clean single-contour exhaust pipe matching photo 700 (no inner box) */}
      <rect
        x={78.4}
        y={28.2}
        width={4.8}
        height={39.3}
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={M}
      />
      {/* Upper tailpipe collar & oval muffler tip */}
      <path
        d="M 79.1 28.2 L 79.1 22.0 C 79.1 19.4, 82.5 19.4, 82.5 22.0 L 82.5 28.2 Z"
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={M}
      />
      <line x1={79.1} y1={25.5} x2={82.5} y2={25.5} stroke="#000000" strokeWidth={T} />
      <ellipse cx={80.8} cy={22.6} rx={1.45} ry={2.15} fill="#ffffff" stroke="#000000" strokeWidth={M} />

      {/* Rear reservoir housing + vertical cylindrical tank */}
      <path
        d="M 129.0 45.8 L 145.0 45.8 C 146.8 45.8, 147.8 46.8, 147.8 48.6 L 147.8 64.5 L 129.0 64.5 Z"
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={M}
      />
      <polygon
        points="129.0,64.5 147.8,64.5 147.8,67.4 129.0,70.5"
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={M}
      />
      <line x1={129.0} y1={67.4} x2={147.8} y2={67.4} stroke="#000000" strokeWidth={M} />
      <rect
        x={136.0}
        y={44.0}
        width={7.4}
        height={22.6}
        rx={3.7}
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={M}
      />
      <line x1={136.0} y1={47.5} x2={143.4} y2={47.5} stroke="#000000" strokeWidth={T} />
      <line x1={136.0} y1={63.2} x2={143.4} y2={63.2} stroke="#000000" strokeWidth={T} />

      {/* ============================================================
          CAB (КАБИНА)
          ============================================================ */}
      <polygon
        points="95.0,24.8 125.5,24.8 129.0,50.0 129.0,70.5 91.8,70.5 91.8,53.0"
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={M}
        strokeLinejoin="round"
      />
      {/* Cab roof cap */}
      <rect
        x={94.2}
        y={22.2}
        width={32.2}
        height={2.6}
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={M}
      />
      <line x1={94.2} y1={23.4} x2={126.4} y2={23.4} stroke="#000000" strokeWidth={T} />
      <line x1={96.8} y1={22.2} x2={96.8} y2={24.8} stroke="#000000" strokeWidth={T} />
      <line x1={123.6} y1={22.2} x2={123.6} y2={24.8} stroke="#000000" strokeWidth={T} />

      {/* Cab lower sill bar */}
      <line x1={91.8} y1={67.4} x2={129.0} y2={67.4} stroke="#000000" strokeWidth={M} />
      <line x1={91.8} y1={69.2} x2={129.0} y2={69.2} stroke="#000000" strokeWidth={T} />

      {/* Door pillars & sill frame */}
      <line x1={102.2} y1={24.8} x2={102.2} y2={67.4} stroke="#000000" strokeWidth={M} />
      <line x1={118.2} y1={24.8} x2={118.2} y2={67.4} stroke="#000000" strokeWidth={M} />

      {/* Front corner window */}
      <polygon
        points="97.2,26.8 100.8,26.8 100.4,52.0 93.6,47.5"
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={M}
        strokeLinejoin="round"
      />
      {/* Main door window */}
      <rect
        x={104.2}
        y={27.5}
        width={12.0}
        height={26.0}
        rx={1.1}
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={M}
      />
      {/* Rear quarter window */}
      <polygon
        points="119.8,26.8 124.2,26.8 127.6,47.5 123.2,52.0 119.8,52.0"
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={M}
        strokeLinejoin="round"
      />

      {/* Door handle & rear cab latch bracket */}
      <rect
        x={109.6}
        y={57.0}
        width={4.2}
        height={0.85}
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={T}
      />
      <rect
        x={113.0}
        y={56.6}
        width={2.1}
        height={1.6}
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={T}
      />
      <rect
        x={129.0}
        y={55.5}
        width={2.5}
        height={2.6}
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={M}
      />

      {/* ============================================================
          WHEELS (drawn over lower chassis)
          ============================================================ */}
      <TractorWheel cx={87.5} cy={102.0} r={24.5} />
      <TractorWheel cx={181.2} cy={102.0} r={24.5} />

      {/* ============================================================
          7 CALLOUT LEADERS WITH GOST SHELVES (1, 3, 4, 7, 2, 6, 5)
          ============================================================ */}
      {TRACTOR_CALLOUTS.map((c) => {
        const attachX = c.leaderSide === 'left' ? c.shelfStartX : c.shelfEndX;
        const textX = (c.shelfStartX + c.shelfEndX) / 2;
        return (
          <g key={c.num}>
            <line
              x1={c.targetX}
              y1={c.targetY}
              x2={attachX}
              y2={c.shelfY}
              stroke="#000000"
              strokeWidth={T}
            />
            <line
              x1={c.shelfStartX}
              y1={c.shelfY}
              x2={c.shelfEndX}
              y2={c.shelfY}
              stroke="#000000"
              strokeWidth={T}
            />
            {c.hasDot && <circle cx={c.targetX} cy={c.targetY} r={0.65} fill="#000000" />}
            <GostText x={textX} y={c.shelfY - 3.6} size={5.2}>
              {c.num}
            </GostText>
          </g>
        );
      })}
    </g>
  );
};
