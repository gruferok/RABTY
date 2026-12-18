import React from 'react';
import {
  GOST_DIMENSIONS,
  GOST_STROKES,
  SHEET_PAPER_BLEED,
} from '../drawings/gostConfig';
import { T170_PROJECT } from '../works/t170/t170Data';
import {
  T170_PLAN_BOXES,
  T170_PLAN_GEOMETRY,
  T170_PLAN_ZONE_EXPLICATION,
  T170_SPEC_GROUPED_ENTRIES,
  T170_TEP_ROWS,
} from '../works/t170/t170A1Layout';
import { Form1TitleBlock, GostSheetFrame } from './GostFrame';
import { GostText } from './GostText';

export interface Sheet3T170A1Props {
  svgRef?: React.Ref<SVGSVGElement>;
}

const SLANT = -14; // Наклон шрифта КОМПАС-3D ГОСТ Тип Б 75°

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

export const Sheet3T170A1: React.FC<Sheet3T170A1Props> = ({ svgRef }) => {
  const { width: sheetW, height: sheetH } = GOST_DIMENSIONS.A1;
  const viewW = sheetW + SHEET_PAPER_BLEED * 2;
  const viewH = sheetH + SHEET_PAPER_BLEED * 2;

  const S = GOST_STROKES.thick;
  const M = GOST_STROKES.medium;
  const T = GOST_STROKES.thin;
  const H = GOST_STROKES.hairline;

  const designation = T170_PROJECT.planDesignation; // КР 23.02.04.1370-26 ПЦ

  const { scale: planScale, x: planX, y: planY, w: planW, h: planH, wallThickM, partThickM } =
    T170_PLAN_GEOMETRY;
  const px = (m: number) => planX + m * planScale;
  const py = (m: number) => planY + m * planScale;
  const pm = (m: number) => m * planScale;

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

  // Ведомость оборудования с группировкой по отделениям (точно над Форма 1, справа: x=616..836, низ=534)
  const specW = 220;
  const specX = 836 - specW; // 616..836 (ровно стыкуется с правым краем рамки и штампа)
  const specBottom = 534;
  const specHeaderH = 9;
  const specRowH = 8.4;
  const specTotalRows = T170_SPEC_GROUPED_ENTRIES.length + 1; // 9 заголовков + 18 поз. + ИТОГО = 28 строк
  const specTotalH = specHeaderH + specTotalRows * specRowH; // 9 + 235.2 = 244.2 мм
  const specY = specBottom - specTotalH; // 289.8 мм
  // Поз(9), Обозначение(34), Наименование(110), Кол.(10), Габариты(33), Примечание(24) = 220 мм
  const specCols = [0, 9, 43, 153, 163, 196, 220];

  // Экспликация отделений (снизу слева: x=36..320, y=382)
  const expX = 36;
  const expY = 382;
  const expColW = [16, 222, 46]; // 284 мм
  const expTotalW = expColW.reduce((a, b) => a + b, 0);
  const expRowH = 9.5;

  // ТЭП участка (снизу центр: x=336..602, y=382)
  const tepX = 336;
  const tepY = 382;
  const tepColW = [148, 118]; // 266 мм
  const tepTotalW = tepColW.reduce((a, b) => a + b, 0);
  const tepRowH = 11.5;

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
        showOuterFormatBorder={true}
        showKompasWatermark={true}
      >
        {/* Заголовок листа над планом */}
        <GostText x={planX + planW / 2} y={24} size={6.0} maxWidth={340} slant={SLANT}>
          План участка по ремонту узлов трансмиссии трактора Т-170 (М 1 : 50)
        </GostText>

        {/* Сетка координационных осей 1..5 и Б, А (М 1:50 -> 24м = 480мм, 12м = 240мм) */}
        {[0, 6, 12, 18, 24].map((mx, idx) => (
          <g key={`vx-${mx}`}>
            <line
              x1={px(mx)}
              y1={py(0) - 14}
              x2={px(mx)}
              y2={py(12) + 12}
              stroke="#000000"
              strokeWidth={H}
              strokeDasharray="6,1.8,0.8,1.8"
            />
            <circle cx={px(mx)} cy={py(0) - 18.5} r={4.5} fill="#ffffff" stroke="#000000" strokeWidth={T} />
            <GostText x={px(mx)} y={py(0) - 18.5} size={4.2} slant={SLANT}>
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
              x1={px(0) - 14}
              y1={py(ay.my)}
              x2={px(24) + 12}
              y2={py(ay.my)}
              stroke="#000000"
              strokeWidth={H}
              strokeDasharray="6,1.8,0.8,1.8"
            />
            <circle cx={px(0) - 18.5} cy={py(ay.my)} r={4.5} fill="#ffffff" stroke="#000000" strokeWidth={T} />
            <GostText x={px(0) - 18.5} y={py(ay.my)} size={4.2} slant={SLANT}>
              {ay.label}
            </GostText>
          </g>
        ))}

        {/* Наружные стены с оконными проёмами */}
        {renderOuterWallH(-0.2, 24.2, -0.2, wallThickM, T170_PLAN_GEOMETRY.topWindows, 'top-wall')}
        {renderOuterWallH(-0.2, 24.2, 11.8, wallThickM, T170_PLAN_GEOMETRY.bottomWindows, 'bot-wall')}

        {/* Левая стена с распашными воротами 2100 (петли, створки 45°, дуги открывания) */}
        {renderWallBar(-0.2, 0.2, wallThickM, 5.7, 'lw-top')}
        {renderWallBar(-0.2, 8.0, wallThickM, 3.8, 'lw-bot')}
        <g>
          <circle cx={px(-0.2)} cy={py(5.9)} r={0.8} fill="#000000" />
          <circle cx={px(-0.2)} cy={py(8.0)} r={0.8} fill="#000000" />
          <line
            x1={px(-0.2)}
            y1={py(5.9)}
            x2={px(-0.2 - 1.05 * 0.707)}
            y2={py(5.9 + 1.05 * 0.707)}
            stroke="#000000"
            strokeWidth={M}
          />
          <line
            x1={px(-0.2)}
            y1={py(8.0)}
            x2={px(-0.2 - 1.05 * 0.707)}
            y2={py(8.0 - 1.05 * 0.707)}
            stroke="#000000"
            strokeWidth={M}
          />
          <path
            d={`M ${px(-0.2)} ${py(6.95)} A ${pm(1.05)} ${pm(1.05)} 0 0 1 ${px(-0.2 - 1.05 * 0.707)} ${py(5.9 + 1.05 * 0.707)}`}
            fill="none"
            stroke="#000000"
            strokeWidth={H}
            strokeDasharray="1.8,1.2"
          />
          <path
            d={`M ${px(-0.2)} ${py(6.95)} A ${pm(1.05)} ${pm(1.05)} 0 0 0 ${px(-0.2 - 1.05 * 0.707)} ${py(8.0 - 1.05 * 0.707)}`}
            fill="none"
            stroke="#000000"
            strokeWidth={H}
            strokeDasharray="1.8,1.2"
          />
        </g>

        {/* Правая стена с дверью и дугой открывания */}
        {renderWallBar(23.8, 0.2, wallThickM, 6.1, 'rw-top')}
        <g>
          <circle cx={px(23.8)} cy={py(6.3)} r={0.7} fill="#000000" />
          <line
            x1={px(23.8)}
            y1={py(6.3)}
            x2={px(23.8 - 1.2 * 0.707)}
            y2={py(6.3 + 1.2 * 0.707)}
            stroke="#000000"
            strokeWidth={M}
          />
          <path
            d={`M ${px(23.8)} ${py(7.5)} A ${pm(1.2)} ${pm(1.2)} 0 0 1 ${px(23.8 - 1.2 * 0.707)} ${py(6.3 + 1.2 * 0.707)}`}
            fill="none"
            stroke="#000000"
            strokeWidth={H}
            strokeDasharray="1.8,1.2"
          />
        </g>
        {renderWallBar(23.8, 7.5, wallThickM, 4.3, 'rw-bot')}

        {/* 10 железобетонных колонн по сетке 6х12 м */}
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

        {/* Внутренние перегородки и двери с петлями и дугами открывания */}
        {renderWallBar(4.2, 0.2, partThickM, 5.4, 'part-wash-v')}
        {renderWallBar(0.2, 5.4, 1.8, partThickM, 'part-wash-h1')}
        <g>
          <circle cx={px(2.0)} cy={py(5.4)} r={0.7} fill="#000000" />
          <line
            x1={px(2.0)}
            y1={py(5.4)}
            x2={px(2.0 + 1.1 * 0.707)}
            y2={py(5.4 - 1.1 * 0.707)}
            stroke="#000000"
            strokeWidth={M}
          />
          <path
            d={`M ${px(3.1)} ${py(5.4)} A ${pm(1.1)} ${pm(1.1)} 0 0 0 ${px(2.0 + 1.1 * 0.707)} ${py(5.4 - 1.1 * 0.707)}`}
            fill="none"
            stroke="#000000"
            strokeWidth={H}
            strokeDasharray="1.8,1.2"
          />
        </g>
        {renderWallBar(3.1, 5.4, 1.3, partThickM, 'part-wash-h2')}

        {renderWallBar(18.7, 0.2, partThickM, 5.4, 'part-weld-v')}
        {renderWallBar(18.7, 5.4, 1.9, partThickM, 'part-weld-h1')}
        <g>
          <circle cx={px(20.6)} cy={py(5.4)} r={0.7} fill="#000000" />
          <line
            x1={px(20.6)}
            y1={py(5.4)}
            x2={px(20.6 + 1.1 * 0.707)}
            y2={py(5.4 - 1.1 * 0.707)}
            stroke="#000000"
            strokeWidth={M}
          />
          <path
            d={`M ${px(21.7)} ${py(5.4)} A ${pm(1.1)} ${pm(1.1)} 0 0 0 ${px(20.6 + 1.1 * 0.707)} ${py(5.4 - 1.1 * 0.707)}`}
            fill="none"
            stroke="#000000"
            strokeWidth={H}
            strokeDasharray="1.8,1.2"
          />
        </g>
        {renderWallBar(21.7, 5.4, 2.1, partThickM, 'part-weld-h2')}

        {renderWallBar(19.6, 8.2, partThickM, 3.6, 'part-paint-v')}
        {renderWallBar(19.6, 8.2, 1.1, partThickM, 'part-paint-h1')}
        <g>
          <circle cx={px(20.7)} cy={py(8.2)} r={0.7} fill="#000000" />
          <circle cx={px(22.5)} cy={py(8.2)} r={0.7} fill="#000000" />
          <line
            x1={px(20.7)}
            y1={py(8.2)}
            x2={px(20.7 + 0.9 * 0.707)}
            y2={py(8.2 - 0.9 * 0.707)}
            stroke="#000000"
            strokeWidth={M}
          />
          <line
            x1={px(22.5)}
            y1={py(8.2)}
            x2={px(22.5 - 0.9 * 0.707)}
            y2={py(8.2 - 0.9 * 0.707)}
            stroke="#000000"
            strokeWidth={M}
          />
          <path
            d={`M ${px(21.6)} ${py(8.2)} A ${pm(0.9)} ${pm(0.9)} 0 0 0 ${px(20.7 + 0.9 * 0.707)} ${py(8.2 - 0.9 * 0.707)}`}
            fill="none"
            stroke="#000000"
            strokeWidth={H}
            strokeDasharray="1.8,1.2"
          />
          <path
            d={`M ${px(21.6)} ${py(8.2)} A ${pm(0.9)} ${pm(0.9)} 0 0 1 ${px(22.5 - 0.9 * 0.707)} ${py(8.2 - 0.9 * 0.707)}`}
            fill="none"
            stroke="#000000"
            strokeWidth={H}
            strokeDasharray="1.8,1.2"
          />
        </g>
        {renderWallBar(22.5, 8.2, 1.3, partThickM, 'part-paint-h2')}

        {/* Границы зон */}
        <line x1={px(8.4)} y1={py(0.2)} x2={px(8.4)} y2={py(5.8)} stroke="#000000" strokeWidth={T} strokeDasharray="3.5,1.2,0.6,1.2" />
        <line x1={px(11.4)} y1={py(0.2)} x2={px(11.4)} y2={py(5.8)} stroke="#000000" strokeWidth={T} strokeDasharray="3.5,1.2,0.6,1.2" />
        <line x1={px(5.4)} y1={py(8.1)} x2={px(5.4)} y2={py(11.8)} stroke="#000000" strokeWidth={T} strokeDasharray="3.5,1.2,0.6,1.2" />
        <line x1={px(11.4)} y1={py(8.1)} x2={px(11.4)} y2={py(11.8)} stroke="#000000" strokeWidth={T} strokeDasharray="3.5,1.2,0.6,1.2" />

        {/* Проезд и подкрановые пути */}
        <line x1={px(0.2)} y1={py(5.9)} x2={px(23.8)} y2={py(5.9)} stroke="#000000" strokeWidth={T} strokeDasharray="3,2" />
        <line x1={px(0.2)} y1={py(8.0)} x2={px(23.8)} y2={py(8.0)} stroke="#000000" strokeWidth={T} strokeDasharray="3,2" />
        <line x1={px(0.4)} y1={py(0.8)} x2={px(23.6)} y2={py(0.8)} stroke="#000000" strokeWidth={H} strokeDasharray="6,2,1,2" />
        <line x1={px(0.4)} y1={py(11.35)} x2={px(23.6)} y2={py(11.35)} stroke="#000000" strokeWidth={H} strokeDasharray="6,2,1,2" />

        {/* Кран-балка Q=2,0 т (поз. 18) */}
        <rect x={px(11.7)} y={py(0.8)} width={pm(0.6)} height={pm(10.55)} fill="none" stroke="#000000" strokeWidth={T} strokeDasharray="4,1.8" />
        <rect x={px(11.82)} y={py(6.65)} width={pm(0.36)} height={pm(0.6)} fill="#ffffff" stroke="#000000" strokeWidth={M} />
        <GostText x={px(6.0)} y={py(6.95)} size={4.0} maxWidth={180} slant={SLANT}>
          Проезд 2,1 м
        </GostText>
        <GostText x={px(17.5)} y={py(6.95)} size={4.0} maxWidth={200} slant={SLANT}>
          Кран-балка Q=2,0 т (поз. 18)
        </GostText>

        {/* Названия отделений (выровнены чисто внутри зон, без пересечения осей) */}
        <GostText x={px(2.2)} y={py(0.52)} size={3.3} maxWidth={70} slant={SLANT}>I. Моечная</GostText>
        <GostText x={px(7.2)} y={py(0.52)} size={3.2} maxWidth={44} slant={SLANT}>II. Разборочная</GostText>
        <GostText x={px(9.9)} y={py(0.52)} size={3.2} maxWidth={54} slant={SLANT}>III. Дефектация</GostText>
        <GostText x={px(15.5)} y={py(0.52)} size={3.3} maxWidth={112} slant={SLANT}>IV. Станочный участок</GostText>
        <GostText x={px(21.3)} y={py(0.52)} size={3.3} maxWidth={86} slant={SLANT}>Наплавка и ТВЧ</GostText>
        <GostText x={px(2.7)} y={py(8.45)} size={3.3} maxWidth={90} slant={SLANT}>V. Склад фонда</GostText>
        <GostText x={px(8.4)} y={py(8.45)} size={3.3} maxWidth={102} slant={SLANT}>Слесарно-сборочная</GostText>
        <GostText x={px(16.0)} y={py(8.45)} size={3.3} maxWidth={116} slant={SLANT}>VI. Испытательная</GostText>
        <GostText x={px(21.7)} y={py(8.65)} size={3.2} maxWidth={72} slant={SLANT}>Окрасочная</GostText>

        {/* Все 28 единиц оборудования */}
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
              <GostText x={cx} y={cy} size={4.0} slant={SLANT}>
                {String(eq.pos)}
              </GostText>
            </g>
          );
        })}

        {/* Размерные цепи СПДС */}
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
          <GostText key={`b6k-${mx}`} x={px(mx)} y={py(12) + 11.5} size={4.4} slant={SLANT}>
            6000
          </GostText>
        ))}

        <line x1={px(0) - 4} y1={py(12) + 28} x2={px(24) + 4} y2={py(12) + 28} stroke="#000000" strokeWidth={T} />
        <DimensionTick x={px(0)} y={py(12) + 28} />
        <DimensionTick x={px(24)} y={py(12) + 28} />
        <rect x={px(12) - 10} y={py(12) + 21.8} width={20} height={5.2} fill="#ffffff" />
        <GostText x={px(12)} y={py(12) + 24.5} size={4.8} slant={SLANT}>
          24 000
        </GostText>

        {/* Справа 12 000 */}
        <line x1={px(24.2)} y1={py(0)} x2={px(24) + 16} y2={py(0)} stroke="#000000" strokeWidth={T} />
        <line x1={px(24.2)} y1={py(12)} x2={px(24) + 16} y2={py(12)} stroke="#000000" strokeWidth={T} />
        <line x1={px(24) + 12} y1={py(0) - 4} x2={px(24) + 12} y2={py(12) + 4} stroke="#000000" strokeWidth={T} />
        <DimensionTick x={px(24) + 12} y={py(0)} />
        <DimensionTick x={px(24) + 12} y={py(12)} />
        <GostText x={px(24) + 8} y={py(6)} size={4.6} rotate={-90} slant={SLANT}>
          12 000
        </GostText>

        {/* Ворота 2100 */}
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
        <GostText x={px(-1.65)} y={py(6.95)} size={4.0} rotate={-90} slant={SLANT}>
          2100
        </GostText>

        {/* ============================================================
            ЭКСПЛИКАЦИЯ ОТДЕЛЕНИЙ (снизу слева)
            ============================================================ */}
        <g transform={`translate(${expX}, ${expY})`}>
          <GostText x={expTotalW / 2} y={-4.5} size={4.4} slant={SLANT}>
            Экспликация отделений участка
          </GostText>
          <rect
            x={0}
            y={0}
            width={expTotalW}
            height={9 + T170_PLAN_ZONE_EXPLICATION.length * expRowH}
            fill="#ffffff"
            stroke="#000000"
            strokeWidth={S}
          />
          <line x1={0} y1={9} x2={expTotalW} y2={9} stroke="#000000" strokeWidth={S} />
          <line x1={expColW[0]} y1={0} x2={expColW[0]} y2={9 + T170_PLAN_ZONE_EXPLICATION.length * expRowH} stroke="#000000" strokeWidth={T} />
          <line x1={expColW[0] + expColW[1]} y1={0} x2={expColW[0] + expColW[1]} y2={9 + T170_PLAN_ZONE_EXPLICATION.length * expRowH} stroke="#000000" strokeWidth={T} />

          <GostText x={expColW[0] / 2} y={4.5} size={3.2} slant={SLANT}>Поз.</GostText>
          <GostText x={expColW[0] + expColW[1] / 2} y={4.5} size={3.2} slant={SLANT}>Наименование отделения</GostText>
          <GostText x={expColW[0] + expColW[1] + expColW[2] / 2} y={4.5} size={3.2} slant={SLANT}>Площадь</GostText>

          {T170_PLAN_ZONE_EXPLICATION.map((z, idx) => {
            const ryPos = 9 + idx * expRowH;
            const cy = ryPos + expRowH / 2;
            return (
              <g key={z.num}>
                {idx > 0 && <line x1={0} y1={ryPos} x2={expTotalW} y2={ryPos} stroke="#000000" strokeWidth={T} />}
                <GostText x={expColW[0] / 2} y={cy} size={3.2} slant={SLANT}>{z.num}</GostText>
                <GostText x={expColW[0] + 3} y={cy} size={3.2} anchor="start" maxWidth={expColW[1] - 5} slant={SLANT}>{z.name}</GostText>
                <GostText x={expColW[0] + expColW[1] + expColW[2] / 2} y={cy} size={3.2} slant={SLANT}>{z.area}</GostText>
              </g>
            );
          })}
        </g>

        {/* ============================================================
            ТЕХНИКО-ЭКОНОМИЧЕСКИЕ ПОКАЗАТЕЛИ (снизу в центре)
            ============================================================ */}
        <g transform={`translate(${tepX}, ${tepY})`}>
          <GostText x={tepTotalW / 2} y={-4.5} size={4.4} slant={SLANT}>
            Технико-экономические показатели
          </GostText>
          <rect
            x={0}
            y={0}
            width={tepTotalW}
            height={9 + T170_TEP_ROWS.length * tepRowH}
            fill="#ffffff"
            stroke="#000000"
            strokeWidth={S}
          />
          <line x1={0} y1={9} x2={tepTotalW} y2={9} stroke="#000000" strokeWidth={S} />
          <line x1={tepColW[0]} y1={0} x2={tepColW[0]} y2={9 + T170_TEP_ROWS.length * tepRowH} stroke="#000000" strokeWidth={T} />
          <GostText x={tepColW[0] / 2} y={4.5} size={3.2} slant={SLANT}>Показатель</GostText>
          <GostText x={tepColW[0] + tepColW[1] / 2} y={4.5} size={3.2} slant={SLANT}>Значение</GostText>
          {T170_TEP_ROWS.map(([k, v], idx) => {
            const ryPos = 9 + idx * tepRowH;
            const cy = ryPos + tepRowH / 2;
            return (
              <g key={k}>
                {idx > 0 && <line x1={0} y1={ryPos} x2={tepTotalW} y2={ryPos} stroke="#000000" strokeWidth={T} />}
                <GostText x={2.5} y={cy} size={3.0} anchor="start" maxWidth={tepColW[0] - 4} slant={SLANT}>{k}</GostText>
                <GostText x={tepColW[0] + 2.5} y={cy} size={3.0} anchor="start" maxWidth={tepColW[1] - 4} slant={SLANT}>{v}</GostText>
              </g>
            );
          })}
        </g>

        {/* ============================================================
            ВЕДОМОСТЬ ОБОРУДОВАНИЯ С ГРУППИРОВКОЙ (справа над Форма 1)
            ============================================================ */}
        <g transform={`translate(${specX}, ${specY})`}>
          <GostText x={specW / 2} y={-4.5} size={4.4} slant={SLANT}>
            Перечень оборудования участка
          </GostText>
          <rect x={0} y={0} width={specW} height={specTotalH} fill="#ffffff" stroke="#000000" strokeWidth={S} />

          <line x1={0} y1={specHeaderH} x2={specW} y2={specHeaderH} stroke="#000000" strokeWidth={S} />
          <GostText x={4.5} y={4.5} size={3.0} maxWidth={8} slant={SLANT}>Поз</GostText>
          <GostText x={26} y={4.5} size={3.0} maxWidth={32} slant={SLANT}>Обозначение</GostText>
          <GostText x={98} y={4.5} size={3.1} maxWidth={106} slant={SLANT}>Наименование</GostText>
          <GostText x={158} y={4.5} size={3.0} maxWidth={9} slant={SLANT}>Кол</GostText>
          <GostText x={179.5} y={4.5} size={3.0} maxWidth={31} slant={SLANT}>Габариты, мм</GostText>
          <GostText x={208} y={4.5} size={2.9} maxWidth={22} slant={SLANT}>Примеч.</GostText>

          {specCols.slice(1, -1).map((cx) => (
            <line key={`sc-hdr-${cx}`} x1={cx} y1={0} x2={cx} y2={specHeaderH} stroke="#000000" strokeWidth={T} />
          ))}

          {T170_SPEC_GROUPED_ENTRIES.map((entry, idx) => {
            const ryPos = specHeaderH + idx * specRowH;
            const cy = ryPos + specRowH / 2;
            if (entry.kind === 'group') {
              return (
                <g key={`sg-${idx}`}>
                  {idx > 0 && <line x1={0} y1={ryPos} x2={specW} y2={ryPos} stroke="#000000" strokeWidth={T} />}
                  <rect x={0.4} y={ryPos + 0.3} width={specW - 0.8} height={specRowH - 0.6} fill="#f8fafc" />
                  <GostText x={specW / 2} y={cy} size={3.1} maxWidth={specW - 8} slant={SLANT}>
                    {entry.title}
                  </GostText>
                </g>
              );
            }

            const r = entry.row;
            return (
              <g key={`sr-${r.pos}`}>
                {idx > 0 && <line x1={0} y1={ryPos} x2={specW} y2={ryPos} stroke="#000000" strokeWidth={T} />}
                {specCols.slice(1, -1).map((cx) => (
                  <line key={`sc-${idx}-${cx}`} x1={cx} y1={ryPos} x2={cx} y2={ryPos + specRowH} stroke="#000000" strokeWidth={T} />
                ))}
                <GostText x={4.5} y={cy} size={3.1} maxWidth={7.5} slant={SLANT}>{r.pos}</GostText>
                <GostText x={26} y={cy} size={3.0} maxWidth={32} slant={SLANT}>{r.code}</GostText>
                <GostText x={45} y={cy} size={3.0} anchor="start" maxWidth={106} slant={SLANT}>{r.name}</GostText>
                <GostText x={158} y={cy} size={3.1} maxWidth={8.5} slant={SLANT}>{r.qty}</GostText>
                <GostText x={179.5} y={cy} size={3.0} maxWidth={31} slant={SLANT}>{r.dims}</GostText>
                <GostText x={208} y={cy} size={2.9} maxWidth={22} slant={SLANT}>{r.note}</GostText>
              </g>
            );
          })}

          {/* ИТОГО */}
          {(() => {
            const ryPos = specHeaderH + T170_SPEC_GROUPED_ENTRIES.length * specRowH;
            const cy = ryPos + specRowH / 2;
            return (
              <g>
                <line x1={0} y1={ryPos} x2={specW} y2={ryPos} stroke="#000000" strokeWidth={S} />
                {specCols.slice(1, -1).map((cx) => (
                  <line key={`sc-tot-${cx}`} x1={cx} y1={ryPos} x2={cx} y2={ryPos + specRowH} stroke="#000000" strokeWidth={T} />
                ))}
                <GostText x={45} y={cy} size={3.1} anchor="start" maxWidth={106} slant={SLANT}>ИТОГО по участку</GostText>
                <GostText x={158} y={cy} size={3.1} maxWidth={8.5} slant={SLANT}>29</GostText>
                <GostText x={179.5} y={cy} size={2.9} maxWidth={31} slant={SLANT}>S=65,18 м²</GostText>
                <GostText x={208} y={cy} size={2.9} maxWidth={22} slant={SLANT}>263,5 кВт</GostText>
              </g>
            );
          })()}
        </g>

        {/* ============================================================
            ОСНОВНАЯ НАДПИСЬ ФОРМА 1 (x=651, y=534) — БЕЗ ПОДПИСЕЙ И ДАТ
            ============================================================ */}
        <Form1TitleBlock
          x={651}
          y={534}
          designationSuffix="ПЦ"
          customDesignation={designation}
          titleLines={['Участок ремонта', 'трансмиссии Т-170']}
          scale="1 : 50"
          sheetNum="1"
          sheetCount="2"
          formatLabel="А1"
          developerName={T170_PROJECT.studentShort}
          reviewerName={T170_PROJECT.reviewerShort}
          groupLabel={`${T170_PROJECT.institution} гр. ${T170_PROJECT.group}`}
          slantDeg={SLANT}
        />
      </GostSheetFrame>
    </svg>
  );
};
