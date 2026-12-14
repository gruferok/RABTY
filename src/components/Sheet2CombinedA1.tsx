import React from 'react';
import { GOST_DIMENSIONS, SHEET_PAPER_BLEED, formatDesignation } from '../drawings/gostConfig';
import { CHEM_ROWS_SHEET_2, CHEM_ROWS_SHEET_3 } from '../drawings/sheet2Data';
import { ChemTable } from './ChemTable';
import { Form1TitleBlock, Form2TitleBlock, Form2aTitleBlock, GostSheetFrame } from './GostFrame';
import { TractorK701Vector } from './TractorK701Vector';

export interface Sheet2CombinedA1Props {
  svgRef?: React.RefObject<SVGSVGElement | null>;
}

/**
 * Лист 2 (А1 841 x 594 мм), содержащий 4 листа формата А3 в сетке 2x2:
 * - Верхний левый: Трактор К-701 (КП 23.02.04.163-2026 КЭ, верхний штамп исправлен с 1378 на 163)
 * - Верхний правый: Химотологическая карта Трактора К-701, Лист 3 (поз. 1..4, 24 строки, Форма 2 185x40)
 * - Нижний левый: Химотологическая карта, Лист 2 (пустая таблица 26 строк, Форма 2а)
 * - Нижний правый: Химотологическая карта, Лист 2 (поз. 5..7, 26 строк, Форма 2а)
 */
export const Sheet2CombinedA1: React.FC<Sheet2CombinedA1Props> = ({ svgRef }) => {
  const { width, height } = GOST_DIMENSIONS.A1;
  const qW = GOST_DIMENSIONS.A3.width; // 420.5
  const qH = GOST_DIMENSIONS.A3.height; // 297

  const viewW = width + SHEET_PAPER_BLEED * 2;
  const viewH = height + SHEET_PAPER_BLEED * 2;

  return (
    <svg
      ref={svgRef}
      id="svg-sheet-2"
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${viewW} ${viewH}`}
      width="100%"
      height="100%"
      shapeRendering="geometricPrecision"
      textRendering="geometricPrecision"
      style={{ backgroundColor: '#ffffff', display: 'block' }}
    >
      <rect x={0} y={0} width={viewW} height={viewH} fill="#ffffff" />

      <g transform={`translate(${SHEET_PAPER_BLEED}, ${SHEET_PAPER_BLEED})`}>

      {/* ============================================================
          QUADRANT 1 (Top-Left A3): Трактор К-701
          Top-left stamp fixed: 1378 -> 163, 2025 -> 2026
          ============================================================ */}
      <GostSheetFrame
        format="A3"
        offsetX={0}
        offsetY={0}
        topLeftDesignation={formatDesignation('КЭ')}
        showLeftMarginBoxes={true}
      >
        <TractorK701Vector x={56} y={12} scale={1.34} />

        <Form1TitleBlock
          x={qW - 5 - 185}
          y={qH - 5 - 55}
          designationSuffix="КЭ"
          titleLines={['Трактор', 'К-701']}
          scale="1:1"
          sheetNum=""
          sheetCount="1"
          formatLabel="А3"
          showBottomNotes={false}
        />
      </GostSheetFrame>

      {/* ============================================================
          QUADRANT 2 (Top-Right A3): Химотологическая карта (Лист 3, поз. 1..4)
          ============================================================ */}
      <GostSheetFrame
        format="A3"
        offsetX={qW}
        offsetY={0}
        showLeftMarginBoxes={false}
      >
        <ChemTable
          x={26}
          y={12}
          width={384}
          height={232}
          rows={CHEM_ROWS_SHEET_3}
          totalGridRows={24}
        />

        <Form2TitleBlock
          x={qW - 5 - 185}
          y={qH - 5 - 40}
          designationSuffix="КХ"
          titleLines={['Химотологическая карта', 'Трактора К-701']}
          sheetNum="3"
          sheetCount="3"
          formatLabel="А3"
        />
      </GostSheetFrame>

      {/* ============================================================
          QUADRANT 3 (Bottom-Left A3): Химотологическая карта (Лист 2, пустая)
          ============================================================ */}
      <GostSheetFrame
        format="A3"
        offsetX={0}
        offsetY={qH}
        showLeftMarginBoxes={false}
        showKompasWatermark={true}
      >
        <ChemTable
          x={26}
          y={12}
          width={384}
          height={255}
          rows={[]}
          totalGridRows={26}
        />

        <Form2aTitleBlock
          x={qW - 5 - 185}
          y={qH - 5 - 15}
          designationSuffix="КХ"
          sheetNum="2"
          formatLabel="А3"
        />
      </GostSheetFrame>

      {/* ============================================================
          QUADRANT 4 (Bottom-Right A3): Химотологическая карта (Лист 2, поз. 5..7)
          ============================================================ */}
      <GostSheetFrame
        format="A3"
        offsetX={qW}
        offsetY={qH}
        showLeftMarginBoxes={false}
      >
        <ChemTable
          x={26}
          y={12}
          width={384}
          height={255}
          rows={CHEM_ROWS_SHEET_2}
          totalGridRows={26}
        />

        <Form2aTitleBlock
          x={qW - 5 - 185}
          y={qH - 5 - 15}
          designationSuffix="КХ"
          sheetNum="2"
          formatLabel="А3"
        />
      </GostSheetFrame>
      </g>
    </svg>
  );
};
