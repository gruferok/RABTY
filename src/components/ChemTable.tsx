import React from 'react';
import { GOST_STROKES } from '../drawings/gostConfig';
import { ChemRow } from '../drawings/sheet2Data';
import { GostText } from './GostText';

export interface ChemTableProps {
  x: number;
  y: number;
  width: number;
  height: number;
  rows: ChemRow[];
  totalGridRows?: number;
}

/**
 * Таблица химотологической карты ГОСТ (используется на листах 2 и 3).
 * Точно соответствует фотографиям 671, 339, 554, 958, 306:
 * - Толстые вертикальные разделители столбцов и шапки; равномерные тонкие горизонтальные линии сетки
 * - На листе 3: 24 строки сетки; на листе 2: 26 строк сетки
 * - Строка 0 после шапки пустая; каждая позиция начинается со строк 1, 7, 13, 19 (шаг 6 строк)
 * - Наименование и Кол-во ед. расположены в 1-й строке блока (в одну строку) наряду с марками ТСМ
 */
export const ChemTable: React.FC<ChemTableProps> = ({
  x,
  y,
  width,
  height,
  rows,
  totalGridRows = 26,
}) => {
  const S = GOST_STROKES.thick;
  const T = GOST_STROKES.thin;

  // Column proportions totaling 384mm on A3:
  // [№ поз(15), Наименование(108), Кол-во ед(21), Осн(24.5), Дубл(24.5), Рез(24.5), Заруб(26.5), Кол-во ТСМ(20), Период(21.5), Примечание(98.5)]
  const rawCols = [15, 108, 21, 24.5, 24.5, 24.5, 26.5, 20, 21.5, 98.5];
  const rawSum = rawCols.reduce((a, b) => a + b, 0);
  const scaleX = width / rawSum;
  const cols = rawCols.map((w) => w * scaleX);

  const colX: number[] = [0];
  for (let i = 0; i < cols.length; i++) {
    colX.push(colX[i] + cols[i]);
  }

  const headerH = 29;
  const subHeaderH = 15;
  const bodyH = height - headerH;
  const rowH = bodyH / totalGridRows;

  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Outer thick border */}
      <rect x={0} y={0} width={width} height={height} fill="#ffffff" stroke="#000000" strokeWidth={S} />

      {/* Header bottom thick line */}
      <line x1={0} y1={headerH} x2={width} y2={headerH} stroke="#000000" strokeWidth={S} />

      {/* Sub-header thick horizontal line under "Наименование и обозначение марок ТСМ" */}
      <line
        x1={colX[3]}
        y1={headerH - subHeaderH}
        x2={colX[7]}
        y2={headerH - subHeaderH}
        stroke="#000000"
        strokeWidth={S}
      />

      {/* Full-height column dividers (thick per KOMPAS-3D photos 671, 554, 306) */}
      {[1, 2, 3, 7, 8, 9].map((idx) => (
        <line
          key={`vc-${idx}`}
          x1={colX[idx]}
          y1={0}
          x2={colX[idx]}
          y2={height}
          stroke="#000000"
          strokeWidth={S}
        />
      ))}

      {/* Sub-column dividers (cols 4, 5, 6 start at headerH - subHeaderH) */}
      {[4, 5, 6].map((idx) => (
        <line
          key={`svc-${idx}`}
          x1={colX[idx]}
          y1={headerH - subHeaderH}
          x2={colX[idx]}
          y2={height}
          stroke="#000000"
          strokeWidth={S}
        />
      ))}

      {/* Header Texts */}
      <GostText x={colX[0] + cols[0] / 2} y={headerH / 2} size={4.4} maxWidth={headerH - 2} rotate={-90}>
        № позиции
      </GostText>

      <GostText x={colX[1] + cols[1] / 2} y={headerH / 2 - 3.3} size={4.7} maxWidth={cols[1] - 4}>
        Наименование, индекс сборочной
      </GostText>
      <GostText x={colX[1] + cols[1] / 2} y={headerH / 2 + 3.3} size={4.7} maxWidth={cols[1] - 4}>
        единицы(механизма, узла трения)
      </GostText>

      <GostText x={colX[2] + cols[2] / 2 - 2.9} y={headerH / 2} size={4.4} maxWidth={headerH - 2} rotate={-90}>
        Количество
      </GostText>
      <GostText x={colX[2] + cols[2] / 2 + 2.9} y={headerH / 2} size={4.4} maxWidth={headerH - 2} rotate={-90}>
        единиц
      </GostText>

      <GostText
        x={colX[3] + (colX[7] - colX[3]) / 2}
        y={(headerH - subHeaderH) / 2}
        size={4.5}
        maxWidth={colX[7] - colX[3] - 4}
      >
        Наименование и обозначение марок ТСМ
      </GostText>

      <GostText x={colX[3] + cols[3] / 2} y={headerH - subHeaderH / 2} size={4.1} maxWidth={cols[3] - 3.0}>
        Основные
      </GostText>
      <GostText x={colX[4] + cols[4] / 2} y={headerH - subHeaderH / 2} size={4.1} maxWidth={cols[4] - 3.0}>
        Дублирующ.
      </GostText>
      <GostText x={colX[5] + cols[5] / 2} y={headerH - subHeaderH / 2} size={4.1} maxWidth={cols[5] - 3.0}>
        Резервные
      </GostText>
      <GostText x={colX[6] + cols[6] / 2} y={headerH - subHeaderH / 2} size={4.1} maxWidth={cols[6] - 3.0}>
        Зарубежн.
      </GostText>

      <GostText x={colX[7] + cols[7] / 2 - 2.5} y={headerH / 2} size={4.2} maxWidth={headerH - 2} rotate={-90}>
        Кол-во
      </GostText>
      <GostText x={colX[7] + cols[7] / 2 + 2.5} y={headerH / 2} size={4.2} maxWidth={headerH - 2} rotate={-90}>
        ТСМ
      </GostText>

      <GostText x={colX[8] + cols[8] / 2 - 4.7} y={headerH / 2} size={3.8} maxWidth={headerH - 2} rotate={-90}>
        Периодичность
      </GostText>
      <GostText x={colX[8] + cols[8] / 2} y={headerH / 2} size={3.8} maxWidth={headerH - 2} rotate={-90}>
        смены
      </GostText>
      <GostText x={colX[8] + cols[8] / 2 + 4.7} y={headerH / 2} size={3.8} maxWidth={headerH - 2} rotate={-90}>
        ТСМ
      </GostText>

      <GostText x={colX[9] + cols[9] / 2} y={headerH / 2} size={4.6} maxWidth={cols[9] - 4}>
        Примечание
      </GostText>

      {/* Uniform thin horizontal grid lines */}
      {Array.from({ length: totalGridRows - 1 }, (_, i) => {
        const ry = headerH + (i + 1) * rowH;
        return (
          <line
            key={`hr-${i}`}
            x1={0}
            y1={ry}
            x2={width}
            y2={ry}
            stroke="#000000"
            strokeWidth={T}
          />
        );
      })}

      {/* Populate item blocks: row 0 blank, each item occupies rowA & rowB with 4 blank rows between items */}
      {rows.map((item, idx) => {
        const startRow = 1 + idx * 6;
        const rowAY = headerH + (startRow + 0.5) * rowH;
        const rowBY = headerH + (startRow + 1.5) * rowH;

        return (
          <g key={item.pos}>
            {/* № позиции */}
            <GostText x={colX[0] + cols[0] / 2} y={rowAY} size={4.8}>
              {item.pos}
            </GostText>

            {/* Наименование: single line on rowA, matching photos 671 & 306 */}
            <GostText
              x={colX[1] + cols[1] / 2}
              y={rowAY}
              size={3.85}
              maxWidth={cols[1] - 6.0}
            >
              {item.name}
            </GostText>

            {/* Количество единиц: on rowA */}
            {item.unitCount && (
              <GostText x={colX[2] + cols[2] / 2} y={rowAY} size={4.3}>
                {item.unitCount}
              </GostText>
            )}

            {/* Основные */}
            <GostText x={colX[3] + cols[3] / 2} y={rowAY} size={3.75} maxWidth={cols[3] - 3.2}>{item.mainBrand}</GostText>
            <GostText x={colX[3] + cols[3] / 2} y={rowBY} size={3.55} maxWidth={cols[3] - 3.2}>{item.mainGost}</GostText>

            {/* Дублирующ. */}
            <GostText x={colX[4] + cols[4] / 2} y={rowAY} size={3.75} maxWidth={cols[4] - 3.2}>{item.dupBrand}</GostText>
            <GostText x={colX[4] + cols[4] / 2} y={rowBY} size={3.55} maxWidth={cols[4] - 3.2}>{item.dupGost}</GostText>

            {/* Резервные */}
            <GostText x={colX[5] + cols[5] / 2} y={rowAY} size={3.75} maxWidth={cols[5] - 3.2}>{item.resBrand}</GostText>
            <GostText x={colX[5] + cols[5] / 2} y={rowBY} size={3.55} maxWidth={cols[5] - 3.2}>{item.resGost}</GostText>

            {/* Зарубежн. */}
            <GostText x={colX[6] + cols[6] / 2} y={rowAY} size={3.55} maxWidth={cols[6] - 3.2}>{item.foreignBrand}</GostText>
            <GostText x={colX[6] + cols[6] / 2} y={rowBY} size={3.55} maxWidth={cols[6] - 3.2}>{item.foreignGost}</GostText>

            {/* Кол-во ТСМ */}
            <GostText x={colX[7] + cols[7] / 2} y={rowAY} size={4.0} maxWidth={cols[7] - 2.5}>{item.tsmAmount}</GostText>

            {/* Периодичность смены ТСМ */}
            <GostText x={colX[8] + cols[8] / 2} y={rowAY} size={4.0} maxWidth={cols[8] - 2.5}>{item.changePeriod}</GostText>

            {/* Примечание */}
            {item.noteLines.map((nLine, nIdx) => {
              const isLeft = item.noteAlign === 'start';
              return (
                <GostText
                  key={nIdx}
                  x={isLeft ? colX[9] + 2.5 : colX[9] + cols[9] / 2}
                  y={nIdx === 0 ? rowAY : rowBY}
                  size={3.7}
                  maxWidth={cols[9] - 5.0}
                  anchor={isLeft ? 'start' : 'middle'}
                >
                  {nLine}
                </GostText>
              );
            })}
          </g>
        );
      })}
    </g>
  );
};
