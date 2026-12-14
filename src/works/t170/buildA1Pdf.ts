import fs from 'node:fs';
import path from 'node:path';
import { jsPDF } from 'jspdf';
import {
  GOST_DIMENSIONS,
  GOST_FONT,
  GOST_STROKES,
  KOMPAS_WATERMARK,
  STAMP_METADATA,
} from '../../drawings/gostConfig';
import { ROLLER_ROUTE } from './t170Data';
import {
  T170_PLAN_BOXES,
  T170_PLAN_GEOMETRY,
  T170_ROLLER_GEOMETRY,
  T170_SPEC_ROWS,
  T170_TECH_REQ_LINES,
  T170_TEP_ROWS,
} from './t170A1Layout';

const PT_PER_MM = 72 / 25.4;

/**
 * Рисует текст шрифтом ГОСТ Тип Б с учётом точной калибровки высоты и корректного
 * центрирования при поворотах (jsPDF сдвигает координату при align='center' + angle!=0).
 */
function gostText(
  doc: jsPDF,
  text: string,
  x: number,
  y: number,
  gostHeightMm: number,
  opts?: {
    align?: 'left' | 'center' | 'right';
    maxWidth?: number;
    angle?: number;
  },
) {
  let ptSize = (gostHeightMm / GOST_FONT.capRatio) * PT_PER_MM;
  doc.setFontSize(ptSize);
  let actualCapMm = gostHeightMm;

  if (opts?.maxWidth) {
    const w = doc.getTextWidth(text);
    if (w > opts.maxWidth && w > 0) {
      const factor = Math.max(0.45, opts.maxWidth / w);
      ptSize = ptSize * factor;
      actualCapMm = gostHeightMm * factor;
      doc.setFontSize(ptSize);
    }
  }

  const angle = opts?.angle ?? 0;
  const align = opts?.align ?? 'center';

  doc.saveGraphicsState();
  if (angle === 0) {
    doc.text(text, x, y, {
      align,
      baseline: 'middle',
    });
    doc.restoreGraphicsState();
    return;
  }

  const w = doc.getTextWidth(text);
  if (angle === 90) {
    // Bottom-to-top vertical text centered visually at (x, y)
    const cx = x + actualCapMm * 0.42;
    const cy = align === 'center' ? y + w / 2 : y;
    doc.text(text, cx, cy, {
      align: 'left',
      baseline: 'alphabetic',
      angle: 90,
    });
    doc.restoreGraphicsState();
    return;
  }

  if (angle === 180) {
    // Upside-down text centered at (x, y)
    const cx = align === 'center' ? x + w / 2 : x;
    const cy = y - actualCapMm * 0.42;
    doc.text(text, cx, cy, {
      align: 'left',
      baseline: 'alphabetic',
      angle: 180,
    });
    doc.restoreGraphicsState();
    return;
  }

  doc.text(text, x, y, {
    align,
    baseline: 'middle',
    angle,
  });
  doc.restoreGraphicsState();
}

function drawDimTick(doc: jsPDF, x: number, y: number) {
  doc.setLineWidth(GOST_STROKES.thin);
  doc.line(x - 1.5, y + 1.5, x + 1.5, y - 1.5);
}

function drawArrowH(doc: jsPDF, x1: number, x2: number, y: number, arrowLen = 3.5, arrowHalfH = 0.75) {
  doc.setFillColor(0, 0, 0);
  doc.line(x1, y, x2, y);
  doc.triangle(x1, y, x1 + arrowLen, y - arrowHalfH, x1 + arrowLen, y + arrowHalfH, 'F');
  doc.triangle(x2, y, x2 - arrowLen, y - arrowHalfH, x2 - arrowLen, y + arrowHalfH, 'F');
}

function drawArrowV(
  doc: jsPDF,
  x: number,
  y1: number,
  y2: number,
  bothEnds = true,
  arrowLen = 3.5,
  arrowHalfW = 0.75,
) {
  doc.setFillColor(0, 0, 0);
  doc.line(x, y1, x, y2);
  doc.triangle(x, y1, x - arrowHalfW, y1 + arrowLen, x + arrowHalfW, y1 + arrowLen, 'F');
  if (bothEnds) {
    doc.triangle(x, y2, x - arrowHalfW, y2 - arrowLen, x + arrowHalfW, y2 - arrowLen, 'F');
  }
}

function drawRoughnessMark(doc: jsPDF, x: number, y: number, label: string) {
  doc.setLineWidth(GOST_STROKES.thin);
  doc.line(x - 2.2, y - 3.8, x, y);
  doc.line(x, y, x + 4.4, y - 7.6);
  doc.line(x + 4.4, y - 7.6, x + 15.5, y - 7.6);
  gostText(doc, label, x + 10.2, y - 10.2, 3.1, { maxWidth: 12 });
}

/**
 * Точная штриховка произвольного многоугольника под 45° методом сканирующих прямых x - y = const.
 */
function drawPolygonHatch45(doc: jsPDF, pts: Array<[number, number]>, step = 3.2) {
  let minC = Infinity;
  let maxC = -Infinity;
  for (const [x, y] of pts) {
    const c = x - y;
    if (c < minC) minC = c;
    if (c > maxC) maxC = c;
  }

  doc.setLineWidth(0.22);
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
        doc.line(sx, sx - c, ex, ex - c);
      }
    }
  }
}

function drawForm1TitleBlock(
  doc: jsPDF,
  x: number,
  y: number,
  designation: string,
  titleLines: string[],
  scale: string,
) {
  const w = 185;
  const h = 55;
  const S = GOST_STROKES.thick;
  const t = GOST_STROKES.thin;

  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(S);
  doc.rect(x, y, w, h, 'FD');

  // Left block columns: 7, 10, 23, 15, 10
  doc.setLineWidth(S);
  doc.line(x + 65, y, x + 65, y + 55);
  doc.line(x + 17, y, x + 17, y + 55);
  doc.line(x + 40, y, x + 40, y + 55);
  doc.line(x + 55, y, x + 55, y + 55);
  doc.setLineWidth(t);
  doc.line(x + 7, y, x + 7, y + 20);

  for (let i = 1; i <= 10; i++) {
    const ry = y + i * 5;
    doc.setLineWidth(i === 3 || i === 4 ? S : t);
    doc.line(x, ry, x + 65, ry);
  }

  gostText(doc, 'Изм.', x + 3.5, y + 17.5, 2.9, { maxWidth: 5.5 });
  gostText(doc, 'Лист', x + 12, y + 17.5, 3.0, { maxWidth: 8.5 });
  gostText(doc, '№ докум.', x + 28.5, y + 17.5, 3.0, { maxWidth: 21 });
  gostText(doc, 'Подп.', x + 47.5, y + 17.5, 3.0, { maxWidth: 13 });
  gostText(doc, 'Дата', x + 60, y + 17.5, 3.0, { maxWidth: 8.5 });

  gostText(doc, 'Разраб.', x + 1, y + 22.5, 3.1, { align: 'left', maxWidth: 14.5 });
  gostText(doc, 'Пров.', x + 1, y + 27.5, 3.1, { align: 'left', maxWidth: 14.5 });
  gostText(doc, 'Т.контр.', x + 1, y + 32.5, 3.1, { align: 'left', maxWidth: 14.5 });
  gostText(doc, 'Н.контр.', x + 1, y + 47.5, 3.1, { align: 'left', maxWidth: 14.5 });
  gostText(doc, 'Утв.', x + 1, y + 52.5, 3.1, { align: 'left', maxWidth: 14.5 });

  gostText(doc, STAMP_METADATA.developer, x + 18, y + 22.5, 3.4, { align: 'left', maxWidth: 21 });
  gostText(doc, STAMP_METADATA.reviewer, x + 18, y + 27.5, 3.4, { align: 'left', maxWidth: 21 });

  // Right section
  doc.setLineWidth(S);
  doc.line(x + 65, y + 15, x + 185, y + 15);
  doc.line(x + 65, y + 40, x + 185, y + 40);
  doc.line(x + 135, y + 15, x + 135, y + 55);

  gostText(doc, designation, x + 125, y + 7.5, 6.2, { maxWidth: 108 });

  titleLines.forEach((line, idx) => {
    const baseY = titleLines.length === 1 ? y + 27.5 : y + 22.5 + idx * 10.5;
    gostText(doc, line, x + 100, baseY, 6.2, { maxWidth: 64 });
  });

  // Meta block (135..185)
  doc.line(x + 135, y + 20, x + 185, y + 20);
  doc.line(x + 135, y + 35, x + 185, y + 35);
  doc.line(x + 150, y + 15, x + 150, y + 35);
  doc.line(x + 167, y + 15, x + 167, y + 35);
  doc.line(x + 157, y + 35, x + 157, y + 40);
  doc.setLineWidth(t);
  doc.line(x + 140, y + 20, x + 140, y + 35);
  doc.line(x + 145, y + 20, x + 145, y + 35);

  gostText(doc, 'Лит.', x + 142.5, y + 17.5, 3.1, { maxWidth: 13 });
  gostText(doc, 'Масса', x + 158.5, y + 17.5, 3.1, { maxWidth: 15 });
  gostText(doc, 'Масштаб', x + 176, y + 17.5, 3.1, { maxWidth: 16 });
  gostText(doc, scale, x + 176, y + 27.5, 4.4, { maxWidth: 16 });

  gostText(doc, 'Лист', x + 138, y + 37.5, 3.0, { align: 'left', maxWidth: 12 });
  gostText(doc, 'Листов', x + 159.5, y + 37.5, 3.0, { align: 'left', maxWidth: 15 });
  gostText(doc, '1', x + 179.5, y + 37.5, 3.4);

  gostText(doc, STAMP_METADATA.group, x + 160, y + 47.5, 5.4, { maxWidth: 44 });
  gostText(doc, 'Копировал', x + 115, y + 57.2, 2.9);
  gostText(doc, 'Формат   А1', x + 174, y + 57.2, 2.9);
}

export function buildT170A1PdfBuffer(fontPath?: string): Buffer {
  const { width: W, height: H, marginLeft, marginTop, marginRight, marginBottom } =
    GOST_DIMENSIONS.A1;
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: [W, H],
    compress: true,
  });

  const resolvedFont = fontPath ?? path.resolve(process.cwd(), 'public', 'fonts', 'gost_B_prop.ttf');
  const fontB64 = fs.readFileSync(resolvedFont).toString('base64');
  doc.addFileToVFS('gost_B_prop.ttf', fontB64);
  doc.addFont('gost_B_prop.ttf', 'GOSTTypeB', 'normal');
  doc.setFont('GOSTTypeB', 'normal');
  doc.setTextColor(0, 0, 0);
  doc.setDrawColor(0, 0, 0);
  doc.setFillColor(0, 0, 0);

  const S = GOST_STROKES.thick;
  const M = GOST_STROKES.medium;
  const T = GOST_STROKES.thin;
  const designation = 'КР 23.02.04.170-2026 ПЧ';

  // Outer GOST format border & Inner frame
  doc.setLineWidth(GOST_STROKES.outerFrame);
  doc.rect(0, 0, W, H, 'S');
  const innerW = W - marginLeft - marginRight;
  const innerH = H - marginTop - marginBottom;
  const frameBottom = marginTop + innerH;
  doc.setLineWidth(S);
  doc.rect(marginLeft, marginTop, innerW, innerH, 'S');

  // Left margin boxes
  const invTop = frameBottom - 145;
  const spravTop = Math.max(marginTop + 25, invTop - 135);
  doc.setFillColor(255, 255, 255);
  doc.rect(8, invTop, 12, 145, 'FD');
  doc.line(13, invTop, 13, frameBottom);
  doc.line(8, frameBottom - 25, 20, frameBottom - 25);
  doc.line(8, frameBottom - 60, 20, frameBottom - 60);
  doc.line(8, frameBottom - 85, 20, frameBottom - 85);
  doc.line(8, frameBottom - 110, 20, frameBottom - 110);

  gostText(doc, 'Инв. № подл.', 10.5, frameBottom - 12.5, 2.75, { angle: 90, maxWidth: 19.5 });
  gostText(doc, 'Подп. и дата', 10.5, frameBottom - 42.5, 2.85, { angle: 90, maxWidth: 29 });
  gostText(doc, 'Взам. инв. №', 10.5, frameBottom - 72.5, 2.75, { angle: 90, maxWidth: 19.5 });
  gostText(doc, 'Инв. № дубл.', 10.5, frameBottom - 97.5, 2.75, { angle: 90, maxWidth: 19.5 });
  gostText(doc, 'Подп. и дата', 10.5, frameBottom - 127.5, 2.85, { angle: 90, maxWidth: 29 });

  doc.rect(8, spravTop, 12, 120, 'FD');
  doc.line(13, spravTop, 13, spravTop + 120);
  doc.line(8, spravTop + 60, 20, spravTop + 60);
  gostText(doc, 'Перв. примен.', 10.5, spravTop + 30, 2.9, { angle: 90, maxWidth: 50 });
  gostText(doc, 'Справ. №', 10.5, spravTop + 90, 2.9, { angle: 90, maxWidth: 50 });

  // Top-left upside-down designation block
  doc.rect(marginLeft, marginTop, 70, 14, 'FD');
  gostText(doc, designation, marginLeft + 35, marginTop + 7, 5.2, { angle: 180, maxWidth: 58 });

  // Надписи учебной версии КОМПАС-3D на левом и нижнем полях листа как на оригинальных образцах
  gostText(doc, KOMPAS_WATERMARK.copyright, 4.4, H - 8, 3.2, { align: 'left', angle: 90 });
  gostText(doc, KOMPAS_WATERMARK.nonCommercial, marginLeft, H - 2.4, 3.2, { align: 'left' });

  // ================= 1. FLOOR PLAN (M 1:50) =================
  const { scale: planScale, x: planX, y: planY, w: planW, h: planH, wallThickM, partThickM } =
    T170_PLAN_GEOMETRY;
  const px = (m: number) => planX + m * planScale;
  const py = (m: number) => planY + m * planScale;
  const pm = (m: number) => m * planScale;

  gostText(doc, 'План участка по ремонту узлов трансмиссии трактора Т-170 (М 1:50)', planX + planW / 2, 22, 5.5, {
    maxWidth: 280,
  });

  // Grid axes
  doc.setLineDashPattern([6, 1.8, 0.8, 1.8], 0);
  doc.setLineWidth(GOST_STROKES.hairline);
  [0, 6, 12, 18, 24].forEach((mx) => {
    doc.line(px(mx), py(0) - 12, px(mx), py(12) + 10);
  });
  [0, 12].forEach((my) => {
    doc.line(px(0) - 12, py(my), px(24) + 10, py(my));
  });
  doc.setLineDashPattern([], 0);

  doc.setFillColor(255, 255, 255);
  doc.setLineWidth(T);
  [0, 6, 12, 18, 24].forEach((mx, idx) => {
    doc.circle(px(mx), py(0) - 16.5, 4.5, 'FD');
    gostText(doc, String(idx + 1), px(mx), py(0) - 16.5, 4.2);
  });
  [
    { label: 'Б', my: 0 },
    { label: 'А', my: 12 },
  ].forEach((ay) => {
    doc.circle(px(0) - 16.5, py(ay.my), 4.5, 'FD');
    gostText(doc, ay.label, px(0) - 16.5, py(ay.my), 4.2);
  });

  const wallBar = (xm: number, ym: number, wm: number, hm: number) => {
    doc.setFillColor(255, 255, 255);
    doc.setLineWidth(M);
    doc.rect(px(xm), py(ym), pm(wm), pm(hm), 'FD');
  };

  const outerWallH = (
    xStart: number,
    xEnd: number,
    yTop: number,
    thick: number,
    windows: Array<[number, number]>,
  ) => {
    let cur = xStart;
    windows.forEach(([w0, w1]) => {
      if (w0 > cur) wallBar(cur, yTop, w0 - cur, thick);
      doc.setFillColor(255, 255, 255);
      doc.setLineWidth(T);
      doc.rect(px(w0), py(yTop), pm(w1 - w0), pm(thick), 'FD');
      doc.setLineWidth(GOST_STROKES.hairline);
      doc.line(px(w0), py(yTop + thick * 0.5), px(w1), py(yTop + thick * 0.5));
      cur = w1;
    });
    if (cur < xEnd) wallBar(cur, yTop, xEnd - cur, thick);
  };

  outerWallH(-0.2, 24.2, -0.2, wallThickM, T170_PLAN_GEOMETRY.topWindows);
  outerWallH(-0.2, 24.2, 11.8, wallThickM, T170_PLAN_GEOMETRY.bottomWindows);

  // Left wall + flared gate
  wallBar(-0.2, 0.2, wallThickM, 5.7);
  wallBar(-0.2, 8.0, wallThickM, 3.8);
  doc.setLineWidth(M);
  doc.line(px(-0.2), py(5.9), px(-1.1), py(6.7));
  doc.line(px(-0.2), py(8.0), px(-1.1), py(7.2));

  // Right wall + personnel door
  wallBar(23.8, 0.2, wallThickM, 6.1);
  doc.setLineWidth(M);
  doc.line(px(23.8), py(6.3), px(22.9), py(7.1));
  wallBar(23.8, 7.5, wallThickM, 4.3);

  // 10 Structural Columns
  doc.setFillColor(255, 255, 255);
  doc.setLineWidth(M);
  [0, 6, 12, 18, 24].forEach((mx) => {
    [0, 12].forEach((my) => {
      doc.rect(px(mx) - 4.4, py(my) - 5.6, 8.8, 11.2, 'FD');
    });
  });

  // Internal partitions + 45° door swings
  wallBar(4.2, 0.2, partThickM, 5.4);
  wallBar(0.2, 5.4, 1.8, partThickM);
  doc.setLineWidth(M);
  doc.line(px(2.0), py(5.5), px(2.85), py(4.65));
  wallBar(3.1, 5.4, 1.3, partThickM);

  wallBar(18.7, 0.2, partThickM, 5.4);
  wallBar(18.7, 5.4, 1.9, partThickM);
  doc.setLineWidth(M);
  doc.line(px(20.6), py(5.5), px(21.45), py(4.65));
  wallBar(21.7, 5.4, 2.1, partThickM);

  wallBar(19.6, 8.2, partThickM, 3.6);
  wallBar(19.6, 8.2, 1.1, partThickM);
  doc.setLineWidth(M);
  doc.line(px(20.7), py(8.2), px(21.4), py(7.5));
  doc.line(px(22.5), py(8.2), px(21.8), py(7.5));
  wallBar(22.5, 8.2, 1.3, partThickM);

  // Zone dash-dot dividers & transport aisle
  doc.setLineDashPattern([3.5, 1.2, 0.6, 1.2], 0);
  doc.setLineWidth(T);
  doc.line(px(8.4), py(0.2), px(8.4), py(5.8));
  doc.line(px(11.4), py(0.2), px(11.4), py(5.8));
  doc.line(px(5.4), py(8.1), px(5.4), py(11.8));
  doc.line(px(11.4), py(8.1), px(11.4), py(11.8));

  doc.setLineDashPattern([3, 2], 0);
  doc.line(px(0.2), py(5.9), px(23.8), py(5.9));
  doc.line(px(0.2), py(8.0), px(23.8), py(8.0));

  doc.setLineDashPattern([6, 2, 1, 2], 0);
  doc.setLineWidth(GOST_STROKES.hairline);
  doc.line(px(0.4), py(0.8), px(23.6), py(0.8));
  doc.line(px(0.4), py(11.35), px(23.6), py(11.35));

  doc.setLineDashPattern([4, 1.8], 0);
  doc.setLineWidth(T);
  doc.rect(px(11.7), py(0.8), pm(0.6), pm(10.55), 'S');
  doc.setLineDashPattern([], 0);
  doc.setFillColor(255, 255, 255);
  doc.setLineWidth(M);
  doc.rect(px(11.82), py(6.65), pm(0.36), pm(0.6), 'FD');

  gostText(doc, 'Проезд 2,1 м', px(6.4), py(6.95), 4.0, { maxWidth: 180 });
  gostText(doc, 'Кран-балка Q=2,0 т (поз. 18)', px(16.8), py(6.95), 4.0, { maxWidth: 200 });

  // Zone labels
  gostText(doc, 'Моечная', px(2.2), py(0.55), 3.4, { maxWidth: 72 });
  gostText(doc, 'Разборочная', px(6.4), py(0.55), 3.4, { maxWidth: 72 });
  gostText(doc, 'Дефектация', px(9.9), py(0.55), 3.4, { maxWidth: 54 });
  gostText(doc, 'Станочный участок', px(15.1), py(0.55), 3.4, { maxWidth: 120 });
  gostText(doc, 'Наплавка и ТВЧ', px(21.3), py(0.55), 3.4, { maxWidth: 90 });
  gostText(doc, 'Склад обменного фонда', px(2.7), py(8.45), 3.4, { maxWidth: 90 });
  gostText(doc, 'Слесарно-сборочная', px(8.2), py(8.45), 3.4, { maxWidth: 105 });
  gostText(doc, 'Испытательная', px(15.5), py(8.45), 3.4, { maxWidth: 125 });
  gostText(doc, 'Окрасочная', px(21.7), py(8.65), 3.2, { maxWidth: 72 });

  // All 28 floor-mounted equipment boxes
  doc.setFillColor(255, 255, 255);
  doc.setLineWidth(M);
  T170_PLAN_BOXES.forEach((eq) => {
    const cx = px(eq.x);
    const cy = py(eq.y);
    const ew = pm(eq.w);
    const eh = pm(eq.h);
    doc.rect(cx - ew / 2, cy - eh / 2, ew, eh, 'FD');
    gostText(doc, String(eq.pos), cx, cy, 4.0);
  });

  // SPDS Plan Dimensions
  doc.setLineWidth(T);
  [0, 6, 12, 18, 24].forEach((mx) => {
    doc.line(px(mx), py(12.2), px(mx), py(12) + (mx === 0 || mx === 24 ? 32 : 19));
  });
  doc.line(px(0) - 4, py(12) + 15, px(24) + 4, py(12) + 15);
  [0, 6, 12, 18, 24].forEach((mx) => drawDimTick(doc, px(mx), py(12) + 15));
  [3, 9, 15, 21].forEach((mx) => gostText(doc, '6000', px(mx), py(12) + 11.5, 4.4));

  doc.line(px(0) - 4, py(12) + 28, px(24) + 4, py(12) + 28);
  drawDimTick(doc, px(0), py(12) + 28);
  drawDimTick(doc, px(24), py(12) + 28);
  gostText(doc, '24 000', px(12), py(12) + 24.5, 4.8);

  // Right: 12 000
  doc.line(px(24.2), py(0), px(24) + 16, py(0));
  doc.line(px(24.2), py(12), px(24) + 16, py(12));
  doc.line(px(24) + 12, py(0) - 4, px(24) + 12, py(12) + 4);
  drawDimTick(doc, px(24) + 12, py(0));
  drawDimTick(doc, px(24) + 12, py(12));
  gostText(doc, '12 000', px(24) + 8, py(6), 4.6, { angle: 90 });

  // Left Gate: 2100
  doc.line(px(-0.2), py(5.9), px(-1.6), py(5.9));
  doc.line(px(-0.2), py(8.0), px(-1.6), py(8.0));
  drawArrowV(doc, px(-1.35), py(5.9), py(8.0), true);
  gostText(doc, '2100', px(-1.65), py(6.95), 4.0, { angle: 90 });

  // ================= 2. SUPPORT ROLLER (M 1:1) =================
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

  gostText(doc, 'Опорный каток 50-21-147СП (М 1:1)', rx, 22, 5.2, { maxWidth: 230 });

  doc.setLineDashPattern([10, 2, 1.2, 2], 0);
  doc.setLineWidth(GOST_STROKES.hairline);
  doc.line(xL - 32, ry, xR + 30, ry);
  doc.line(rx, ry - rFlange - 12, rx, ry + rFlange + 10);
  doc.setLineDashPattern([], 0);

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

  drawPolygonHatch45(doc, upperPoly, 3.2);

  doc.setLineWidth(S);
  for (let i = 0; i < upperPoly.length; i++) {
    const p1 = upperPoly[i];
    const p2 = upperPoly[(i + 1) % upperPoly.length];
    doc.line(p1[0], p1[1], p2[0], p2[1]);
  }

  // M12-6H blind threaded holes (masked white over hatching)
  [
    { startX: xL, dir: 1 },
    { startX: xR, dir: -1 },
  ].forEach((h) => {
    const yC = ry - boltRadius;
    const xThreadEnd = h.startX + h.dir * (boltDepth - 3.5);
    const xDrillStart = h.startX + h.dir * boltDepth;
    const xTip = h.startX + h.dir * (boltDepth + 3.0);

    // Fill white polygon (2 triangles) cleanly over hatch
    doc.setFillColor(255, 255, 255);
    doc.rect(
      Math.min(h.startX, xDrillStart),
      yC - boltMinorHalf,
      Math.abs(xDrillStart - h.startX),
      boltMinorHalf * 2,
      'F',
    );
    doc.triangle(xDrillStart, yC - boltMinorHalf, xTip, yC, xDrillStart, yC + boltMinorHalf, 'F');

    doc.setLineWidth(S);
    doc.line(h.startX, yC - boltMinorHalf, xDrillStart, yC - boltMinorHalf);
    doc.line(xDrillStart, yC - boltMinorHalf, xTip, yC);
    doc.line(xTip, yC, xDrillStart, yC + boltMinorHalf);
    doc.line(xDrillStart, yC + boltMinorHalf, h.startX, yC + boltMinorHalf);
    doc.line(h.startX, yC - boltMinorHalf, h.startX, yC + boltMinorHalf);
    doc.line(xThreadEnd, yC - boltMajorHalf, xThreadEnd, yC + boltMajorHalf);

    doc.setLineWidth(T);
    doc.line(h.startX, yC - boltMajorHalf, xThreadEnd, yC - boltMajorHalf);
    doc.line(h.startX, yC + boltMajorHalf, xThreadEnd, yC + boltMajorHalf);

    doc.setLineDashPattern([4, 1.2, 0.6, 1.2], 0);
    doc.setLineWidth(GOST_STROKES.hairline);
    doc.line(h.startX - h.dir * 5, yC, xTip + h.dir * 4, yC);
    doc.setLineDashPattern([], 0);
  });

  // Lower External View
  const lowerPts: Array<[number, number]> = [
    [xL, ry],
    [xL, ry + rFlange],
    [xGL - 4, ry + rFlange],
    [xGL, ry + rTread],
    [xGR, ry + rTread],
    [xGR + 4, ry + rFlange],
    [xR, ry + rFlange],
    [xR, ry],
  ];
  doc.setLineWidth(S);
  for (let i = 0; i < lowerPts.length - 1; i++) {
    doc.line(lowerPts[i][0], lowerPts[i][1], lowerPts[i + 1][0], lowerPts[i + 1][1]);
  }
  doc.setLineWidth(M);
  doc.line(xGL - 4, ry, xGL - 4, ry + rFlange);
  doc.line(xGL, ry, xGL, ry + rTread);
  doc.line(xGR, ry, xGR, ry + rTread);
  doc.line(xGR + 4, ry, xGR + 4, ry + rFlange);

  // Roller Dimensions
  doc.setLineWidth(T);
  // Ø210h11
  doc.line(xGL, ry - rTread, xL - 16, ry - rTread);
  doc.line(xGL, ry + rTread, xL - 16, ry + rTread);
  drawArrowV(doc, xL - 12, ry - rTread, ry + rTread, true);
  gostText(doc, 'Ø210h11', xL - 15.5, ry - 24, 4.0, { angle: 90 });

  // Ø246
  doc.line(xL, ry - rFlange, xL - 29, ry - rFlange);
  doc.line(xL, ry + rFlange, xL - 29, ry + rFlange);
  drawArrowV(doc, xL - 25, ry - rFlange, ry + rFlange, true);
  gostText(doc, 'Ø246', xL - 28.5, ry - 24, 4.0, { angle: 90 });

  // Broken Ø130H7
  doc.line(xR - chamferLen, ry - rBore, xR + 16, ry - rBore);
  drawArrowV(doc, xR + 12, ry - rBore, ry + 7, false);
  gostText(doc, 'Ø130H7', xR + 8.5, ry - 32, 4.0, { angle: 90 });

  // Broken Ø86
  doc.line(xR - boreDepth, ry - rInner, xR + 28, ry - rInner);
  drawArrowV(doc, xR + 24, ry - rInner, ry + 7, false);
  gostText(doc, 'Ø86', xR + 20.5, ry - 22, 4.0, { angle: 90 });

  // 98 +0,87
  doc.line(xGL, ry + rTread, xGL, ry + rFlange + 16);
  doc.line(xGR, ry + rTread, xGR, ry + rFlange + 16);
  drawArrowH(doc, xGL, xGR, ry + rFlange + 12);
  gostText(doc, '98', rx - 3.0, ry + rFlange + 8.8, 4.0);
  gostText(doc, '+0,87', rx + 0.8, ry + rFlange + 7.2, 2.5, { align: 'left' });

  // 166
  doc.line(xL, ry + rFlange, xL, ry + rFlange + 29);
  doc.line(xR, ry + rFlange, xR, ry + rFlange + 29);
  drawArrowH(doc, xL, xR, ry + rFlange + 25);
  gostText(doc, '166', rx, ry + rFlange + 21.8, 4.2);

  // Surface Roughness
  drawRoughnessMark(doc, rx + 18, ry - rTread, 'Ra 3,2');
  drawRoughnessMark(doc, xR + 2, ry - rBore, 'Ra 1,6');

  // Leader Callouts
  doc.setFillColor(0, 0, 0);
  doc.circle(xL + 8, ry - boltRadius, 0.6, 'F');
  doc.setLineWidth(T);
  doc.line(xL + 8, ry - boltRadius, xL - 10, ry - rFlange - 6);
  doc.line(xL - 10, ry - rFlange - 6, xL - 38, ry - rFlange - 6);
  gostText(doc, '8 отв. М12-6H', xL - 24, ry - rFlange - 9, 3.4, { maxWidth: 28 });

  doc.circle(xR - 5, ry - (rBore + rCone) / 2, 0.6, 'F');
  doc.line(xR - 5, ry - (rBore + rCone) / 2, xR + 12, ry - rFlange - 6);
  doc.line(xR + 12, ry - rFlange - 6, xR + 38, ry - rFlange - 6);
  gostText(doc, 'Ø146×15°', xR + 25, ry - rFlange - 9, 3.4, { maxWidth: 26 });

  // ================= 3. ROUTE & TEP TABLES (Bottom-Left) =================
  const rtX = 34;
  const rtY = 354;
  const rtColW = [14, 174, 124, 34, 29, 29];
  const rtTotalW = rtColW.reduce((a, b) => a + b, 0);
  const rtHeaderH = 9;
  const rtRowH = 11.4;
  const rtTotalH = rtHeaderH + ROLLER_ROUTE.length * rtRowH;

  gostText(doc, 'Маршрутный технологический процесс восстановления катка 50-21-147СП', rtX + rtTotalW / 2, rtY - 4.5, 4.2);
  doc.setFillColor(255, 255, 255);
  doc.setLineWidth(S);
  doc.rect(rtX, rtY, rtTotalW, rtTotalH, 'FD');
  doc.line(rtX, rtY + rtHeaderH, rtX + rtTotalW, rtY + rtHeaderH);

  let rAcc = rtX;
  ['Оп.', 'Наименование операции', 'Оборудование', 'Деф.', 'Tо, мин', 'Tшт.к'].forEach((hdr, i) => {
    if (i > 0) {
      doc.setLineWidth(T);
      doc.line(rAcc, rtY, rAcc, rtY + rtTotalH);
    }
    gostText(doc, hdr, rAcc + rtColW[i] / 2, rtY + rtHeaderH / 2, 3.2, { maxWidth: rtColW[i] - 2 });
    rAcc += rtColW[i];
  });

  ROLLER_ROUTE.forEach((op, rowIdx) => {
    const ryPos = rtY + rtHeaderH + rowIdx * rtRowH;
    const cy = ryPos + rtRowH / 2;
    if (rowIdx > 0) {
      doc.setLineWidth(T);
      doc.line(rtX, ryPos, rtX + rtTotalW, ryPos);
    }
    const defectRef = ['—', '1–5', '1, 2', '1, 2', '1, 2, 5', '1', '3', '4', '1–5'][rowIdx] ?? '—';
    const vals = [
      op.opNum,
      op.opName.replace('^{+0,87}', '+0,87'),
      op.equipment,
      defectRef,
      op.tMainMin.toFixed(1).replace('.', ','),
      op.tPieceCalcMin.toFixed(1).replace('.', ','),
    ];
    let cAcc = rtX;
    vals.forEach((v, cIdx) => {
      const cw = rtColW[cIdx];
      const isLeft = cIdx === 1 || cIdx === 2;
      gostText(doc, v, isLeft ? cAcc + 2 : cAcc + cw / 2, cy, 3.0, {
        align: isLeft ? 'left' : 'center',
        maxWidth: cw - 3,
      });
      cAcc += cw;
    });
  });

  // TEP Table
  const tepY = 492;
  const tepColW = [214, 190];
  const tepRowH = 10.5;
  const tepTotalH = 8.5 + T170_TEP_ROWS.length * tepRowH;
  gostText(doc, 'Основные технико-экономические показатели участка', rtX + rtTotalW / 2, tepY - 4.5, 4.2);
  doc.setFillColor(255, 255, 255);
  doc.setLineWidth(S);
  doc.rect(rtX, tepY, rtTotalW, tepTotalH, 'FD');
  doc.line(rtX, tepY + 8.5, rtX + rtTotalW, tepY + 8.5);
  doc.setLineWidth(T);
  doc.line(rtX + tepColW[0], tepY, rtX + tepColW[0], tepY + tepTotalH);
  gostText(doc, 'Показатель проекта', rtX + tepColW[0] / 2, tepY + 4.25, 3.2);
  gostText(doc, 'Принятое значение', rtX + tepColW[0] + tepColW[1] / 2, tepY + 4.25, 3.2);
  T170_TEP_ROWS.forEach(([k, v], idx) => {
    const yR = tepY + 8.5 + idx * tepRowH;
    if (idx > 0) doc.line(rtX, yR, rtX + rtTotalW, yR);
    gostText(doc, k, rtX + 3, yR + tepRowH / 2, 3.1, { align: 'left', maxWidth: tepColW[0] - 5 });
    gostText(doc, v, rtX + tepColW[0] + 3, yR + tepRowH / 2, 3.1, { align: 'left', maxWidth: tepColW[1] - 5 });
  });

  // ================= 4. TECHNICAL REQUIREMENTS (x=452..637, y=354..574) =================
  gostText(doc, 'Технические требования', 452 + 92.5, 349.5, 4.2);
  doc.setLineWidth(T);
  doc.line(452 + 62, 352.2, 452 + 123, 352.2);
  T170_TECH_REQ_LINES.forEach((line, idx) => {
    gostText(doc, line, 452, 360 + idx * 8.2, 3.3, { align: 'left', maxWidth: 184 });
  });

  // ================= 5. EQUIPMENT SPECIFICATION (Flush above Title Block) =================
  const specX = 651;
  const specW = 185;
  const specBottom = 534;
  const specHeaderH = 9;
  const specRowH = 9.0;
  const specTotalH = specHeaderH + (T170_SPEC_ROWS.length + 1) * specRowH;
  const specY = specBottom - specTotalH; // 354
  const specCols = [0, 8, 38, 128, 137, 164, 185];

  gostText(doc, 'Ведомость оборудования', specX + specW / 2, specY - 4.5, 4.2);
  doc.setFillColor(255, 255, 255);
  doc.setLineWidth(S);
  doc.rect(specX, specY, specW, specTotalH, 'FD');

  specCols.slice(1, -1).forEach((cx) => {
    doc.setLineWidth(T);
    doc.line(specX + cx, specY, specX + cx, specY + specTotalH);
  });
  doc.setLineWidth(S);
  doc.line(specX, specY + specHeaderH, specX + specW, specY + specHeaderH);

  gostText(doc, 'Поз', specX + 4, specY + 4.5, 3.1, { maxWidth: 7 });
  gostText(doc, 'Обозначение', specX + 23, specY + 4.5, 3.1, { maxWidth: 28 });
  gostText(doc, 'Наименование', specX + 83, specY + 4.5, 3.2, { maxWidth: 86 });
  gostText(doc, 'Кол.', specX + 132.5, specY + 4.5, 3.0, { maxWidth: 8 });
  gostText(doc, 'Габариты, мм', specX + 150.5, specY + 4.5, 3.0, { maxWidth: 25 });
  gostText(doc, 'Примечание', specX + 174.5, specY + 4.5, 3.0, { maxWidth: 19 });

  T170_SPEC_ROWS.forEach((row, i) => {
    const ryPos = specY + specHeaderH + i * specRowH;
    const cy = ryPos + specRowH / 2;
    if (i > 0) {
      doc.setLineWidth(T);
      doc.line(specX, ryPos, specX + specW, ryPos);
    }
    gostText(doc, row.pos, specX + 4, cy, 3.2, { maxWidth: 6.5 });
    gostText(doc, row.code, specX + 23, cy, 3.1, { maxWidth: 27 });
    gostText(doc, row.name, specX + 40, cy, 3.1, { align: 'left', maxWidth: 86 });
    gostText(doc, row.qty, specX + 132.5, cy, 3.2, { maxWidth: 7.5 });
    gostText(doc, row.dims, specX + 150.5, cy, 3.1, { maxWidth: 25 });
    gostText(doc, row.note, specX + 174.5, cy, 3.0, { maxWidth: 19 });
  });

  // ИТОГО row
  const totRowY = specY + specHeaderH + T170_SPEC_ROWS.length * specRowH;
  const totCy = totRowY + specRowH / 2;
  doc.setLineWidth(S);
  doc.line(specX, totRowY, specX + specW, totRowY);
  gostText(doc, 'ИТОГО по участку', specX + 40, totCy, 3.2, { align: 'left', maxWidth: 86 });
  gostText(doc, '29', specX + 132.5, totCy, 3.2, { maxWidth: 7.5 });
  gostText(doc, 'S=65,18 м²', specX + 150.5, totCy, 3.0, { maxWidth: 25 });
  gostText(doc, '263,5 кВт', specX + 174.5, totCy, 3.0, { maxWidth: 19 });

  // ================= 6. FORM 1 TITLE BLOCK =================
  drawForm1TitleBlock(doc, 651, 534, designation, ['Участок ремонта', 'трансмиссии Т-170'], '1:50; 1:1');

  return Buffer.from(doc.output('arraybuffer'));
}
