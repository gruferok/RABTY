import React from 'react';
import {
  GOST_DIMENSIONS,
  GOST_STROKES,
  SHEET_PAPER_BLEED,
} from '../drawings/gostConfig';
import {
  TASK4_V14_META,
  TASK4_V14_STEPS,
  TASK4_V14_TECH_REQUIREMENTS,
} from '../works/task4v14/task4v14Data';
import { Form1TitleBlock, GostSheetFrame } from './GostFrame';
import { GostText } from './GostText';

export interface Sheet4Task4V14A3Props {
  svgRef?: React.Ref<SVGSVGElement>;
}

/**
 * Векторные знаки допусков формы и расположения по ГОСТ 2.308-79
 * (рисуются примитивами SVG для идентичного рендеринга в браузере, SVG и PDF).
 */
const GdtSymbolIcon: React.FC<{
  symbol: 'coax' | 'cyl' | 'perp';
  cx: number;
  cy: number;
}> = ({ symbol, cx, cy }) => {
  const stroke = GOST_STROKES.thin;
  if (symbol === 'coax') {
    return (
      <g>
        <circle cx={cx} cy={cy} r={2.2} fill="none" stroke="#000000" strokeWidth={stroke} />
        <circle cx={cx} cy={cy} r={1.0} fill="none" stroke="#000000" strokeWidth={stroke} />
      </g>
    );
  }
  if (symbol === 'cyl') {
    return (
      <g>
        <line x1={cx - 2.3} y1={cy + 2.0} x2={cx - 0.8} y2={cy - 2.0} stroke="#000000" strokeWidth={stroke} />
        <line x1={cx + 0.8} y1={cy + 2.0} x2={cx + 2.3} y2={cy - 2.0} stroke="#000000" strokeWidth={stroke} />
        <circle cx={cx} cy={cy} r={1.3} fill="none" stroke="#000000" strokeWidth={stroke} />
      </g>
    );
  }
  return (
    <g>
      <line x1={cx - 2.2} y1={cy + 1.8} x2={cx + 2.2} y2={cy + 1.8} stroke="#000000" strokeWidth={stroke} />
      <line x1={cx} y1={cy + 1.8} x2={cx} y2={cy - 2.0} stroke="#000000" strokeWidth={stroke} />
    </g>
  );
};

/**
 * Рамка допуска формы и расположения (ГОСТ 2.308-79).
 */
const GdtToleranceBox: React.FC<{
  x: number;
  y: number;
  symbol: 'coax' | 'cyl' | 'perp';
  value: string;
  datum?: string;
  leaderPoints: string;
}> = ({ x, y, symbol, value, datum, leaderPoints }) => {
  const h = 6.8;
  const w1 = 7.0;
  const w2 = 12.0;
  const w3 = datum ? 7.5 : 0;
  const totalW = w1 + w2 + w3;
  const T = GOST_STROKES.thin;

  return (
    <g>
      <polyline
        points={leaderPoints}
        fill="none"
        stroke="#000000"
        strokeWidth={T}
        markerStart="url(#gost-arrow-a3)"
      />
      <g transform={`translate(${x}, ${y})`}>
        <rect x={0} y={0} width={totalW} height={h} fill="#ffffff" stroke="#000000" strokeWidth={T} />
        <line x1={w1} y1={0} x2={w1} y2={h} stroke="#000000" strokeWidth={T} />
        <GdtSymbolIcon symbol={symbol} cx={w1 / 2} cy={h / 2} />
        <GostText x={w1 + w2 / 2} y={h / 2} size={3.2} maxWidth={w2 - 1.4}>
          {value}
        </GostText>
        {datum && (
          <>
            <line x1={w1 + w2} y1={0} x2={w1 + w2} y2={h} stroke="#000000" strokeWidth={T} />
            <GostText x={w1 + w2 + w3 / 2} y={h / 2} size={3.3} maxWidth={w3 - 1}>
              {datum}
            </GostText>
          </>
        )}
      </g>
    </g>
  );
};

/**
 * Знак шероховатости поверхности по ГОСТ 2.309-73.
 */
const RoughnessMark: React.FC<{
  x: number;
  y: number;
  label: string;
  direction?: 'up' | 'down' | 'left' | 'right';
  leaderX?: number;
  leaderY?: number;
  shelfLen?: number;
}> = ({ x, y, label, direction = 'up', leaderX, leaderY, shelfLen = 13.0 }) => {
  const T = GOST_STROKES.thin;
  const shelfEnd = 4.2 + shelfLen - 4.2;
  const textX = 4.2 + (shelfEnd - 4.2) / 2;

  if (direction === 'up') {
    return (
      <g>
        {leaderX !== undefined && leaderY !== undefined && (
          <line x1={leaderX} y1={leaderY} x2={x} y2={y} stroke="#000000" strokeWidth={T} />
        )}
        <polyline
          points={`${x - 2.0},${y - 3.4} ${x},${y} ${x + 4.2},${y - 7.2} ${x + shelfEnd},${y - 7.2}`}
          fill="none"
          stroke="#000000"
          strokeWidth={T}
          strokeLinejoin="round"
        />
        <GostText x={x + textX} y={y - 9.7} size={2.9} maxWidth={shelfLen - 4.5}>
          {label}
        </GostText>
      </g>
    );
  }

  if (direction === 'down') {
    return (
      <g>
        {leaderX !== undefined && leaderY !== undefined && (
          <line x1={leaderX} y1={leaderY} x2={x} y2={y} stroke="#000000" strokeWidth={T} />
        )}
        <polyline
          points={`${x - 2.0},${y + 3.4} ${x},${y} ${x + 4.2},${y + 7.2} ${x + shelfEnd},${y + 7.2}`}
          fill="none"
          stroke="#000000"
          strokeWidth={T}
          strokeLinejoin="round"
        />
        <GostText x={x + textX} y={y + 9.7} size={2.9} maxWidth={shelfLen - 4.5}>
          {label}
        </GostText>
      </g>
    );
  }

  if (direction === 'left') {
    return (
      <g>
        {leaderX !== undefined && leaderY !== undefined && (
          <line x1={leaderX} y1={leaderY} x2={x} y2={y} stroke="#000000" strokeWidth={T} />
        )}
        <g transform={`translate(${x}, ${y}) rotate(-90)`}>
          <polyline
            points={`-2.0,-3.4 0,0 4.2,-7.2 ${shelfEnd},-7.2`}
            fill="none"
            stroke="#000000"
            strokeWidth={T}
            strokeLinejoin="round"
          />
          <GostText x={textX} y={-9.7} size={2.9} maxWidth={shelfLen - 4.5}>
            {label}
          </GostText>
        </g>
      </g>
    );
  }

  return (
    <g>
      {leaderX !== undefined && leaderY !== undefined && (
        <line x1={leaderX} y1={leaderY} x2={x} y2={y} stroke="#000000" strokeWidth={T} />
      )}
      <g transform={`translate(${x}, ${y}) rotate(90)`}>
        <polyline
          points={`-2.0,-3.4 0,0 4.2,-7.2 ${shelfEnd},-7.2`}
          fill="none"
          stroke="#000000"
          strokeWidth={T}
          strokeLinejoin="round"
        />
        <GostText x={textX} y={-9.7} size={2.9} rotate={180} maxWidth={shelfLen - 4.5}>
          {label}
        </GostText>
      </g>
    </g>
  );
};

/**
 * Обозначение базы по ГОСТ 2.308-79 (зачернённый треугольник + квадрат с буквой).
 */
const DatumMark: React.FC<{
  x: number;
  ySurface: number;
  yBox: number;
  letter: string;
}> = ({ x, ySurface, yBox, letter }) => {
  const T = GOST_STROKES.thin;
  const boxSize = 6.8;
  return (
    <g>
      <polygon
        points={`${x},${ySurface} ${x - 2.0},${ySurface + 3.4} ${x + 2.0},${ySurface + 3.4}`}
        fill="#000000"
      />
      <line x1={x} y1={ySurface + 3.4} x2={x} y2={yBox} stroke="#000000" strokeWidth={T} />
      <rect
        x={x - boxSize / 2}
        y={yBox}
        width={boxSize}
        height={boxSize}
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={T}
      />
      <GostText x={x} y={yBox + boxSize / 2} size={3.8}>
        {letter}
      </GostText>
    </g>
  );
};

export const Sheet4Task4V14A3: React.FC<Sheet4Task4V14A3Props> = ({ svgRef }) => {
  const { width: sheetW, height: sheetH } = GOST_DIMENSIONS.A3;
  const viewW = sheetW + SHEET_PAPER_BLEED * 2;
  const viewH = sheetH + SHEET_PAPER_BLEED * 2;

  const S = GOST_STROKES.thick;
  const M = GOST_STROKES.medium;
  const T = GOST_STROKES.thin;
  const H = GOST_STROKES.hairline;

  // Масштаб чертежа 1:2 (414 мм -> 207 мм на листе А3 420.5x297)
  const scale = 0.5;
  const x0 = 104;
  const cy = 122;

  const stepBoxes = TASK4_V14_STEPS.reduce<
    Array<{
      spec: (typeof TASK4_V14_STEPS)[number];
      xStart: number;
      xEnd: number;
      w: number;
      halfR: number;
    }>
  >((acc, spec) => {
    const prevEnd = acc.length === 0 ? x0 : acc[acc.length - 1].xEnd;
    const w = spec.lengthMm * scale;
    const halfR = (spec.diameterMm * scale) / 2;
    acc.push({
      spec,
      xStart: prevEnd,
      xEnd: prevEnd + w,
      w,
      halfR,
    });
    return acc;
  }, []);

  const totalShaftW = stepBoxes[stepBoxes.length - 1].xEnd - x0; // 207 мм
  const xEnd = x0 + totalShaftW;
  const chamferDraw = 1.2;

  const s1 = stepBoxes[0]; // Ø40m6, 104..149
  const s2 = stepBoxes[1]; // Ø45f9, 149..166
  const s3 = stepBoxes[2]; // Ø50k6, 166..185 (База Б)
  const s4 = stepBoxes[3]; // Ø55h9, 185..215
  const s5 = stepBoxes[4]; // Ø70p6, 215..260
  const s6 = stepBoxes[5]; // Ø75, 260..274
  const s7 = stepBoxes[6]; // Ø50k6, 274..294 (База Г)
  const s8 = stepBoxes[7]; // Ø55h9, 294..311

  // Линии цепочки длин снизу
  const yLenChain = cy + 38;
  const yLenTotal = cy + 51;

  // Сечение А–А (по шпоночному пазу ступени 5 Ø70p6)
  const secX = 56;
  const secY = 252;
  const secR = 17.5; // Ø70 в М 1:2

  return (
    <svg
      ref={svgRef}
      id="svg-sheet-4-task4-v14"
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
          id="gost-hatch-a3"
          width="2.6"
          height="2.6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line x1="0" y1="0" x2="0" y2="2.6" stroke="#000000" strokeWidth={0.2} />
        </pattern>
        <marker
          id="gost-arrow-a3"
          viewBox="0 0 10 5"
          refX="10"
          refY="2.5"
          markerWidth="3.6"
          markerHeight="1.8"
          orient="auto-start-reverse"
        >
          <path d="M 0 0.4 L 10 2.5 L 0 4.6 z" fill="#000000" />
        </marker>
      </defs>

      <rect x={0} y={0} width={viewW} height={viewH} fill="#ffffff" />

      <GostSheetFrame
        format="A3"
        offsetX={SHEET_PAPER_BLEED}
        offsetY={SHEET_PAPER_BLEED}
        topLeftDesignation={TASK4_V14_META.designation}
        showLeftMarginBoxes={true}
        showKompasWatermark={false}
      >
        {/* ============================================================
            НЕУКАЗАННАЯ ШЕРОХОВАТОСТЬ В ПРАВОМ ВЕРХНЕМ УГЛУ (ГОСТ 2.309-73)
            ============================================================ */}
        <g transform="translate(376, 22)">
          <polyline
            points="-2.2,-3.8 0,0 4.8,-8.2 15.8,-8.2"
            fill="none"
            stroke="#000000"
            strokeWidth={T}
            strokeLinejoin="round"
          />
          <GostText x={10.2} y={-10.7} size={3.2} maxWidth={12}>
            {TASK4_V14_META.defaultRoughness}
          </GostText>
          <GostText x={18.8} y={-4.0} size={4.2}>
            (
          </GostText>
          <polyline
            points="21.5,-3.6 23.1,-0.8 26.6,-6.8 31.5,-6.8"
            fill="none"
            stroke="#000000"
            strokeWidth={T}
            strokeLinejoin="round"
          />
          <GostText x={33.5} y={-4.0} size={4.2}>
            )
          </GostText>
        </g>

        {/* ============================================================
            ОСЕВАЯ ЛИНИЯ ВАЛА (ШТРИХПУНКТИРНАЯ ТОНКАЯ)
            ============================================================ */}
        <line
          x1={x0 - 16}
          y1={cy}
          x2={xEnd + 16}
          y2={cy}
          stroke="#000000"
          strokeWidth={H}
          strokeDasharray="10,2.2,1.2,2.2"
        />

        {/* ============================================================
            КОНТУРЫ 8 СТУПЕНЕЙ ВАЛА (ГОСТ 2.303-68, S = 0.7 мм)
            ============================================================ */}
        {stepBoxes.map((b, idx) => {
          const isFirst = idx === 0;
          const isLast = idx === stepBoxes.length - 1;

          if (isFirst) {
            return (
              <g key={b.spec.step}>
                <path
                  d={`
                    M ${b.xStart} ${cy - b.halfR + chamferDraw}
                    L ${b.xStart + chamferDraw} ${cy - b.halfR}
                    L ${b.xEnd} ${cy - b.halfR}
                    L ${b.xEnd} ${cy + b.halfR}
                    L ${b.xStart + chamferDraw} ${cy + b.halfR}
                    L ${b.xStart} ${cy + b.halfR - chamferDraw}
                    Z
                  `}
                  fill="#ffffff"
                  stroke="#000000"
                  strokeWidth={S}
                  strokeLinejoin="round"
                />
                <line
                  x1={b.xStart + chamferDraw}
                  y1={cy - b.halfR}
                  x2={b.xStart + chamferDraw}
                  y2={cy + b.halfR}
                  stroke="#000000"
                  strokeWidth={M}
                />
              </g>
            );
          }

          if (isLast) {
            return (
              <g key={b.spec.step}>
                <path
                  d={`
                    M ${b.xStart} ${cy - b.halfR}
                    L ${b.xEnd - chamferDraw} ${cy - b.halfR}
                    L ${b.xEnd} ${cy - b.halfR + chamferDraw}
                    L ${b.xEnd} ${cy + b.halfR - chamferDraw}
                    L ${b.xEnd - chamferDraw} ${cy + b.halfR}
                    L ${b.xStart} ${cy + b.halfR}
                    Z
                  `}
                  fill="#ffffff"
                  stroke="#000000"
                  strokeWidth={S}
                  strokeLinejoin="round"
                />
                <line
                  x1={b.xEnd - chamferDraw}
                  y1={cy - b.halfR}
                  x2={b.xEnd - chamferDraw}
                  y2={cy + b.halfR}
                  stroke="#000000"
                  strokeWidth={M}
                />
              </g>
            );
          }

          return (
            <rect
              key={b.spec.step}
              x={b.xStart}
              y={cy - b.halfR}
              width={b.w}
              height={b.halfR * 2}
              fill="#ffffff"
              stroke="#000000"
              strokeWidth={S}
            />
          );
        })}

        {/* Чёткие вертикальные торцы уступов на стыках ступеней */}
        {stepBoxes.slice(0, -1).map((b, idx) => {
          const next = stepBoxes[idx + 1];
          const maxR = Math.max(b.halfR, next.halfR);
          return (
            <line
              key={`step-seam-${idx}`}
              x1={b.xEnd}
              y1={cy - maxR}
              x2={b.xEnd}
              y2={cy + maxR}
              stroke="#000000"
              strokeWidth={S}
            />
          );
        })}

        {/* ============================================================
            ШПОНОЧНЫЕ ПАЗЫ (СТУПЕНЬ 1: 70x12 мм; СТУПЕНЬ 5: 70x20 мм)
            ============================================================ */}
        {/* Шпоночный паз на ступени 1 (Ø40m6, l=90) */}
        <rect
          x={s1.xStart + 3.5}
          y={cy - 3.0}
          width={32}
          height={6.0}
          rx={3.0}
          ry={3.0}
          fill="#ffffff"
          stroke="#000000"
          strokeWidth={M}
        />
        {/* Шпоночный паз на ступени 5 (Ø70p6, l=90) */}
        <rect
          x={s5.xStart + 9.0}
          y={cy - 5.0}
          width={31}
          height={10.0}
          rx={5.0}
          ry={5.0}
          fill="#ffffff"
          stroke="#000000"
          strokeWidth={M}
        />

        {/* Линия сечения А–А на ступени 5 */}
        <line
          x1={s5.xStart + 24.5}
          y1={cy - s5.halfR - 4.5}
          x2={s5.xStart + 24.5}
          y2={cy - s5.halfR + 0.8}
          stroke="#000000"
          strokeWidth={S}
        />
        <line
          x1={s5.xStart + 24.5}
          y1={cy + s5.halfR - 0.8}
          x2={s5.xStart + 24.5}
          y2={cy + s5.halfR + 4.5}
          stroke="#000000"
          strokeWidth={S}
        />
        <line
          x1={s5.xStart + 29.5}
          y1={cy - s5.halfR - 3.5}
          x2={s5.xStart + 24.5}
          y2={cy - s5.halfR - 3.5}
          stroke="#000000"
          strokeWidth={T}
          markerEnd="url(#gost-arrow-a3)"
        />
        <line
          x1={s5.xStart + 29.5}
          y1={cy + s5.halfR + 3.5}
          x2={s5.xStart + 24.5}
          y2={cy + s5.halfR + 3.5}
          stroke="#000000"
          strokeWidth={T}
          markerEnd="url(#gost-arrow-a3)"
        />
        <GostText x={s5.xStart + 31.8} y={cy - s5.halfR - 3.5} size={4.2}>
          А
        </GostText>
        <GostText x={s5.xStart + 31.8} y={cy + s5.halfR + 3.5} size={4.2}>
          А
        </GostText>

        {/* ============================================================
            ДИАМЕТРАЛЬНЫЕ РАЗМЕРЫ СТУПЕНЕЙ ВНУТРИ КОНТУРА (КАК НА РИС. 8)
            ============================================================ */}
        {stepBoxes.map((b, idx) => {
          const xDim =
            idx === 0
              ? b.xEnd - 4.5
              : idx === 4
                ? b.xStart + 4.8
                : (b.xStart + b.xEnd) / 2;

          return (
            <g key={`dim-d-${b.spec.step}`}>
              <line
                x1={xDim}
                y1={cy - b.halfR}
                x2={xDim}
                y2={cy + b.halfR}
                stroke="#000000"
                strokeWidth={T}
                markerStart="url(#gost-arrow-a3)"
                markerEnd="url(#gost-arrow-a3)"
              />
              <rect
                x={xDim - 3.5}
                y={cy - 6.2}
                width={2.8}
                height={12.4}
                fill="#ffffff"
              />
              <GostText x={xDim - 2.1} y={cy} size={3.1} maxWidth={b.halfR * 2 - 4} rotate={-90}>
                {b.spec.dimensionLabel}
              </GostText>
            </g>
          );
        })}

        {/* ============================================================
            РАЗМЕРНАЯ ЦЕПЬ ДЛИН СТУПЕНЕЙ И ОБЩАЯ ДЛИНА 414 ММ (СНИЗУ)
            ============================================================ */}
        {stepBoxes.map((b, idx) => (
          <g key={`len-${b.spec.step}`}>
            {idx === 0 && (
              <line
                x1={b.xStart}
                y1={cy + b.halfR - chamferDraw}
                x2={b.xStart}
                y2={yLenTotal + 3}
                stroke="#000000"
                strokeWidth={T}
              />
            )}
            <line
              x1={b.xEnd}
              y1={cy + b.halfR}
              x2={b.xEnd}
              y2={idx === stepBoxes.length - 1 ? yLenTotal + 3 : yLenChain + 3}
              stroke="#000000"
              strokeWidth={T}
            />
            <line
              x1={b.xStart}
              y1={yLenChain}
              x2={b.xEnd}
              y2={yLenChain}
              stroke="#000000"
              strokeWidth={T}
              markerStart="url(#gost-arrow-a3)"
              markerEnd="url(#gost-arrow-a3)"
            />
            <GostText x={(b.xStart + b.xEnd) / 2} y={yLenChain - 2.6} size={3.4}>
              {String(b.spec.lengthMm)}
            </GostText>
          </g>
        ))}

        {/* Габаритная длина вала 414 */}
        <line
          x1={x0}
          y1={yLenTotal}
          x2={xEnd}
          y2={yLenTotal}
          stroke="#000000"
          strokeWidth={T}
          markerStart="url(#gost-arrow-a3)"
          markerEnd="url(#gost-arrow-a3)"
        />
        <GostText x={(x0 + xEnd) / 2} y={yLenTotal - 2.7} size={3.6}>
          {String(TASK4_V14_META.totalLengthMm)}
        </GostText>

        {/* Выноска 2 фасок 1,6x45° слева */}
        <polyline
          points={`${x0 + 0.6},${cy + s1.halfR - 0.6} ${x0 - 8},${cy + s1.halfR + 9} ${x0 - 23},${cy + s1.halfR + 9}`}
          fill="none"
          stroke="#000000"
          strokeWidth={T}
        />
        <GostText x={x0 - 15.5} y={cy + s1.halfR + 6.4} size={3.0} maxWidth={14}>
          {TASK4_V14_META.chamferText}
        </GostText>
        <GostText x={x0 - 15.5} y={cy + s1.halfR + 11.8} size={2.8} maxWidth={14}>
          2 фаски
        </GostText>

        {/* ============================================================
            ОБОЗНАЧЕНИЯ БАЗ Б и Г (ГОСТ 2.308-79)
            ============================================================ */}
        {/* База Б — левая подшипниковая шейка Ø50k6 (ступень 3) */}
        <DatumMark
          x={s3.xStart + 2.8}
          ySurface={cy + s3.halfR}
          yBox={yLenChain + 4.5}
          letter="Б"
        />
        {/* База Г — правая подшипниковая шейка Ø50k6 (ступень 7) */}
        <DatumMark
          x={s7.xStart + 3.2}
          ySurface={cy + s7.halfR}
          yBox={yLenChain + 4.5}
          letter="Г"
        />

        {/* ============================================================
            ШЕРОХОВАТОСТЬ ВСЕХ ПОВЕРХНОСТЕЙ (ГОСТ 2.309-73)
            ============================================================ */}
        {/* Левый торец вала (Rz 12,5) */}
        <RoughnessMark
          x={x0 - 7}
          y={cy - 2}
          label="Rz 12,5"
          direction="left"
          leaderX={x0}
          leaderY={cy - 2}
        />
        {/* Правый торец вала (Rz 12,5) */}
        <RoughnessMark
          x={xEnd + 7}
          y={cy + 2}
          label="Rz 12,5"
          direction="right"
          leaderX={xEnd}
          leaderY={cy + 2}
        />

        {/* Ступень 1 Ø40m6 -> Ra 0,4 */}
        <RoughnessMark x={s1.xStart + 20} y={cy - s1.halfR} label="Ra 0,4" direction="up" />

        {/* Ступень 2 Ø45f9 -> Ra 0,8 */}
        <RoughnessMark x={s2.xStart + 2.5} y={cy - s2.halfR} label="Ra 0,8" direction="up" shelfLen={12.0} />

        {/* Ступень 3 Ø50k6 (левый подшипник) -> Ra 0,8 снизу, полностью между Базой Б и x=185 */}
        <RoughnessMark x={s3.xStart + 6.8} y={cy + s3.halfR} label="Ra 0,8" direction="down" shelfLen={11.5} />

        {/* Ступень 4 Ø55h9 -> Ra 2,5 */}
        <RoughnessMark x={s4.xStart + 8} y={cy - s4.halfR} label="Ra 2,5" direction="up" />

        {/* Ступень 5 Ø70p6 -> Ra 0,8 */}
        <RoughnessMark x={s5.xStart + 28} y={cy - s5.halfR} label="Ra 0,8" direction="up" />

        {/* Ступень 6 Ø75 -> Ra 2,5 (полностью внутри s6 260..274) */}
        <RoughnessMark x={s6.xStart + 1.5} y={cy - s6.halfR} label="Ra 2,5" direction="up" shelfLen={11.8} />

        {/* Ступень 7 Ø50k6 (правый подшипник) -> Ra 0,8 снизу, полностью между Базой Г и x=294 */}
        <RoughnessMark x={s7.xStart + 7.2} y={cy + s7.halfR} label="Ra 0,8" direction="down" shelfLen={11.8} />

        {/* Ступень 8 Ø55h9 -> Ra 2,5 */}
        <RoughnessMark x={s8.xStart + 3} y={cy - s8.halfR} label="Ra 2,5" direction="up" shelfLen={12.0} />

        {/* Торцевые поверхности — упорные буртики -> Ra 2,5 (свободная зона под ступенью 4 и над ступенью 7) */}
        {/* Упорный торец между ступенью 3 (Ø50k6) и ступенью 4 (Ø55h9) на выносной линии снизу */}
        <RoughnessMark
          x={s3.xEnd}
          y={cy + s3.halfR + 4}
          label="Ra 2,5"
          direction="right"
          shelfLen={12.0}
        />
        {/* Упорный торец буртика 6 (Ø75) справа у ступени 7 (Ø50k6) на выносной линии сверху */}
        <RoughnessMark
          x={s6.xEnd}
          y={80}
          label="Ra 2,5"
          direction="right"
          shelfLen={12.0}
        />

        {/* ============================================================
            РАМКИ ДОПУСКОВ ФОРМЫ И РАСПОЛОЖЕНИЯ (ГОСТ 2.308-79)
            ============================================================ */}
        {/* 1. Соосность Ø40m6 относительно БГ: 0,016 */}
        <GdtToleranceBox
          x={62}
          y={66}
          symbol="coax"
          value="0,016"
          datum="БГ"
          leaderPoints={`${s1.xStart + 10},${cy - s1.halfR} ${s1.xStart + 10},69.4 ${62 + 26.5},69.4`}
        />

        {/* 2. Перпендикулярность левого упорного буртика у Ø50k6 относительно БГ: 0,004 */}
        <GdtToleranceBox
          x={110}
          y={42}
          symbol="perp"
          value="0,004"
          datum="БГ"
          leaderPoints={`${s3.xEnd},${cy - s3.halfR - 1.5} ${s3.xEnd},45.4 ${110 + 26.5},45.4`}
        />

        {/* 3. Цилиндричность левой шейки Ø50k6: 0,006 */}
        <GdtToleranceBox
          x={152}
          y={66}
          symbol="cyl"
          value="0,006"
          leaderPoints={`${s3.xStart + s3.w * 0.45},${cy - s3.halfR} ${s3.xStart + s3.w * 0.45},69.4 ${152 + 19},69.4`}
        />

        {/* 4. Соосность Ø70p6 относительно БГ: 0,025 */}
        <GdtToleranceBox
          x={228}
          y={62}
          symbol="coax"
          value="0,025"
          datum="БГ"
          leaderPoints={`${s5.xStart + 10},${cy - s5.halfR} ${s5.xStart + 10},65.4 228,65.4`}
        />

        {/* 5. Перпендикулярность упорного буртика Ø75 относительно БГ: 0,005 */}
        <GdtToleranceBox
          x={280}
          y={42}
          symbol="perp"
          value="0,005"
          datum="БГ"
          leaderPoints={`${s6.xEnd},${cy - s6.halfR + 3} ${s6.xEnd},45.4 280,45.4`}
        />

        {/* 6. Цилиндричность правой шейки Ø50k6: 0,006 */}
        <GdtToleranceBox
          x={306}
          y={66}
          symbol="cyl"
          value="0,006"
          leaderPoints={`${s7.xStart + s7.w * 0.82},${cy - s7.halfR} ${s7.xStart + s7.w * 0.82},69.4 306,69.4`}
        />

        {/* ============================================================
            СЕЧЕНИЕ А–А (ШПОНОЧНЫЙ ПАЗ СТУПЕНИ 5: Ø70p6, b=20, t₁=7,5)
            ============================================================ */}
        <g>
          <GostText x={secX} y={secY - secR - 14.5} size={4.2}>
            А–А
          </GostText>
          <path
            d={`
              M ${secX - 5.0} ${secY - Math.sqrt(secR * secR - 25)}
              L ${secX - 5.0} ${secY - secR + 3.8}
              L ${secX + 5.0} ${secY - secR + 3.8}
              L ${secX + 5.0} ${secY - Math.sqrt(secR * secR - 25)}
              A ${secR} ${secR} 0 1 1 ${secX - 5.0} ${secY - Math.sqrt(secR * secR - 25)}
              Z
            `}
            fill="url(#gost-hatch-a3)"
            stroke="#000000"
            strokeWidth={S}
            strokeLinejoin="round"
          />
          <line
            x1={secX - secR - 4}
            y1={secY}
            x2={secX + secR + 4}
            y2={secY}
            stroke="#000000"
            strokeWidth={H}
            strokeDasharray="6,1.8,0.8,1.8"
          />
          <line
            x1={secX}
            y1={secY - secR - 5}
            x2={secX}
            y2={secY + secR + 4}
            stroke="#000000"
            strokeWidth={H}
            strokeDasharray="6,1.8,0.8,1.8"
          />
          {/* Ширина паза 20N9 */}
          <line
            x1={secX - 5.0}
            y1={secY - secR + 3.8}
            x2={secX - 5.0}
            y2={secY - secR - 7}
            stroke="#000000"
            strokeWidth={T}
          />
          <line
            x1={secX + 5.0}
            y1={secY - secR + 3.8}
            x2={secX + 5.0}
            y2={secY - secR - 7}
            stroke="#000000"
            strokeWidth={T}
          />
          <line
            x1={secX - 5.0}
            y1={secY - secR - 4.5}
            x2={secX + 5.0}
            y2={secY - secR - 4.5}
            stroke="#000000"
            strokeWidth={T}
            markerStart="url(#gost-arrow-a3)"
            markerEnd="url(#gost-arrow-a3)"
          />
          <GostText x={secX} y={secY - secR - 7.0} size={3.1}>
            20N9
          </GostText>
          {/* Шероховатость стенки паза Ra 3,2 */}
          <RoughnessMark
            x={secX + 13}
            y={secY - secR + 2}
            label="Ra 3,2"
            direction="up"
            leaderX={secX + 5.0}
            leaderY={secY - secR + 4.5}
            shelfLen={12.0}
          />
          {/* Размер глубины паза 62,5 -0,2 */}
          <line
            x1={secX}
            y1={secY - secR + 3.8}
            x2={secX - secR - 11}
            y2={secY - secR + 3.8}
            stroke="#000000"
            strokeWidth={T}
          />
          <line
            x1={secX}
            y1={secY + secR}
            x2={secX - secR - 11}
            y2={secY + secR}
            stroke="#000000"
            strokeWidth={T}
          />
          <line
            x1={secX - secR - 8}
            y1={secY - secR + 3.8}
            x2={secX - secR - 8}
            y2={secY + secR}
            stroke="#000000"
            strokeWidth={T}
            markerStart="url(#gost-arrow-a3)"
            markerEnd="url(#gost-arrow-a3)"
          />
          <GostText x={secX - secR - 11.2} y={secY + 1.5} size={3.1} rotate={-90}>
            62,5
          </GostText>
          <GostText x={secX - secR - 10.2} y={secY - 4.2} size={2.1} rotate={-90}>
            -0,2
          </GostText>
        </g>

        {/* ============================================================
            ТЕХНИЧЕСКИЕ ТРЕБОВАНИЯ (СЛЕВА ОТ ОСНОВНОЙ НАДПИСИ)
            ============================================================ */}
        <g transform="translate(92, 228)">
          <GostText x={64} y={0} size={4.0}>
            Технические требования
          </GostText>
          <line x1={40} y1={2.5} x2={88} y2={2.5} stroke="#000000" strokeWidth={T} />
          {TASK4_V14_TECH_REQUIREMENTS.map((line, idx) => (
            <GostText
              key={`t4-tr-${idx}`}
              x={0}
              y={9 + idx * 7.6}
              size={3.0}
              anchor="start"
              maxWidth={134}
            >
              {line}
            </GostText>
          ))}
        </g>

        {/* ============================================================
            ОСНОВНАЯ НАДПИСЬ ГОСТ 2.104-2006 ФОРМА 1 (185 x 55 ММ)
            ============================================================ */}
        <Form1TitleBlock
          x={sheetW - 5 - 185}
          y={sheetH - 5 - 55}
          designationSuffix="ПЦ"
          customDesignation={TASK4_V14_META.designation}
          titleLines={['Вал ступенчатый', 'Сталь 45 ГОСТ 1050-2013']}
          scale={TASK4_V14_META.scale}
          sheetNum=""
          sheetCount="1"
          formatLabel="А3"
        />
      </GostSheetFrame>
    </svg>
  );
};
