import React from 'react';
import {
  GOST_DIMENSIONS,
  GOST_STROKES,
  SHEET_PAPER_BLEED,
} from '../drawings/gostConfig';
import {
  ROLLER_DEFECTS,
  ROLLER_ROUTE,
  T170_PROJECT,
} from '../works/t170/t170Data';
import {
  T170_KKS_LAYOUT,
  T170_MK_LAYOUT,
  T170_ROLLER_GEOMETRY,
  T170_SHEET2_SPLIT,
  T170_STAMP_COLS,
  T170_TECH_REQ_LINES,
  buildRollerMkSheets,
  type RollerMkRow,
} from '../works/t170/t170A1Layout';
import { Form1TitleBlock, GostSheetFrame } from './GostFrame';
import { GostText } from './GostText';

export interface Sheet3T170RollerA1Props {
  svgRef?: React.Ref<SVGSVGElement>;
}

const SLANT = -14; // Наклон шрифта КОМПАС-3D ГОСТ Тип Б 75°

function computePolygonHatch45(
  pts: Array<[number, number]>,
  step = 2.8,
): Array<[number, number, number, number]> {
  let minC = Infinity;
  let maxC = -Infinity;
  for (const [x, y] of pts) {
    const c = x - y;
    if (c < minC) minC = c;
    if (c > maxC) maxC = c;
  }
  const lines: Array<[number, number, number, number]> = [];
  for (let c = Math.ceil(minC / step) * step; c <= maxC; c += step) {
    const hits: number[] = [];
    for (let i = 0; i < pts.length; i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[(i + 1) % pts.length];
      const d1 = x1 - y1 - c;
      const d2 = x2 - y2 - c;
      if ((d1 >= 0 && d2 < 0) || (d1 < 0 && d2 >= 0)) {
        const t = d1 / (d1 - d2);
        hits.push(x1 + t * (x2 - x1));
      }
    }
    hits.sort((a, b) => a - b);
    for (let k = 0; k + 1 < hits.length; k += 2) {
      const sx = hits[k];
      const ex = hits[k + 1];
      if (ex - sx > 0.15) {
        lines.push([sx, sx - c, ex, ex - c]);
      }
    }
  }
  return lines;
}

function wrapTextLines(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    if (!cur) {
      cur = w;
    } else if (cur.length + 1 + w.length <= maxChars) {
      cur += ` ${w}`;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

const RoughnessMark: React.FC<{ x: number; y: number; label: string }> = ({ x, y, label }) => (
  <g>
    <line x1={x - 1.8} y1={y - 3.2} x2={x} y2={y} stroke="#000000" strokeWidth={GOST_STROKES.thin} />
    <line x1={x} y1={y} x2={x + 3.6} y2={y - 6.2} stroke="#000000" strokeWidth={GOST_STROKES.thin} />
    <line x1={x + 3.6} y1={y - 6.2} x2={x + 13.0} y2={y - 6.2} stroke="#000000" strokeWidth={GOST_STROKES.thin} />
    <GostText x={x + 8.4} y={y - 8.4} size={2.7} maxWidth={10.5} slant={SLANT}>
      {label}
    </GostText>
  </g>
);

const ArrowH: React.FC<{ x1: number; x2: number; y: number }> = ({ x1, x2, y }) => (
  <line
    x1={x1}
    y1={y}
    x2={x2}
    y2={y}
    stroke="#000000"
    strokeWidth={GOST_STROKES.thin}
    markerStart="url(#gost-arrow-r)"
    markerEnd="url(#gost-arrow-r)"
  />
);

const ArrowV: React.FC<{ x: number; y1: number; y2: number; oneEnd?: boolean }> = ({
  x,
  y1,
  y2,
  oneEnd = false,
}) => (
  <line
    x1={x}
    y1={y1}
    x2={x}
    y2={y2}
    stroke="#000000"
    strokeWidth={GOST_STROKES.thin}
    markerStart="url(#gost-arrow-r)"
    markerEnd={oneEnd ? undefined : 'url(#gost-arrow-r)'}
  />
);

/**
 * Единый верхний штамп по образцу ККС / МК (КОМПАС-3D): 3 строки × 6 мм = 18 мм, ширина 408 мм.
 * Без шапки «Должность/Фамилия», без подписей и дат (только пустые графы).
 */
const TechCardTopStamp: React.FC<{
  y: number;
  designation: string;
}> = ({ y, designation }) => {
  const S = GOST_STROKES.thick;
  const T = GOST_STROKES.thin;
  const cols = T170_STAMP_COLS;
  const totalW = 408;
  const h = 18;
  const xPos: number[] = [];
  let acc = 0;
  for (const w of cols) {
    xPos.push(acc);
    acc += w;
  }

  return (
    <g transform={`translate(0, ${y})`}>
      <rect x={0} y={0} width={totalW} height={h} fill="#ffffff" stroke="#000000" strokeWidth={S} />
      {/* 2 горизонтальные тонкие линии (3 строки по 6 мм) только до колонки Обозначение (x=218) */}
      <line x1={0} y1={6} x2={xPos[11]} y2={6} stroke="#000000" strokeWidth={T} />
      <line x1={0} y1={12} x2={xPos[11]} y2={12} stroke="#000000" strokeWidth={T} />
      {/* Вертикальные разделители */}
      {xPos.slice(1).map((vx, idx) => (
        <line
          key={`ts-v-${idx}`}
          x1={vx}
          y1={0}
          x2={vx}
          y2={h}
          stroke="#000000"
          strokeWidth={idx === 10 || idx === 11 ? S : T}
        />
      ))}
      <GostText x={xPos[4] + 2} y={3} size={2.7} anchor="start" maxWidth={24} slant={SLANT}>Разраб.</GostText>
      <GostText x={xPos[4] + 2} y={9} size={2.7} anchor="start" maxWidth={24} slant={SLANT}>Пров.</GostText>
      <GostText x={xPos[4] + 2} y={15} size={2.7} anchor="start" maxWidth={24} slant={SLANT}>Н. Контр.</GostText>
      <GostText x={xPos[5] + 2} y={3} size={2.9} anchor="start" maxWidth={34} slant={SLANT}>
        {T170_PROJECT.studentShort}
      </GostText>
      <GostText x={xPos[5] + 2} y={9} size={2.9} anchor="start" maxWidth={34} slant={SLANT}>
        {T170_PROJECT.reviewerShort}
      </GostText>
      <GostText x={xPos[11] + cols[11] / 2} y={9} size={4.2} maxWidth={102} slant={SLANT}>
        {designation}
      </GostText>
      <GostText x={xPos[12] + cols[12] / 2} y={9} size={4.2} maxWidth={74} slant={SLANT}>
        {`${T170_PROJECT.institution} гр. ${T170_PROJECT.group}`}
      </GostText>
    </g>
  );
};

/**
 * Повторяющаяся 3-строчная шапка таблицы МК (ГОСТ 3.1118-82): А / Б / К/М, высота 21 мм.
 */
const MkTableHeader: React.FC<{ y: number }> = ({ y }) => {
  const S = GOST_STROKES.thick;
  const T = GOST_STROKES.thin;
  const L = T170_MK_LAYOUT;

  return (
    <g transform={`translate(0, ${y})`}>
      <rect x={0} y={0} width={L.w} height={L.hdrH} fill="#ffffff" stroke="#000000" strokeWidth={S} />
      <line x1={0} y1={7} x2={L.w} y2={7} stroke="#000000" strokeWidth={T} />
      <line x1={0} y1={14} x2={L.w} y2={14} stroke="#000000" strokeWidth={T} />
      <line x1={L.xMarker} y1={0} x2={L.xMarker} y2={L.hdrH} stroke="#000000" strokeWidth={T} />
      <line x1={L.xNum} y1={0} x2={L.xNum} y2={L.hdrH} stroke="#000000" strokeWidth={T} />
      <line x1={L.xNameEnd} y1={0} x2={L.xNameEnd} y2={L.hdrH} stroke="#000000" strokeWidth={T} />

      {/* Строка А */}
      {[L.xShop, L.xSector, L.xRm, L.xOp].map((cx) => (
        <line key={`mha-${cx}`} x1={cx} y1={0} x2={cx} y2={7} stroke="#000000" strokeWidth={T} />
      ))}
      <GostText x={L.xMarker / 2} y={3.5} size={2.6} slant={SLANT}>А</GostText>
      <GostText x={L.xNum + 6} y={3.5} size={2.4} slant={SLANT}>цех</GostText>
      <GostText x={L.xShop + 6} y={3.5} size={2.4} slant={SLANT}>уч.</GostText>
      <GostText x={L.xSector + 6} y={3.5} size={2.4} slant={SLANT}>РМ</GostText>
      <GostText x={L.xRm + 8} y={3.5} size={2.4} slant={SLANT}>Опер.</GostText>
      <GostText x={(L.xOp + L.xNameEnd) / 2} y={3.5} size={2.6} maxWidth={140} slant={SLANT}>
        Код, наименование операции
      </GostText>
      <GostText x={(L.xNameEnd + L.w) / 2} y={3.5} size={2.6} maxWidth={184} slant={SLANT}>
        Обозначение документа
      </GostText>

      {/* Строка Б */}
      <GostText x={L.xMarker / 2} y={10.5} size={2.6} slant={SLANT}>Б</GostText>
      <GostText x={(L.xNum + L.xNameEnd) / 2} y={10.5} size={2.6} maxWidth={188} slant={SLANT}>
        Код, наименование оборудования
      </GostText>
      {(() => {
        let acc = L.xNameEnd;
        return L.normLabels.map((lbl, idx) => {
          const wCol = L.normWidths[idx];
          const cx = acc + wCol / 2;
          const lineX = acc;
          acc += wCol;
          return (
            <g key={`mhb-${lbl}`}>
              {idx > 0 && <line x1={lineX} y1={7} x2={lineX} y2={14} stroke="#000000" strokeWidth={T} />}
              <GostText x={cx} y={10.5} size={2.3} maxWidth={wCol - 1.2} slant={SLANT}>
                {lbl}
              </GostText>
            </g>
          );
        });
      })()}

      {/* Строка К/М */}
      <GostText x={L.xMarker / 2} y={17.5} size={2.3} slant={SLANT}>К/М</GostText>
      <GostText x={(L.xNum + L.xNameEnd) / 2} y={17.5} size={2.5} maxWidth={188} slant={SLANT}>
        Наименование детали, сб. единицы или материала
      </GostText>
      {(() => {
        let acc = L.xNameEnd;
        return L.kmLabels.map((lbl, idx) => {
          const wCol = L.kmWidths[idx];
          const cx = acc + wCol / 2;
          const lineX = acc;
          acc += wCol;
          return (
            <g key={`mhk-${lbl}`}>
              {idx > 0 && <line x1={lineX} y1={14} x2={lineX} y2={21} stroke="#000000" strokeWidth={T} />}
              <GostText x={cx} y={17.5} size={2.4} maxWidth={wCol - 1.5} slant={SLANT}>
                {lbl}
              </GostText>
            </g>
          );
        });
      })()}
    </g>
  );
};

const MkRowsBody: React.FC<{
  y: number;
  height: number;
  rows: RollerMkRow[];
}> = ({ y, height, rows }) => {
  const S = GOST_STROKES.thick;
  const T = GOST_STROKES.thin;
  const L = T170_MK_LAYOUT;
  const rowH = height / rows.length;

  return (
    <g transform={`translate(0, ${y})`}>
      <rect x={0} y={0} width={L.w} height={height} fill="#ffffff" stroke="#000000" strokeWidth={S} />
      <line x1={L.xMarker} y1={0} x2={L.xMarker} y2={height} stroke="#000000" strokeWidth={T} />
      <line x1={L.xNum} y1={0} x2={L.xNum} y2={height} stroke="#000000" strokeWidth={T} />

      {rows.map((row, idx) => {
        const ryPos = idx * rowH;
        const cy = ryPos + rowH / 2;
        const tickTop = ryPos + rowH - 1.3;
        const tickBot = ryPos + rowH;
        return (
          <g key={`mkr-${row.rowNum}`}>
            {idx > 0 && <line x1={0} y1={ryPos} x2={L.w} y2={ryPos} stroke="#000000" strokeWidth={T} />}
            <GostText x={L.xMarker / 2} y={cy} size={2.5} slant={SLANT}>
              {row.marker}
            </GostText>
            <GostText x={(L.xMarker + L.xNum) / 2} y={cy} size={2.3} slant={SLANT}>
              {row.rowNum}
            </GostText>

            {/* Тонкие штрихи граф как на образце КОМПАС-3D (c499_mk.jpg) */}
            {row.marker !== 'А' &&
              row.marker !== 'Б' &&
              row.marker !== 'М' &&
              [L.xShop, L.xSector, L.xRm, L.xOp, L.xNameEnd].map((cx) => (
                <line key={`tk-${idx}-${cx}`} x1={cx} y1={tickTop} x2={cx} y2={tickBot} stroke="#000000" strokeWidth={0.18} />
              ))}
            {row.marker !== 'Б' &&
              row.marker !== 'М' &&
              (() => {
                let acc = L.xNameEnd;
                return L.normWidths.slice(0, -1).map((wCol, ci) => {
                  acc += wCol;
                  return (
                    <line key={`tn-${idx}-${ci}`} x1={acc} y1={tickTop} x2={acc} y2={tickBot} stroke="#000000" strokeWidth={0.18} />
                  );
                });
              })()}

            {row.marker === 'А' && (
              <g>
                {[L.xShop, L.xSector, L.xRm, L.xOp, L.xNameEnd].map((cx) => (
                  <line key={`ma-${idx}-${cx}`} x1={cx} y1={ryPos} x2={cx} y2={ryPos + rowH} stroke="#000000" strokeWidth={T} />
                ))}
                <GostText x={(L.xNum + L.xShop) / 2} y={cy} size={2.5} slant={SLANT}>{row.shop ?? ''}</GostText>
                <GostText x={(L.xShop + L.xSector) / 2} y={cy} size={2.5} slant={SLANT}>{row.sector ?? ''}</GostText>
                <GostText x={(L.xSector + L.xRm) / 2} y={cy} size={2.5} slant={SLANT}>{row.workplace ?? ''}</GostText>
                <GostText x={(L.xRm + L.xOp) / 2} y={cy} size={2.6} slant={SLANT}>{row.opNum ?? ''}</GostText>
                <GostText x={L.xOp + 2} y={cy} size={2.6} anchor="start" maxWidth={140} slant={SLANT}>
                  {row.mainText}
                </GostText>
                <GostText x={(L.xNameEnd + L.w) / 2} y={cy} size={2.5} maxWidth={184} slant={SLANT}>
                  {row.docCode ?? ''}
                </GostText>
              </g>
            )}

            {row.marker === 'Б' && (
              <g>
                <line x1={L.xNameEnd} y1={ryPos} x2={L.xNameEnd} y2={ryPos + rowH} stroke="#000000" strokeWidth={T} />
                <GostText x={L.xNum + 2} y={cy} size={2.6} anchor="start" maxWidth={191} slant={SLANT}>
                  {row.mainText}
                </GostText>
                {(() => {
                  let acc = L.xNameEnd;
                  return (row.equipMeta ?? []).map((val, cIdx) => {
                    const wCol = L.normWidths[cIdx];
                    const cx = acc + wCol / 2;
                    const lx = acc;
                    acc += wCol;
                    return (
                      <g key={`mb-${idx}-${cIdx}`}>
                        {cIdx > 0 && <line x1={lx} y1={ryPos} x2={lx} y2={ryPos + rowH} stroke="#000000" strokeWidth={T} />}
                        <GostText x={cx} y={cy} size={2.35} maxWidth={wCol - 1.2} slant={SLANT}>
                          {val}
                        </GostText>
                      </g>
                    );
                  });
                })()}
              </g>
            )}

            {row.marker === 'М' && (
              <g>
                <line x1={L.xNameEnd} y1={ryPos} x2={L.xNameEnd} y2={ryPos + rowH} stroke="#000000" strokeWidth={T} />
                <GostText x={L.xNum + 2} y={cy} size={2.6} anchor="start" maxWidth={191} slant={SLANT}>
                  {row.mainText}
                </GostText>
                {(() => {
                  let acc = L.xNameEnd;
                  return (row.equipMeta ?? []).map((val, cIdx) => {
                    const wCol = L.kmWidths[cIdx];
                    const cx = acc + wCol / 2;
                    const lx = acc;
                    acc += wCol;
                    return (
                      <g key={`mm-${idx}-${cIdx}`}>
                        {cIdx > 0 && <line x1={lx} y1={ryPos} x2={lx} y2={ryPos + rowH} stroke="#000000" strokeWidth={T} />}
                        <GostText x={cx} y={cy} size={2.45} maxWidth={wCol - 1.5} slant={SLANT}>
                          {val}
                        </GostText>
                      </g>
                    );
                  });
                })()}
              </g>
            )}

            {(row.marker === 'О' || row.marker === 'Т') && (
              <GostText x={L.xNum + 2} y={cy - 0.35} size={2.45} anchor="start" maxWidth={L.w - L.xNum - 4} slant={SLANT}>
                {row.mainText}
              </GostText>
            )}
          </g>
        );
      })}
    </g>
  );
};

const CardFooterBar: React.FC<{
  y: number;
  code: string;
  title: string;
}> = ({ y, code, title }) => {
  const S = GOST_STROKES.thick;
  return (
    <g transform={`translate(0, ${y})`}>
      <rect x={0} y={0} width={408} height={14} fill="#ffffff" stroke="#000000" strokeWidth={S} />
      <line x1={38} y1={0} x2={38} y2={14} stroke="#000000" strokeWidth={S} />
      <GostText x={19} y={7} size={5.8} slant={SLANT}>
        {code}
      </GostText>
      <GostText x={223} y={7} size={4.8} maxWidth={356} slant={SLANT}>
        {title}
      </GostText>
    </g>
  );
};

export const Sheet3T170RollerA1: React.FC<Sheet3T170RollerA1Props> = ({ svgRef }) => {
  const { width: sheetW, height: sheetH } = GOST_DIMENSIONS.A1;
  const viewW = sheetW + SHEET_PAPER_BLEED * 2;
  const viewH = sheetH + SHEET_PAPER_BLEED * 2;

  const S = GOST_STROKES.thick;
  const M = GOST_STROKES.medium;
  const T = GOST_STROKES.thin;
  const H = GOST_STROKES.hairline;

  const designation = T170_PROJECT.partDesignation; // КР 23.02.04.1370-26 КЗ
  const split = T170_SHEET2_SPLIT;
  const { sheet1: mkSheet1Rows, sheet2: mkSheet2Rows } = buildRollerMkSheets(
    ROLLER_ROUTE,
    designation,
  );

  const {
    rx,
    ry,
    sideCx,
    sideCy,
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
    boltCount,
    scaleLabel,
  } = T170_ROLLER_GEOMETRY;

  const xL = rx - halfW;
  const xR = rx + halfW;
  const xGL = rx - halfGroove;
  const xGR = rx + halfGroove;

  const upperPoly: Array<[number, number]> = [
    [xL, ry - rCone],
    [xL, ry - rFlange],
    [xGL - 3.2, ry - rFlange],
    [xGL, ry - rTread],
    [xGR, ry - rTread],
    [xGR + 3.2, ry - rFlange],
    [xR, ry - rFlange],
    [xR, ry - rCone],
    [xR - chamferLen, ry - rBore],
    [xR - boreDepth, ry - rBore],
    [xR - boreDepth, ry - rInner],
    [xL + boreDepth, ry - rInner],
    [xL + boreDepth, ry - rBore],
    [xL + chamferLen, ry - rBore],
  ];

  const hatchLines = computePolygonHatch45(upperPoly, 2.8);
  const boltAngles = Array.from({ length: boltCount }, (_, i) => ((i * 45 + 22.5) * Math.PI) / 180);

  const K = T170_KKS_LAYOUT;
  const ML = T170_MK_LAYOUT;

  return (
    <svg
      ref={svgRef}
      id="svg-sheet-3-t170-roller"
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${viewW} ${viewH}`}
      width="100%"
      height="100%"
      shapeRendering="geometricPrecision"
      textRendering="geometricPrecision"
      className="block bg-white"
    >
      <defs>
        <marker
          id="gost-arrow-r"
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
        showOuterFormatBorder={false}
        showKompasWatermark={true}
      >
        {/* Разделение листа на 4 равные части (2×2): Q1 Деталь, Q2 ККС, Q3 МК (01..20), Q4 МК (21..46) */}
        <line x1={split.midX} y1={split.frameY} x2={split.midX} y2={split.frameY + split.frameH} stroke="#000000" strokeWidth={S} />
        <line x1={split.frameX} y1={split.midY} x2={split.frameX + split.frameW} y2={split.midY} stroke="#000000" strokeWidth={S} />

        {/* ============================================================
            ЧАСТЬ 1 (Q1: x=20..428, y=5..297): ЧЕРТЁЖ ОПОРНОГО КАТКА 50-21-147СП (М 1:1,25)
            ============================================================ */}
        <g>
          {/* Осевые линии главного вида */}
          <line x1={xL - 16} y1={ry} x2={xR + 16} y2={ry} stroke="#000000" strokeWidth={H} strokeDasharray="8,1.8,1,1.8" />
          <line x1={rx} y1={ry - rFlange - 8} x2={rx} y2={ry + rFlange + 6} stroke="#000000" strokeWidth={H} strokeDasharray="8,1.8,1,1.8" />

          {/* Штриховка 45° верхней половины разреза */}
          {hatchLines.map(([hx1, hy1, hx2, hy2], idx) => (
            <line key={`rh-${idx}`} x1={hx1} y1={hy1} x2={hx2} y2={hy2} stroke="#000000" strokeWidth={0.22} />
          ))}

          {/* Контур верхней половины разреза */}
          <polygon points={upperPoly.map((p) => p.join(',')).join(' ')} fill="none" stroke="#000000" strokeWidth={S} />

          {/* Глухие резьбовые отверстия М12-6H в разрезе */}
          {[
            { startX: xL, dir: 1 },
            { startX: xR, dir: -1 },
          ].map((h, idx) => {
            const yC = ry - boltRadius;
            const xThreadEnd = h.startX + h.dir * (boltDepth - 2.8);
            const xDrillStart = h.startX + h.dir * boltDepth;
            const xTip = h.startX + h.dir * (boltDepth + 2.4);
            return (
              <g key={`hole-${idx}`}>
                <polygon
                  points={`${h.startX},${yC - boltMinorHalf} ${xDrillStart},${yC - boltMinorHalf} ${xTip},${yC} ${xDrillStart},${yC + boltMinorHalf} ${h.startX},${yC + boltMinorHalf}`}
                  fill="#ffffff"
                />
                <polyline
                  points={`${h.startX},${yC - boltMinorHalf} ${xDrillStart},${yC - boltMinorHalf} ${xTip},${yC} ${xDrillStart},${yC + boltMinorHalf} ${h.startX},${yC + boltMinorHalf} ${h.startX},${yC - boltMinorHalf}`}
                  fill="none"
                  stroke="#000000"
                  strokeWidth={S}
                />
                <line x1={xThreadEnd} y1={yC - boltMajorHalf} x2={xThreadEnd} y2={yC + boltMajorHalf} stroke="#000000" strokeWidth={S} />
                <line x1={h.startX} y1={yC - boltMajorHalf} x2={xThreadEnd} y2={yC - boltMajorHalf} stroke="#000000" strokeWidth={T} />
                <line x1={h.startX} y1={yC + boltMajorHalf} x2={xThreadEnd} y2={yC + boltMajorHalf} stroke="#000000" strokeWidth={T} />
                <line
                  x1={h.startX - h.dir * 4}
                  y1={yC}
                  x2={xTip + h.dir * 3}
                  y2={yC}
                  stroke="#000000"
                  strokeWidth={H}
                  strokeDasharray="3.5,1,0.5,1"
                />
              </g>
            );
          })}

          {/* Нижняя половина (внешний вид) */}
          <polyline
            points={`${xL},${ry} ${xL},${ry + rFlange} ${xGL - 3.2},${ry + rFlange} ${xGL},${ry + rTread} ${xGR},${ry + rTread} ${xGR + 3.2},${ry + rFlange} ${xR},${ry + rFlange} ${xR},${ry}`}
            fill="none"
            stroke="#000000"
            strokeWidth={S}
          />
          <line x1={xGL - 3.2} y1={ry} x2={xGL - 3.2} y2={ry + rFlange} stroke="#000000" strokeWidth={M} />
          <line x1={xGL} y1={ry} x2={xGL} y2={ry + rTread} stroke="#000000" strokeWidth={M} />
          <line x1={xGR} y1={ry} x2={xGR} y2={ry + rTread} stroke="#000000" strokeWidth={M} />
          <line x1={xGR + 3.2} y1={ry} x2={xGR + 3.2} y2={ry + rFlange} stroke="#000000" strokeWidth={M} />

          {/* Размеры главного вида */}
          <line x1={xGL} y1={ry - rTread} x2={xL - 11} y2={ry - rTread} stroke="#000000" strokeWidth={T} />
          <line x1={xGL} y1={ry + rTread} x2={xL - 11} y2={ry + rTread} stroke="#000000" strokeWidth={T} />
          <ArrowV x={xL - 8} y1={ry - rTread} y2={ry + rTread} />
          <GostText x={xL - 11} y={ry - 20} size={3.4} rotate={-90} slant={SLANT}>Ø210h11</GostText>

          <line x1={xL} y1={ry - rFlange} x2={xL - 20} y2={ry - rFlange} stroke="#000000" strokeWidth={T} />
          <line x1={xL} y1={ry + rFlange} x2={xL - 20} y2={ry + rFlange} stroke="#000000" strokeWidth={T} />
          <ArrowV x={xL - 17} y1={ry - rFlange} y2={ry + rFlange} />
          <GostText x={xL - 20} y={ry - 20} size={3.4} rotate={-90} slant={SLANT}>Ø246</GostText>

          <line x1={xR - chamferLen} y1={ry - rBore} x2={xR + 10} y2={ry - rBore} stroke="#000000" strokeWidth={T} />
          <ArrowV x={xR + 7.5} y1={ry - rBore} y2={ry + 6} oneEnd />
          <GostText x={xR + 4.8} y={ry - 24} size={3.2} rotate={-90} slant={SLANT}>Ø130H7</GostText>

          <line x1={xR - boreDepth} y1={ry - rInner} x2={xR + 19} y2={ry - rInner} stroke="#000000" strokeWidth={T} />
          <ArrowV x={xR + 16.5} y1={ry - rInner} y2={ry + 6} oneEnd />
          <GostText x={xR + 13.8} y={ry - 16} size={3.2} rotate={-90} slant={SLANT}>Ø86</GostText>

          {/* 98 +0,87 */}
          <line x1={xGL} y1={ry + rTread} x2={xGL} y2={ry + rFlange + 10.5} stroke="#000000" strokeWidth={T} />
          <line x1={xGR} y1={ry + rTread} x2={xGR} y2={ry + rFlange + 10.5} stroke="#000000" strokeWidth={T} />
          <ArrowH x1={xGL} x2={xGR} y={ry + rFlange + 8.0} />
          <GostText x={rx - 3.0} y={ry + rFlange + 5.2} size={3.3} slant={SLANT}>98</GostText>
          <GostText x={rx + 1.2} y={ry + rFlange + 3.9} size={2.2} anchor="start" slant={SLANT}>+0,87</GostText>

          {/* 166 */}
          <line x1={xL} y1={ry + rFlange} x2={xL} y2={ry + rFlange + 19} stroke="#000000" strokeWidth={T} />
          <line x1={xR} y1={ry + rFlange} x2={xR} y2={ry + rFlange + 19} stroke="#000000" strokeWidth={T} />
          <ArrowH x1={xL} x2={xR} y={ry + rFlange + 16.5} />
          <GostText x={rx} y={ry + rFlange + 13.7} size={3.5} slant={SLANT}>166</GostText>

          {/* Шероховатость */}
          <RoughnessMark x={rx + 12} y={ry - rTread} label="Ra 3,2" />
          <RoughnessMark x={xR + 1} y={ry - rBore} label="Ra 1,6" />

          {/* Выноски дефектов */}
          <circle cx={rx - 18} cy={ry - rTread} r={0.65} fill="#000000" />
          <polyline points={`${rx - 18},${ry - rTread} ${rx - 12},16 ${rx + 12},16`} fill="none" stroke="#000000" strokeWidth={T} />
          <GostText x={rx} y={13.2} size={3.2} slant={SLANT}>Деф. 1</GostText>

          <circle cx={xGL} cy={ry + rTread - 14} r={0.65} fill="#000000" />
          <polyline points={`${xGL},${ry + rTread - 14} ${xGL + 14},${ry + rTread - 26} ${xGL + 38},${ry + rTread - 26}`} fill="none" stroke="#000000" strokeWidth={T} />
          <GostText x={xGL + 26} y={ry + rTread - 28.8} size={3.1} slant={SLANT}>Деф. 2</GostText>

          <circle cx={xL + 16} cy={ry - rBore} r={0.65} fill="#000000" />
          <polyline points={`${xL + 16},${ry - rBore} ${xL + 2},25 ${xL - 22},25`} fill="none" stroke="#000000" strokeWidth={T} />
          <GostText x={xL - 10} y={22.2} size={3.1} slant={SLANT}>Деф. 3</GostText>

          <circle cx={xR - 4} cy={ry - (rBore + rCone) / 2} r={0.65} fill="#000000" />
          <polyline points={`${xR - 4},${ry - (rBore + rCone) / 2} ${xR + 10},19 ${xR + 34},19`} fill="none" stroke="#000000" strokeWidth={T} />
          <GostText x={xR + 22} y={16.2} size={3.1} slant={SLANT}>Деф. 5</GostText>
          <GostText x={xR + 22} y={21.8} size={2.7} slant={SLANT}>Ø146×15°</GostText>
        </g>

        {/* Вид сбоку в Q1 (sideCx=320, sideCy=126) */}
        <g>
          <line x1={sideCx - rFlange - 6} y1={sideCy} x2={sideCx + rFlange + 6} y2={sideCy} stroke="#000000" strokeWidth={H} strokeDasharray="8,1.8,1,1.8" />
          <line x1={sideCx} y1={sideCy - rFlange - 6} x2={sideCx} y2={sideCy + rFlange + 6} stroke="#000000" strokeWidth={H} strokeDasharray="8,1.8,1,1.8" />

          <circle cx={sideCx} cy={sideCy} r={rFlange} fill="none" stroke="#000000" strokeWidth={S} />
          <circle cx={sideCx} cy={sideCy} r={rTread} fill="none" stroke="#000000" strokeWidth={M} />
          <circle cx={sideCx} cy={sideCy} r={boltRadius} fill="none" stroke="#000000" strokeWidth={H} strokeDasharray="7,1.8,0.8,1.8" />
          <circle cx={sideCx} cy={sideCy} r={rCone} fill="none" stroke="#000000" strokeWidth={T} />
          <circle cx={sideCx} cy={sideCy} r={rBore} fill="none" stroke="#000000" strokeWidth={S} />
          <circle cx={sideCx} cy={sideCy} r={rInner} fill="none" stroke="#000000" strokeWidth={S} />

          {boltAngles.map((ang, idx) => {
            const hx = sideCx + boltRadius * Math.cos(ang);
            const hy = sideCy + boltRadius * Math.sin(ang);
            const dx = Math.cos(ang) * 7.5;
            const dy = Math.sin(ang) * 7.5;
            const px = -Math.sin(ang) * 7.5;
            const py = Math.cos(ang) * 7.5;
            return (
              <g key={`sb-${idx}`}>
                <circle cx={hx} cy={hy} r={boltMinorHalf} fill="#ffffff" stroke="#000000" strokeWidth={S} />
                <path
                  d={`M ${hx + boltMajorHalf} ${hy} A ${boltMajorHalf} ${boltMajorHalf} 0 1 1 ${hx} ${hy - boltMajorHalf}`}
                  fill="none"
                  stroke="#000000"
                  strokeWidth={T}
                />
                <line x1={hx - dx} y1={hy - dy} x2={hx + dx} y2={hy + dy} stroke="#000000" strokeWidth={H} />
                <line x1={hx - px} y1={hy - py} x2={hx + px} y2={hy + py} stroke="#000000" strokeWidth={H} />
              </g>
            );
          })}

          {/* Деф. 4 (8 отв. М12) */}
          {(() => {
            const ang = (-45 * Math.PI) / 180;
            const hx = sideCx + boltRadius * Math.cos(ang);
            const hy = sideCy + boltRadius * Math.sin(ang);
            return (
              <g>
                <circle cx={hx} cy={hy} r={0.65} fill="#000000" />
                <polyline points={`${hx},${hy} ${sideCx + 66},18 ${sideCx + 96},18`} fill="none" stroke="#000000" strokeWidth={T} />
                <GostText x={sideCx + 81} y={15.2} size={3.0} maxWidth={28} slant={SLANT}>
                  Деф. 4 (8 отв. М12)
                </GostText>
              </g>
            );
          })()}
        </g>

        {/* Технические требования (снизу слева в Q1: x=24..238, y=249..293) */}
        <g>
          <GostText x={131} y={249.5} size={3.3} slant={SLANT}>Технические требования</GostText>
          <line x1={108} y1={251.8} x2={154} y2={251.8} stroke="#000000" strokeWidth={T} />
          {T170_TECH_REQ_LINES.map((line, idx) => (
            <GostText
              key={`tr-${idx}`}
              x={24}
              y={256.0 + idx * 4.55}
              size={2.35}
              anchor="start"
              maxWidth={214}
              slant={SLANT}
            >
              {line}
            </GostText>
          ))}
        </g>

        {/* Форма 1 в правом нижнем углу Q1 (x=243, y=242 -> вплотную к разделителям 428 и 297) */}
        <Form1TitleBlock
          x={split.midX - 185}
          y={split.midY - 55}
          designationSuffix="ПЦ"
          customDesignation={designation}
          titleLines={['Опорный каток']}
          materialLine={T170_PROJECT.partMaterial}
          massValue="48,5"
          scale={scaleLabel}
          sheetNum="2"
          sheetCount="2"
          formatLabel="А1"
          showBottomNotes={false}
          developerName={T170_PROJECT.studentShort}
          reviewerName={T170_PROJECT.reviewerShort}
          groupLabel={`${T170_PROJECT.institution} гр. ${T170_PROJECT.group}`}
          slantDeg={SLANT}
        />

        {/* ============================================================
            ЧАСТЬ 2 (Q2: x=20..428, y=297..589): ККС — КАРТА КОНТРОЛЯ И СОРТИРОВКИ
            ============================================================ */}
        <g transform={`translate(${split.frameX}, ${split.midY})`}>
          <TechCardTopStamp y={0} designation={designation} />

          {/* Шапка таблицы ККС (y=18..40, высота 22 мм) */}
          <rect x={0} y={K.stampH} width={K.w} height={K.hdrH} fill="#ffffff" stroke="#000000" strokeWidth={S} />
          {[K.cols[1], K.cols[2], K.cols[3], K.cols[6]].map((cx) => (
            <line key={`kh-v-${cx}`} x1={cx} y1={K.stampH} x2={cx} y2={K.stampH + K.hdrH} stroke="#000000" strokeWidth={T} />
          ))}
          <line x1={K.cols[3]} y1={K.stampH + 6} x2={K.cols[6]} y2={K.stampH + 6} stroke="#000000" strokeWidth={T} />
          <line x1={K.cols[3]} y1={K.stampH + 12} x2={K.cols[6]} y2={K.stampH + 12} stroke="#000000" strokeWidth={T} />
          <line x1={K.cols[4]} y1={K.stampH + 12} x2={K.cols[4]} y2={K.stampH + K.hdrH} stroke="#000000" strokeWidth={T} />
          <line x1={K.cols[5]} y1={K.stampH + 12} x2={K.cols[5]} y2={K.stampH + K.hdrH} stroke="#000000" strokeWidth={T} />

          <GostText x={9} y={K.stampH + 8.5} size={2.7} maxWidth={16} slant={SLANT}>№</GostText>
          <GostText x={9} y={K.stampH + 13.5} size={2.5} maxWidth={16} slant={SLANT}>позиции</GostText>
          <GostText x={52} y={K.stampH + 8.5} size={2.9} maxWidth={64} slant={SLANT}>Наименование</GostText>
          <GostText x={52} y={K.stampH + 13.5} size={2.9} maxWidth={64} slant={SLANT}>дефектов</GostText>
          <GostText x={130} y={K.stampH + 8.5} size={2.8} maxWidth={84} slant={SLANT}>Способ обнаружения</GostText>
          <GostText x={130} y={K.stampH + 13.5} size={2.7} maxWidth={84} slant={SLANT}>дефектов, инструмент</GostText>

          <GostText x={225} y={K.stampH + 3} size={2.8} maxWidth={98} slant={SLANT}>Размеры, мм</GostText>
          <GostText x={225} y={K.stampH + 9} size={2.6} maxWidth={98} slant={SLANT}>допустимые без ремонта</GostText>
          <GostText x={191} y={K.stampH + 17} size={2.5} maxWidth={32} slant={SLANT}>по чертежу</GostText>
          <GostText x={225} y={K.stampH + 17} size={2.5} maxWidth={32} slant={SLANT}>новый</GostText>
          <GostText x={259} y={K.stampH + 15.2} size={2.3} maxWidth={32} slant={SLANT}>бывшие в</GostText>
          <GostText x={259} y={K.stampH + 19.0} size={2.2} maxWidth={32} slant={SLANT}>эксплуатации</GostText>

          <GostText x={342} y={K.stampH + 8.5} size={2.9} maxWidth={126} slant={SLANT}>Заключение и способ</GostText>
          <GostText x={342} y={K.stampH + 13.5} size={2.9} maxWidth={126} slant={SLANT}>устранения дефектов</GostText>

          {/* Тело ККС: 17 строк × 14 мм = 238 мм (y=40..278) */}
          <rect
            x={0}
            y={K.stampH + K.hdrH}
            width={K.w}
            height={K.rowsCount * K.rowH}
            fill="#ffffff"
            stroke="#000000"
            strokeWidth={S}
          />
          {K.cols.slice(1, -1).map((cx) => (
            <line
              key={`kb-v-${cx}`}
              x1={cx}
              y1={K.stampH + K.hdrH}
              x2={cx}
              y2={K.stampH + K.hdrH + K.rowsCount * K.rowH}
              stroke="#000000"
              strokeWidth={T}
            />
          ))}

          {Array.from({ length: K.rowsCount }, (_, idx) => {
            const ryPos = K.stampH + K.hdrH + idx * K.rowH;
            const defect = ROLLER_DEFECTS[idx];
            return (
              <g key={`kr-${idx}`}>
                {idx > 0 && <line x1={0} y1={ryPos} x2={K.w} y2={ryPos} stroke="#000000" strokeWidth={T} />}
                {defect && (
                  <g>
                    <GostText x={9} y={ryPos + K.rowH / 2} size={3.1} slant={SLANT}>
                      {String(defect.defectNum)}
                    </GostText>
                    {wrapTextLines(defect.defectDesc, 26)
                      .slice(0, 4)
                      .map((ln, li, arr) => (
                        <GostText
                          key={`kd-${li}`}
                          x={20}
                          y={
                            ryPos +
                            (arr.length === 1
                              ? 7
                              : arr.length === 2
                                ? 4.8 + li * 4.4
                                : arr.length === 3
                                  ? 3.2 + li * 3.8
                                  : 2.3 + li * 3.1)
                          }
                          size={arr.length >= 4 ? 2.25 : 2.5}
                          anchor="start"
                          maxWidth={64}
                          slant={SLANT}
                        >
                          {ln}
                        </GostText>
                      ))}
                    {wrapTextLines(defect.controlMethod, 32)
                      .slice(0, 3)
                      .map((ln, li, arr) => (
                        <GostText
                          key={`kc-${li}`}
                          x={88}
                          y={ryPos + (arr.length === 1 ? 7 : arr.length === 2 ? 4.8 + li * 4.4 : 3.2 + li * 3.8)}
                          size={2.45}
                          anchor="start"
                          maxWidth={84}
                          slant={SLANT}
                        >
                          {ln}
                        </GostText>
                      ))}
                    <GostText x={191} y={ryPos + K.rowH / 2} size={2.7} maxWidth={32} slant={SLANT}>
                      {defect.byDrawing}
                    </GostText>
                    <GostText x={225} y={ryPos + K.rowH / 2} size={2.7} maxWidth={32} slant={SLANT}>
                      {defect.newDim}
                    </GostText>
                    <GostText x={259} y={ryPos + K.rowH / 2} size={2.6} maxWidth={32} slant={SLANT}>
                      {defect.usedPermissible}
                    </GostText>
                    {wrapTextLines(defect.restorationMethod, 52)
                      .slice(0, 4)
                      .map((ln, li, arr) => (
                        <GostText
                          key={`kr-${li}`}
                          x={278}
                          y={
                            ryPos +
                            (arr.length === 1
                              ? 7
                              : arr.length === 2
                                ? 4.8 + li * 4.4
                                : arr.length === 3
                                  ? 3.2 + li * 3.8
                                  : 2.3 + li * 3.1)
                          }
                          size={arr.length >= 4 ? 2.25 : 2.5}
                          anchor="start"
                          maxWidth={128}
                          slant={SLANT}
                        >
                          {ln}
                        </GostText>
                      ))}
                  </g>
                )}
              </g>
            );
          })}

          <CardFooterBar y={278} code="ККС" title="Карта контроля и сортировки" />
        </g>

        {/* ============================================================
            ЧАСТЬ 3 (Q3: x=428..836, y=5..297): МК ЛИСТ 1 (строки 01..20)
            ============================================================ */}
        <g transform={`translate(${split.midX}, ${split.frameY})`}>
          {/* Верхняя полоса Дубл./Взам./Подпись (слева) и таблица Изм. (справа) — как на образце c528_tr.jpg */}
          <rect x={0} y={0} width={138} height={ML.topStripH} fill="#ffffff" stroke="#000000" strokeWidth={S} />
          <line x1={0} y1={6} x2={138} y2={6} stroke="#000000" strokeWidth={T} />
          <line x1={0} y1={12} x2={138} y2={12} stroke="#000000" strokeWidth={T} />
          {[36, 68, 103].map((cx) => (
            <line key={`mdv-${cx}`} x1={cx} y1={0} x2={cx} y2={ML.topStripH} stroke="#000000" strokeWidth={T} />
          ))}
          <GostText x={18} y={3} size={2.7} slant={SLANT}>Дубл.</GostText>
          <GostText x={18} y={9} size={2.7} slant={SLANT}>Взам.</GostText>
          <GostText x={18} y={15} size={2.7} slant={SLANT}>Подпись</GostText>

          <rect x={290} y={0} width={118} height={ML.topStripH} fill="#ffffff" stroke="#000000" strokeWidth={S} />
          <line x1={290} y1={6} x2={408} y2={6} stroke="#000000" strokeWidth={T} />
          <line x1={290} y1={12} x2={408} y2={12} stroke="#000000" strokeWidth={T} />
          {[306, 324, 352, 380].map((cx) => (
            <line key={`miz-${cx}`} x1={cx} y1={0} x2={cx} y2={ML.topStripH} stroke="#000000" strokeWidth={T} />
          ))}
          <GostText x={298} y={15} size={2.5} slant={SLANT}>Изм</GostText>
          <GostText x={315} y={15} size={2.5} slant={SLANT}>Лист</GostText>
          <GostText x={338} y={15} size={2.5} slant={SLANT}>Докум</GostText>
          <GostText x={366} y={15} size={2.5} slant={SLANT}>Подп</GostText>
          <GostText x={394} y={15} size={2.5} slant={SLANT}>Дата</GostText>

          <TechCardTopStamp y={ML.topStripH} designation={designation} />
          <MkTableHeader y={ML.topStripH + ML.stampH} />
          <MkRowsBody
            y={ML.topStripH + ML.stampH + ML.hdrH}
            height={278 - (ML.topStripH + ML.stampH + ML.hdrH)}
            rows={mkSheet1Rows}
          />
          <CardFooterBar
            y={278}
            code="МК"
            title={`Маршрутная карта на ремонт Опорного катка ${T170_PROJECT.partNumber}`}
          />
        </g>

        {/* ============================================================
            ЧАСТЬ 4 (Q4: x=428..836, y=297..589): МК ЛИСТ 2 (строки 21..46)
            ============================================================ */}
        <g transform={`translate(${split.midX}, ${split.midY})`}>
          <TechCardTopStamp y={0} designation={designation} />
          <MkTableHeader y={ML.stampH} />
          <MkRowsBody
            y={ML.stampH + ML.hdrH}
            height={278 - (ML.stampH + ML.hdrH)}
            rows={mkSheet2Rows}
          />
          <CardFooterBar
            y={278}
            code="МК"
            title={`Маршрутная карта на ремонт Опорного катка ${T170_PROJECT.partNumber}`}
          />

          <GostText x={330} y={294.2} size={2.9} slant={SLANT}>Копировал</GostText>
          <GostText x={394} y={294.2} size={2.9} slant={SLANT}>Формат   А1</GostText>
        </g>
      </GostSheetFrame>
    </svg>
  );
};
