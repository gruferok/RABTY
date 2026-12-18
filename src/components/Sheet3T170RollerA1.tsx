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
  T170_ROLLER_GEOMETRY,
  T170_TECH_REQ_LINES,
} from '../works/t170/t170A1Layout';
import { Form1TitleBlock, GostSheetFrame } from './GostFrame';
import { GostText } from './GostText';

export interface Sheet3T170RollerA1Props {
  svgRef?: React.Ref<SVGSVGElement>;
}

const SLANT = -14; // Наклон шрифта КОМПАС-3D ГОСТ Тип Б 75°

function computePolygonHatch45(
  pts: Array<[number, number]>,
  step = 3.2,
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
    <line x1={x - 2.2} y1={y - 3.8} x2={x} y2={y} stroke="#000000" strokeWidth={GOST_STROKES.thin} />
    <line x1={x} y1={y} x2={x + 4.4} y2={y - 7.6} stroke="#000000" strokeWidth={GOST_STROKES.thin} />
    <line x1={x + 4.4} y1={y - 7.6} x2={x + 15.5} y2={y - 7.6} stroke="#000000" strokeWidth={GOST_STROKES.thin} />
    <GostText x={x + 10.2} y={y - 10.2} size={3.1} maxWidth={12} slant={SLANT}>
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

interface MkLineRow {
  rowNum: string;
  marker: 'А' | 'Б' | 'О' | 'Т' | 'М' | '';
  shop?: string;
  sector?: string;
  workplace?: string;
  opNum?: string;
  mainText: string;
  docCode?: string;
  equipMeta?: string[]; // 11 norm cols in Б or 5 cols in М
  isHeaderLike?: boolean;
}

const OP_SHORT_NAMES: Record<string, string> = {
  '005': 'Очистная (мойка детали)',
  '010': 'Дефектовочная (контроль)',
  '015': 'Токарная предварительная',
  '020': 'Автоматическая наплавка',
  '025': 'Токарная чистовая',
  '030': 'Термическая (закалка ТВЧ)',
  '035': 'Расточно-шлифовальная',
  '040': 'Сварочно-сверлильная',
  '045': 'Контрольная ОТК',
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
  } = T170_ROLLER_GEOMETRY;

  const xL = rx - halfW;
  const xR = rx + halfW;
  const xGL = rx - halfGroove;
  const xGR = rx + halfGroove;

  const upperPoly: Array<[number, number]> = [
    [xL, ry - rCone],
    [xL, ry - rFlange],
    [xGL - 4, ry - rFlange],
    [xGL, ry - rTread],
    [xGR, ry - rTread],
    [xGR + 4, ry - rFlange],
    [xR, ry - rFlange],
    [xR, ry - rCone],
    [xR - chamferLen, ry - rBore],
    [xR - boreDepth, ry - rBore],
    [xR - boreDepth, ry - rInner],
    [xL + boreDepth, ry - rInner],
    [xL + boreDepth, ry - rBore],
    [xL + chamferLen, ry - rBore],
  ];

  const hatchLines = computePolygonHatch45(upperPoly, 3.2);

  // Зона B (ККС): x=20..486 (ширина 466), y=352..589 (высота 237)
  const kksX = 20;
  const kksY = 352;
  const kksW = 466;
  const kksStampH = 20;
  const kksHdrH = 22;
  const kksRowH = 13; // 15 строк * 13 = 195 мм -> 352 + 20 + 22 + 195 = 589
  const kksRowsCount = 15;
  const kksCols = [0, 18, 123, 218, 254, 290, 326, 466]; // сумма 466

  // Зона C (МК по ГОСТ 3.1118-82): x=486..836 (ширина 350), y=5..589 (высота 584)
  const mkX = 486;
  const mkY = 5;
  const mkW = 350;
  const mkStampH = 24;
  const mkHdrY = mkY + mkStampH; // 29
  const mkHdrH = 21; // А(7) + Б(7) + К/М(7)
  const mkBodyY = mkHdrY + mkHdrH; // 50
  const mkRowH = 10.5;
  const mkRowsCount = 50; // 50 * 10.5 = 525 -> y=575
  const mkFooterY = mkBodyY + mkRowsCount * mkRowH; // 575..589 (14 мм)

  // Построение строк МК для 9 операций маршрута восстановления катка 50-21-147СП
  const mkRows: MkLineRow[] = (() => {
    const out: MkLineRow[] = [];
    let num = 1;
    const fmt = (n: number) => String(n).padStart(2, '0');
    out.push({
      rowNum: fmt(num++),
      marker: 'М',
      mainText: `${T170_PROJECT.partName} ${T170_PROJECT.partNumber} · ${T170_PROJECT.partMaterial}`,
      equipMeta: ['1', 'кг', '48,5', '0,82', '48,5'],
    });

    ROLLER_ROUTE.forEach((op, idx) => {
      const rmNum = String(idx + 1).padStart(2, '0');
      out.push({
        rowNum: fmt(num++),
        marker: 'А',
        shop: '01',
        sector: '02',
        workplace: rmNum,
        opNum: op.opNum,
        mainText: OP_SHORT_NAMES[op.opNum] ?? op.opName,
        docCode: `${designation} / ${op.opNum}`,
      });
      out.push({
        rowNum: fmt(num++),
        marker: 'Б',
        mainText: op.equipment,
        equipMeta: [
          '1',
          '—',
          '1',
          '1',
          '1',
          '1',
          'шт',
          '1',
          '1',
          op.tMainMin.toFixed(1).replace('.', ','),
          op.tPieceCalcMin.toFixed(1).replace('.', ','),
        ],
      });
      out.push({
        rowNum: fmt(num++),
        marker: 'О',
        mainText: op.opName.replace('^{+0,87}', '+0,87'),
      });
      out.push({
        rowNum: fmt(num++),
        marker: 'Т',
        mainText: `Оснастка: ${op.tooling}`,
      });
      if (num <= mkRowsCount - 3) {
        out.push({
          rowNum: fmt(num++),
          marker: '',
          mainText: '',
        });
      }
    });

    while (out.length < mkRowsCount) {
      out.push({
        rowNum: fmt(num++),
        marker: '',
        mainText: '',
      });
    }
    return out.slice(0, mkRowsCount);
  })();

  // Вертикальные линии сетки МК: маркер(8), №(7), Цех(12), Уч(12), РМ(12), Опер(14) = 65; Наименование(136) -> x=201; Документ/нормы (149) -> 350
  const mkXMarker = 8;
  const mkXShop = 15;
  const mkXSector = 27;
  const mkXRm = 39;
  const mkXOp = 51;
  const mkXNameStart = 65;
  const mkXNameEnd = 201; // ширина наименования = 136 мм (от 65 до 201)
  // Правые 149 мм: для строки А = Документ(85) + 64; для строки Б = 11 колонок: 12,12,12,12,14,17,12,12,16,15,15 = 149 мм
  const mkNormWidths = [12, 12, 12, 12, 14, 17, 12, 12, 16, 15, 15];
  const mkNormLabels = ['СМ', 'ПР', 'Р', 'УТ', 'КР', 'КОИД', 'ЕН', 'ОП', 'Кшт', 'Тп.з', 'Тшт'];
  // Для строки К/М правые 149 мм делятся на 5 колонок: ОПП(28), ЕВ(26), ЕН(28), КИ(32), Нрасх(35) = 149 мм
  const mkKmWidths = [28, 26, 28, 32, 35];
  const mkKmLabels = ['ОПП', 'ЕВ', 'ЕН', 'КИ', 'Нрасх'];

  const boltAngles = Array.from({ length: boltCount }, (_, i) => ((i * 45 + 22.5) * Math.PI) / 180);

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
        showKompasWatermark={true}
      >
        {/* Разделительные сплошные толстые линии границ Зон А, B, C */}
        <line x1={486} y1={5} x2={486} y2={589} stroke="#000000" strokeWidth={S} />
        <line x1={20} y1={352} x2={486} y2={352} stroke="#000000" strokeWidth={S} />

        {/* ============================================================
            ЗОНА A (x=20..486, y=5..352): РЕМОНТНЫЙ ЧЕРТЁЖ ОПОРНОГО КАТКА 50-21-147СП (М 1:1)
            ============================================================ */}
        {/* Главный вид (половина разреза сверху / половина вида снизу) */}
        <g>
          {/* Осевые линии главного вида */}
          <line
            x1={xL - 25}
            y1={ry}
            x2={xR + 24}
            y2={ry}
            stroke="#000000"
            strokeWidth={H}
            strokeDasharray="10,2,1.2,2"
          />
          <line
            x1={rx}
            y1={ry - rFlange - 10}
            x2={rx}
            y2={ry + rFlange + 8}
            stroke="#000000"
            strokeWidth={H}
            strokeDasharray="10,2,1.2,2"
          />

          {/* Штриховка 45° верхней разрезанной половины */}
          {hatchLines.map(([hx1, hy1, hx2, hy2], idx) => (
            <line
              key={`rh-${idx}`}
              x1={hx1}
              y1={hy1}
              x2={hx2}
              y2={hy2}
              stroke="#000000"
              strokeWidth={0.22}
            />
          ))}

          {/* Контур верхней половины разреза */}
          <polygon
            points={upperPoly.map((p) => p.join(',')).join(' ')}
            fill="none"
            stroke="#000000"
            strokeWidth={S}
          />

          {/* Глухие резьбовые отверстия М12-6H в разрезе */}
          {[
            { startX: xL, dir: 1 },
            { startX: xR, dir: -1 },
          ].map((h, idx) => {
            const yC = ry - boltRadius;
            const xThreadEnd = h.startX + h.dir * (boltDepth - 3.5);
            const xDrillStart = h.startX + h.dir * boltDepth;
            const xTip = h.startX + h.dir * (boltDepth + 3.0);
            const rxStart = Math.min(h.startX, xDrillStart);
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

          {/* Нижняя половина (внешний вид) */}
          <polyline
            points={`${xL},${ry} ${xL},${ry + rFlange} ${xGL - 4},${ry + rFlange} ${xGL},${ry + rTread} ${xGR},${ry + rTread} ${xGR + 4},${ry + rFlange} ${xR},${ry + rFlange} ${xR},${ry}`}
            fill="none"
            stroke="#000000"
            strokeWidth={S}
          />
          <line x1={xGL - 4} y1={ry} x2={xGL - 4} y2={ry + rFlange} stroke="#000000" strokeWidth={M} />
          <line x1={xGL} y1={ry} x2={xGL} y2={ry + rTread} stroke="#000000" strokeWidth={M} />
          <line x1={xGR} y1={ry} x2={xGR} y2={ry + rTread} stroke="#000000" strokeWidth={M} />
          <line x1={xGR + 4} y1={ry} x2={xGR + 4} y2={ry + rFlange} stroke="#000000" strokeWidth={M} />

          {/* Размеры главного вида */}
          {/* Ø210h11 */}
          <line x1={xGL} y1={ry - rTread} x2={xL - 14} y2={ry - rTread} stroke="#000000" strokeWidth={T} />
          <line x1={xGL} y1={ry + rTread} x2={xL - 14} y2={ry + rTread} stroke="#000000" strokeWidth={T} />
          <ArrowV x={xL - 10} y1={ry - rTread} y2={ry + rTread} />
          <GostText x={xL - 13.5} y={ry - 24} size={4.0} rotate={-90} slant={SLANT}>Ø210h11</GostText>

          {/* Ø246 */}
          <line x1={xL} y1={ry - rFlange} x2={xL - 23} y2={ry - rFlange} stroke="#000000" strokeWidth={T} />
          <line x1={xL} y1={ry + rFlange} x2={xL - 23} y2={ry + rFlange} stroke="#000000" strokeWidth={T} />
          <ArrowV x={xL - 19} y1={ry - rFlange} y2={ry + rFlange} />
          <GostText x={xL - 22.5} y={ry - 24} size={4.0} rotate={-90} slant={SLANT}>Ø246</GostText>

          {/* Ø130H7 (с обрывом за ось) */}
          <line x1={xR - chamferLen} y1={ry - rBore} x2={xR + 13} y2={ry - rBore} stroke="#000000" strokeWidth={T} />
          <ArrowV x={xR + 9.5} y1={ry - rBore} y2={ry + 7} oneEnd />
          <GostText x={xR + 6.5} y={ry - 32} size={3.8} rotate={-90} slant={SLANT}>Ø130H7</GostText>

          {/* Ø86 (с обрывом за ось) */}
          <line x1={xR - boreDepth} y1={ry - rInner} x2={xR + 23} y2={ry - rInner} stroke="#000000" strokeWidth={T} />
          <ArrowV x={xR + 19.5} y1={ry - rInner} y2={ry + 7} oneEnd />
          <GostText x={xR + 16.5} y={ry - 22} size={3.8} rotate={-90} slant={SLANT}>Ø86</GostText>

          {/* 98 +0,87 */}
          <line x1={xGL} y1={ry + rTread} x2={xGL} y2={ry + rFlange + 13} stroke="#000000" strokeWidth={T} />
          <line x1={xGR} y1={ry + rTread} x2={xGR} y2={ry + rFlange + 13} stroke="#000000" strokeWidth={T} />
          <ArrowH x1={xGL} x2={xGR} y={ry + rFlange + 9.5} />
          <GostText x={rx - 3.0} y={ry + rFlange + 6.3} size={3.8} slant={SLANT}>98</GostText>
          <GostText x={rx + 0.8} y={ry + rFlange + 4.8} size={2.4} anchor="start" slant={SLANT}>+0,87</GostText>

          {/* 166 */}
          <line x1={xL} y1={ry + rFlange} x2={xL} y2={ry + rFlange + 23} stroke="#000000" strokeWidth={T} />
          <line x1={xR} y1={ry + rFlange} x2={xR} y2={ry + rFlange + 23} stroke="#000000" strokeWidth={T} />
          <ArrowH x1={xL} x2={xR} y={ry + rFlange + 19.5} />
          <GostText x={rx} y={ry + rFlange + 16.3} size={4.0} slant={SLANT}>166</GostText>

          {/* Шероховатость */}
          <RoughnessMark x={rx + 14} y={ry - rTread} label="Ra 3,2" />
          <RoughnessMark x={xR + 1} y={ry - rBore} label="Ra 1,6" />

          {/* Выноски дефектов на главном виде (только номера Деф. 1, 2, 3, 5 как на образце 544_q0) */}
          {/* Деф. 1 -> поверхность катания Ø210 */}
          <circle cx={rx - 26} cy={ry - rTread} r={0.7} fill="#000000" />
          <polyline
            points={`${rx - 26},${ry - rTread} ${rx - 36},${ry - rFlange - 12} ${rx - 54},${ry - rFlange - 12}`}
            fill="none"
            stroke="#000000"
            strokeWidth={T}
          />
          <GostText x={rx - 45} y={ry - rFlange - 14.8} size={3.6} slant={SLANT}>Деф. 1</GostText>

          {/* Деф. 2 -> внутренние торцы реборд */}
          <circle cx={xGL} cy={ry + rTread + 8} r={0.7} fill="#000000" />
          <polyline
            points={`${xGL},${ry + rTread + 8} ${xGL - 18},${ry + rFlange + 6} ${xL + 2},${ry + rFlange + 6}`}
            fill="none"
            stroke="#000000"
            strokeWidth={T}
          />
          <GostText x={xL + 11} y={ry + rFlange + 3.2} size={3.6} slant={SLANT}>Деф. 2</GostText>

          {/* Деф. 3 -> отверстие Ø130H7 */}
          <circle cx={xL + 22} cy={ry - rBore} r={0.7} fill="#000000" />
          <polyline
            points={`${xL + 22},${ry - rBore} ${xL - 8},${ry - rFlange - 6} ${xL - 30},${ry - rFlange - 6}`}
            fill="none"
            stroke="#000000"
            strokeWidth={T}
          />
          <GostText x={xL - 19} y={ry - rFlange - 8.8} size={3.6} slant={SLANT}>Деф. 3</GostText>

          {/* Деф. 5 -> коническая фаска Ø146x15° */}
          <circle cx={xR - 5} cy={ry - (rBore + rCone) / 2} r={0.7} fill="#000000" />
          <polyline
            points={`${xR - 5},${ry - (rBore + rCone) / 2} ${xR + 12},${ry - rFlange - 10} ${xR + 34},${ry - rFlange - 10}`}
            fill="none"
            stroke="#000000"
            strokeWidth={T}
          />
          <GostText x={xR + 23} y={ry - rFlange - 12.8} size={3.5} slant={SLANT}>Деф. 5</GostText>
          <GostText x={xR + 23} y={ry - rFlange - 7.0} size={3.0} slant={SLANT}>Ø146×15°</GostText>
        </g>

        {/* Вид сбоку (справа от главного вида: sideCx=356, sideCy=152) */}
        <g>
          {/* Центровые линии вида сбоку */}
          <line
            x1={sideCx - rFlange - 8}
            y1={sideCy}
            x2={sideCx + rFlange + 6}
            y2={sideCy}
            stroke="#000000"
            strokeWidth={H}
            strokeDasharray="10,2,1.2,2"
          />
          <line
            x1={sideCx}
            y1={sideCy - rFlange - 8}
            x2={sideCx}
            y2={sideCy + rFlange + 8}
            stroke="#000000"
            strokeWidth={H}
            strokeDasharray="10,2,1.2,2"
          />

          {/* Концентрические окружности */}
          <circle cx={sideCx} cy={sideCy} r={rFlange} fill="none" stroke="#000000" strokeWidth={S} />
          <circle cx={sideCx} cy={sideCy} r={rTread} fill="none" stroke="#000000" strokeWidth={M} />
          <circle
            cx={sideCx}
            cy={sideCy}
            r={boltRadius}
            fill="none"
            stroke="#000000"
            strokeWidth={H}
            strokeDasharray="8,2,1,2"
          />
          <circle cx={sideCx} cy={sideCy} r={rCone} fill="none" stroke="#000000" strokeWidth={T} />
          <circle cx={sideCx} cy={sideCy} r={rBore} fill="none" stroke="#000000" strokeWidth={S} />
          <circle cx={sideCx} cy={sideCy} r={rInner} fill="none" stroke="#000000" strokeWidth={S} />

          {/* 8 резьбовых отверстий М12-6H по окружности Ø168 */}
          {boltAngles.map((ang, idx) => {
            const hx = sideCx + boltRadius * Math.cos(ang);
            const hy = sideCy + boltRadius * Math.sin(ang);
            const dx = Math.cos(ang) * 9;
            const dy = Math.sin(ang) * 9;
            const px = -Math.sin(ang) * 9;
            const py = Math.cos(ang) * 9;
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

          {/* Выноска Деф. 4 и 8 отв. М12-6H на виде сбоку */}
          {(() => {
            const ang = (-45 * Math.PI) / 180;
            const hx = sideCx + boltRadius * Math.cos(ang);
            const hy = sideCy + boltRadius * Math.sin(ang);
            return (
              <g>
                <circle cx={hx} cy={hy} r={0.7} fill="#000000" />
                <polyline
                  points={`${hx},${hy} ${sideCx + 84},${sideCy - rFlange - 6} ${sideCx + 116},${sideCy - rFlange - 6}`}
                  fill="none"
                  stroke="#000000"
                  strokeWidth={T}
                />
                <GostText x={sideCx + 100} y={sideCy - rFlange - 9.0} size={3.4} maxWidth={30} slant={SLANT}>
                  Деф. 4 (8 отв. М12)
                </GostText>
              </g>
            );
          })()}
        </g>

        {/* Технические требования (слева от собственного штампа Форма 1: x=25..295, y=302..348) */}
        <g>
          <GostText x={160} y={302.5} size={3.6} slant={SLANT}>Технические требования</GostText>
          <line x1={134} y1={305} x2={186} y2={305} stroke="#000000" strokeWidth={T} />
          {T170_TECH_REQ_LINES.slice(0, 7).map((line, idx) => (
            <GostText
              key={`tr-${idx}`}
              x={25}
              y={310.2 + idx * 5.6}
              size={2.8}
              anchor="start"
              maxWidth={270}
              slant={SLANT}
            >
              {line}
            </GostText>
          ))}
        </g>

        {/* Собственный штамп Форма 1 для чертежа детали (x=301, y=297, строго над ККС и левее МК) */}
        <Form1TitleBlock
          x={301}
          y={297}
          designationSuffix="ПЦ"
          customDesignation={designation}
          titleLines={['Опорный каток']}
          materialLine={T170_PROJECT.partMaterial}
          massValue="48,5"
          scale="1:1"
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
            ЗОНА B (x=20..486, y=352..589): ККС — КАРТА КОНТРОЛЯ И СОРТИРОВКИ
            ============================================================ */}
        <g transform={`translate(${kksX}, ${kksY})`}>
          {/* Верхний штамп ККС (высота 20 мм: y=0..20) */}
          <rect x={0} y={0} width={kksW} height={kksStampH} fill="#ffffff" stroke="#000000" strokeWidth={S} />
          {/* Подписи (0..175), Обозначение (175..370), Группа (370..466) */}
          <line x1={175} y1={0} x2={175} y2={kksStampH} stroke="#000000" strokeWidth={S} />
          <line x1={370} y1={0} x2={370} y2={kksStampH} stroke="#000000" strokeWidth={S} />

          {/* Таблица подписей ККС: 4 строки по 5 мм */}
          {[5, 10, 15].map((ryLine) => (
            <line
              key={`ks-r-${ryLine}`}
              x1={0}
              y1={ryLine}
              x2={175}
              y2={ryLine}
              stroke="#000000"
              strokeWidth={ryLine === 5 ? S : T}
            />
          ))}
          {[28, 86, 132].map((cx) => (
            <line key={`ks-c-${cx}`} x1={cx} y1={0} x2={cx} y2={kksStampH} stroke="#000000" strokeWidth={T} />
          ))}

          <GostText x={14} y={2.5} size={2.7} slant={SLANT}>Должность</GostText>
          <GostText x={57} y={2.5} size={2.7} slant={SLANT}>Фамилия</GostText>
          <GostText x={109} y={2.5} size={2.7} slant={SLANT}>Подп.</GostText>
          <GostText x={153.5} y={2.5} size={2.7} slant={SLANT}>Дата</GostText>

          <GostText x={2} y={7.5} size={2.8} anchor="start" slant={SLANT}>Разраб.</GostText>
          <GostText x={30} y={7.5} size={2.9} anchor="start" slant={SLANT}>{T170_PROJECT.studentShort}</GostText>
          <GostText x={2} y={12.5} size={2.8} anchor="start" slant={SLANT}>Пров.</GostText>
          <GostText x={30} y={12.5} size={2.9} anchor="start" slant={SLANT}>{T170_PROJECT.reviewerShort}</GostText>
          <GostText x={2} y={17.5} size={2.8} anchor="start" slant={SLANT}>Н. Контр.</GostText>

          <line x1={175} y1={11} x2={370} y2={11} stroke="#000000" strokeWidth={T} />
          <GostText x={272.5} y={5.5} size={4.4} maxWidth={185} slant={SLANT}>{designation}</GostText>
          <GostText x={272.5} y={15.5} size={3.6} maxWidth={185} slant={SLANT}>
            Карта контроля и сортировки (ККС)
          </GostText>

          <GostText x={418} y={10} size={4.8} maxWidth={90} slant={SLANT}>
            {`${T170_PROJECT.institution} гр. ${T170_PROJECT.group}`}
          </GostText>

          {/* Шапка таблицы ККС (y=20..42, высота 22 мм) */}
          <rect x={0} y={kksStampH} width={kksW} height={kksHdrH} fill="#ffffff" stroke="#000000" strokeWidth={S} />
          {[kksCols[1], kksCols[2], kksCols[3], kksCols[6]].map((cx) => (
            <line key={`kh-v-${cx}`} x1={cx} y1={kksStampH} x2={cx} y2={kksStampH + kksHdrH} stroke="#000000" strokeWidth={T} />
          ))}
          {/* 3-уровневый заголовок «Размеры, мм» (x=218..326) */}
          <line x1={kksCols[3]} y1={kksStampH + 6} x2={kksCols[6]} y2={kksStampH + 6} stroke="#000000" strokeWidth={T} />
          <line x1={kksCols[3]} y1={kksStampH + 12} x2={kksCols[6]} y2={kksStampH + 12} stroke="#000000" strokeWidth={T} />
          <line x1={kksCols[4]} y1={kksStampH + 12} x2={kksCols[4]} y2={kksStampH + kksHdrH} stroke="#000000" strokeWidth={T} />
          <line x1={kksCols[5]} y1={kksStampH + 12} x2={kksCols[5]} y2={kksStampH + kksHdrH} stroke="#000000" strokeWidth={T} />

          <GostText x={9} y={kksStampH + 8.5} size={2.7} maxWidth={16} slant={SLANT}>№</GostText>
          <GostText x={9} y={kksStampH + 13.5} size={2.6} maxWidth={16} slant={SLANT}>поз.</GostText>
          <GostText x={70.5} y={kksStampH + 11} size={3.1} maxWidth={100} slant={SLANT}>Наименование дефектов</GostText>
          <GostText x={170.5} y={kksStampH + 8.5} size={2.9} maxWidth={90} slant={SLANT}>Способ обнаружения</GostText>
          <GostText x={170.5} y={kksStampH + 13.5} size={2.9} maxWidth={90} slant={SLANT}>дефектов, инструмент</GostText>

          <GostText x={272} y={kksStampH + 3} size={2.9} maxWidth={104} slant={SLANT}>Размеры, мм</GostText>
          <GostText x={272} y={kksStampH + 9} size={2.7} maxWidth={104} slant={SLANT}>допустимые без ремонта</GostText>
          <GostText x={236} y={kksStampH + 17} size={2.6} maxWidth={34} slant={SLANT}>по чертежу</GostText>
          <GostText x={272} y={kksStampH + 17} size={2.6} maxWidth={34} slant={SLANT}>новый</GostText>
          <GostText x={308} y={kksStampH + 15.3} size={2.4} maxWidth={34} slant={SLANT}>бывшие в</GostText>
          <GostText x={308} y={kksStampH + 19.2} size={2.4} maxWidth={34} slant={SLANT}>эксплуатации</GostText>

          <GostText x={396} y={kksStampH + 8.5} size={3.0} maxWidth={134} slant={SLANT}>Заключение и способ</GostText>
          <GostText x={396} y={kksStampH + 13.5} size={3.0} maxWidth={134} slant={SLANT}>устранения дефектов</GostText>

          {/* Строки таблицы ККС (15 строк x 13 мм = 195 мм -> до y=237) */}
          <rect
            x={0}
            y={kksStampH + kksHdrH}
            width={kksW}
            height={kksRowsCount * kksRowH}
            fill="#ffffff"
            stroke="#000000"
            strokeWidth={S}
          />
          {kksCols.slice(1, -1).map((cx) => (
            <line
              key={`kb-v-${cx}`}
              x1={cx}
              y1={kksStampH + kksHdrH}
              x2={cx}
              y2={kksStampH + kksHdrH + kksRowsCount * kksRowH}
              stroke="#000000"
              strokeWidth={T}
            />
          ))}

          {Array.from({ length: kksRowsCount }, (_, idx) => {
            const ryPos = kksStampH + kksHdrH + idx * kksRowH;
            const defect = ROLLER_DEFECTS[idx];
            return (
              <g key={`kr-${idx}`}>
                {idx > 0 && <line x1={0} y1={ryPos} x2={kksW} y2={ryPos} stroke="#000000" strokeWidth={T} />}
                {defect && (
                  <g>
                    <GostText x={9} y={ryPos + kksRowH / 2} size={3.2} slant={SLANT}>
                      {String(defect.defectNum)}
                    </GostText>
                    {wrapTextLines(defect.defectDesc, 32)
                      .slice(0, 3)
                      .map((ln, li, arr) => (
                        <GostText
                          key={`kd-${li}`}
                          x={20}
                          y={ryPos + (arr.length === 1 ? 6.5 : arr.length === 2 ? 4.4 + li * 4.2 : 2.9 + li * 3.6)}
                          size={2.7}
                          anchor="start"
                          maxWidth={101}
                          slant={SLANT}
                        >
                          {ln}
                        </GostText>
                      ))}
                    {wrapTextLines(defect.controlMethod, 30)
                      .slice(0, 3)
                      .map((ln, li, arr) => (
                        <GostText
                          key={`kc-${li}`}
                          x={125}
                          y={ryPos + (arr.length === 1 ? 6.5 : arr.length === 2 ? 4.4 + li * 4.2 : 2.9 + li * 3.6)}
                          size={2.6}
                          anchor="start"
                          maxWidth={91}
                          slant={SLANT}
                        >
                          {ln}
                        </GostText>
                      ))}
                    <GostText x={236} y={ryPos + kksRowH / 2} size={2.9} maxWidth={34} slant={SLANT}>
                      {defect.byDrawing}
                    </GostText>
                    <GostText x={272} y={ryPos + kksRowH / 2} size={2.9} maxWidth={34} slant={SLANT}>
                      {defect.newDim}
                    </GostText>
                    <GostText x={308} y={ryPos + kksRowH / 2} size={2.8} maxWidth={34} slant={SLANT}>
                      {defect.usedPermissible}
                    </GostText>
                    {wrapTextLines(defect.restorationMethod.replace('^{+0,87}', '+0,87'), 46)
                      .slice(0, 3)
                      .map((ln, li, arr) => (
                        <GostText
                          key={`kr-${li}`}
                          x={328}
                          y={ryPos + (arr.length === 1 ? 6.5 : arr.length === 2 ? 4.4 + li * 4.2 : 2.9 + li * 3.6)}
                          size={2.6}
                          anchor="start"
                          maxWidth={136}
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
        </g>

        {/* ============================================================
            ЗОНА C (x=486..836, y=5..589): МК — МАРШРУТНАЯ КАРТА ГОСТ 3.1118-82
            ============================================================ */}
        <g transform={`translate(${mkX}, ${mkY})`}>
          {/* Верхний блок штампа МК (y=0..24, ширина 350 мм) */}
          <rect x={0} y={0} width={mkW} height={mkStampH} fill="#ffffff" stroke="#000000" strokeWidth={S} />
          <line x1={130} y1={0} x2={130} y2={mkStampH} stroke="#000000" strokeWidth={S} />
          <line x1={270} y1={0} x2={270} y2={mkStampH} stroke="#000000" strokeWidth={S} />

          {/* Левый блок МК: Изм/Лист/Докум/Подп/Дата + Разраб./Пров./Н.Контр. (4x6 мм) */}
          {[6, 12, 18].map((ryLine) => (
            <line key={`ms-r-${ryLine}`} x1={0} y1={ryLine} x2={130} y2={ryLine} stroke="#000000" strokeWidth={ryLine === 6 ? S : T} />
          ))}
          <line x1={20} y1={0} x2={20} y2={mkStampH} stroke="#000000" strokeWidth={T} />
          <line x1={38} y1={0} x2={38} y2={6} stroke="#000000" strokeWidth={T} />
          <line x1={74} y1={0} x2={74} y2={mkStampH} stroke="#000000" strokeWidth={T} />
          <line x1={104} y1={0} x2={104} y2={mkStampH} stroke="#000000" strokeWidth={T} />

          <GostText x={10} y={3} size={2.6} slant={SLANT}>Изм.</GostText>
          <GostText x={29} y={3} size={2.6} slant={SLANT}>Лист</GostText>
          <GostText x={56} y={3} size={2.6} slant={SLANT}>№ докум.</GostText>
          <GostText x={89} y={3} size={2.6} slant={SLANT}>Подп.</GostText>
          <GostText x={117} y={3} size={2.6} slant={SLANT}>Дата</GostText>

          <GostText x={1.5} y={9} size={2.7} anchor="start" maxWidth={18} slant={SLANT}>Разраб.</GostText>
          <GostText x={22} y={9} size={2.9} anchor="start" maxWidth={50} slant={SLANT}>{T170_PROJECT.studentShort}</GostText>
          <GostText x={1.5} y={15} size={2.7} anchor="start" maxWidth={18} slant={SLANT}>Пров.</GostText>
          <GostText x={22} y={15} size={2.9} anchor="start" maxWidth={50} slant={SLANT}>{T170_PROJECT.reviewerShort}</GostText>
          <GostText x={1.5} y={21} size={2.7} anchor="start" maxWidth={18} slant={SLANT}>Н. Контр.</GostText>

          {/* Средний блок МК (x=130..270): Обозначение + Дубл./Взам./Подпись */}
          <line x1={130} y1={12} x2={270} y2={12} stroke="#000000" strokeWidth={S} />
          <GostText x={200} y={6} size={4.4} maxWidth={132} slant={SLANT}>{designation}</GostText>
          <line x1={176} y1={12} x2={176} y2={mkStampH} stroke="#000000" strokeWidth={T} />
          <line x1={222} y1={12} x2={222} y2={mkStampH} stroke="#000000" strokeWidth={T} />
          <line x1={130} y1={17} x2={270} y2={17} stroke="#000000" strokeWidth={T} />
          <GostText x={153} y={14.5} size={2.5} slant={SLANT}>Дубл.</GostText>
          <GostText x={199} y={14.5} size={2.5} slant={SLANT}>Взам.</GostText>
          <GostText x={246} y={14.5} size={2.5} slant={SLANT}>Подп. и дата</GostText>

          {/* Правый блок МК (x=270..350): Лит./Лист/Листов + НМК гр. М-23-2 */}
          <line x1={270} y1={12} x2={350} y2={12} stroke="#000000" strokeWidth={S} />
          <line x1={270} y1={6} x2={350} y2={6} stroke="#000000" strokeWidth={T} />
          <line x1={294} y1={0} x2={294} y2={12} stroke="#000000" strokeWidth={T} />
          <line x1={322} y1={0} x2={322} y2={12} stroke="#000000" strokeWidth={T} />
          <GostText x={282} y={3} size={2.6} slant={SLANT}>Лит.</GostText>
          <GostText x={308} y={3} size={2.6} slant={SLANT}>Лист</GostText>
          <GostText x={336} y={3} size={2.6} slant={SLANT}>Листов</GostText>
          <GostText x={308} y={9} size={3.2} slant={SLANT}>2</GostText>
          <GostText x={336} y={9} size={3.2} slant={SLANT}>2</GostText>
          <GostText x={310} y={18} size={4.2} maxWidth={76} slant={SLANT}>
            {`${T170_PROJECT.institution} гр. ${T170_PROJECT.group}`}
          </GostText>

          {/* Шапка таблицы МК: строки А (24..31), Б (31..38), К/М (38..45) */}
          <rect x={0} y={mkStampH} width={mkW} height={mkHdrH} fill="#ffffff" stroke="#000000" strokeWidth={S} />
          <line x1={0} y1={mkStampH + 7} x2={mkW} y2={mkStampH + 7} stroke="#000000" strokeWidth={T} />
          <line x1={0} y1={mkStampH + 14} x2={mkW} y2={mkStampH + 14} stroke="#000000" strokeWidth={T} />
          <line x1={mkXMarker} y1={mkStampH} x2={mkXMarker} y2={mkFooterY - mkY} stroke="#000000" strokeWidth={T} />
          <line x1={mkXShop} y1={mkStampH} x2={mkXShop} y2={mkFooterY - mkY} stroke="#000000" strokeWidth={T} />

          {/* Строка А шапки */}
          {[mkXSector, mkXRm, mkXOp, mkXNameStart, mkXNameEnd, mkXNameEnd + 85].map((cx) => (
            <line key={`mha-${cx}`} x1={cx} y1={mkStampH} x2={cx} y2={mkStampH + 7} stroke="#000000" strokeWidth={T} />
          ))}
          <GostText x={4} y={mkStampH + 3.5} size={2.6} slant={SLANT}>А</GostText>
          <GostText x={11.5} y={mkStampH + 3.5} size={2.4} slant={SLANT}>№</GostText>
          <GostText x={21} y={mkStampH + 3.5} size={2.4} slant={SLANT}>Цех</GostText>
          <GostText x={33} y={mkStampH + 3.5} size={2.4} slant={SLANT}>Уч.</GostText>
          <GostText x={45} y={mkStampH + 3.5} size={2.4} slant={SLANT}>РМ</GostText>
          <GostText x={58} y={mkStampH + 3.5} size={2.4} slant={SLANT}>Опер.</GostText>
          <GostText x={133} y={mkStampH + 3.5} size={2.6} slant={SLANT}>Код, наименование операции</GostText>
          <GostText x={243.5} y={mkStampH + 3.5} size={2.5} slant={SLANT}>Обозначение документа</GostText>
          <GostText x={318} y={mkStampH + 3.5} size={2.5} slant={SLANT}>Норма</GostText>

          {/* Строка Б шапки */}
          <GostText x={4} y={mkStampH + 10.5} size={2.6} slant={SLANT}>Б</GostText>
          <line x1={mkXNameEnd} y1={mkStampH + 7} x2={mkXNameEnd} y2={mkStampH + 14} stroke="#000000" strokeWidth={T} />
          <GostText x={108} y={mkStampH + 10.5} size={2.6} slant={SLANT}>Код, наименование оборудования</GostText>
          {(() => {
            let acc = mkXNameEnd;
            return mkNormLabels.map((lbl, idx) => {
              const wCol = mkNormWidths[idx];
              const cx = acc + wCol / 2;
              const lineX = acc;
              acc += wCol;
              return (
                <g key={`mhb-${lbl}`}>
                  {idx > 0 && <line x1={lineX} y1={mkStampH + 7} x2={lineX} y2={mkStampH + 14} stroke="#000000" strokeWidth={T} />}
                  <GostText x={cx} y={mkStampH + 10.5} size={2.3} maxWidth={wCol - 1.2} slant={SLANT}>{lbl}</GostText>
                </g>
              );
            });
          })()}

          {/* Строка К/М шапки */}
          <GostText x={4} y={mkStampH + 17.5} size={2.3} slant={SLANT}>К/М</GostText>
          <line x1={mkXNameEnd} y1={mkStampH + 14} x2={mkXNameEnd} y2={mkStampH + 21} stroke="#000000" strokeWidth={T} />
          <GostText x={108} y={mkStampH + 17.5} size={2.5} maxWidth={180} slant={SLANT}>
            Наименование детали, сб. единицы или материала
          </GostText>
          {(() => {
            let acc = mkXNameEnd;
            return mkKmLabels.map((lbl, idx) => {
              const wCol = mkKmWidths[idx];
              const cx = acc + wCol / 2;
              const lineX = acc;
              acc += wCol;
              return (
                <g key={`mhk-${lbl}`}>
                  {idx > 0 && <line x1={lineX} y1={mkStampH + 14} x2={lineX} y2={mkStampH + 21} stroke="#000000" strokeWidth={T} />}
                  <GostText x={cx} y={mkStampH + 17.5} size={2.4} maxWidth={wCol - 1.5} slant={SLANT}>{lbl}</GostText>
                </g>
              );
            });
          })()}

          {/* Тело строк МК (50 строк по 10.5 мм = 525 мм, y=45..570 в локальных координатах, глобально y=50..575) */}
          <rect
            x={0}
            y={mkStampH + mkHdrH}
            width={mkW}
            height={mkRowsCount * mkRowH}
            fill="#ffffff"
            stroke="#000000"
            strokeWidth={S}
          />
          {/* Сквозные границы маркеров */}
          <line x1={mkXMarker} y1={mkStampH + mkHdrH} x2={mkXMarker} y2={mkStampH + mkHdrH + mkRowsCount * mkRowH} stroke="#000000" strokeWidth={T} />
          <line x1={mkXShop} y1={mkStampH + mkHdrH} x2={mkXShop} y2={mkStampH + mkHdrH + mkRowsCount * mkRowH} stroke="#000000" strokeWidth={T} />

          {mkRows.map((row, idx) => {
            const ryPos = mkStampH + mkHdrH + idx * mkRowH;
            const cy = ryPos + mkRowH / 2;
            const isOpA = row.marker === 'А';
            const isOpB = row.marker === 'Б';
            const isOpM = row.marker === 'М';
            return (
              <g key={`mkr-${idx}`}>
                {idx > 0 && <line x1={0} y1={ryPos} x2={mkW} y2={ryPos} stroke="#000000" strokeWidth={T} />}
                <GostText x={4} y={cy} size={2.6} slant={SLANT}>{row.marker}</GostText>
                <GostText x={11.5} y={cy} size={2.4} slant={SLANT}>{row.rowNum}</GostText>

                {isOpA && (
                  <g>
                    {[mkXSector, mkXRm, mkXOp, mkXNameStart, mkXNameEnd, mkXNameEnd + 85].map((cx) => (
                      <line key={`ma-${idx}-${cx}`} x1={cx} y1={ryPos} x2={cx} y2={ryPos + mkRowH} stroke="#000000" strokeWidth={T} />
                    ))}
                    <GostText x={21} y={cy} size={2.6} slant={SLANT}>{row.shop ?? ''}</GostText>
                    <GostText x={33} y={cy} size={2.6} slant={SLANT}>{row.sector ?? ''}</GostText>
                    <GostText x={45} y={cy} size={2.6} slant={SLANT}>{row.workplace ?? ''}</GostText>
                    <GostText x={58} y={cy} size={2.8} slant={SLANT}>{row.opNum ?? ''}</GostText>
                    <GostText x={mkXNameStart + 2} y={cy} size={2.7} anchor="start" maxWidth={132} slant={SLANT}>
                      {row.mainText}
                    </GostText>
                    <GostText x={mkXNameEnd + 42.5} y={cy} size={2.6} maxWidth={81} slant={SLANT}>
                      {row.docCode ?? ''}
                    </GostText>
                  </g>
                )}

                {isOpB && (
                  <g>
                    <line x1={mkXNameEnd} y1={ryPos} x2={mkXNameEnd} y2={ryPos + mkRowH} stroke="#000000" strokeWidth={T} />
                    <GostText x={mkXShop + 2} y={cy} size={2.7} anchor="start" maxWidth={182} slant={SLANT}>
                      {row.mainText}
                    </GostText>
                    {(() => {
                      let acc = mkXNameEnd;
                      return (row.equipMeta ?? []).map((val, cIdx) => {
                        const wCol = mkNormWidths[cIdx];
                        const cx = acc + wCol / 2;
                        const lx = acc;
                        acc += wCol;
                        return (
                          <g key={`mb-${idx}-${cIdx}`}>
                            {cIdx > 0 && <line x1={lx} y1={ryPos} x2={lx} y2={ryPos + mkRowH} stroke="#000000" strokeWidth={T} />}
                            <GostText x={cx} y={cy} size={2.4} maxWidth={wCol - 1.2} slant={SLANT}>{val}</GostText>
                          </g>
                        );
                      });
                    })()}
                  </g>
                )}

                {isOpM && (
                  <g>
                    <line x1={mkXNameEnd} y1={ryPos} x2={mkXNameEnd} y2={ryPos + mkRowH} stroke="#000000" strokeWidth={T} />
                    <GostText x={mkXShop + 2} y={cy} size={2.7} anchor="start" maxWidth={182} slant={SLANT}>
                      {row.mainText}
                    </GostText>
                    {(() => {
                      let acc = mkXNameEnd;
                      return (row.equipMeta ?? []).map((val, cIdx) => {
                        const wCol = mkKmWidths[cIdx];
                        const cx = acc + wCol / 2;
                        const lx = acc;
                        acc += wCol;
                        return (
                          <g key={`mm-${idx}-${cIdx}`}>
                            {cIdx > 0 && <line x1={lx} y1={ryPos} x2={lx} y2={ryPos + mkRowH} stroke="#000000" strokeWidth={T} />}
                            <GostText x={cx} y={cy} size={2.5} maxWidth={wCol - 1.5} slant={SLANT}>{val}</GostText>
                          </g>
                        );
                      });
                    })()}
                  </g>
                )}

                {(row.marker === 'О' || row.marker === 'Т') && (
                  <GostText x={mkXShop + 2} y={cy} size={2.6} anchor="start" maxWidth={mkW - mkXShop - 4} slant={SLANT}>
                    {row.mainText}
                  </GostText>
                )}
              </g>
            );
          })}

          {/* Нижняя строка названия МК (y=570..584 локально -> глобально 575..589) */}
          <rect x={0} y={mkStampH + mkHdrH + mkRowsCount * mkRowH} width={mkW} height={14} fill="#ffffff" stroke="#000000" strokeWidth={S} />
          <line
            x1={26}
            y1={mkStampH + mkHdrH + mkRowsCount * mkRowH}
            x2={26}
            y2={mkStampH + mkHdrH + mkRowsCount * mkRowH + 14}
            stroke="#000000"
            strokeWidth={S}
          />
          <GostText x={13} y={mkStampH + mkHdrH + mkRowsCount * mkRowH + 7} size={6.0} slant={SLANT}>
            МК
          </GostText>
          <GostText x={188} y={mkStampH + mkHdrH + mkRowsCount * mkRowH + 7} size={4.8} maxWidth={316} slant={SLANT}>
            {`Маршрутная карта на ремонт детали «Опорный каток ${T170_PROJECT.partNumber}»`}
          </GostText>

          {/* Надписи под рамкой справа как в КОМПАС-3D */}
          <GostText x={280} y={586.2} size={2.9} slant={SLANT}>Копировал</GostText>
          <GostText x={339} y={586.2} size={2.9} slant={SLANT}>Формат   А1</GostText>
        </g>
      </GostSheetFrame>
    </svg>
  );
};
