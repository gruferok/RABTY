import React from 'react';
import {
  GOST_DIMENSIONS,
  GOST_STROKES,
  KOMPAS_WATERMARK,
  STAMP_METADATA,
  formatDesignation,
} from '../drawings/gostConfig';
import { GostText } from './GostText';

export interface Form1TitleBlockProps {
  /** Top-left X of the 185x55 title block */
  x: number;
  /** Top-left Y of the 185x55 title block */
  y: number;
  designationSuffix: 'ПЦ' | 'КЭ' | 'КХ';
  customDesignation?: string;
  titleLines: string[];
  materialLine?: string;
  massValue?: string;
  scale?: string;
  sheetNum?: string;
  sheetCount?: string;
  formatLabel: 'А1' | 'А3';
  showBottomNotes?: boolean;
  developerName?: string;
  reviewerName?: string;
  groupLabel?: string;
  slantDeg?: number;
}

/**
 * Основная надпись по ГОСТ 2.104-2006 Форма 1 (185 x 55 мм), как в КОМПАС-3D:
 * - 3 верхние строки изменений (y=0..15)
 * - Заголовок таблицы изменений (y=15..20) на одном уровне с КП... (y=0..15) и Лит./Масса/Масштаб (y=15..20)
 * - Название документа (y=15..40) и Лист/Листов в одной строке (y=35..40)
 * - Нижняя полоса y=40..55 (слева пусто/Н.контр./Утв., справа НМК гр. М-23-2)
 */
export const Form1TitleBlock: React.FC<Form1TitleBlockProps> = ({
  x,
  y,
  designationSuffix,
  customDesignation,
  titleLines,
  materialLine,
  massValue,
  scale = '',
  sheetNum = '',
  sheetCount = '',
  formatLabel,
  showBottomNotes = true,
  developerName = STAMP_METADATA.developer,
  reviewerName = STAMP_METADATA.reviewer,
  groupLabel = STAMP_METADATA.group,
  slantDeg = 0,
}) => {
  const w = 185;
  const h = 55;
  const S = GOST_STROKES.thick;
  const t = GOST_STROKES.thin;
  const designation = customDesignation ?? formatDesignation(designationSuffix);

  // Left block columns: 7, 10, 23, 15, 10 (total 65mm)
  const colX = [0, 7, 17, 40, 55, 65];
  // 11 rows x 5mm = 55mm
  const rows = Array.from({ length: 12 }, (_, i) => i * 5);

  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Outer thick border */}
      <rect x={0} y={0} width={w} height={h} fill="#ffffff" stroke="#000000" strokeWidth={S} />

      {/* Left block vertical dividers (x=65 is thick) */}
      <line x1={65} y1={0} x2={65} y2={55} stroke="#000000" strokeWidth={S} />
      {/* Column 7mm runs through rows 0..3 down to y=20 (under Изм.) */}
      <line x1={colX[1]} y1={0} x2={colX[1]} y2={20} stroke="#000000" strokeWidth={t} />
      <line x1={colX[2]} y1={0} x2={colX[2]} y2={55} stroke="#000000" strokeWidth={S} />
      <line x1={colX[3]} y1={0} x2={colX[3]} y2={55} stroke="#000000" strokeWidth={S} />
      <line x1={colX[4]} y1={0} x2={colX[4]} y2={55} stroke="#000000" strokeWidth={S} />

      {/* Horizontal lines for left block (y=5..50); thick lines at y=15 and y=20 */}
      {rows.slice(1, 11).map((ry) => {
        const isThick = ry === 15 || ry === 20;
        return (
          <line
            key={ry}
            x1={0}
            y1={ry}
            x2={65}
            y2={ry}
            stroke="#000000"
            strokeWidth={isThick ? S : t}
          />
        );
      })}

      {/* Row 4 (y=15..20): Header labels */}
      <GostText x={3.5} y={17.5} size={2.9} maxWidth={5.2}>Изм.</GostText>
      <GostText x={12} y={17.5} size={3.0} maxWidth={8.0}>Лист</GostText>
      <GostText x={28.5} y={17.5} size={3.0} maxWidth={20}>№ докум.</GostText>
      <GostText x={47.5} y={17.5} size={3.0} maxWidth={12.5}>Подп.</GostText>
      <GostText x={60} y={17.5} size={3.0} maxWidth={7.8}>Дата</GostText>

      {/* Role labels (rows y=20..55) */}
      <GostText x={1.0} y={22.5} size={3.1} maxWidth={14.4} anchor="start">Разраб.</GostText>
      <GostText x={1.0} y={27.5} size={3.1} maxWidth={14.4} anchor="start">Пров.</GostText>
      <GostText x={1.0} y={32.5} size={3.1} maxWidth={14.4} anchor="start">Т.контр.</GostText>
      <GostText x={1.0} y={47.5} size={3.1} maxWidth={14.4} anchor="start">Н.контр.</GostText>
      <GostText x={1.0} y={52.5} size={3.1} maxWidth={14.4} anchor="start">Утв.</GostText>

      {/* Names (№ докум. column: x=17..40) — Signatures intentionally blank */}
      <GostText x={18} y={22.5} size={3.4} maxWidth={21} anchor="start" slant={slantDeg}>{developerName}</GostText>
      <GostText x={18} y={27.5} size={3.4} maxWidth={21} anchor="start" slant={slantDeg}>{reviewerName}</GostText>

      {/* Right section (x=65..185, width=120mm) */}
      {/* Top designation box (y=0..15) */}
      <line x1={65} y1={15} x2={185} y2={15} stroke="#000000" strokeWidth={S} />
      <GostText x={125} y={7.5} size={6.6} scaleX={0.74} maxWidth={76} slant={slantDeg}>{designation}</GostText>

      {/* Horizontal thick divider at y=40 across full right section (x=65..185) */}
      <line x1={65} y1={40} x2={185} y2={40} stroke="#000000" strokeWidth={S} />

      {/* Divider between Title/Bottom-Blank (65..135) and Meta (135..185) */}
      <line x1={135} y1={15} x2={135} y2={55} stroke="#000000" strokeWidth={S} />

      {/* Title lines in (x=65..135, y=15..40) */}
      {titleLines.length === 1 ? (
        <GostText x={100} y={27.5} size={8.8} maxWidth={64} slant={slantDeg}>{titleLines[0]}</GostText>
      ) : (
        titleLines.map((line, idx) => {
          const isLong = line.length > 16;
          const baseY = titleLines.length === 2 ? 22.5 + idx * 10.5 : 20 + idx * 7.5;
          return (
            <GostText
              key={idx}
              x={100}
              y={baseY}
              size={isLong ? 6.0 : 7.2}
              maxWidth={64}
              slant={slantDeg}
            >
              {line}
            </GostText>
          );
        })
      )}

      {/* Optional material line in bottom box (x=65..135, y=40..55) */}
      {materialLine && (
        <GostText x={100} y={47.5} size={4.8} maxWidth={66} slant={slantDeg}>{materialLine}</GostText>
      )}

      {/* Right meta block (x=135..185, width=50mm) */}
      {/* Row y=15..20: Лит. (15mm) | Масса (17mm) | Масштаб (18mm) */}
      <line x1={135} y1={20} x2={185} y2={20} stroke="#000000" strokeWidth={S} />
      <line x1={150} y1={15} x2={150} y2={35} stroke="#000000" strokeWidth={S} />
      <line x1={167} y1={15} x2={167} y2={35} stroke="#000000" strokeWidth={S} />

      <GostText x={142.5} y={17.5} size={3.1} maxWidth={13}>Лит.</GostText>
      <GostText x={158.5} y={17.5} size={3.1} maxWidth={15}>Масса</GostText>
      <GostText x={176} y={17.5} size={3.1} maxWidth={16}>Масштаб</GostText>

      {/* Sub-columns in Лит. (3 x 5mm) */}
      <line x1={140} y1={20} x2={140} y2={35} stroke="#000000" strokeWidth={t} />
      <line x1={145} y1={20} x2={145} y2={35} stroke="#000000" strokeWidth={t} />

      {/* Mass and Scale values */}
      {massValue && <GostText x={158.5} y={27.5} size={4.8} maxWidth={15} slant={slantDeg}>{massValue}</GostText>}
      {scale && <GostText x={176} y={27.5} size={5.2} maxWidth={16} slant={slantDeg}>{scale}</GostText>}

      {/* Single 5mm row y=35..40: Лист (22mm) | Листов 1 (28mm) */}
      <line x1={135} y1={35} x2={185} y2={35} stroke="#000000" strokeWidth={S} />
      <line x1={157} y1={35} x2={157} y2={40} stroke="#000000" strokeWidth={S} />

      <GostText x={138} y={37.5} size={3.0} anchor="start" maxWidth={12}>Лист</GostText>
      {sheetNum && <GostText x={151.5} y={37.5} size={3.4} slant={slantDeg}>{sheetNum}</GostText>}
      <GostText x={159.5} y={37.5} size={3.0} anchor="start" maxWidth={15}>Листов</GostText>
      {sheetCount && <GostText x={179.5} y={37.5} size={3.4} slant={slantDeg}>{sheetCount}</GostText>}

      {/* Bottom org/group box (y=40..55): НМК гр. М-23-2 */}
      <GostText x={160} y={47.5} size={6.0} scaleX={0.76} maxWidth={44} slant={slantDeg}>{groupLabel}</GostText>

      {/* Margin notes below title block */}
      {showBottomNotes && (
        <g>
          <GostText x={115} y={57.2} size={2.9}>Копировал</GostText>
          <GostText x={174} y={57.2} size={2.9}>{`Формат   ${formatLabel}`}</GostText>
        </g>
      )}
    </g>
  );
};

export interface Form2TitleBlockProps {
  /** Top-left X of the 185x40 title block */
  x: number;
  /** Top-left Y of the 185x40 title block */
  y: number;
  designationSuffix: 'ПЦ' | 'КЭ' | 'КХ';
  titleLines: string[];
  sheetNum?: string;
  sheetCount?: string;
  formatLabel: 'А1' | 'А3';
}

/**
 * Основная надпись по ГОСТ 2.104-2006 Форма 2 (185 x 40 мм) для первого листа химотологической карты (Лист 3).
 */
export const Form2TitleBlock: React.FC<Form2TitleBlockProps> = ({
  x,
  y,
  designationSuffix,
  titleLines,
  sheetNum = '',
  sheetCount = '',
  formatLabel,
}) => {
  const w = 185;
  const h = 40;
  const S = GOST_STROKES.thick;
  const t = GOST_STROKES.thin;
  const designation = formatDesignation(designationSuffix);
  const colX = [0, 7, 17, 40, 55, 65];
  const rows = Array.from({ length: 9 }, (_, i) => i * 5);

  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect x={0} y={0} width={w} height={h} fill="#ffffff" stroke="#000000" strokeWidth={S} />

      {/* Left 65mm vertical dividers */}
      <line x1={65} y1={0} x2={65} y2={40} stroke="#000000" strokeWidth={S} />
      <line x1={colX[1]} y1={0} x2={colX[1]} y2={15} stroke="#000000" strokeWidth={t} />
      <line x1={colX[2]} y1={0} x2={colX[2]} y2={40} stroke="#000000" strokeWidth={S} />
      <line x1={colX[3]} y1={0} x2={colX[3]} y2={40} stroke="#000000" strokeWidth={S} />
      <line x1={colX[4]} y1={0} x2={colX[4]} y2={40} stroke="#000000" strokeWidth={S} />

      {/* Horizontal lines for left block (y=5..35); thick lines at y=10 and y=15 */}
      {rows.slice(1, 8).map((ry) => {
        const isThick = ry === 10 || ry === 15;
        return (
          <line
            key={ry}
            x1={0}
            y1={ry}
            x2={65}
            y2={ry}
            stroke="#000000"
            strokeWidth={isThick ? S : t}
          />
        );
      })}

      {/* Row 3 (y=10..15): Header labels */}
      <GostText x={3.5} y={12.5} size={2.9} maxWidth={5.2}>Изм.</GostText>
      <GostText x={12} y={12.5} size={3.0} maxWidth={8.0}>Лист</GostText>
      <GostText x={28.5} y={12.5} size={3.0} maxWidth={20}>№ докум.</GostText>
      <GostText x={47.5} y={12.5} size={3.0} maxWidth={12.5}>Подп.</GostText>
      <GostText x={60} y={12.5} size={3.0} maxWidth={7.8}>Дата</GostText>

      {/* Role labels (rows y=15..40) */}
      <GostText x={1.0} y={17.5} size={3.1} maxWidth={14.4} anchor="start">Разраб.</GostText>
      <GostText x={1.0} y={22.5} size={3.1} maxWidth={14.4} anchor="start">Пров.</GostText>
      <GostText x={1.0} y={32.5} size={3.1} maxWidth={14.4} anchor="start">Н.контр.</GostText>
      <GostText x={1.0} y={37.5} size={3.1} maxWidth={14.4} anchor="start">Утв.</GostText>

      {/* Names (№ докум. column: x=17..40) — Signatures blank */}
      <GostText x={18} y={17.5} size={3.4} maxWidth={21} anchor="start">{STAMP_METADATA.developer}</GostText>
      <GostText x={18} y={22.5} size={3.4} maxWidth={21} anchor="start">{STAMP_METADATA.reviewer}</GostText>

      {/* Top designation box (x=65..185, y=0..10) */}
      <line x1={65} y1={10} x2={185} y2={10} stroke="#000000" strokeWidth={S} />
      <GostText x={125} y={5} size={5.8} scaleX={0.75} maxWidth={72}>{designation}</GostText>

      {/* Divider between Title (65..135) and Meta (135..185) */}
      <line x1={135} y1={10} x2={135} y2={40} stroke="#000000" strokeWidth={S} />

      {/* Title lines in (x=65..135, y=10..40) */}
      {titleLines.map((line, idx) => {
        const baseY = titleLines.length === 2 ? 19.5 + idx * 11 : 25;
        return (
          <GostText
            key={idx}
            x={100}
            y={baseY}
            size={5.8}
            maxWidth={65}
          >
            {line}
          </GostText>
        );
      })}

      {/* Right meta block (x=135..185): Лит. (15mm) | Лист (17mm) | Листов (18mm) */}
      <line x1={135} y1={15} x2={185} y2={15} stroke="#000000" strokeWidth={S} />
      <line x1={135} y1={20} x2={185} y2={20} stroke="#000000" strokeWidth={S} />
      <line x1={150} y1={10} x2={150} y2={20} stroke="#000000" strokeWidth={S} />
      <line x1={167} y1={10} x2={167} y2={20} stroke="#000000" strokeWidth={S} />

      <GostText x={142.5} y={12.5} size={3.1} maxWidth={13}>Лит.</GostText>
      <GostText x={158.5} y={12.5} size={3.1} maxWidth={15}>Лист</GostText>
      <GostText x={176} y={12.5} size={3.1} maxWidth={16}>Листов</GostText>

      {/* Sub-columns in Лит. (3 x 5mm) */}
      <line x1={140} y1={15} x2={140} y2={20} stroke="#000000" strokeWidth={t} />
      <line x1={145} y1={15} x2={145} y2={20} stroke="#000000" strokeWidth={t} />

      {sheetNum && <GostText x={158.5} y={17.5} size={3.6}>{sheetNum}</GostText>}
      {sheetCount && <GostText x={176} y={17.5} size={3.6}>{sheetCount}</GostText>}

      {/* Bottom org/group box (y=20..40): НМК гр. М-23-2 */}
      <GostText x={160} y={30} size={6.0} scaleX={0.76} maxWidth={44}>{STAMP_METADATA.group}</GostText>

      {/* Margin notes below */}
      <GostText x={115} y={42.2} size={2.9}>Копировал</GostText>
      <GostText x={174} y={42.2} size={2.9}>{`Формат   ${formatLabel}`}</GostText>
    </g>
  );
};

export interface Form2aTitleBlockProps {
  x: number;
  y: number;
  designationSuffix: 'ПЦ' | 'КЭ' | 'КХ';
  sheetNum: string;
  formatLabel: 'А1' | 'А3';
}

/**
 * Основная надпись по ГОСТ 2.104-2006 Форма 2а (185 x 15 мм) для последующих листов.
 */
export const Form2aTitleBlock: React.FC<Form2aTitleBlockProps> = ({
  x,
  y,
  designationSuffix,
  sheetNum,
  formatLabel,
}) => {
  const w = 185;
  const h = 15;
  const S = GOST_STROKES.thick;
  const t = GOST_STROKES.thin;
  const designation = formatDesignation(designationSuffix);

  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect x={0} y={0} width={w} height={h} fill="#ffffff" stroke="#000000" strokeWidth={S} />

      {/* Left 65mm change block */}
      <line x1={65} y1={0} x2={65} y2={15} stroke="#000000" strokeWidth={S} />
      <line x1={7} y1={0} x2={7} y2={15} stroke="#000000" strokeWidth={t} />
      <line x1={17} y1={0} x2={17} y2={15} stroke="#000000" strokeWidth={S} />
      <line x1={40} y1={0} x2={40} y2={15} stroke="#000000" strokeWidth={S} />
      <line x1={55} y1={0} x2={55} y2={15} stroke="#000000" strokeWidth={S} />

      <line x1={0} y1={5} x2={65} y2={5} stroke="#000000" strokeWidth={t} />
      <line x1={0} y1={10} x2={65} y2={10} stroke="#000000" strokeWidth={S} />

      <GostText x={3.5} y={12.5} size={2.9} maxWidth={5.2}>Изм.</GostText>
      <GostText x={12} y={12.5} size={3.0} maxWidth={8.0}>Лист</GostText>
      <GostText x={28.5} y={12.5} size={3.0} maxWidth={20}>№ докум.</GostText>
      <GostText x={47.5} y={12.5} size={3.0} maxWidth={12.5}>Подп.</GostText>
      <GostText x={60} y={12.5} size={3.0} maxWidth={7.8}>Дата</GostText>

      {/* Middle designation (x=65..175) */}
      <line x1={175} y1={0} x2={175} y2={15} stroke="#000000" strokeWidth={S} />
      <GostText x={120} y={7.5} size={6.4} scaleX={0.74} maxWidth={74}>{designation}</GostText>

      {/* Right Лист box (x=175..185; GOST 2.104-2006 Form 2a: 7mm top + 8mm bottom) */}
      <line x1={175} y1={7} x2={185} y2={7} stroke="#000000" strokeWidth={t} />
      <GostText x={180} y={3.5} size={3.0} maxWidth={8.2}>Лист</GostText>
      <GostText x={180} y={11} size={4.2}>{sheetNum}</GostText>

      {/* Margin notes below */}
      <GostText x={115} y={17.2} size={2.9}>Копировал</GostText>
      <GostText x={174} y={17.2} size={2.9}>{`Формат   ${formatLabel}`}</GostText>
    </g>
  );
};

export interface GostSheetFrameProps {
  format: 'A1' | 'A3';
  offsetX?: number;
  offsetY?: number;
  topLeftDesignation?: string;
  showLeftMarginBoxes?: boolean;
  /** Внешняя рамка формата по краю бумаги (в печати КОМПАС-3D обычно отсутствует) */
  showOuterFormatBorder?: boolean;
  /** Надписи КОМПАС-3D на левом и нижнем полях листа как на оригинале */
  showKompasWatermark?: boolean;
  children?: React.ReactNode;
}

/**
 * Стандартная рамка чертежа ГОСТ 2.301 + дополнительные графы в левом поле и левом верхнем углу.
 */
export const GostSheetFrame: React.FC<GostSheetFrameProps> = ({
  format,
  offsetX = 0,
  offsetY = 0,
  topLeftDesignation,
  showLeftMarginBoxes = true,
  showOuterFormatBorder = true,
  showKompasWatermark = false,
  children,
}) => {
  const dim = GOST_DIMENSIONS[format];
  const S = GOST_STROKES.thick;
  const innerW = dim.width - dim.marginLeft - dim.marginRight;
  const innerH = dim.height - dim.marginTop - dim.marginBottom;

  const frameX = dim.marginLeft;
  const frameY = dim.marginTop;
  const frameBottom = frameY + innerH;

  // Left margin additional stamp boxes (12mm wide: x=8..20, split 5mm label col [8..13] + 7mm entry col [13..20])
  const invTop = frameBottom - 145;
  const spravTop =
    format === 'A3'
      ? frameY
      : Math.max(frameY + 25, invTop - 135);

  return (
    <g transform={`translate(${offsetX}, ${offsetY})`}>
      {/* Outer GOST format border (тонкая сплошная линия по ГОСТ 2.301 по точному контуру формата; белое поле 5 мм снаружи задаётся SHEET_PAPER_BLEED) */}
      {showOuterFormatBorder && (
        <rect
          x={0}
          y={0}
          width={dim.width}
          height={dim.height}
          fill="none"
          stroke="#000000"
          strokeWidth={GOST_STROKES.outerFrame}
        />
      )}

      {/* Main GOST inner frame (0.7mm thick solid) */}
      <rect
        x={frameX}
        y={frameY}
        width={innerW}
        height={innerH}
        fill="none"
        stroke="#000000"
        strokeWidth={S}
      />

      {/* Left margin boxes (Инв. № подл., Подп. и дата, ...) */}
      {showLeftMarginBoxes && (
        <g>
          {/* Lower 145mm box */}
          <rect x={8} y={invTop} width={12} height={145} fill="#ffffff" stroke="#000000" strokeWidth={S} />
          <line x1={13} y1={invTop} x2={13} y2={frameBottom} stroke="#000000" strokeWidth={S} />
          <line x1={8} y1={frameBottom - 25} x2={20} y2={frameBottom - 25} stroke="#000000" strokeWidth={S} />
          <line x1={8} y1={frameBottom - 60} x2={20} y2={frameBottom - 60} stroke="#000000" strokeWidth={S} />
          <line x1={8} y1={frameBottom - 85} x2={20} y2={frameBottom - 85} stroke="#000000" strokeWidth={S} />
          <line x1={8} y1={frameBottom - 110} x2={20} y2={frameBottom - 110} stroke="#000000" strokeWidth={S} />

          <GostText x={10.5} y={frameBottom - 12.5} size={2.75} maxWidth={19.5} rotate={-90}>Инв. № подл.</GostText>
          <GostText x={10.5} y={frameBottom - 42.5} size={2.85} maxWidth={29} rotate={-90}>Подп. и дата</GostText>
          <GostText x={10.5} y={frameBottom - 72.5} size={2.75} maxWidth={19.5} rotate={-90}>Взам. инв. №</GostText>
          <GostText x={10.5} y={frameBottom - 97.5} size={2.75} maxWidth={19.5} rotate={-90}>Инв. № дубл.</GostText>
          <GostText x={10.5} y={frameBottom - 127.5} size={2.85} maxWidth={29} rotate={-90}>Подп. и дата</GostText>

          {/* Upper Справ. № / Перв. примен. box */}
          {spravTop + 120 <= invTop - 10 && (
            <g>
              <rect x={8} y={spravTop} width={12} height={120} fill="#ffffff" stroke="#000000" strokeWidth={S} />
              <line x1={13} y1={spravTop} x2={13} y2={spravTop + 120} stroke="#000000" strokeWidth={S} />
              <line x1={8} y1={spravTop + 60} x2={20} y2={spravTop + 60} stroke="#000000" strokeWidth={S} />
              {format === 'A1' && (
                <GostText x={10.5} y={spravTop + 30} size={2.9} maxWidth={50} rotate={-90}>Перв. примен.</GostText>
              )}
              <GostText x={10.5} y={spravTop + 90} size={2.9} maxWidth={50} rotate={-90}>Справ. №</GostText>
            </g>
          )}
        </g>
      )}

      {/* Top-left upside-down designation block (70 x 14 mm) */}
      {topLeftDesignation && (
        <g>
          <rect
            x={frameX}
            y={frameY}
            width={70}
            height={14}
            fill="#ffffff"
            stroke="#000000"
            strokeWidth={S}
          />
          <GostText x={frameX + 35} y={frameY + 7} size={5.5} scaleX={0.74} maxWidth={58} rotate={180}>
            {topLeftDesignation}
          </GostText>
        </g>
      )}

      {/* Надписи учебной версии КОМПАС-3D как на оригинальных чертежах */}
      {showKompasWatermark && (
        <g>
          <GostText
            x={4.4}
            y={dim.height - 8}
            size={2.8}
            anchor="start"
            rotate={-90}
          >
            {KOMPAS_WATERMARK.copyright}
          </GostText>
          <GostText
            x={frameX}
            y={dim.height - 2.6}
            size={2.8}
            anchor="start"
          >
            {KOMPAS_WATERMARK.nonCommercial}
          </GostText>
        </g>
      )}

      {children}
    </g>
  );
};
