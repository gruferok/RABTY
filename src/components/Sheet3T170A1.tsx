import React from 'react';
import {
  GOST_DIMENSIONS,
  GOST_STROKES,
  SHEET_PAPER_BLEED,
} from '../drawings/gostConfig';
import { ROLLER_ROUTE } from '../works/t170/t170Data';
import {
  T170_PLAN_BOXES,
  T170_PLAN_GEOMETRY,
  T170_ROLLER_GEOMETRY,
  T170_SPEC_ROWS,
  T170_TECH_REQ_LINES,
  T170_TEP_ROWS,
} from '../works/t170/t170A1Layout';
import { Form1TitleBlock, GostSheetFrame } from './GostFrame';
import { GostText } from './GostText';

export interface Sheet3T170A1Props {
  svgRef?: React.Ref<SVGSVGElement>;
}

const DimensionTick: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <line
    x1={x - 1.5}
    y1={y + 1.5}
    x2={x + 1.5}
    y2={y - 1.5}
    stroke="#000000"
    strokeWidth={GOST_STROKES.thin}
  />
);

const RoughnessMark: React.FC<{
  x: number;
  y: number;
  label: string;
  flipY?: boolean;
}> = ({ x, y, label, flipY = false }) => {
  const dir = flipY ? 1 : -1;
  return (
    <g>
      <polyline
        points={`${x - 2.2},${y + dir * 3.8} ${x},${y} ${x + 4.4},${y + dir * 7.6} ${x + 15.5},${y + dir * 7.6}`}
        fill="none"
        stroke="#000000"
        strokeWidth={GOST_STROKES.thin}
        strokeLinejoin="round"
      />
      <GostText x={x + 10.2} y={y + dir * 10.2} size={3.1} maxWidth={12}>
        {label}
      </GostText>
    </g>
  );
};

export const Sheet3T170A1: React.FC<Sheet3T170A1Props> = ({ svgRef }) => {
  const { width: sheetW, height: sheetH } = GOST_DIMENSIONS.A1;
  const viewW = sheetW + SHEET_PAPER_BLEED * 2;
  const viewH = sheetH + SHEET_PAPER_BLEED * 2;

  const S = GOST_STROKES.thick;
  const M = GOST_STROKES.medium;
  const T = GOST_STROKES.thin;
  const H = GOST_STROKES.hairline;

  const designation = 'КР 23.02.04.170-2026 ПЧ';

  const { scale: planScale, x: planX, y: planY, w: planW, h: planH, wallThickM, partThickM } =
    T170_PLAN_GEOMETRY;
  const px = (m: number) => planX + m * planScale;
  const py = (m: number) => planY + m * planScale;
  const pm = (m: number) => m * planScale;

  // Double-line wall segment helper (like Sheet1WorkshopPlan)
  const renderWallBar = (xm: number, ym: number, wm: number, hm: number, key: string) => (
    <rect
      key={key}
      x={px(xm)}
      y={py(ym)}
      width={pm(wm)}
      height={pm(hm)}
      fill="#ffffff"
      stroke="#000000"
      strokeWidth={M}
    />
  );

  // Outer wall with window bays (double-lined + center glazing mullion)
  const renderOuterWallH = (
    xStart: number,
    xEnd: number,
    yTop: number,
    thick: number,
    windows: Array<[number, number]>,
    prefix: string,
  ) => {
    const els: React.ReactNode[] = [];
    let cur = xStart;
    windows.forEach(([w0, w1], idx) => {
      if (w0 > cur) {
        els.push(renderWallBar(cur, yTop, w0 - cur, thick, `${prefix}-w-${idx}`));
      }
      els.push(
        <g key={`${prefix}-win-${idx}`}>
          <rect
            x={px(w0)}
            y={py(yTop)}
            width={pm(w1 - w0)}
            height={pm(thick)}
            fill="#ffffff"
            stroke="#000000"
            strokeWidth={T}
          />
          <line
            x1={px(w0)}
            y1={py(yTop + thick * 0.5)}
            x2={px(w1)}
            y2={py(yTop + thick * 0.5)}
            stroke="#000000"
            strokeWidth={H}
          />
        </g>,
      );
      cur = w1;
    });
    if (cur < xEnd) {
      els.push(renderWallBar(cur, yTop, xEnd - cur, thick, `${prefix}-end`));
    }
    return els;
  };

  // Specification table flush above Form 1 Title Block (x=651..836, bottom=534)
  const specX = 651;
  const specW = 185;
  const specBottom = 534;
  const specHeaderH = 9;
  const specRowH = 9.0;
  const specTotalRows = T170_SPEC_ROWS.length + 1; // 18 items + ИТОГО
  const specTotalH = specHeaderH + specTotalRows * specRowH; // 9 + 19*9 = 180mm
  const specY = specBottom - specTotalH; // 354mm
  // Columns totaling 185mm: Поз(8), Обозначение(30), Наименование(90), Кол.(9), Габариты(27), Примечание(21)
  const specCols = [0, 8, 38, 128, 137, 164, 185];

  // Roller geometry (M 1:1)
  const {
    rx,
    ry,
    halfW,
    halfGroove,
    rFlange,
    rTread,
    rCone,
    rBore,
    rInner,
    boreDepth,
    chamferLen,
    boltRadius,
    boltDepth,
    boltMinorHalf,
    boltMajorHalf,
  } = T170_ROLLER_GEOMETRY;
  const xL = rx - halfW;
  const xR = rx + halfW;
  const xGL = rx - halfGroove;
  const xGR = rx + halfGroove;

  // Route table (bottom-left: x=34..438, y=354..468)
  const rtX = 34;
  const rtY = 354;
  const rtColW = [14, 174, 124, 34, 29, 29]; // total 404mm
  const rtTotalW = rtColW.reduce((a, b) => a + b, 0);
  const rtHeaderH = 9;
  const rtRowH = 11.4;

  // TEP table (x=34..438, y=492..546)
  const tepY = 492;
  const tepColW = [214, 190];
  const tepRowH = 10.5;

  return (
    <svg
      ref={svgRef}
      id="svg-sheet-3-t170"
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${viewW} ${viewH}`}
      width="100%"
      height="100%"
      shapeRendering="geometricPrecision"
      textRendering="geometricPrecision"
      className="block bg-white"
    >
      <defs>
        <pattern
          id="gost-hatch-45"
          width="3.2"
          height="3.2"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line x1="0" y1="0" x2="0" y2="3.2" stroke="#000000" strokeWidth={0.22} />
        </pattern>
        <marker
          id="gost-arrow"
          viewBox="0 0 10 5"
          refX="10"
          refY="2.5"
          markerWidth="3.8"
          markerHeight="1.9"
          orient="auto-start-reverse"
        >
          <path d="M 0 0.4 L 10 2.5 L 0 4.6 z" fill="#000000" />
        </marker>
      </defs>

      <rect x={0} y={0} width={viewW} height={viewH} fill="#ffffff" />

      <GostSheetFrame
        format="A1"
        offsetX={SHEET_PAPER_BLEED}
        offsetY={SHEET_PAPER_BLEED}
        topLeftDesignation={designation}
        showLeftMarginBoxes={true}
        showKompasWatermark={true}
      >
        {/* ============================================================
            1. FLOOR PLAN (24 x 12 m at Scale 1:50 -> 480 x 240 mm)
            ============================================================ */}
        <GostText x={planX + planW / 2} y={22} size={5.5} maxWidth={280}>
          План участка по ремонту узлов трансмиссии трактора Т-170 (М 1:50)
        </GostText>

        {/* Grid axes 1..5 and Б, А */}
        {[0, 6, 12, 18, 24].map((mx, idx) => (
          <g key={`vx-${mx}`}>
            <line
              x1={px(mx)}
              y1={py(0) - 12}
              x2={px(mx)}
              y2={py(12) + 10}
              stroke="#000000"
              strokeWidth={H}
              strokeDasharray="6,1.8,0.8,1.8"
            />
            <circle cx={px(mx)} cy={py(0) - 16.5} r={4.5} fill="#ffffff" stroke="#000000" strokeWidth={T} />
            <GostText x={px(mx)} y={py(0) - 16.5} size={4.2}>
              {String(idx + 1)}
            </GostText>
          </g>
        ))}

        {[
          { label: 'Б', my: 0 },
          { label: 'А', my: 12 },
        ].map((ay) => (
          <g key={`hy-${ay.label}`}>
            <line
              x1={px(0) - 12}
              y1={py(ay.my)}
              x2={px(24) + 10}
              y2={py(ay.my)}
              stroke="#000000"
              strokeWidth={H}
              strokeDasharray="6,1.8,0.8,1.8"
            />
            <circle cx={px(0) - 16.5} cy={py(ay.my)} r={4.5} fill="#ffffff" stroke="#000000" strokeWidth={T} />
            <GostText x={px(0) - 16.5} y={py(ay.my)} size={4.2}>
              {ay.label}
            </GostText>
          </g>
        ))}

        {/* Double-line Outer Walls with Windows */}
        {renderOuterWallH(-0.2, 24.2, -0.2, wallThickM, T170_PLAN_GEOMETRY.topWindows, 'top-wall')}
        {renderOuterWallH(-0.2, 24.2, 11.8, wallThickM, T170_PLAN_GEOMETRY.bottomWindows, 'bot-wall')}

        {/* Left outer wall with flared 2100mm Gate */}
        {renderWallBar(-0.2, 0.2, wallThickM, 5.7, 'lw-top')}
        {renderWallBar(-0.2, 8.0, wallThickM, 3.8, 'lw-bot')}
        <line x1={px(-0.2)} y1={py(5.9)} x2={px(-1.1)} y2={py(6.7)} stroke="#000000" strokeWidth={M} />
        <line x1={px(-0.2)} y1={py(8.0)} x2={px(-1.1)} y2={py(7.2)} stroke="#000000" strokeWidth={M} />

        {/* Right outer wall with side personnel door (y = 6.3..7.5) */}
        {renderWallBar(23.8, 0.2, wallThickM, 6.1, 'rw-top')}
        <line x1={px(23.8)} y1={py(6.3)} x2={px(22.9)} y2={py(7.1)} stroke="#000000" strokeWidth={M} />
        {renderWallBar(23.8, 7.5, wallThickM, 4.3, 'rw-bot')}

        {/* 10 Structural Columns (white boxes with 0.4mm outline matching sample) */}
        {[0, 6, 12, 18, 24].flatMap((mx) =>
          [0, 12].map((my) => (
            <rect
              key={`col-${mx}-${my}`}
              x={px(mx) - 4.4}
              y={py(my) - 5.6}
              width={8.8}
              height={11.2}
              fill="#ffffff"
              stroke="#000000"
              strokeWidth={M}
            />
          )),
        )}

        {/* Internal Partitions (double-lined 0.2m) & 45-deg Door Swings */}
        {/* Wash room (x = 0.2..4.3, y = 0.2..5.5) */}
        {renderWallBar(4.2, 0.2, partThickM, 5.4, 'part-wash-v')}
        {renderWallBar(0.2, 5.4, 1.8, partThickM, 'part-wash-h1')}
        <line x1={px(2.0)} y1={py(5.5)} x2={px(2.85)} y2={py(4.65)} stroke="#000000" strokeWidth={M} />
        {renderWallBar(3.1, 5.4, 1.3, partThickM, 'part-wash-h2')}

        {/* Welding / TVCH room (x = 18.8..23.8, y = 0.2..5.5) */}
        {renderWallBar(18.7, 0.2, partThickM, 5.4, 'part-weld-v')}
        {renderWallBar(18.7, 5.4, 1.9, partThickM, 'part-weld-h1')}
        <line x1={px(20.6)} y1={py(5.5)} x2={px(21.45)} y2={py(4.65)} stroke="#000000" strokeWidth={M} />
        {renderWallBar(21.7, 5.4, 2.1, partThickM, 'part-weld-h2')}

        {/* Paint room (x = 19.6..23.8, y = 8.2..11.8) */}
        {renderWallBar(19.6, 8.2, partThickM, 3.6, 'part-paint-v')}
        {renderWallBar(19.6, 8.2, 1.1, partThickM, 'part-paint-h1')}
        <line x1={px(20.7)} y1={py(8.2)} x2={px(21.4)} y2={py(7.5)} stroke="#000000" strokeWidth={M} />
        <line x1={px(22.5)} y1={py(8.2)} x2={px(21.8)} y2={py(7.5)} stroke="#000000" strokeWidth={M} />
        {renderWallBar(22.5, 8.2, 1.3, partThickM, 'part-paint-h2')}

        {/* Dashed Zone Boundaries */}
        <line x1={px(8.4)} y1={py(0.2)} x2={px(8.4)} y2={py(5.8)} stroke="#000000" strokeWidth={T} strokeDasharray="3.5,1.2,0.6,1.2" />
        <line x1={px(11.4)} y1={py(0.2)} x2={px(11.4)} y2={py(5.8)} stroke="#000000" strokeWidth={T} strokeDasharray="3.5,1.2,0.6,1.2" />
        <line x1={px(5.4)} y1={py(8.1)} x2={px(5.4)} y2={py(11.8)} stroke="#000000" strokeWidth={T} strokeDasharray="3.5,1.2,0.6,1.2" />
        <line x1={px(11.4)} y1={py(8.1)} x2={px(11.4)} y2={py(11.8)} stroke="#000000" strokeWidth={T} strokeDasharray="3.5,1.2,0.6,1.2" />

        {/* Transport aisle & Crane Runway Rails */}
        <line x1={px(0.2)} y1={py(5.9)} x2={px(23.8)} y2={py(5.9)} stroke="#000000" strokeWidth={T} strokeDasharray="3,2" />
        <line x1={px(0.2)} y1={py(8.0)} x2={px(23.8)} y2={py(8.0)} stroke="#000000" strokeWidth={T} strokeDasharray="3,2" />
        <line x1={px(0.4)} y1={py(0.8)} x2={px(23.6)} y2={py(0.8)} stroke="#000000" strokeWidth={H} strokeDasharray="6,2,1,2" />
        <line x1={px(0.4)} y1={py(11.35)} x2={px(23.6)} y2={py(11.35)} stroke="#000000" strokeWidth={H} strokeDasharray="6,2,1,2" />

        {/* Overhead Crane Bridge (pos. 18) centered at x=12m spanning aisle cleanly */}
        <rect x={px(11.7)} y={py(0.8)} width={pm(0.6)} height={pm(10.55)} fill="none" stroke="#000000" strokeWidth={T} strokeDasharray="4,1.8" />
        <rect x={px(11.82)} y={py(6.65)} width={pm(0.36)} height={pm(0.6)} fill="#ffffff" stroke="#000000" strokeWidth={M} />
        <GostText x={px(6.4)} y={py(6.95)} size={4.0} maxWidth={180}>
          Проезд 2,1 м
        </GostText>
        <GostText x={px(16.8)} y={py(6.95)} size={4.0} maxWidth={200}>
          Кран-балка Q=2,0 т (поз. 18)
        </GostText>

        {/* Zone Labels (positioned clear of equipment boxes) */}
        <GostText x={px(2.2)} y={py(0.55)} size={3.4} maxWidth={72}>Моечная</GostText>
        <GostText x={px(6.4)} y={py(0.55)} size={3.4} maxWidth={72}>Разборочная</GostText>
        <GostText x={px(9.9)} y={py(0.55)} size={3.4} maxWidth={54}>Дефектация</GostText>
        <GostText x={px(15.1)} y={py(0.55)} size={3.4} maxWidth={120}>Станочный участок</GostText>
        <GostText x={px(21.3)} y={py(0.55)} size={3.4} maxWidth={90}>Наплавка и ТВЧ</GostText>
        <GostText x={px(2.7)} y={py(8.45)} size={3.4} maxWidth={90}>Склад обменного фонда</GostText>
        <GostText x={px(8.2)} y={py(8.45)} size={3.4} maxWidth={105}>Слесарно-сборочная</GostText>
        <GostText x={px(15.5)} y={py(8.45)} size={3.4} maxWidth={125}>Испытательная</GostText>
        <GostText x={px(21.7)} y={py(8.65)} size={3.2} maxWidth={72}>Окрасочная</GostText>

        {/* All 28 Floor-Mounted Equipment Boxes */}
        {T170_PLAN_BOXES.map((eq, idx) => {
          const cx = px(eq.x);
          const cy = py(eq.y);
          const ew = pm(eq.w);
          const eh = pm(eq.h);
          return (
            <g key={`peq-${idx}`}>
              <rect
                x={cx - ew / 2}
                y={cy - eh / 2}
                width={ew}
                height={eh}
                fill="#ffffff"
                stroke="#000000"
                strokeWidth={M}
              />
              <GostText x={cx} y={cy} size={4.0}>
                {String(eq.pos)}
              </GostText>
            </g>
          );
        })}

        {/* SPDS Plan Dimensions */}
        {/* Bottom: 6000 x 4 and 24 000 with 45-deg ticks */}
        {[0, 6, 12, 18, 24].map((mx) => (
          <line
            key={`bext-${mx}`}
            x1={px(mx)}
            y1={py(12.2)}
            x2={px(mx)}
            y2={py(12) + (mx === 0 || mx === 24 ? 32 : 19)}
            stroke="#000000"
            strokeWidth={T}
          />
        ))}
        <line x1={px(0) - 4} y1={py(12) + 15} x2={px(24) + 4} y2={py(12) + 15} stroke="#000000" strokeWidth={T} />
        {[0, 6, 12, 18, 24].map((mx) => (
          <DimensionTick key={`btick-${mx}`} x={px(mx)} y={py(12) + 15} />
        ))}
        {[3, 9, 15, 21].map((mx) => (
          <GostText key={`b6k-${mx}`} x={px(mx)} y={py(12) + 11.5} size={4.4}>
            6000
          </GostText>
        ))}

        <line x1={px(0) - 4} y1={py(12) + 28} x2={px(24) + 4} y2={py(12) + 28} stroke="#000000" strokeWidth={T} />
        <DimensionTick x={px(0)} y={py(12) + 28} />
        <DimensionTick x={px(24)} y={py(12) + 28} />
        <GostText x={px(12)} y={py(12) + 24.5} size={4.8}>
          24 000
        </GostText>

        {/* Right: 12 000 with 45-deg ticks */}
        <line x1={px(24.2)} y1={py(0)} x2={px(24) + 16} y2={py(0)} stroke="#000000" strokeWidth={T} />
        <line x1={px(24.2)} y1={py(12)} x2={px(24) + 16} y2={py(12)} stroke="#000000" strokeWidth={T} />
        <line x1={px(24) + 12} y1={py(0) - 4} x2={px(24) + 12} y2={py(12) + 4} stroke="#000000" strokeWidth={T} />
        <DimensionTick x={px(24) + 12} y={py(0)} />
        <DimensionTick x={px(24) + 12} y={py(12)} />
        <GostText x={px(24) + 8} y={py(6)} size={4.6} rotate={-90}>
          12 000
        </GostText>

        {/* Left Gate Opening: 2100 with GOST filled arrows */}
        <line x1={px(-0.2)} y1={py(5.9)} x2={px(-1.6)} y2={py(5.9)} stroke="#000000" strokeWidth={T} />
        <line x1={px(-0.2)} y1={py(8.0)} x2={px(-1.6)} y2={py(8.0)} stroke="#000000" strokeWidth={T} />
        <line
          x1={px(-1.35)}
          y1={py(5.9)}
          x2={px(-1.35)}
          y2={py(8.0)}
          stroke="#000000"
          strokeWidth={T}
          markerStart="url(#gost-arrow)"
          markerEnd="url(#gost-arrow)"
        />
        <GostText x={px(-1.65)} y={py(6.95)} size={4.0} rotate={-90}>
          2100
        </GostText>

        {/* ============================================================
            2. SUPPORT ROLLER REPAIR DRAWING 50-21-147СП (M 1:1)
            ============================================================ */}
        <GostText x={rx} y={22} size={5.2} maxWidth={230}>
          Опорный каток 50-21-147СП (М 1:1)
        </GostText>

        {/* Centerlines */}
        <line
          x1={xL - 32}
          y1={ry}
          x2={xR + 30}
          y2={ry}
          stroke="#000000"
          strokeWidth={H}
          strokeDasharray="10,2,1.2,2"
        />
        <line
          x1={rx}
          y1={ry - rFlange - 12}
          x2={rx}
          y2={ry + rFlange + 10}
          stroke="#000000"
          strokeWidth={H}
          strokeDasharray="8,2,1.2,2"
        />

        {/* Upper Half: Section (разрез) with seal chamfers Ø146x15° */}
        <path
          d={`
            M ${xL} ${ry - rCone}
            L ${xL} ${ry - rFlange}
            L ${xGL - 4} ${ry - rFlange}
            L ${xGL} ${ry - rTread}
            L ${xGR} ${ry - rTread}
            L ${xGR + 4} ${ry - rFlange}
            L ${xR} ${ry - rFlange}
            L ${xR} ${ry - rCone}
            L ${xR - chamferLen} ${ry - rBore}
            L ${xR - boreDepth} ${ry - rBore}
            L ${xR - boreDepth} ${ry - rInner}
            L ${xL + boreDepth} ${ry - rInner}
            L ${xL + boreDepth} ${ry - rBore}
            L ${xL + chamferLen} ${ry - rBore}
            Z
          `}
          fill="url(#gost-hatch-45)"
          stroke="#000000"
          strokeWidth={S}
          strokeLinejoin="round"
        />

        {/* Upper M12-6H Blind Threaded Holes (left & right on Ø168 bolt circle) */}
        {[
          { side: 'L', startX: xL, dir: 1 },
          { side: 'R', startX: xR, dir: -1 },
        ].map((h) => {
          const yC = ry - boltRadius;
          const xThreadEnd = h.startX + h.dir * (boltDepth - 3.5);
          const xDrillStart = h.startX + h.dir * boltDepth;
          const xTip = h.startX + h.dir * (boltDepth + 3.0);
          return (
            <g key={`m12-${h.side}`}>
              {/* Clear hatching inside hole */}
              <polygon
                points={`${h.startX},${yC - boltMinorHalf} ${xDrillStart},${yC - boltMinorHalf} ${xTip},${yC} ${xDrillStart},${yC + boltMinorHalf} ${h.startX},${yC + boltMinorHalf}`}
                fill="#ffffff"
                stroke="#000000"
                strokeWidth={S}
                strokeLinejoin="round"
              />
              {/* Thin thread crest lines (M12 major diameter) */}
              <line x1={h.startX} y1={yC - boltMajorHalf} x2={xThreadEnd} y2={yC - boltMajorHalf} stroke="#000000" strokeWidth={T} />
              <line x1={h.startX} y1={yC + boltMajorHalf} x2={xThreadEnd} y2={yC + boltMajorHalf} stroke="#000000" strokeWidth={T} />
              {/* Thread end line */}
              <line x1={xThreadEnd} y1={yC - boltMajorHalf} x2={xThreadEnd} y2={yC + boltMajorHalf} stroke="#000000" strokeWidth={S} />
              {/* Hole centerline */}
              <line
                x1={h.startX - h.dir * 5}
                y1={yC}
                x2={xTip + h.dir * 4}
                y2={yC}
                stroke="#000000"
                strokeWidth={H}
                strokeDasharray="4,1.2,0.6,1.2"
              />
            </g>
          );
        })}

        {/* Lower Half: External View (вид) with projected conical edges */}
        <path
          d={`
            M ${xL} ${ry}
            L ${xL} ${ry + rFlange}
            L ${xGL - 4} ${ry + rFlange}
            L ${xGL} ${ry + rTread}
            L ${xGR} ${ry + rTread}
            L ${xGR + 4} ${ry + rFlange}
            L ${xR} ${ry + rFlange}
            L ${xR} ${ry}
          `}
          fill="#ffffff"
          stroke="#000000"
          strokeWidth={S}
          strokeLinejoin="round"
        />
        <line x1={xGL - 4} y1={ry} x2={xGL - 4} y2={ry + rFlange} stroke="#000000" strokeWidth={M} />
        <line x1={xGL} y1={ry} x2={xGL} y2={ry + rTread} stroke="#000000" strokeWidth={M} />
        <line x1={xGR} y1={ry} x2={xGR} y2={ry + rTread} stroke="#000000" strokeWidth={M} />
        <line x1={xGR + 4} y1={ry} x2={xGR + 4} y2={ry + rFlange} stroke="#000000" strokeWidth={M} />

        {/* Roller GOST 2.307-2011 Dimensions */}
        {/* External Ø210h11 (left inner) */}
        <line x1={xGL} y1={ry - rTread} x2={xL - 16} y2={ry - rTread} stroke="#000000" strokeWidth={T} />
        <line x1={xGL} y1={ry + rTread} x2={xL - 16} y2={ry + rTread} stroke="#000000" strokeWidth={T} />
        <line
          x1={xL - 12}
          y1={ry - rTread}
          x2={xL - 12}
          y2={ry + rTread}
          stroke="#000000"
          strokeWidth={T}
          markerStart="url(#gost-arrow)"
          markerEnd="url(#gost-arrow)"
        />
        <GostText x={xL - 15.5} y={ry - 24} size={4.0} rotate={-90}>
          Ø210h11
        </GostText>

        {/* External Ø246 (left outer) */}
        <line x1={xL} y1={ry - rFlange} x2={xL - 29} y2={ry - rFlange} stroke="#000000" strokeWidth={T} />
        <line x1={xL} y1={ry + rFlange} x2={xL - 29} y2={ry + rFlange} stroke="#000000" strokeWidth={T} />
        <line
          x1={xL - 25}
          y1={ry - rFlange}
          x2={xL - 25}
          y2={ry + rFlange}
          stroke="#000000"
          strokeWidth={T}
          markerStart="url(#gost-arrow)"
          markerEnd="url(#gost-arrow)"
        />
        <GostText x={xL - 28.5} y={ry - 24} size={4.0} rotate={-90}>
          Ø246
        </GostText>

        {/* Internal Broken Diameter Ø130H7 (right inner, extends slightly past centerline per ГОСТ 2.307-2011) */}
        <line x1={xR - chamferLen} y1={ry - rBore} x2={xR + 16} y2={ry - rBore} stroke="#000000" strokeWidth={T} />
        <line
          x1={xR + 12}
          y1={ry - rBore}
          x2={xR + 12}
          y2={ry + 7}
          stroke="#000000"
          strokeWidth={T}
          markerStart="url(#gost-arrow)"
        />
        <GostText x={xR + 8.5} y={ry - 32} size={4.0} rotate={-90}>
          Ø130H7
        </GostText>

        {/* Internal Broken Diameter Ø86 (right outer) */}
        <line x1={xR - boreDepth} y1={ry - rInner} x2={xR + 28} y2={ry - rInner} stroke="#000000" strokeWidth={T} />
        <line
          x1={xR + 24}
          y1={ry - rInner}
          x2={xR + 24}
          y2={ry + 7}
          stroke="#000000"
          strokeWidth={T}
          markerStart="url(#gost-arrow)"
        />
        <GostText x={xR + 20.5} y={ry - 22} size={4.0} rotate={-90}>
          Ø86
        </GostText>

        {/* Groove width 98 +0,87 */}
        <line x1={xGL} y1={ry + rTread} x2={xGL} y2={ry + rFlange + 16} stroke="#000000" strokeWidth={T} />
        <line x1={xGR} y1={ry + rTread} x2={xGR} y2={ry + rFlange + 16} stroke="#000000" strokeWidth={T} />
        <line
          x1={xGL}
          y1={ry + rFlange + 12}
          x2={xGR}
          y2={ry + rFlange + 12}
          stroke="#000000"
          strokeWidth={T}
          markerStart="url(#gost-arrow)"
          markerEnd="url(#gost-arrow)"
        />
        <GostText x={rx - 3.0} y={ry + rFlange + 8.8} size={4.0}>
          98
        </GostText>
        <GostText x={rx + 0.8} y={ry + rFlange + 7.2} size={2.5} anchor="start">
          +0,87
        </GostText>

        {/* Overall width 166 */}
        <line x1={xL} y1={ry + rFlange} x2={xL} y2={ry + rFlange + 29} stroke="#000000" strokeWidth={T} />
        <line x1={xR} y1={ry + rFlange} x2={xR} y2={ry + rFlange + 29} stroke="#000000" strokeWidth={T} />
        <line
          x1={xL}
          y1={ry + rFlange + 25}
          x2={xR}
          y2={ry + rFlange + 25}
          stroke="#000000"
          strokeWidth={T}
          markerStart="url(#gost-arrow)"
          markerEnd="url(#gost-arrow)"
        />
        <GostText x={rx} y={ry + rFlange + 21.8} size={4.2}>
          166
        </GostText>

        {/* Surface Roughness (ГОСТ 2.309-73) */}
        <RoughnessMark x={rx + 18} y={ry - rTread} label="Ra 3,2" />
        <RoughnessMark x={xR + 2} y={ry - rBore} label="Ra 1,6" />

        {/* Leader Callouts on Roller (M12-6H and Ø146×15°) */}
        <circle cx={xL + 8} cy={ry - boltRadius} r={0.6} fill="#000000" />
        <polyline
          points={`${xL + 8},${ry - boltRadius} ${xL - 10},${ry - rFlange - 6} ${xL - 38},${ry - rFlange - 6}`}
          fill="none"
          stroke="#000000"
          strokeWidth={T}
        />
        <GostText x={xL - 24} y={ry - rFlange - 9} size={3.4} maxWidth={28}>
          8 отв. М12-6H
        </GostText>

        <circle cx={xR - 5} cy={ry - (rBore + rCone) / 2} r={0.6} fill="#000000" />
        <polyline
          points={`${xR - 5},${ry - (rBore + rCone) / 2} ${xR + 12},${ry - rFlange - 6} ${xR + 38},${ry - rFlange - 6}`}
          fill="none"
          stroke="#000000"
          strokeWidth={T}
        />
        <GostText x={xR + 25} y={ry - rFlange - 9} size={3.4} maxWidth={26}>
          Ø146×15°
        </GostText>

        {/* ============================================================
            3. ROUTE & TEP TABLES (Bottom-Left: x=34..438, y=354..546)
            ============================================================ */}
        <g transform={`translate(${rtX}, ${rtY})`}>
          <GostText x={rtTotalW / 2} y={-4.5} size={4.2}>
            Маршрутный технологический процесс восстановления катка 50-21-147СП
          </GostText>
          <rect
            x={0}
            y={0}
            width={rtTotalW}
            height={rtHeaderH + ROLLER_ROUTE.length * rtRowH}
            fill="#ffffff"
            stroke="#000000"
            strokeWidth={S}
          />
          <line x1={0} y1={rtHeaderH} x2={rtTotalW} y2={rtHeaderH} stroke="#000000" strokeWidth={S} />

          {(() => {
            let acc = 0;
            const headers = ['Оп.', 'Наименование операции', 'Оборудование', 'Деф.', 'Tо, мин', 'Tшт.к'];
            return headers.map((hdr, idx) => {
              const cx = acc + rtColW[idx] / 2;
              const lineX = acc;
              acc += rtColW[idx];
              return (
                <g key={`rth-${idx}`}>
                  {idx > 0 && (
                    <line
                      x1={lineX}
                      y1={0}
                      x2={lineX}
                      y2={rtHeaderH + ROLLER_ROUTE.length * rtRowH}
                      stroke="#000000"
                      strokeWidth={T}
                    />
                  )}
                  <GostText x={cx} y={rtHeaderH / 2} size={3.2} maxWidth={rtColW[idx] - 2}>
                    {hdr}
                  </GostText>
                </g>
              );
            });
          })()}

          {ROLLER_ROUTE.map((op, rowIdx) => {
            const ryPos = rtHeaderH + rowIdx * rtRowH;
            const cy = ryPos + rtRowH / 2;
            const defectRef = ['—', '1–5', '1, 2', '1, 2', '1, 2, 5', '1', '3', '4', '1–5'][rowIdx] ?? '—';
            const vals = [
              op.opNum,
              op.opName.replace('^{+0,87}', '+0,87'),
              op.equipment,
              defectRef,
              op.tMainMin.toFixed(1).replace('.', ','),
              op.tPieceCalcMin.toFixed(1).replace('.', ','),
            ];
            let acc = 0;
            return (
              <g key={op.opNum}>
                {rowIdx > 0 && <line x1={0} y1={ryPos} x2={rtTotalW} y2={ryPos} stroke="#000000" strokeWidth={T} />}
                {vals.map((v, cIdx) => {
                  const cw = rtColW[cIdx];
                  const isLeft = cIdx === 1 || cIdx === 2;
                  const xText = isLeft ? acc + 2 : acc + cw / 2;
                  acc += cw;
                  return (
                    <GostText
                      key={`rtc-${cIdx}`}
                      x={xText}
                      y={cy}
                      size={3.0}
                      anchor={isLeft ? 'start' : 'middle'}
                      maxWidth={cw - 3}
                    >
                      {v}
                    </GostText>
                  );
                })}
              </g>
            );
          })}
        </g>

        {/* TEP Summary Table (x=34..438, y=492..544) */}
        <g transform={`translate(${rtX}, ${tepY})`}>
          <GostText x={rtTotalW / 2} y={-4.5} size={4.2}>
            Основные технико-экономические показатели участка
          </GostText>
          <rect
            x={0}
            y={0}
            width={rtTotalW}
            height={8.5 + T170_TEP_ROWS.length * tepRowH}
            fill="#ffffff"
            stroke="#000000"
            strokeWidth={S}
          />
          <line x1={0} y1={8.5} x2={rtTotalW} y2={8.5} stroke="#000000" strokeWidth={S} />
          <line
            x1={tepColW[0]}
            y1={0}
            x2={tepColW[0]}
            y2={8.5 + T170_TEP_ROWS.length * tepRowH}
            stroke="#000000"
            strokeWidth={T}
          />
          <GostText x={tepColW[0] / 2} y={4.25} size={3.2}>
            Показатель проекта
          </GostText>
          <GostText x={tepColW[0] + tepColW[1] / 2} y={4.25} size={3.2}>
            Принятое значение
          </GostText>
          {T170_TEP_ROWS.map(([k, v], idx) => {
            const yR = 8.5 + idx * tepRowH;
            return (
              <g key={`tep-${idx}`}>
                {idx > 0 && <line x1={0} y1={yR} x2={rtTotalW} y2={yR} stroke="#000000" strokeWidth={T} />}
                <GostText x={3} y={yR + tepRowH / 2} size={3.1} anchor="start" maxWidth={tepColW[0] - 5}>
                  {k}
                </GostText>
                <GostText
                  x={tepColW[0] + 3}
                  y={yR + tepRowH / 2}
                  size={3.1}
                  anchor="start"
                  maxWidth={tepColW[1] - 5}
                >
                  {v}
                </GostText>
              </g>
            );
          })}
        </g>

        {/* ============================================================
            4. TECHNICAL REQUIREMENTS (x=452..637, y=354..574, width 185mm)
            ============================================================ */}
        <g transform="translate(452, 354)">
          <GostText x={92.5} y={-4.5} size={4.2}>
            Технические требования
          </GostText>
          <line x1={62} y1={-1.8} x2={123} y2={-1.8} stroke="#000000" strokeWidth={T} />
          {T170_TECH_REQ_LINES.map((line, idx) => (
            <GostText key={`tr-${idx}`} x={0} y={6 + idx * 8.2} size={3.3} anchor="start" maxWidth={184}>
              {line}
            </GostText>
          ))}
        </g>

        {/* ============================================================
            5. EQUIPMENT SPECIFICATION TABLE (Flush above Form 1: x=651..836, y=354..534)
            ============================================================ */}
        <g transform={`translate(${specX}, ${specY})`}>
          <GostText x={specW / 2} y={-4.5} size={4.2}>
            Ведомость оборудования
          </GostText>
          <rect x={0} y={0} width={specW} height={specTotalH} fill="#ffffff" stroke="#000000" strokeWidth={S} />

          {specCols.slice(1, -1).map((cx) => (
            <line key={`sc-${cx}`} x1={cx} y1={0} x2={cx} y2={specTotalH} stroke="#000000" strokeWidth={T} />
          ))}
          <line x1={0} y1={specHeaderH} x2={specW} y2={specHeaderH} stroke="#000000" strokeWidth={S} />

          <GostText x={4} y={4.5} size={3.1} maxWidth={7}>Поз</GostText>
          <GostText x={23} y={4.5} size={3.1} maxWidth={28}>Обозначение</GostText>
          <GostText x={83} y={4.5} size={3.2} maxWidth={86}>Наименование</GostText>
          <GostText x={132.5} y={4.5} size={3.0} maxWidth={8}>Кол.</GostText>
          <GostText x={150.5} y={4.5} size={3.0} maxWidth={25}>Габариты, мм</GostText>
          <GostText x={174.5} y={4.5} size={3.0} maxWidth={19}>Примечание</GostText>

          {T170_SPEC_ROWS.map((row, i) => {
            const ryPos = specHeaderH + i * specRowH;
            const cy = ryPos + specRowH / 2;
            return (
              <g key={row.pos}>
                {i > 0 && <line x1={0} y1={ryPos} x2={specW} y2={ryPos} stroke="#000000" strokeWidth={T} />}
                <GostText x={4} y={cy} size={3.2} maxWidth={6.5}>{row.pos}</GostText>
                <GostText x={23} y={cy} size={3.1} maxWidth={27}>{row.code}</GostText>
                <GostText x={40} y={cy} size={3.1} anchor="start" maxWidth={86}>{row.name}</GostText>
                <GostText x={132.5} y={cy} size={3.2} maxWidth={7.5}>{row.qty}</GostText>
                <GostText x={150.5} y={cy} size={3.1} maxWidth={25}>{row.dims}</GostText>
                <GostText x={174.5} y={cy} size={3.0} maxWidth={19}>{row.note}</GostText>
              </g>
            );
          })}

          {/* ИТОГО row */}
          {(() => {
            const ryPos = specHeaderH + T170_SPEC_ROWS.length * specRowH;
            const cy = ryPos + specRowH / 2;
            return (
              <g>
                <line x1={0} y1={ryPos} x2={specW} y2={ryPos} stroke="#000000" strokeWidth={S} />
                <GostText x={40} y={cy} size={3.2} anchor="start" maxWidth={86}>ИТОГО по участку</GostText>
                <GostText x={132.5} y={cy} size={3.2} maxWidth={7.5}>29</GostText>
                <GostText x={150.5} y={cy} size={3.0} maxWidth={25}>S=65,18 м²</GostText>
                <GostText x={174.5} y={cy} size={3.0} maxWidth={19}>263,5 кВт</GostText>
              </g>
            );
          })()}
        </g>

        {/* ============================================================
            6. GOST 2.104-2006 FORM 1 TITLE BLOCK (x=651, y=534)
            ============================================================ */}
        <Form1TitleBlock
          x={651}
          y={534}
          designationSuffix="ПЦ"
          customDesignation={designation}
          titleLines={['Участок ремонта', 'трансмиссии Т-170']}
          scale="1:50; 1:1"
          sheetNum=""
          sheetCount="1"
          formatLabel="А1"
        />
      </GostSheetFrame>
    </svg>
  );
};
