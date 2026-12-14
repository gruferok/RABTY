import React from 'react';
import {
  GOST_DIMENSIONS,
  GOST_STROKES,
  SHEET_PAPER_BLEED,
  formatDesignation,
} from '../drawings/gostConfig';
import { WORKSHOP_EQUIPMENT, WORKSHOP_SPEC_ROWS } from '../drawings/sheet1Data';
import { Form1TitleBlock, GostSheetFrame } from './GostFrame';
import { GostText } from './GostText';

export interface Sheet1WorkshopPlanProps {
  svgRef?: React.RefObject<SVGSVGElement | null>;
}

// 1 meter = 10mm on A1 (Scale 1:100)
const SCALE = 10;
const PLAN_OX = 148;
const PLAN_OY = 138;

const px = (m: number) => m * SCALE;

const InspectionPit: React.FC<{ x: number; y: number; w: number; h: number }> = ({
  x,
  y,
  w,
  h,
}) => {
  const X = px(x);
  const Y = px(y);
  const W = px(w);
  const H = px(h);
  const stepW = 14; // 1.4m stairs on each side
  const numSteps = 6;
  const stepDx = stepW / numSteps;

  return (
    <g>
      <rect
        x={X}
        y={Y}
        width={W}
        height={H}
        fill="#ffffff"
        stroke="#000000"
        strokeWidth={GOST_STROKES.medium}
      />
      <rect
        x={X + stepW}
        y={Y + 0.8}
        width={W - stepW * 2}
        height={H - 1.6}
        fill="none"
        stroke="#000000"
        strokeWidth={GOST_STROKES.thin}
      />
      {/* Left stairs */}
      {Array.from({ length: numSteps - 1 }, (_, i) => (
        <line
          key={`ls-${i}`}
          x1={X + (i + 1) * stepDx}
          y1={Y}
          x2={X + (i + 1) * stepDx}
          y2={Y + H}
          stroke="#000000"
          strokeWidth={GOST_STROKES.thin}
        />
      ))}
      {/* Right stairs */}
      {Array.from({ length: numSteps - 1 }, (_, i) => (
        <line
          key={`rs-${i}`}
          x1={X + W - (i + 1) * stepDx}
          y1={Y}
          x2={X + W - (i + 1) * stepDx}
          y2={Y + H}
          stroke="#000000"
          strokeWidth={GOST_STROKES.thin}
        />
      ))}
      {/* Close inner stair edge */}
      <line x1={X + stepW} y1={Y} x2={X + stepW} y2={Y + H} stroke="#000000" strokeWidth={GOST_STROKES.thin} />
      <line x1={X + W - stepW} y1={Y} x2={X + W - stepW} y2={Y + H} stroke="#000000" strokeWidth={GOST_STROKES.thin} />
    </g>
  );
};

const DimensionTick: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <line
    x1={x - 1.4}
    y1={y + 1.4}
    x2={x + 1.4}
    y2={y - 1.4}
    stroke="#000000"
    strokeWidth={GOST_STROKES.thin}
  />
);

export const Sheet1WorkshopPlan: React.FC<Sheet1WorkshopPlanProps> = ({ svgRef }) => {
  const { width, height } = GOST_DIMENSIONS.A1;
  const S = GOST_STROKES.thick;
  const M = GOST_STROKES.medium;
  const T = GOST_STROKES.thin;

  // Specification table geometry (right side, directly above Form 1 title block)
  const specX = 651;
  const specW = 185;
  const specBottom = 534;
  const specHeaderH = 9;
  const specRowH = 7.2;
  const specTotalH = specHeaderH + WORKSHOP_SPEC_ROWS.length * specRowH;
  const specY = specBottom - specTotalH; // 534 - 297 = 237

  // Columns: Поз(8), Обозначение(25), Наименование(93), Кол.(9), Габариты, мм(28), Примечание(22) = 185
  const specCols = [0, 8, 33, 126, 135, 163, 185];

  // Structural column centers in meters
  const colXs = [0.25, 6, 12, 18, 24, 30, 36, 41.75];
  const colYs = [0.45, 6, 18, 23.55];

  // Interior room walls (middle block y=7.6..16.8)
  const midTopY = 7.6;
  const midBotY = 16.8;
  const wallT = 0.25; // 0.25m interior partition wall thickness

  // Door helper (wall segment gap + 45-deg swing leaf)
  const renderDoorSwing = (
    x1: number,
    y1: number,
    dx: number,
    dy: number,
    key: string,
  ) => (
    <line
      key={key}
      x1={px(x1)}
      y1={px(y1)}
      x2={px(x1 + dx)}
      y2={px(y1 + dy)}
      stroke="#000000"
      strokeWidth={M}
    />
  );

  // Double wall segment helper
  const renderWallBar = (x: number, y: number, w: number, h: number, key: string) => (
    <rect
      key={key}
      x={px(x)}
      y={px(y)}
      width={px(w)}
      height={px(h)}
      fill="#ffffff"
      stroke="#000000"
      strokeWidth={M}
    />
  );

  // Window segment in outer wall (double line + thin center mullions)
  const renderOuterWallWithWindows = (
    xStart: number,
    xEnd: number,
    y: number,
    thickness: number,
    windowBays: [number, number][],
    prefix: string,
  ) => {
    const elements: React.ReactNode[] = [];
    let cursor = xStart;
    windowBays.forEach(([w0, w1], idx) => {
      if (w0 > cursor) {
        elements.push(
          renderWallBar(cursor, y, w0 - cursor, thickness, `${prefix}-solid-${idx}`),
        );
      }
      elements.push(
        <g key={`${prefix}-win-${idx}`}>
          <rect
            x={px(w0)}
            y={px(y)}
            width={px(w1 - w0)}
            height={px(thickness)}
            fill="#ffffff"
            stroke="#000000"
            strokeWidth={T}
          />
          <line
            x1={px(w0)}
            y1={px(y + thickness * 0.5)}
            x2={px(w1)}
            y2={px(y + thickness * 0.5)}
            stroke="#000000"
            strokeWidth={GOST_STROKES.hairline}
          />
        </g>,
      );
      cursor = w1;
    });
    if (cursor < xEnd) {
      elements.push(
        renderWallBar(cursor, y, xEnd - cursor, thickness, `${prefix}-solid-end`),
      );
    }
    return elements;
  };

  const viewW = width + SHEET_PAPER_BLEED * 2;
  const viewH = height + SHEET_PAPER_BLEED * 2;

  return (
    <svg
      ref={svgRef}
      id="svg-sheet-1"
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${viewW} ${viewH}`}
      width="100%"
      height="100%"
      shapeRendering="geometricPrecision"
      textRendering="geometricPrecision"
      style={{ backgroundColor: '#ffffff', display: 'block' }}
    >
      {/* Pure white A1 paper background with outer bleed margin */}
      <rect x={0} y={0} width={viewW} height={viewH} fill="#ffffff" />

      <g transform={`translate(${SHEET_PAPER_BLEED}, ${SHEET_PAPER_BLEED})`}>
        <GostSheetFrame
          format="A1"
          topLeftDesignation={formatDesignation('ПЦ')}
          showLeftMarginBoxes={true}
          showKompasWatermark={true}
        >
        {/* ============================================================
            WORKSHOP FLOOR PLAN (Scale 1:100, 42m x 24m = 420mm x 240mm)
            ============================================================ */}
        <g transform={`translate(${PLAN_OX}, ${PLAN_OY})`}>
          {/* Top outer wall (y = -0.35..0.05) with windows */}
          {renderOuterWallWithWindows(
            -0.35,
            42.35,
            -0.35,
            0.4,
            [
              [1.8, 4.6],
              [7.2, 10.6],
              [13.4, 16.8],
              [19.4, 22.8],
              [25.4, 28.8],
              [31.4, 34.8],
              [37.4, 40.8],
            ],
            'top-wall',
          )}

          {/* Bottom outer wall (y = 23.95..24.35) with windows */}
          {renderOuterWallWithWindows(
            -0.35,
            42.35,
            23.95,
            0.4,
            [
              [1.6, 4.6],
              [7.4, 10.6],
              [13.4, 16.6],
              [19.4, 22.6],
              [25.4, 28.6],
              [31.4, 34.6],
              [37.4, 40.6],
            ],
            'bot-wall',
          )}

          {/* Left outer wall segments (x = -0.35..0.05) with top & bottom gate portals */}
          {renderWallBar(-0.35, 0.05, 0.4, 1.0, 'lw-top')}
          {renderWallBar(-0.35, 4.9, 0.4, 14.2, 'lw-mid')}
          {renderWallBar(-0.35, 22.9, 0.4, 1.05, 'lw-bot')}

          {/* Left top gate flared wings */}
          <line x1={px(-0.35)} y1={px(1.05)} x2={px(-1.8)} y2={px(2.5)} stroke="#000000" strokeWidth={M} />
          <line x1={px(-0.35)} y1={px(4.9)} x2={px(-1.8)} y2={px(3.5)} stroke="#000000" strokeWidth={M} />

          {/* Left bottom gate flared wings */}
          <line x1={px(-0.35)} y1={px(19.1)} x2={px(-1.8)} y2={px(20.5)} stroke="#000000" strokeWidth={M} />
          <line x1={px(-0.35)} y1={px(22.9)} x2={px(-1.8)} y2={px(21.5)} stroke="#000000" strokeWidth={M} />

          {/* Right outer wall segments (x = 41.95..42.35) with top-right admin door & bottom-right 4000 gate */}
          {renderWallBar(41.95, 0.05, 0.4, 2.3, 'rw-top')}
          {renderDoorSwing(41.95, 2.35, 1.2, 1.1, 'door-admin-outer')}
          {renderWallBar(41.95, 3.8, 0.4, 15.3, 'rw-mid')}
          {renderWallBar(41.95, 22.9, 0.4, 1.05, 'rw-bot')}

          {/* Right bottom 4000 gate flared wings */}
          <line x1={px(42.35)} y1={px(19.1)} x2={px(44.2)} y2={px(20.6)} stroke="#000000" strokeWidth={M} />
          <line x1={px(42.35)} y1={px(22.9)} x2={px(44.2)} y2={px(21.4)} stroke="#000000" strokeWidth={M} />

          {/* Административное помещение (top-right corner: x=36.28..41.95, y=0.05..5.2, clear of col 36) */}
          {renderWallBar(36.28, 0.05, 0.25, 5.15, 'admin-left')}
          {renderWallBar(36.28, 5.0, 3.82, 0.25, 'admin-bot-l')}
          {renderWallBar(41.4, 5.0, 0.55, 0.25, 'admin-bot-r')}
          {renderDoorSwing(41.4, 5.1, -1.1, 1.1, 'door-admin-inner')}
          <GostText x={px(39.1)} y={px(2.0)} size={4.5} maxWidth={50}>Административное</GostText>
          <GostText x={px(39.1)} y={px(2.9)} size={4.5} maxWidth={50}>помещение</GostText>

          {/* Structural Columns (32 columns across 8x4 grid) */}
          {colXs.map((cx, xi) =>
            colYs.map((cy, yi) => (
              <rect
                key={`col-${xi}-${yi}`}
                x={px(cx - 0.22)}
                y={px(cy - 0.32)}
                width={px(0.44)}
                height={px(0.64)}
                fill="#ffffff"
                stroke="#000000"
                strokeWidth={M}
              />
            )),
          )}

          {/* Middle Block Rooms (y = 7.6..16.8) */}
          {/* Top horizontal wall with doorways into Rooms 1..5 */}
          {renderWallBar(0.05, midTopY, 2.3, wallT, 'mt-1')}
          {renderDoorSwing(2.35, midTopY + 0.12, 1.3, -1.2, 'door-r1-t')}
          {renderWallBar(4.0, midTopY, 3.0, wallT, 'mt-2')}
          {renderDoorSwing(7.0, midTopY + 0.12, 1.3, -1.2, 'door-r2-t')}
          {renderWallBar(8.7, midTopY, 4.7, wallT, 'mt-3')}
          {renderDoorSwing(13.4, midTopY + 0.12, 1.3, -1.2, 'door-r3-t')}
          {renderWallBar(15.1, midTopY, 5.6, wallT, 'mt-4')}
          {renderDoorSwing(20.7, midTopY + 0.12, 1.3, -1.2, 'door-r4-t')}
          {renderWallBar(22.4, midTopY, 2.5, wallT, 'mt-5')}
          {renderDoorSwing(24.9, midTopY + 0.12, 1.2, -1.1, 'door-r5-t')}
          {renderWallBar(26.5, midTopY, 2.1, wallT, 'mt-6')}

          {/* Bottom horizontal wall with doorways out of Rooms 1..5 */}
          {renderWallBar(0.05, midBotY, 2.3, wallT, 'mb-1')}
          {renderDoorSwing(2.35, midBotY + 0.12, 1.3, 1.2, 'door-r1-b')}
          {renderWallBar(4.0, midBotY, 3.0, wallT, 'mb-2')}
          {renderDoorSwing(7.0, midBotY + 0.12, 1.3, 1.2, 'door-r2-b')}
          {renderWallBar(8.7, midBotY, 4.7, wallT, 'mb-3')}
          {renderDoorSwing(13.4, midBotY + 0.12, 1.3, 1.2, 'door-r3-b')}
          {renderWallBar(15.1, midBotY, 5.6, wallT, 'mb-4')}
          {renderDoorSwing(20.7, midBotY + 0.12, 1.3, 1.2, 'door-r4-b')}
          {renderWallBar(22.4, midBotY, 6.2, wallT, 'mb-5')}

          {/* Vertical divider walls between Rooms 1, 2, 3, 4 (Склад), 5 (Бытовое помещение) */}
          {renderWallBar(4.8, midTopY + wallT, wallT, midBotY - midTopY - wallT, 'vwall-1-2')}
          {renderWallBar(11.1, midTopY + wallT, wallT, midBotY - midTopY - wallT, 'vwall-2-3')}
          {renderWallBar(20.1, midTopY + wallT, wallT, midBotY - midTopY - wallT, 'vwall-3-4')}
          {renderWallBar(23.7, midTopY + wallT, wallT, midBotY - midTopY - wallT, 'vwall-4-5')}
          {renderWallBar(28.35, midTopY, wallT, midBotY - midTopY + wallT, 'vwall-5-open')}

          {/* Room Labels */}
          <GostText x={px(21.9)} y={px(12.2)} size={5.0} maxWidth={32}>Склад</GostText>
          <GostText x={px(26.0)} y={px(11.6)} size={4.5} maxWidth={42}>Бытовое</GostText>
          <GostText x={px(26.0)} y={px(12.6)} size={4.5} maxWidth={42}>помещение</GostText>

          {/* Bottom-bay stub partition wall between Текущий ремонт and ТО (right of col 18) */}
          {renderWallBar(18.85, 21.1, 0.25, 2.85, 'bot-stub-wall')}

          {/* 3 Inspection Pits (Осмотровые канавы) */}
          <InspectionPit x={13.0} y={3.1} w={10.2} h={0.95} />
          <InspectionPit x={4.8} y={19.8} w={9.8} h={0.95} />
          <InspectionPit x={25.8} y={19.8} w={10.5} h={0.95} />

          {/* Dashed Zone Boundaries */}
          {/* Зона диагностики */}
          <polyline
            points={`${px(8.2)},${px(0.2)} ${px(8.2)},${px(2.45)} ${px(27.2)},${px(2.45)} ${px(27.2)},${px(0.2)}`}
            fill="none"
            stroke="#000000"
            strokeWidth={T}
            strokeDasharray="3.5,1.2,0.5,1.2"
          />
          <GostText x={px(17.8)} y={px(1.8)} size={4.5}>Зона диагностики</GostText>

          {/* Зона текущего ремонта */}
          <polyline
            points={`${px(3.6)},${px(23.9)} ${px(3.6)},${px(21.65)} ${px(16.6)},${px(21.65)} ${px(16.6)},${px(23.9)}`}
            fill="none"
            stroke="#000000"
            strokeWidth={T}
            strokeDasharray="3.5,1.2,0.5,1.2"
          />
          <GostText x={px(10.0)} y={px(22.2)} size={4.2} maxWidth={120}>Зона текущего ремонта</GostText>

          {/* Зона технического обслуживания */}
          <polyline
            points={`${px(24.5)},${px(23.9)} ${px(24.5)},${px(21.1)} ${px(40.2)},${px(21.1)} ${px(40.2)},${px(23.9)}`}
            fill="none"
            stroke="#000000"
            strokeWidth={T}
            strokeDasharray="3.5,1.2,0.5,1.2"
          />
          <GostText x={px(32.5)} y={px(21.7)} size={4.2} maxWidth={145}>Зона технического обслуживания</GostText>

          {/* Equipment Boxes and Callout Labels */}
          {WORKSHOP_EQUIPMENT.map((eq) => {
            const cx = px(eq.x);
            const cy = px(eq.y);
            const ew = px(eq.w);
            const eh = px(eq.h);

            if (eq.leader) {
              const ax = px(eq.leader.anchorX ?? eq.x);
              const ay = px(eq.leader.anchorY ?? eq.y);
              const sx = px(eq.leader.shelfX);
              const sy = px(eq.leader.shelfY);
              const shelfDir = eq.leader.align === 'left' ? -4.5 : 4.5;

              return (
                <g key={eq.id}>
                  {eq.isDot ? (
                    <circle cx={cx} cy={cy} r={0.7} fill="#000000" />
                  ) : (
                    <g>
                      <rect
                        x={cx - ew / 2}
                        y={cy - eh / 2}
                        width={ew}
                        height={eh}
                        fill="#ffffff"
                        stroke="#000000"
                        strokeWidth={M}
                      />
                      {eq.id === 'eq-17' && (
                        <rect
                          x={cx - ew / 2 + 0.5}
                          y={cy - eh / 2 + 0.7}
                          width={ew * 0.45}
                          height={eh - 1.4}
                          fill="none"
                          stroke="#000000"
                          strokeWidth={T}
                        />
                      )}
                    </g>
                  )}
                  <line x1={ax} y1={ay} x2={sx} y2={sy} stroke="#000000" strokeWidth={T} />
                  {eq.leader.extraAnchor && (
                    <line
                      x1={px(eq.leader.extraAnchor.x)}
                      y1={px(eq.leader.extraAnchor.y)}
                      x2={sx}
                      y2={sy}
                      stroke="#000000"
                      strokeWidth={T}
                    />
                  )}
                  <line x1={sx} y1={sy} x2={sx + shelfDir} y2={sy} stroke="#000000" strokeWidth={T} />
                  <circle cx={ax} cy={ay} r={0.38} fill="#000000" />
                  <GostText
                    x={sx + shelfDir * 0.5}
                    y={sy - 2.2}
                    size={3.5}
                  >
                    {eq.label}
                  </GostText>
                </g>
              );
            }

            const boxTextSize = Math.min(3.5, Math.max(2.6, eh * 0.68));
            const boxMaxW = Math.max(ew - 1.2, 3.8);

            return (
              <g key={eq.id}>
                <rect
                  x={cx - ew / 2}
                  y={cy - eh / 2}
                  width={ew}
                  height={eh}
                  fill="#ffffff"
                  stroke="#000000"
                  strokeWidth={M}
                />
                {eq.label && (
                  <GostText x={cx} y={cy} size={boxTextSize} maxWidth={boxMaxW}>
                    {eq.label}
                  </GostText>
                )}
              </g>
            );
          })}

          {/* ============================================================
              GOST DIMENSION CHAINS (Left, Bottom, Right Gate)
              ============================================================ */}
          {/* Left vertical dimension chain (extension lines pass through column centers) */}
          <g>
            <line x1={px(-4.7)} y1={px(0.45)} x2={px(0.25)} y2={px(0.45)} stroke="#000000" strokeWidth={T} />
            <line x1={px(-3.2)} y1={px(6)} x2={px(0.25)} y2={px(6)} stroke="#000000" strokeWidth={T} />
            <line x1={px(-3.2)} y1={px(18)} x2={px(0.25)} y2={px(18)} stroke="#000000" strokeWidth={T} />
            <line x1={px(-4.7)} y1={px(23.55)} x2={px(0.25)} y2={px(23.55)} stroke="#000000" strokeWidth={T} />

            {/* Inner dimension line (x = -2.6m): 6000, 12000, 6000 */}
            <line x1={px(-2.6)} y1={px(0.05)} x2={px(-2.6)} y2={px(23.95)} stroke="#000000" strokeWidth={T} />
            {[0.45, 6, 18, 23.55].map((vy) => (
              <DimensionTick key={`lt-${vy}`} x={px(-2.6)} y={px(vy)} />
            ))}
            <GostText x={px(-3.25)} y={px(3.2)} size={5.2} rotate={-90}>6000</GostText>
            <GostText x={px(-3.25)} y={px(12)} size={5.2} rotate={-90}>12000</GostText>
            <GostText x={px(-3.25)} y={px(20.8)} size={5.2} rotate={-90}>6000</GostText>

            {/* Outer overall dimension line (x = -4.1m): 24000 */}
            <line x1={px(-4.1)} y1={px(0.05)} x2={px(-4.1)} y2={px(23.95)} stroke="#000000" strokeWidth={T} />
            <DimensionTick x={px(-4.1)} y={px(0.45)} />
            <DimensionTick x={px(-4.1)} y={px(23.55)} />
            <GostText x={px(-4.75)} y={px(12)} size={5.5} rotate={-90}>24000</GostText>
          </g>

          {/* Bottom horizontal dimension chain (7 x 6000 + 42000 aligned on structural columns) */}
          <g>
            {[0.25, 6, 12, 18, 24, 30, 36, 41.75].map((vx) => (
              <line
                key={`bext-${vx}`}
                x1={px(vx)}
                y1={px(23.55)}
                x2={px(vx)}
                y2={px(vx === 0.25 || vx === 41.75 ? 27.6 : 26.1)}
                stroke="#000000"
                strokeWidth={T}
              />
            ))}

            {/* Inner 7x6000 line (y = 25.5m) */}
            <line x1={px(-0.15)} y1={px(25.5)} x2={px(42.15)} y2={px(25.5)} stroke="#000000" strokeWidth={T} />
            {[0.25, 6, 12, 18, 24, 30, 36, 41.75].map((vx) => (
              <DimensionTick key={`bt-${vx}`} x={px(vx)} y={px(25.5)} />
            ))}
            {[3.12, 9, 15, 21, 27, 33, 38.88].map((midX, idx) => (
              <GostText key={`b6k-${idx}`} x={px(midX)} y={px(24.8)} size={5.2}>6000</GostText>
            ))}

            {/* Outer 42000 line (y = 27.0m) */}
            <line x1={px(-0.15)} y1={px(27.0)} x2={px(42.15)} y2={px(27.0)} stroke="#000000" strokeWidth={T} />
            <DimensionTick x={px(0.25)} y={px(27.0)} />
            <DimensionTick x={px(41.75)} y={px(27.0)} />
            <GostText x={px(21)} y={px(26.3)} size={5.5}>42000</GostText>
          </g>

          {/* Right gate vertical dimension: 4000 with GOST filled arrowheads per photos 897 & 499 */}
          <g>
            <line x1={px(42.35)} y1={px(19.1)} x2={px(45.9)} y2={px(19.1)} stroke="#000000" strokeWidth={T} />
            <line x1={px(42.35)} y1={px(22.9)} x2={px(45.9)} y2={px(22.9)} stroke="#000000" strokeWidth={T} />
            <line x1={px(45.3)} y1={px(19.1)} x2={px(45.3)} y2={px(22.9)} stroke="#000000" strokeWidth={T} />
            <polygon
              points={`${px(45.3)},${px(19.1)} ${px(45.3) - 0.75},${px(19.1) + 2.8} ${px(45.3) + 0.75},${px(19.1) + 2.8}`}
              fill="#000000"
            />
            <polygon
              points={`${px(45.3)},${px(22.9)} ${px(45.3) - 0.75},${px(22.9) - 2.8} ${px(45.3) + 0.75},${px(22.9) - 2.8}`}
              fill="#000000"
            />
            <GostText x={px(44.5)} y={px(21.0)} size={5.2} rotate={-90}>4000</GostText>
          </g>
        </g>

        {/* ============================================================
            EQUIPMENT SPECIFICATION TABLE (40 items above title block)
            ============================================================ */}
        <g transform={`translate(${specX}, ${specY})`}>
          <rect
            x={0}
            y={0}
            width={specW}
            height={specTotalH}
            fill="#ffffff"
            stroke="#000000"
            strokeWidth={S}
          />

          {/* Vertical column dividers */}
          {specCols.slice(1, -1).map((cx) => (
            <line
              key={`sc-${cx}`}
              x1={cx}
              y1={0}
              x2={cx}
              y2={specTotalH}
              stroke="#000000"
              strokeWidth={S}
            />
          ))}

          {/* Header bottom thick line */}
          <line x1={0} y1={specHeaderH} x2={specW} y2={specHeaderH} stroke="#000000" strokeWidth={S} />

          {/* Header labels */}
          <GostText x={4} y={4.5} size={3.6} maxWidth={7}>Поз</GostText>
          <GostText x={20.5} y={4.5} size={3.6} maxWidth={23}>Обозначение</GostText>
          <GostText x={79.5} y={4.5} size={3.8} maxWidth={89}>Наименование</GostText>
          <GostText x={130.5} y={4.5} size={3.4} maxWidth={8}>Кол.</GostText>
          <GostText x={149} y={4.5} size={3.5} maxWidth={26}>Габариты, мм</GostText>
          <GostText x={174} y={4.5} size={3.4} maxWidth={20}>Примечание</GostText>

          {/* 40 Data rows */}
          {WORKSHOP_SPEC_ROWS.map((row, i) => {
            const ry = specHeaderH + i * specRowH;
            const cy = ry + specRowH / 2;
            return (
              <g key={row.pos}>
                {i > 0 && (
                  <line
                    x1={0}
                    y1={ry}
                    x2={specW}
                    y2={ry}
                    stroke="#000000"
                    strokeWidth={T}
                  />
                )}
                <GostText x={4} y={cy} size={4.2} maxWidth={6.5}>{row.pos}</GostText>
                {row.code && <GostText x={20.5} y={cy} size={4.2} maxWidth={22}>{row.code}</GostText>}
                <GostText x={79.5} y={cy} size={4.1} maxWidth={83} anchor="middle">{row.name}</GostText>
                {row.qty && <GostText x={130.5} y={cy} size={4.2} maxWidth={7.5}>{row.qty}</GostText>}
                {row.dims && <GostText x={149} y={cy} size={4.2} maxWidth={23}>{row.dims}</GostText>}
                {row.note && <GostText x={174} y={cy} size={4.0} maxWidth={18.5}>{row.note}</GostText>}
              </g>
            );
          })}
        </g>

        {/* ============================================================
            MAIN TITLE BLOCK (Form 1: КП 23.02.04.163-2026 ПЦ)
            ============================================================ */}
        <Form1TitleBlock
          x={651}
          y={534}
          designationSuffix="ПЦ"
          titleLines={['План цеха']}
          scale="1:100"
          sheetNum=""
          sheetCount="1"
          formatLabel="А1"
        />
        </GostSheetFrame>
      </g>
    </svg>
  );
};
