import React from 'react';
import {
  GOST_DIMENSIONS,
  GOST_STROKES,
  SHEET_PAPER_BLEED,
} from '../drawings/gostConfig';
import { T170_EQUIPMENT, T170_PROJECT } from '../works/t170/t170Data';
import { Form1TitleBlock, GostSheetFrame } from './GostFrame';
import { GostText } from './GostText';

export interface Sheet3T170A1Props {
  svgRef?: React.Ref<SVGSVGElement>;
}

export const Sheet3T170A1: React.FC<Sheet3T170A1Props> = ({ svgRef }) => {
  const { width: sheetW, height: sheetH } = GOST_DIMENSIONS.A1;
  const viewW = sheetW + SHEET_PAPER_BLEED * 2;
  const viewH = sheetH + SHEET_PAPER_BLEED * 2;

  const S = GOST_STROKES.thick;
  const M = GOST_STROKES.medium;
  const T = GOST_STROKES.thin;
  const H = GOST_STROKES.hairline;

  const designation = 'КР 23.02.04.170-2026 ПЧ';

  // Left half: Workshop Floor Plan (24m x 12m at 1:100? At 1:100, 24m = 240mm, 12m = 120mm -> fits nicely at 1:50 = 480x240mm!)
  // Let's use Scale 1:50 (1m = 20mm) for the 24m x 12m workshop -> 480mm x 240mm!
  // Positioned at planX = 48mm, planY = 48mm -> spans x=48..528, y=48..288.
  const planScale = 20; // 1m = 20mm (M 1:50)
  const planX = 48;
  const planY = 52;
  const planW = 24 * planScale; // 480mm
  const planH = 12 * planScale; // 240mm

  // Equipment spec table below floor plan: x=25..530, y=322..575
  const specX = 28;
  const specY = 324;
  const specColW = [14, 150, 48, 18, 42, 40, 28]; // total 340mm
  const specTotalW = specColW.reduce((a, b) => a + b, 0);
  const specRowH = 11.5;

  // Right zone: Repair drawing of support roller (50-21-147СП) at M 1:1 (1mm = 1mm -> 166mm wide x 246mm tall!)
  // Centered around rx=688, ry=198 -> x=605..771, y=75..321 — cleanly above title block (y=534..589)!
  const rx = 688;
  const ry = 198;
  const halfW = 83; // 166mm / 2
  const halfGroove = 49; // 98mm / 2
  const rFlange = 123; // Ø246
  const rTread = 105; // Ø210
  const rBore = 65; // Ø130
  const rInner = 43; // Ø86
  const boreDepth = 46;
  const xL = rx - halfW;
  const xR = rx + halfW;
  const xGL = rx - halfGroove;
  const xGR = rx + halfGroove;

  return (
    <svg
      ref={svgRef}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${viewW} ${viewH}`}
      width="100%"
      height="100%"
      className="block bg-white"
    >
      <defs>
        <pattern id="gost-hatch-45" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="4" stroke="#000000" strokeWidth={0.22} />
        </pattern>
        <marker id="gost-arrow" viewBox="0 0 10 6" refX="9" refY="3" markerWidth="4.5" markerHeight="3" orient="auto-start-reverse">
          <path d="M 0 0.6 L 10 3 L 0 5.4 z" fill="#000000" />
        </marker>
      </defs>

      <rect x={0} y={0} width={viewW} height={viewH} fill="#ffffff" />

      <GostSheetFrame
        format="A1"
        offsetX={SHEET_PAPER_BLEED}
        offsetY={SHEET_PAPER_BLEED}
        topLeftDesignation={designation}
        showLeftMarginBoxes={true}
        showKompasWatermark={false}
      >
        {/* Sheet Section Header 1: Floor Plan */}
        <GostText x={planX + planW / 2} y={24} size={6.0} maxWidth={260}>
          План участка по ремонту узлов трансмиссии трактора Т-170 (М 1:50)
        </GostText>

        {/* Grid axes 1..5 (every 6m) and А, Б */}
        {[0, 6, 12, 18, 24].map((mx, idx) => {
          const ax = planX + mx * planScale;
          return (
            <g key={`vx-${mx}`}>
              <line
                x1={ax}
                y1={planY - 12}
                x2={ax}
                y2={planY + planH + 10}
                stroke="#000000"
                strokeWidth={H}
                strokeDasharray="6 2 1 2"
              />
              <circle cx={ax} cy={planY - 17} r={4.8} fill="#ffffff" stroke="#000000" strokeWidth={T} />
              <GostText x={ax} y={planY - 17} size={4.2}>{String(idx + 1)}</GostText>
            </g>
          );
        })}

        {[
          { label: 'Б', my: 0 },
          { label: 'А', my: 12 },
        ].map((ay) => {
          const yPos = planY + ay.my * planScale;
          return (
            <g key={`hy-${ay.label}`}>
              <line
                x1={planX - 12}
                y1={yPos}
                x2={planX + planW + 8}
                y2={yPos}
                stroke="#000000"
                strokeWidth={H}
                strokeDasharray="6 2 1 2"
              />
              <circle cx={planX - 17} cy={yPos} r={4.8} fill="#ffffff" stroke="#000000" strokeWidth={T} />
              <GostText x={planX - 17} y={yPos} size={4.2}>{ay.label}</GostText>
            </g>
          );
        })}

        {/* Outer Walls 24x12m */}
        <rect x={planX} y={planY} width={planW} height={planH} fill="none" stroke="#000000" strokeWidth={1.1} />

        {/* Columns */}
        {[0, 6, 12, 18, 24].flatMap((mx) =>
          [0, 12].map((my) => (
            <rect
              key={`col-${mx}-${my}`}
              x={planX + mx * planScale - 2.2}
              y={planY + my * planScale - 2.2}
              width={4.4}
              height={4.4}
              fill="#000000"
            />
          )),
        )}

        {/* Internal Partitions */}
        <line x1={planX + 4.3 * planScale} y1={planY} x2={planX + 4.3 * planScale} y2={planY + 5.6 * planScale} stroke="#000000" strokeWidth={S} />
        <line x1={planX} y1={planY + 5.6 * planScale} x2={planX + 4.3 * planScale} y2={planY + 5.6 * planScale} stroke="#000000" strokeWidth={S} />
        <line x1={planX + 2.0 * planScale} y1={planY + 5.6 * planScale} x2={planX + 3.2 * planScale} y2={planY + 5.6 * planScale} stroke="#ffffff" strokeWidth={1.4} />

        <line x1={planX + 18.8 * planScale} y1={planY} x2={planX + 18.8 * planScale} y2={planY + 5.6 * planScale} stroke="#000000" strokeWidth={S} />
        <line x1={planX + 18.8 * planScale} y1={planY + 5.6 * planScale} x2={planX + planW} y2={planY + 5.6 * planScale} stroke="#000000" strokeWidth={S} />
        <line x1={planX + 20.5 * planScale} y1={planY + 5.6 * planScale} x2={planX + 21.8 * planScale} y2={planY + 5.6 * planScale} stroke="#ffffff" strokeWidth={1.4} />

        {/* Entrance Gate */}
        <line x1={planX} y1={planY + 6.0 * planScale} x2={planX} y2={planY + 8.0 * planScale} stroke="#ffffff" strokeWidth={1.8} />
        <line x1={planX - 2.5} y1={planY + 6.0 * planScale} x2={planX + 2.5} y2={planY + 6.0 * planScale} stroke="#000000" strokeWidth={S} />
        <line x1={planX - 2.5} y1={planY + 8.0 * planScale} x2={planX + 2.5} y2={planY + 8.0 * planScale} stroke="#000000" strokeWidth={S} />

        {/* Transport aisle & Crane bridge */}
        <line x1={planX} y1={planY + 5.9 * planScale} x2={planX + planW} y2={planY + 5.9 * planScale} stroke="#000000" strokeWidth={T} strokeDasharray="3 2" />
        <line x1={planX} y1={planY + 8.0 * planScale} x2={planX + planW} y2={planY + 8.0 * planScale} stroke="#000000" strokeWidth={T} strokeDasharray="3 2" />
        <GostText x={planX + 12 * planScale} y={planY + 6.95 * planScale} size={4.2} maxWidth={200}>
          Проезд 2,1 м · Кран-балка Q=2,0 т (поз. 18)
        </GostText>

        <line x1={planX + 11.4 * planScale} y1={planY + 2} x2={planX + 11.4 * planScale} y2={planY + planH - 2} stroke="#000000" strokeWidth={M} strokeDasharray="5 2" />
        <line x1={planX + 12.6 * planScale} y1={planY + 2} x2={planX + 12.6 * planScale} y2={planY + planH - 2} stroke="#000000" strokeWidth={M} strokeDasharray="5 2" />

        {/* Equipment Boxes */}
        {T170_EQUIPMENT.filter((e) => e.planW > 0 && e.planH > 0).map((eq) => {
          const cx = planX + eq.planX * planScale;
          const cy = planY + eq.planY * planScale;
          const w = eq.planW * planScale;
          const h = eq.planH * planScale;
          return (
            <g key={`plan-eq-${eq.pos}`}>
              <rect
                x={cx - w / 2}
                y={cy - h / 2}
                width={w}
                height={h}
                fill="#ffffff"
                stroke="#000000"
                strokeWidth={M}
              />
              <GostText x={cx} y={cy} size={4.4}>{String(eq.pos)}</GostText>
            </g>
          );
        })}

        {/* Overall dimensions 24000 and 12000 */}
        <line x1={planX} y1={planY + planH} x2={planX} y2={planY + planH + 14} stroke="#000000" strokeWidth={T} />
        <line x1={planX + planW} y1={planY + planH} x2={planX + planW} y2={planY + planH + 14} stroke="#000000" strokeWidth={T} />
        <line x1={planX} y1={planY + planH + 11} x2={planX + planW} y2={planY + planH + 11} stroke="#000000" strokeWidth={T} markerStart="url(#gost-arrow)" markerEnd="url(#gost-arrow)" />
        <GostText x={planX + planW / 2} y={planY + planH + 8.5} size={4.6}>24 000</GostText>

        <line x1={planX + planW} y1={planY} x2={planX + planW + 14} y2={planY} stroke="#000000" strokeWidth={T} />
        <line x1={planX + planW} y1={planY + planH} x2={planX + planW + 14} y2={planY + planH} stroke="#000000" strokeWidth={T} />
        <line x1={planX + planW + 11} y1={planY} x2={planX + planW + 11} y2={planY + planH} stroke="#000000" strokeWidth={T} markerStart="url(#gost-arrow)" markerEnd="url(#gost-arrow)" />
        <GostText x={planX + planW + 8} y={planY + planH / 2} size={4.6} rotate={-90}>12 000</GostText>

        {/* Equipment Specification Table (bottom-left) */}
        <g transform={`translate(${specX}, ${specY})`}>
          <GostText x={specTotalW / 2} y={-4} size={4.4}>Ведомость оборудования участка</GostText>
          <rect x={0} y={0} width={specTotalW} height={specRowH * (T170_EQUIPMENT.length + 1)} fill="#ffffff" stroke="#000000" strokeWidth={S} />
          {/* Header row */}
          <line x1={0} y1={specRowH} x2={specTotalW} y2={specRowH} stroke="#000000" strokeWidth={S} />
          {(() => {
            let acc = 0;
            const headers = ['Поз.', 'Наименование', 'Модель', 'Кол.', 'Габариты', 'S, м²', 'кВт'];
            return headers.map((hdr, i) => {
              const cx = acc + specColW[i] / 2;
              const lineX = acc;
              acc += specColW[i];
              return (
                <g key={`sh-${i}`}>
                  {i > 0 && (
                    <line
                      x1={lineX}
                      y1={0}
                      x2={lineX}
                      y2={specRowH * (T170_EQUIPMENT.length + 1)}
                      stroke="#000000"
                      strokeWidth={T}
                    />
                  )}
                  <GostText x={cx} y={specRowH / 2} size={3.1} maxWidth={specColW[i] - 2}>
                    {hdr}
                  </GostText>
                </g>
              );
            });
          })()}

          {T170_EQUIPMENT.map((eq, rowIdx) => {
            const ryPos = specRowH * (rowIdx + 1);
            const vals = [
              String(eq.pos),
              eq.name,
              eq.model,
              String(eq.qty),
              eq.dimsMm,
              eq.totalAreaM2.toFixed(2),
              (eq.powerKw * eq.qty).toFixed(1),
            ];
            let acc = 0;
            return (
              <g key={`sr-${eq.pos}`}>
                {rowIdx > 0 && (
                  <line x1={0} y1={ryPos} x2={specTotalW} y2={ryPos} stroke="#000000" strokeWidth={T} />
                )}
                {vals.map((v, cIdx) => {
                  const colW = specColW[cIdx];
                  const isLeft = cIdx === 1 || cIdx === 2;
                  const xText = isLeft ? acc + 2 : acc + colW / 2;
                  acc += colW;
                  return (
                    <GostText
                      key={`sc-${cIdx}`}
                      x={xText}
                      y={ryPos + specRowH / 2}
                      size={2.8}
                      anchor={isLeft ? 'start' : 'middle'}
                      maxWidth={colW - 3}
                    >
                      {v}
                    </GostText>
                  );
                })}
              </g>
            );
          })}
        </g>

        {/* RIGHT ZONE: Repair Drawing of Support Roller 50-21-147СП (M 1:1) */}
        <GostText x={rx} y={24} size={5.4} maxWidth={230}>
          Опорный каток гусеничного движителя 50-21-147СП (М 1:1)
        </GostText>
        <GostText x={rx} y={33} size={3.6} maxWidth={230}>
          Ремонтный чертёж (Сталь 45Л ГОСТ 977-88)
        </GostText>

        {/* Axes */}
        <line x1={xL - 25} y1={ry} x2={xR + 25} y2={ry} stroke="#000000" strokeWidth={H} strokeDasharray="10 2 1.5 2" />
        <line x1={rx} y1={ry - rFlange - 12} x2={rx} y2={ry + rFlange + 12} stroke="#000000" strokeWidth={H} strokeDasharray="8 2 1.5 2" />

        {/* Upper section (разрез) */}
        <path
          d={`
            M ${xL} ${ry - rBore}
            L ${xL} ${ry - rFlange}
            L ${xGL - 4} ${ry - rFlange}
            L ${xGL} ${ry - rTread}
            L ${xGR} ${ry - rTread}
            L ${xGR + 4} ${ry - rFlange}
            L ${xR} ${ry - rFlange}
            L ${xR} ${ry - rBore}
            L ${xR - boreDepth} ${ry - rBore}
            L ${xR - boreDepth} ${ry - rInner}
            L ${xL + boreDepth} ${ry - rInner}
            L ${xL + boreDepth} ${ry - rBore}
            Z
          `}
          fill="url(#gost-hatch-45)"
          stroke="#000000"
          strokeWidth={S}
          strokeLinejoin="round"
        />

        {/* M12 holes */}
        <rect x={xL} y={ry - rBore - 16} width={16} height={7} fill="#ffffff" stroke="#000000" strokeWidth={T} />
        <rect x={xR - 16} y={ry - rBore - 16} width={16} height={7} fill="#ffffff" stroke="#000000" strokeWidth={T} />

        {/* Lower external view (вид) */}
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

        {/* Dimensions on roller */}
        {/* Ø210h11 */}
        <line x1={xGL} y1={ry - rTread} x2={xL - 18} y2={ry - rTread} stroke="#000000" strokeWidth={T} />
        <line x1={xGL} y1={ry + rTread} x2={xL - 18} y2={ry + rTread} stroke="#000000" strokeWidth={T} />
        <line x1={xL - 14} y1={ry - rTread} x2={xL - 14} y2={ry + rTread} stroke="#000000" strokeWidth={T} markerStart="url(#gost-arrow)" markerEnd="url(#gost-arrow)" />
        <GostText x={xL - 17} y={ry - 16} size={4.2} rotate={-90}>Ø210h11</GostText>

        {/* Ø130H7 */}
        <line x1={xR} y1={ry - rBore} x2={xR + 18} y2={ry - rBore} stroke="#000000" strokeWidth={T} />
        <line x1={xR} y1={ry + rBore} x2={xR + 18} y2={ry + rBore} stroke="#000000" strokeWidth={T} />
        <line x1={xR + 14} y1={ry - rBore} x2={xR + 14} y2={ry + rBore} stroke="#000000" strokeWidth={T} markerStart="url(#gost-arrow)" markerEnd="url(#gost-arrow)" />
        <GostText x={xR + 11} y={ry - 16} size={4.2} rotate={-90}>Ø130H7</GostText>

        {/* 98 +0.87 */}
        <line x1={xGL} y1={ry + rTread} x2={xGL} y2={ry + rFlange + 16} stroke="#000000" strokeWidth={T} />
        <line x1={xGR} y1={ry + rTread} x2={xGR} y2={ry + rFlange + 16} stroke="#000000" strokeWidth={T} />
        <line x1={xGL} y1={ry + rFlange + 12} x2={xGR} y2={ry + rFlange + 12} stroke="#000000" strokeWidth={T} markerStart="url(#gost-arrow)" markerEnd="url(#gost-arrow)" />
        <GostText x={rx - 3} y={ry + rFlange + 9} size={4.0}>98</GostText>
        <GostText x={rx + 4.5} y={ry + rFlange + 7.2} size={2.6}>+0,87</GostText>

        {/* 166 */}
        <line x1={xL} y1={ry + rFlange} x2={xL} y2={ry + rFlange + 28} stroke="#000000" strokeWidth={T} />
        <line x1={xR} y1={ry + rFlange} x2={xR} y2={ry + rFlange + 28} stroke="#000000" strokeWidth={T} />
        <line x1={xL} y1={ry + rFlange + 24} x2={xR} y2={ry + rFlange + 24} stroke="#000000" strokeWidth={T} markerStart="url(#gost-arrow)" markerEnd="url(#gost-arrow)" />
        <GostText x={rx} y={ry + rFlange + 21} size={4.2}>166</GostText>

        {/* Technical Requirements above Title Block */}
        <g transform="translate(565, 392)">
          <GostText x={0} y={0} size={4.0} anchor="start" maxWidth={250}>
            Технические требования по восстановлению катка:
          </GostText>
          <GostText x={0} y={8} size={3.2} anchor="start" maxWidth={260}>
            1. Поверхность катания Ø210h11 и реборды наплавить проволокой Нп-30ХГСА под флюсом АН-348А.
          </GostText>
          <GostText x={0} y={15} size={3.2} anchor="start" maxWidth={260}>
            2. После токарной обработки поверхность катания закалить ТВЧ до твёрдости 45...52 HRC.
          </GostText>
          <GostText x={0} y={22} size={3.2} anchor="start" maxWidth={260}>
            3. Биение поверхности катания относительно оси отверстий Ø130H7 не более 0,15 мм.
          </GostText>
          <GostText x={0} y={29} size={3.2} anchor="start" maxWidth={260}>
            4. Неуказанные предельные отклонения размеров по H14, h14, ±IT14/2.
          </GostText>
          <GostText x={0} y={40} size={3.6} anchor="start" maxWidth={260}>
            {`Исходные данные: Nг = ${T170_PROJECT.annualProgram} компл.; tуд = ${T170_PROJECT.unitLabor} чел.-ч; Tг = 35 000 чел.-ч; Sуч = 288 м²`}
          </GostText>
        </g>

        {/* GOST 2.104-2006 Form 1 Title Block (bottom-right: x=651, y=534) */}
        <Form1TitleBlock
          x={651}
          y={534}
          designationSuffix="ПЦ"
          customDesignation={designation}
          titleLines={['Участок ремонта', 'трансмиссии Т-170']}
          scale="1:50; 1:1"
          sheetNum="1"
          sheetCount="1"
          formatLabel="А1"
        />
      </GostSheetFrame>
    </svg>
  );
};
