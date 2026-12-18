import fs from 'node:fs';
import path from 'node:path';
import { jsPDF } from 'jspdf';
import {
  GOST_DIMENSIONS,
  GOST_FONT,
  GOST_STROKES,
  KOMPAS_WATERMARK,
  SHEET_PAPER_BLEED,
} from '../../drawings/gostConfig';
import {
  ROLLER_DEFECTS,
  ROLLER_ROUTE,
  T170_PROJECT,
} from './t170Data';
import {
  T170_KKS_LAYOUT,
  T170_MK_LAYOUT,
  T170_PLAN_BOXES,
  T170_PLAN_GEOMETRY,
  T170_PLAN_ZONE_EXPLICATION,
  T170_ROLLER_GEOMETRY,
  T170_SHEET2_SPLIT,
  T170_SPEC_GROUPED_ENTRIES,
  T170_STAMP_COLS,
  T170_TECH_REQ_LINES,
  T170_TEP_ROWS,
  buildRollerMkSheets,
  type RollerMkRow,
} from './t170A1Layout';

const PT_PER_MM = 72 / 25.4;

function normalizeGostPdfText(text: string): string {
  return text.replace(/[Øø]/g, '⌀').replace(/×/g, 'x');
}

function gostText(
  doc: jsPDF,
  rawText: string,
  x: number,
  y: number,
  gostHeightMm: number,
  opts?: {
    align?: 'left' | 'center' | 'right';
    maxWidth?: number;
    angle?: number;
  },
) {
  const text = normalizeGostPdfText(rawText);
  let ptSize = (gostHeightMm / GOST_FONT.capRatio) * PT_PER_MM;
  doc.setFontSize(ptSize);
  let actualCapMm = gostHeightMm;

  if (opts?.maxWidth) {
    const w = doc.getTextWidth(text);
    if (w > opts.maxWidth && w > 0) {
      const factor = Math.max(0.42, opts.maxWidth / w);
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

function drawLeftMarginBoxes(doc: jsPDF, topY: number, bottomY: number) {
  const S = GOST_STROKES.thick;
  const invTop = bottomY - 145;
  const spravTop = topY;

  doc.setDrawColor(0, 0, 0);
  doc.setFillColor(255, 255, 255);
  doc.setLineWidth(S);

  // Нижняя полоса 145 мм (5 ячеек: 25 + 35 + 25 + 25 + 35 мм снизу вверх)
  doc.rect(8, invTop, 12, 145, 'FD');
  doc.line(13, invTop, 13, bottomY);
  doc.line(8, bottomY - 25, 20, bottomY - 25);
  doc.line(8, bottomY - 60, 20, bottomY - 60);
  doc.line(8, bottomY - 85, 20, bottomY - 85);
  doc.line(8, bottomY - 110, 20, bottomY - 110);

  gostText(doc, 'Инв. № подл.', 10.5, bottomY - 12.5, 2.75, { angle: 90, maxWidth: 19.5 });
  gostText(doc, 'Подп. и дата', 10.5, bottomY - 42.5, 2.85, { angle: 90, maxWidth: 29 });
  gostText(doc, 'Взам. инв. №', 10.5, bottomY - 72.5, 2.75, { angle: 90, maxWidth: 19.5 });
  gostText(doc, 'Инв. № дубл.', 10.5, bottomY - 97.5, 2.75, { angle: 90, maxWidth: 19.5 });
  gostText(doc, 'Подп. и дата', 10.5, bottomY - 127.5, 2.85, { angle: 90, maxWidth: 29 });

  // Верхняя полоса 120 мм (2 ячейки: 60 + 60 мм)
  if (spravTop + 120 <= invTop - 10) {
    doc.rect(8, spravTop, 12, 120, 'FD');
    doc.line(13, spravTop, 13, spravTop + 120);
    doc.line(8, spravTop + 60, 20, spravTop + 60);
    gostText(doc, 'Перв. примен.', 10.5, spravTop + 30, 2.9, { angle: 90, maxWidth: 50 });
    gostText(doc, 'Справ. №', 10.5, spravTop + 90, 2.9, { angle: 90, maxWidth: 50 });
  }
}

function drawGostSheetBase(doc: jsPDF, topLeftDesignation: string, drawLeftBoxes = true) {
  const { width: W, height: H, marginLeft, marginTop, marginRight, marginBottom } =
    GOST_DIMENSIONS.A1;
  const S = GOST_STROKES.thick;
  const innerW = W - marginLeft - marginRight;
  const innerH = H - marginTop - marginBottom;
  const frameBottom = marginTop + innerH;

  doc.setDrawColor(0, 0, 0);
  // Тонкая внешняя рамка формата по ГОСТ 2.301-68 по точному контуру А1 (841 × 594 мм); снаружи остаётся белое поле 5 мм со всех 4 сторон
  doc.setLineWidth(GOST_STROKES.outerFrame);
  doc.rect(0, 0, W, H, 'S');

  doc.setLineWidth(S);
  doc.rect(marginLeft, marginTop, innerW, innerH, 'S');

  // Левые боковые графы (Инв. № подл., Перв. примен., Справ. № — подписи и даты пустые!)
  if (drawLeftBoxes) {
    drawLeftMarginBoxes(doc, Math.max(marginTop + 25, frameBottom - 145 - 135), frameBottom);
  }

  // Верхний левый перевёрнутый на 180° штамп
  doc.setFillColor(255, 255, 255);
  doc.rect(marginLeft, marginTop, 70, 14, 'FD');
  gostText(doc, topLeftDesignation, marginLeft + 35, marginTop + 7, 5.2, { angle: 180, maxWidth: 58 });

  // Надписи КОМПАС-3D v23
  gostText(doc, KOMPAS_WATERMARK.copyright, 4.4, H - 8, 2.8, { align: 'left', angle: 90 });
  gostText(doc, KOMPAS_WATERMARK.nonCommercial, marginLeft, H - 2.6, 2.8, { align: 'left' });
}

function drawForm1TitleBlock(
  doc: jsPDF,
  x: number,
  y: number,
  opts: {
    designation: string;
    titleLines: string[];
    materialLine?: string;
    massValue?: string;
    scale: string;
    sheetNum: string;
    sheetCount: string;
    showBottomNotes?: boolean;
  },
) {
  const w = 185;
  const h = 55;
  const S = GOST_STROKES.thick;
  const t = GOST_STROKES.thin;

  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(S);
  doc.rect(x, y, w, h, 'FD');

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

  gostText(doc, T170_PROJECT.studentShort, x + 18, y + 22.5, 3.4, { align: 'left', maxWidth: 21 });
  gostText(doc, T170_PROJECT.reviewerShort, x + 18, y + 27.5, 3.4, { align: 'left', maxWidth: 21 });

  doc.setLineWidth(S);
  doc.line(x + 65, y + 15, x + 185, y + 15);
  doc.line(x + 65, y + 40, x + 185, y + 40);
  doc.line(x + 135, y + 15, x + 135, y + 55);

  gostText(doc, opts.designation, x + 125, y + 7.5, 6.2, { maxWidth: 108 });

  opts.titleLines.forEach((line, idx) => {
    const baseY = opts.titleLines.length === 1 ? y + 27.5 : y + 22.5 + idx * 10.5;
    gostText(doc, line, x + 100, baseY, opts.titleLines.length === 1 ? 8.2 : 6.2, { maxWidth: 64 });
  });

  if (opts.materialLine) {
    gostText(doc, opts.materialLine, x + 100, y + 47.5, 4.6, { maxWidth: 66 });
  }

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
  if (opts.massValue) gostText(doc, opts.massValue, x + 158.5, y + 27.5, 4.6, { maxWidth: 15 });
  gostText(doc, opts.scale, x + 176, y + 27.5, 4.8, { maxWidth: 16 });

  gostText(doc, 'Лист', x + 138, y + 37.5, 3.0, { align: 'left', maxWidth: 12 });
  gostText(doc, opts.sheetNum, x + 151.5, y + 37.5, 3.4);
  gostText(doc, 'Листов', x + 159.5, y + 37.5, 3.0, { align: 'left', maxWidth: 15 });
  gostText(doc, opts.sheetCount, x + 179.5, y + 37.5, 3.4);

  gostText(doc, `${T170_PROJECT.institution} гр. ${T170_PROJECT.group}`, x + 160, y + 47.5, 5.4, {
    maxWidth: 44,
  });

  if (opts.showBottomNotes !== false) {
    gostText(doc, 'Копировал', x + 115, y + 57.2, 2.9);
    gostText(doc, 'Формат   А1', x + 174, y + 57.2, 2.9);
  }
}

function renderSheet1Plan(doc: jsPDF) {
  const S = GOST_STROKES.thick;
  const M = GOST_STROKES.medium;
  const T = GOST_STROKES.thin;
  const designation = T170_PROJECT.planDesignation; // КР 23.02.04.1370-26 ПЦ

  drawGostSheetBase(doc, designation);

  const { scale: planScale, x: planX, y: planY, w: planW, wallThickM, partThickM } =
    T170_PLAN_GEOMETRY;
  const px = (m: number) => planX + m * planScale;
  const py = (m: number) => planY + m * planScale;
  const pm = (m: number) => m * planScale;

  gostText(
    doc,
    'План участка по ремонту узлов трансмиссии трактора Т-170 (М 1 : 50)',
    planX + planW / 2,
    24,
    5.8,
    { maxWidth: 340 },
  );

  doc.setLineDashPattern([6, 1.8, 0.8, 1.8], 0);
  doc.setLineWidth(GOST_STROKES.hairline);
  [0, 6, 12, 18, 24].forEach((mx) => doc.line(px(mx), py(0) - 14, px(mx), py(12) + 12));
  [0, 12].forEach((my) => doc.line(px(0) - 14, py(my), px(24) + 12, py(my)));
  doc.setLineDashPattern([], 0);

  doc.setFillColor(255, 255, 255);
  doc.setLineWidth(T);
  [0, 6, 12, 18, 24].forEach((mx, idx) => {
    doc.circle(px(mx), py(0) - 18.5, 4.5, 'FD');
    gostText(doc, String(idx + 1), px(mx), py(0) - 18.5, 4.2);
  });
  [
    { label: 'Б', my: 0 },
    { label: 'А', my: 12 },
  ].forEach((ay) => {
    doc.circle(px(0) - 18.5, py(ay.my), 4.5, 'FD');
    gostText(doc, ay.label, px(0) - 18.5, py(ay.my), 4.2);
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

  const drawArcPdf = (cx: number, cy: number, r: number, startRad: number, endRad: number) => {
    doc.setLineDashPattern([1.8, 1.2], 0);
    doc.setLineWidth(GOST_STROKES.hairline);
    const steps = 16;
    let prevX = cx + r * Math.cos(startRad);
    let prevY = cy + r * Math.sin(startRad);
    for (let i = 1; i <= steps; i++) {
      const a = startRad + ((endRad - startRad) * i) / steps;
      const nx = cx + r * Math.cos(a);
      const ny = cy + r * Math.sin(a);
      doc.line(prevX, prevY, nx, ny);
      prevX = nx;
      prevY = ny;
    }
    doc.setLineDashPattern([], 0);
  };

  // Левая стена и распашные ворота 2100 (петли, створки 45°, дуги открывания)
  wallBar(-0.2, 0.2, wallThickM, 5.7);
  wallBar(-0.2, 8.0, wallThickM, 3.8);
  doc.setFillColor(0, 0, 0);
  doc.circle(px(-0.2), py(5.9), 0.8, 'F');
  doc.circle(px(-0.2), py(8.0), 0.8, 'F');
  doc.setLineWidth(M);
  doc.line(px(-0.2), py(5.9), px(-0.2 - 1.05 * 0.707), py(5.9 + 1.05 * 0.707));
  doc.line(px(-0.2), py(8.0), px(-0.2 - 1.05 * 0.707), py(8.0 - 1.05 * 0.707));
  drawArcPdf(px(-0.2), py(5.9), pm(1.05), Math.PI / 2, (3 * Math.PI) / 4);
  drawArcPdf(px(-0.2), py(8.0), pm(1.05), -Math.PI / 2, -(3 * Math.PI) / 4);

  // Правая стена и дверь с дугой открывания
  wallBar(23.8, 0.2, wallThickM, 6.1);
  doc.setFillColor(0, 0, 0);
  doc.circle(px(23.8), py(6.3), 0.7, 'F');
  doc.setLineWidth(M);
  doc.line(px(23.8), py(6.3), px(23.8 - 1.2 * 0.707), py(6.3 + 1.2 * 0.707));
  drawArcPdf(px(23.8), py(6.3), pm(1.2), Math.PI / 2, (3 * Math.PI) / 4);
  wallBar(23.8, 7.5, wallThickM, 4.3);

  doc.setFillColor(255, 255, 255);
  doc.setLineWidth(M);
  [0, 6, 12, 18, 24].forEach((mx) => {
    [0, 12].forEach((my) => {
      doc.rect(px(mx) - 4.4, py(my) - 5.6, 8.8, 11.2, 'FD');
    });
  });

  // Перегородка мойки и дверь с петлёй и дугой
  wallBar(4.2, 0.2, partThickM, 5.4);
  wallBar(0.2, 5.4, 1.8, partThickM);
  doc.setFillColor(0, 0, 0);
  doc.circle(px(2.0), py(5.4), 0.7, 'F');
  doc.setLineWidth(M);
  doc.line(px(2.0), py(5.4), px(2.0 + 1.1 * 0.707), py(5.4 - 1.1 * 0.707));
  drawArcPdf(px(2.0), py(5.4), pm(1.1), 0, -Math.PI / 4);
  wallBar(3.1, 5.4, 1.3, partThickM);

  // Перегородка сварки/ТВЧ и дверь с петлёй и дугой
  wallBar(18.7, 0.2, partThickM, 5.4);
  wallBar(18.7, 5.4, 1.9, partThickM);
  doc.setFillColor(0, 0, 0);
  doc.circle(px(20.6), py(5.4), 0.7, 'F');
  doc.setLineWidth(M);
  doc.line(px(20.6), py(5.4), px(20.6 + 1.1 * 0.707), py(5.4 - 1.1 * 0.707));
  drawArcPdf(px(20.6), py(5.4), pm(1.1), 0, -Math.PI / 4);
  wallBar(21.7, 5.4, 2.1, partThickM);

  // Перегородка окрасочной и двустворчатая дверь
  wallBar(19.6, 8.2, partThickM, 3.6);
  wallBar(19.6, 8.2, 1.1, partThickM);
  doc.setFillColor(0, 0, 0);
  doc.circle(px(20.7), py(8.2), 0.7, 'F');
  doc.circle(px(22.5), py(8.2), 0.7, 'F');
  doc.setLineWidth(M);
  doc.line(px(20.7), py(8.2), px(20.7 + 0.9 * 0.707), py(8.2 - 0.9 * 0.707));
  doc.line(px(22.5), py(8.2), px(22.5 - 0.9 * 0.707), py(8.2 - 0.9 * 0.707));
  drawArcPdf(px(20.7), py(8.2), pm(0.9), 0, -Math.PI / 4);
  drawArcPdf(px(22.5), py(8.2), pm(0.9), Math.PI, (5 * Math.PI) / 4);
  wallBar(22.5, 8.2, 1.3, partThickM);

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

  gostText(doc, 'Проезд 2,1 м', px(6.0), py(6.95), 4.0, { maxWidth: 180 });
  gostText(doc, 'Кран-балка Q=2,0 т (поз. 18)', px(17.5), py(6.95), 4.0, { maxWidth: 200 });

  gostText(doc, 'I. Моечная', px(2.2), py(0.52), 3.3, { maxWidth: 70 });
  gostText(doc, 'II. Разборочная', px(7.2), py(0.52), 3.2, { maxWidth: 44 });
  gostText(doc, 'III. Дефектация', px(9.9), py(0.52), 3.2, { maxWidth: 54 });
  gostText(doc, 'IV. Станочный участок', px(15.5), py(0.52), 3.3, { maxWidth: 112 });
  gostText(doc, 'Наплавка и ТВЧ', px(21.3), py(0.52), 3.3, { maxWidth: 86 });
  gostText(doc, 'V. Склад фонда', px(2.7), py(8.45), 3.3, { maxWidth: 90 });
  gostText(doc, 'Слесарно-сборочная', px(8.4), py(8.45), 3.3, { maxWidth: 102 });
  gostText(doc, 'VI. Испытательная', px(16.0), py(8.45), 3.3, { maxWidth: 116 });
  gostText(doc, 'Окрасочная', px(21.7), py(8.65), 3.2, { maxWidth: 72 });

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
  doc.setFillColor(255, 255, 255);
  doc.rect(px(12) - 10, py(12) + 21.8, 20, 5.2, 'F');
  gostText(doc, '24 000', px(12), py(12) + 24.5, 4.8);

  doc.line(px(24.2), py(0), px(24) + 16, py(0));
  doc.line(px(24.2), py(12), px(24) + 16, py(12));
  doc.line(px(24) + 12, py(0) - 4, px(24) + 12, py(12) + 4);
  drawDimTick(doc, px(24) + 12, py(0));
  drawDimTick(doc, px(24) + 12, py(12));
  gostText(doc, '12 000', px(24) + 8, py(6), 4.6, { angle: 90 });

  doc.line(px(-0.2), py(5.9), px(-1.6), py(5.9));
  doc.line(px(-0.2), py(8.0), px(-1.6), py(8.0));
  drawArrowV(doc, px(-1.35), py(5.9), py(8.0), true);
  gostText(doc, '2100', px(-1.65), py(6.95), 4.0, { angle: 90 });

  // Экспликация отделений
  const expX = 36;
  const expY = 382;
  const expColW = [16, 222, 46];
  const expW = expColW.reduce((a, b) => a + b, 0);
  const expRowH = 9.5;
  const expH = 9 + T170_PLAN_ZONE_EXPLICATION.length * expRowH;
  gostText(doc, 'Экспликация отделений участка', expX + expW / 2, expY - 4.5, 4.4);
  doc.setFillColor(255, 255, 255);
  doc.setLineWidth(S);
  doc.rect(expX, expY, expW, expH, 'FD');
  doc.line(expX, expY + 9, expX + expW, expY + 9);
  doc.setLineWidth(T);
  doc.line(expX + expColW[0], expY, expX + expColW[0], expY + expH);
  doc.line(expX + expColW[0] + expColW[1], expY, expX + expColW[0] + expColW[1], expY + expH);
  gostText(doc, 'Поз.', expX + expColW[0] / 2, expY + 4.5, 3.2);
  gostText(doc, 'Наименование отделения', expX + expColW[0] + expColW[1] / 2, expY + 4.5, 3.2);
  gostText(doc, 'Площадь', expX + expColW[0] + expColW[1] + expColW[2] / 2, expY + 4.5, 3.2);
  T170_PLAN_ZONE_EXPLICATION.forEach((z, idx) => {
    const ryPos = expY + 9 + idx * expRowH;
    const cy = ryPos + expRowH / 2;
    if (idx > 0) doc.line(expX, ryPos, expX + expW, ryPos);
    gostText(doc, z.num, expX + expColW[0] / 2, cy, 3.2);
    gostText(doc, z.name, expX + expColW[0] + 3, cy, 3.2, { align: 'left', maxWidth: expColW[1] - 5 });
    gostText(doc, z.area, expX + expColW[0] + expColW[1] + expColW[2] / 2, cy, 3.2);
  });

  // ТЭП участка
  const tepX = 336;
  const tepY = 382;
  const tepColW = [148, 118];
  const tepW = tepColW[0] + tepColW[1];
  const tepRowH = 11.5;
  const tepH = 9 + T170_TEP_ROWS.length * tepRowH;
  gostText(doc, 'Технико-экономические показатели', tepX + tepW / 2, tepY - 4.5, 4.4);
  doc.setFillColor(255, 255, 255);
  doc.setLineWidth(S);
  doc.rect(tepX, tepY, tepW, tepH, 'FD');
  doc.line(tepX, tepY + 9, tepX + tepW, tepY + 9);
  doc.setLineWidth(T);
  doc.line(tepX + tepColW[0], tepY, tepX + tepColW[0], tepY + tepH);
  gostText(doc, 'Показатель', tepX + tepColW[0] / 2, tepY + 4.5, 3.2);
  gostText(doc, 'Значение', tepX + tepColW[0] + tepColW[1] / 2, tepY + 4.5, 3.2);
  T170_TEP_ROWS.forEach(([k, v], idx) => {
    const ryPos = tepY + 9 + idx * tepRowH;
    const cy = ryPos + tepRowH / 2;
    if (idx > 0) doc.line(tepX, ryPos, tepX + tepW, ryPos);
    gostText(doc, k, tepX + 2.5, cy, 3.0, { align: 'left', maxWidth: tepColW[0] - 4 });
    gostText(doc, v, tepX + tepColW[0] + 2.5, cy, 3.0, { align: 'left', maxWidth: tepColW[1] - 4 });
  });

  // Сгруппированный перечень оборудования над Форма 1
  const specW = 220;
  const specX = 836 - specW;
  const specBottom = 534;
  const specHeaderH = 9;
  const specRowH = 8.4;
  const specTotalRows = T170_SPEC_GROUPED_ENTRIES.length + 1;
  const specTotalH = specHeaderH + specTotalRows * specRowH;
  const specY = specBottom - specTotalH;
  const specCols = [0, 9, 43, 153, 163, 196, 220];

  gostText(doc, 'Перечень оборудования участка', specX + specW / 2, specY - 4.5, 4.4);
  doc.setFillColor(255, 255, 255);
  doc.setLineWidth(S);
  doc.rect(specX, specY, specW, specTotalH, 'FD');
  doc.line(specX, specY + specHeaderH, specX + specW, specY + specHeaderH);

  specCols.slice(1, -1).forEach((cx) => {
    doc.setLineWidth(T);
    doc.line(specX + cx, specY, specX + cx, specY + specHeaderH);
  });

  gostText(doc, 'Поз', specX + 4.5, specY + 4.5, 3.0, { maxWidth: 8 });
  gostText(doc, 'Обозначение', specX + 26, specY + 4.5, 3.0, { maxWidth: 32 });
  gostText(doc, 'Наименование', specX + 98, specY + 4.5, 3.1, { maxWidth: 106 });
  gostText(doc, 'Кол', specX + 158, specY + 4.5, 3.0, { maxWidth: 9 });
  gostText(doc, 'Габариты, мм', specX + 179.5, specY + 4.5, 3.0, { maxWidth: 31 });
  gostText(doc, 'Примеч.', specX + 208, specY + 4.5, 2.9, { maxWidth: 22 });

  T170_SPEC_GROUPED_ENTRIES.forEach((entry, idx) => {
    const ryPos = specY + specHeaderH + idx * specRowH;
    const cy = ryPos + specRowH / 2;
    if (idx > 0) {
      doc.setLineWidth(T);
      doc.line(specX, ryPos, specX + specW, ryPos);
    }
    if (entry.kind === 'group') {
      doc.setFillColor(248, 250, 252);
      doc.rect(specX + 0.4, ryPos + 0.3, specW - 0.8, specRowH - 0.6, 'F');
      gostText(doc, entry.title, specX + specW / 2, cy, 3.1, { maxWidth: specW - 8 });
      return;
    }
    const r = entry.row;
    specCols.slice(1, -1).forEach((cx) => {
      doc.setLineWidth(T);
      doc.line(specX + cx, ryPos, specX + cx, ryPos + specRowH);
    });
    gostText(doc, r.pos, specX + 4.5, cy, 3.1, { maxWidth: 7.5 });
    gostText(doc, r.code, specX + 26, cy, 3.0, { maxWidth: 32 });
    gostText(doc, r.name, specX + 45, cy, 3.0, { align: 'left', maxWidth: 106 });
    gostText(doc, r.qty, specX + 158, cy, 3.1, { maxWidth: 8.5 });
    gostText(doc, r.dims, specX + 179.5, cy, 3.0, { maxWidth: 31 });
    gostText(doc, r.note, specX + 208, cy, 2.9, { maxWidth: 22 });
  });

  const totY = specY + specHeaderH + T170_SPEC_GROUPED_ENTRIES.length * specRowH;
  const totCy = totY + specRowH / 2;
  doc.setLineWidth(S);
  doc.line(specX, totY, specX + specW, totY);
  specCols.slice(1, -1).forEach((cx) => {
    doc.setLineWidth(T);
    doc.line(specX + cx, totY, specX + cx, totY + specRowH);
  });
  gostText(doc, 'ИТОГО по участку', specX + 45, totCy, 3.1, { align: 'left', maxWidth: 106 });
  gostText(doc, '29', specX + 158, totCy, 3.1, { maxWidth: 8.5 });
  gostText(doc, 'S=65,18 м²', specX + 179.5, totCy, 2.9, { maxWidth: 31 });
  gostText(doc, '263,5 кВт', specX + 208, totCy, 2.9, { maxWidth: 22 });

  drawForm1TitleBlock(doc, 651, 534, {
    designation,
    titleLines: ['Участок ремонта', 'трансмиссии Т-170'],
    scale: '1 : 50',
    sheetNum: '1',
    sheetCount: '2',
  });
}

function drawArc3Quarter(doc: jsPDF, cx: number, cy: number, r: number) {
  const steps = 24;
  const start = 0; // +X (0 rad)
  const end = Math.PI * 1.5; // clockwise in PDF Y-down to top (270 deg)
  let prevX = cx + r * Math.cos(start);
  let prevY = cy + r * Math.sin(start);
  for (let i = 1; i <= steps; i++) {
    const a = start + ((end - start) * i) / steps;
    const nx = cx + r * Math.cos(a);
    const ny = cy + r * Math.sin(a);
    doc.line(prevX, prevY, nx, ny);
    prevX = nx;
    prevY = ny;
  }
}

function drawTechCardTopStamp(doc: jsPDF, x: number, y: number, designation: string) {
  const S = GOST_STROKES.thick;
  const T = GOST_STROKES.thin;
  const cols = T170_STAMP_COLS;
  const totalW = T170_SHEET2_SPLIT.quadW;
  const h = 18;
  const xPos: number[] = [];
  let acc = 0;
  for (const w of cols) {
    xPos.push(acc);
    acc += w;
  }

  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(S);
  doc.rect(x, y, totalW, h, 'FD');

  doc.setLineWidth(T);
  doc.line(x, y + 6, x + xPos[11], y + 6);
  doc.line(x, y + 12, x + xPos[11], y + 12);

  xPos.slice(1).forEach((vx, idx) => {
    doc.setLineWidth(idx === 10 || idx === 11 ? S : T);
    doc.line(x + vx, y, x + vx, y + h);
  });

  gostText(doc, 'Разраб.', x + xPos[4] + 2, y + 3, 2.7, { align: 'left', maxWidth: 24 });
  gostText(doc, 'Пров.', x + xPos[4] + 2, y + 9, 2.7, { align: 'left', maxWidth: 24 });
  gostText(doc, 'Н. Контр.', x + xPos[4] + 2, y + 15, 2.7, { align: 'left', maxWidth: 24 });
  gostText(doc, T170_PROJECT.studentShort, x + xPos[5] + 2, y + 3, 2.9, { align: 'left', maxWidth: 34 });
  gostText(doc, T170_PROJECT.reviewerShort, x + xPos[5] + 2, y + 9, 2.9, { align: 'left', maxWidth: 34 });
  gostText(doc, designation, x + xPos[11] + cols[11] / 2, y + 9, 4.2, { maxWidth: 102 });
  gostText(
    doc,
    `${T170_PROJECT.institution} гр. ${T170_PROJECT.group}`,
    x + xPos[12] + cols[12] / 2,
    y + 9,
    4.2,
    { maxWidth: 74 },
  );
}

function drawMkTableHeader(doc: jsPDF, x: number, y: number) {
  const S = GOST_STROKES.thick;
  const T = GOST_STROKES.thin;
  const L = T170_MK_LAYOUT;

  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(S);
  doc.rect(x, y, L.w, L.hdrH, 'FD');

  doc.setLineWidth(T);
  doc.line(x, y + 7, x + L.w, y + 7);
  doc.line(x, y + 14, x + L.w, y + 14);
  doc.line(x + L.xMarker, y, x + L.xMarker, y + L.hdrH);
  doc.line(x + L.xNum, y, x + L.xNum, y + L.hdrH);
  doc.line(x + L.xNameEnd, y, x + L.xNameEnd, y + L.hdrH);

  // Строка А
  [L.xShop, L.xSector, L.xRm, L.xOp].forEach((cx) => {
    doc.line(x + cx, y, x + cx, y + 7);
  });
  gostText(doc, 'А', x + L.xMarker / 2, y + 3.5, 2.6);
  gostText(doc, 'цех', x + L.xNum + 6, y + 3.5, 2.4);
  gostText(doc, 'уч.', x + L.xShop + 6, y + 3.5, 2.4);
  gostText(doc, 'РМ', x + L.xSector + 6, y + 3.5, 2.4);
  gostText(doc, 'Опер.', x + L.xRm + 8, y + 3.5, 2.4);
  gostText(doc, 'Код, наименование операции', x + (L.xOp + L.xNameEnd) / 2, y + 3.5, 2.6, {
    maxWidth: 138,
  });
  gostText(doc, 'Обозначение документа', x + (L.xNameEnd + L.w) / 2, y + 3.5, 2.6, {
    maxWidth: 184,
  });

  // Строка Б
  gostText(doc, 'Б', x + L.xMarker / 2, y + 10.5, 2.6);
  gostText(doc, 'Код, наименование оборудования', x + (L.xNum + L.xNameEnd) / 2, y + 10.5, 2.6, {
    maxWidth: 188,
  });
  let acc = x + L.xNameEnd;
  L.normLabels.forEach((lbl, idx) => {
    const wCol = L.normWidths[idx];
    if (idx > 0) doc.line(acc, y + 7, acc, y + 14);
    gostText(doc, lbl, acc + wCol / 2, y + 10.5, 2.3, { maxWidth: wCol - 1.2 });
    acc += wCol;
  });

  // Строка К/М
  gostText(doc, 'К/М', x + L.xMarker / 2, y + 17.5, 2.3);
  gostText(
    doc,
    'Наименование детали, сб. единицы или материала',
    x + (L.xNum + L.xNameEnd) / 2,
    y + 17.5,
    2.5,
    { maxWidth: 188 },
  );
  acc = x + L.xNameEnd;
  L.kmLabels.forEach((lbl, idx) => {
    const wCol = L.kmWidths[idx];
    if (idx > 0) doc.line(acc, y + 14, acc, y + 21);
    gostText(doc, lbl, acc + wCol / 2, y + 17.5, 2.4, { maxWidth: wCol - 1.5 });
    acc += wCol;
  });
}

function drawMkRowsBody(
  doc: jsPDF,
  x: number,
  y: number,
  height: number,
  rows: RollerMkRow[],
) {
  const S = GOST_STROKES.thick;
  const T = GOST_STROKES.thin;
  const L = T170_MK_LAYOUT;
  const rowH = height / rows.length;

  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(S);
  doc.rect(x, y, L.w, height, 'FD');

  doc.setLineWidth(T);
  doc.line(x + L.xMarker, y, x + L.xMarker, y + height);
  doc.line(x + L.xNum, y, x + L.xNum, y + height);

  rows.forEach((row, idx) => {
    const ryPos = y + idx * rowH;
    const cy = ryPos + rowH / 2;
    const tickTop = ryPos + rowH - 1.3;
    const tickBot = ryPos + rowH;

    doc.setLineWidth(T);
    if (idx > 0) doc.line(x, ryPos, x + L.w, ryPos);
    if (row.marker) gostText(doc, row.marker, x + L.xMarker / 2, cy, 2.5);
    gostText(doc, row.rowNum, x + (L.xMarker + L.xNum) / 2, cy, 2.3);

    // Тонкие штрихи граф как на образце КОМПАС-3D (c499_mk.jpg)
    doc.setLineWidth(0.18);
    if (row.marker !== 'А' && row.marker !== 'Б' && row.marker !== 'М') {
      [L.xShop, L.xSector, L.xRm, L.xOp, L.xNameEnd].forEach((cx) => {
        doc.line(x + cx, tickTop, x + cx, tickBot);
      });
    }
    if (row.marker !== 'Б' && row.marker !== 'М') {
      let acc = x + L.xNameEnd;
      L.normWidths.slice(0, -1).forEach((wCol) => {
        acc += wCol;
        doc.line(acc, tickTop, acc, tickBot);
      });
    }

    doc.setLineWidth(T);
    if (row.marker === 'А') {
      [L.xShop, L.xSector, L.xRm, L.xOp, L.xNameEnd].forEach((cx) => {
        doc.line(x + cx, ryPos, x + cx, ryPos + rowH);
      });
      gostText(doc, row.shop ?? '', x + (L.xNum + L.xShop) / 2, cy, 2.5);
      gostText(doc, row.sector ?? '', x + (L.xShop + L.xSector) / 2, cy, 2.5);
      gostText(doc, row.workplace ?? '', x + (L.xSector + L.xRm) / 2, cy, 2.5);
      gostText(doc, row.opNum ?? '', x + (L.xRm + L.xOp) / 2, cy, 2.6);
      gostText(doc, row.mainText, x + L.xOp + 2, cy, 2.6, { align: 'left', maxWidth: 140 });
      gostText(doc, row.docCode ?? '', x + (L.xNameEnd + L.w) / 2, cy, 2.5, { maxWidth: 184 });
    } else if (row.marker === 'Б') {
      doc.line(x + L.xNameEnd, ryPos, x + L.xNameEnd, ryPos + rowH);
      gostText(doc, row.mainText, x + L.xNum + 2, cy, 2.6, { align: 'left', maxWidth: 191 });
      let acc = x + L.xNameEnd;
      (row.equipMeta ?? []).forEach((val, cIdx) => {
        const wCol = L.normWidths[cIdx];
        if (cIdx > 0) doc.line(acc, ryPos, acc, ryPos + rowH);
        gostText(doc, val, acc + wCol / 2, cy, 2.35, { maxWidth: wCol - 1.2 });
        acc += wCol;
      });
    } else if (row.marker === 'М') {
      doc.line(x + L.xNameEnd, ryPos, x + L.xNameEnd, ryPos + rowH);
      gostText(doc, row.mainText, x + L.xNum + 2, cy, 2.6, { align: 'left', maxWidth: 191 });
      let acc = x + L.xNameEnd;
      (row.equipMeta ?? []).forEach((val, cIdx) => {
        const wCol = L.kmWidths[cIdx];
        if (cIdx > 0) doc.line(acc, ryPos, acc, ryPos + rowH);
        gostText(doc, val, acc + wCol / 2, cy, 2.45, { maxWidth: wCol - 1.5 });
        acc += wCol;
      });
    } else if (row.marker === 'О' || row.marker === 'Т') {
      gostText(doc, row.mainText, x + L.xNum + 2, cy - 0.35, 2.45, {
        align: 'left',
        maxWidth: L.w - L.xNum - 4,
      });
    }
  });
}

function drawCardFooterBar(doc: jsPDF, x: number, y: number, code: string, title: string) {
  const S = GOST_STROKES.thick;
  const w = T170_SHEET2_SPLIT.quadW;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(S);
  doc.rect(x, y, w, 14, 'FD');
  doc.line(x + 38, y, x + 38, y + 14);
  gostText(doc, code, x + 19, y + 7, 5.8);
  gostText(doc, title, x + (38 + w) / 2, y + 7, 4.8, { maxWidth: w - 52 });
}

function renderSheet2Roller(doc: jsPDF) {
  const S = GOST_STROKES.thick;
  const M = GOST_STROKES.medium;
  const T = GOST_STROKES.thin;
  const designation = T170_PROJECT.partDesignation; // КР 23.02.04.1370-26 КЗ
  const split = T170_SHEET2_SPLIT;
  const { sheet1: mkSheet1Rows, sheet2: mkSheet2Rows } = buildRollerMkSheets(
    ROLLER_ROUTE,
    designation,
  );

  drawGostSheetBase(doc, designation, false);
  // Левые боковые графы для обеих левых частей листа (Q1: чертёж детали, Q2: ККС) с просветом 10 мм между ними
  drawLeftMarginBoxes(doc, split.q1y, split.q1y + split.quadH);
  drawLeftMarginBoxes(doc, split.q2y, split.q2y + split.quadH);

  // Разделение листа на 4 самостоятельные части (2×2) с просветом 10 мм и тонкими осевыми линиями разделения (как на образце КОМПАС-3D)
  doc.setLineWidth(0.22);
  doc.line(split.midX, split.frameY, split.midX, split.frameY + split.frameH);
  doc.line(split.frameX, split.midY, split.frameX + split.frameW, split.midY);
  doc.setLineWidth(S);
  doc.rect(split.q1x, split.q1y, split.quadW, split.quadH, 'S');
  doc.rect(split.q2x, split.q2y, split.quadW, split.quadH, 'S');
  doc.rect(split.q3x, split.q3y, split.quadW, split.quadH, 'S');
  doc.rect(split.q4x, split.q4y, split.quadW, split.quadH, 'S');

  // ============================================================
  // ЧАСТЬ 1 (Q1: x=20..428, y=5..297): ЧЕРТЁЖ ОПОРНОГО КАТКА (М 1:1,25)
  // ============================================================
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

  // Осевые линии главного вида
  doc.setLineDashPattern([8, 1.8, 1, 1.8], 0);
  doc.setLineWidth(GOST_STROKES.hairline);
  doc.line(xL - 16, ry, xR + 16, ry);
  doc.line(rx, ry - rFlange - 8, rx, ry + rFlange + 6);
  doc.setLineDashPattern([], 0);

  // Штриховка 45° верхней половины разреза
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
  drawPolygonHatch45(doc, upperPoly, 2.8);
  doc.setLineWidth(S);
  for (let i = 0; i < upperPoly.length; i++) {
    const p1 = upperPoly[i];
    const p2 = upperPoly[(i + 1) % upperPoly.length];
    doc.line(p1[0], p1[1], p2[0], p2[1]);
  }

  // Глухие резьбовые отверстия М12-6H в разрезе
  [
    { startX: xL, dir: 1 },
    { startX: xR, dir: -1 },
  ].forEach((h) => {
    const yC = ry - boltRadius;
    const xThreadEnd = h.startX + h.dir * (boltDepth - 2.8);
    const xDrillStart = h.startX + h.dir * boltDepth;
    const xTip = h.startX + h.dir * (boltDepth + 2.4);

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

    doc.setLineDashPattern([3.5, 1, 0.5, 1], 0);
    doc.setLineWidth(GOST_STROKES.hairline);
    doc.line(h.startX - h.dir * 4, yC, xTip + h.dir * 3, yC);
    doc.setLineDashPattern([], 0);
  });

  // Нижняя половина (внешний вид)
  const lowerPts: Array<[number, number]> = [
    [xL, ry],
    [xL, ry + rFlange],
    [xGL - 3.2, ry + rFlange],
    [xGL, ry + rTread],
    [xGR, ry + rTread],
    [xGR + 3.2, ry + rFlange],
    [xR, ry + rFlange],
    [xR, ry],
  ];
  doc.setLineWidth(S);
  for (let i = 0; i < lowerPts.length - 1; i++) {
    doc.line(lowerPts[i][0], lowerPts[i][1], lowerPts[i + 1][0], lowerPts[i + 1][1]);
  }
  doc.setLineWidth(M);
  doc.line(xGL - 3.2, ry, xGL - 3.2, ry + rFlange);
  doc.line(xGL, ry, xGL, ry + rTread);
  doc.line(xGR, ry, xGR, ry + rTread);
  doc.line(xGR + 3.2, ry, xGR + 3.2, ry + rFlange);

  // Размеры главного вида
  doc.setLineWidth(T);
  doc.line(xGL, ry - rTread, xL - 11, ry - rTread);
  doc.line(xGL, ry + rTread, xL - 11, ry + rTread);
  drawArrowV(doc, xL - 8, ry - rTread, ry + rTread, true, 3.0, 0.65);
  gostText(doc, 'Ø210h11', xL - 11, ry - 20, 3.4, { angle: 90 });

  doc.line(xL, ry - rFlange, xL - 20, ry - rFlange);
  doc.line(xL, ry + rFlange, xL - 20, ry + rFlange);
  drawArrowV(doc, xL - 17, ry - rFlange, ry + rFlange, true, 3.0, 0.65);
  gostText(doc, 'Ø246', xL - 20, ry - 20, 3.4, { angle: 90 });

  doc.line(xR - chamferLen, ry - rBore, xR + 11.5, ry - rBore);
  drawArrowV(doc, xR + 9.0, ry - rBore, ry + 6, false, 3.0, 0.65);
  gostText(doc, 'Ø130H7', xR + 6.3, ry - 24, 3.2, { angle: 90 });

  doc.line(xR - boreDepth, ry - rInner, xR + 20.5, ry - rInner);
  drawArrowV(doc, xR + 18.0, ry - rInner, ry + 6, false, 3.0, 0.65);
  gostText(doc, 'Ø86', xR + 15.3, ry - 16, 3.2, { angle: 90 });

  // 98 +0,87
  doc.line(xGL, ry + rTread, xGL, ry + rFlange + 10.5);
  doc.line(xGR, ry + rTread, xGR, ry + rFlange + 10.5);
  drawArrowH(doc, xGL, xGR, ry + rFlange + 8.0, 3.0, 0.65);
  gostText(doc, '98', rx - 3.0, ry + rFlange + 5.2, 3.3);
  gostText(doc, '+0,87', rx + 1.2, ry + rFlange + 3.9, 2.2, { align: 'left' });

  // 166
  doc.line(xL, ry + rFlange, xL, ry + rFlange + 19);
  doc.line(xR, ry + rFlange, xR, ry + rFlange + 19);
  drawArrowH(doc, xL, xR, ry + rFlange + 16.5, 3.0, 0.65);
  gostText(doc, '166', rx, ry + rFlange + 13.7, 3.5);

  // Шероховатость (свободно разведена от выносных линий дефектов)
  doc.setLineWidth(T);
  const drawCompactRoughness = (mx: number, my: number, lbl: string) => {
    doc.line(mx - 1.8, my - 3.2, mx, my);
    doc.line(mx, my, mx + 3.6, my - 6.2);
    doc.line(mx + 3.6, my - 6.2, mx + 13.0, my - 6.2);
    gostText(doc, lbl, mx + 8.4, my - 8.4, 2.7, { maxWidth: 10.5 });
  };
  drawCompactRoughness(rx - 22, ry - rTread, 'Ra 3,2');
  // Ra 1,6 внутри свободной полости расточки
  doc.line(xR - 26, ry - rBore + 3.2, xR - 24, ry - rBore);
  doc.line(xR - 24, ry - rBore, xR - 20.4, ry - rBore + 6.2);
  doc.line(xR - 20.4, ry - rBore + 6.2, xR - 11.0, ry - rBore + 6.2);
  gostText(doc, 'Ra 1,6', xR - 15.7, ry - rBore + 8.6, 2.6, { maxWidth: 10.5 });

  // Выноски Деф. 1, 2, 3, 5 (чистые непересекающиеся маршруты)
  doc.setFillColor(0, 0, 0);
  doc.setLineWidth(T);
  doc.circle(rx + 22, ry - rTread, 0.65, 'F');
  doc.line(rx + 22, ry - rTread, rx + 26, 13);
  doc.line(rx + 26, 13, rx + 50, 13);
  gostText(doc, 'Деф. 1', rx + 38, 10.2, 3.2);

  doc.circle(xGL, ry + rTread - 14, 0.65, 'F');
  doc.line(xGL, ry + rTread - 14, xGL + 14, ry + rTread - 26);
  doc.line(xGL + 14, ry + rTread - 26, xGL + 38, ry + rTread - 26);
  gostText(doc, 'Деф. 2', xGL + 26, ry + rTread - 28.8, 3.1);

  doc.circle(xL + 18, ry - rBore, 0.65, 'F');
  doc.line(xL + 18, ry - rBore, xL + 30, ry - 12);
  doc.line(xL + 30, ry - 12, xL + 52, ry - 12);
  gostText(doc, 'Деф. 3', xL + 41, ry - 14.8, 3.1);

  doc.circle(xR - 4, ry - (rBore + rCone) / 2, 0.65, 'F');
  doc.line(xR - 4, ry - (rBore + rCone) / 2, xR + 10, 19.5);
  doc.line(xR + 10, 19.5, xR + 36, 19.5);
  gostText(doc, 'Деф. 5', xR + 23, 12.8, 3.1);
  gostText(doc, 'Ø146×15°', xR + 23, 16.9, 2.7);

  // Вид сбоку в Q1 (sideCx=320, sideCy=126)
  doc.setLineDashPattern([8, 1.8, 1, 1.8], 0);
  doc.setLineWidth(GOST_STROKES.hairline);
  doc.line(sideCx - rFlange - 6, sideCy, sideCx + rFlange + 6, sideCy);
  doc.line(sideCx, sideCy - rFlange - 6, sideCx, sideCy + rFlange + 6);
  doc.setLineDashPattern([], 0);

  doc.setLineWidth(S);
  doc.circle(sideCx, sideCy, rFlange, 'S');
  doc.setLineWidth(M);
  doc.circle(sideCx, sideCy, rTread, 'S');
  doc.setLineDashPattern([7, 1.8, 0.8, 1.8], 0);
  doc.setLineWidth(GOST_STROKES.hairline);
  doc.circle(sideCx, sideCy, boltRadius, 'S');
  doc.setLineDashPattern([], 0);
  doc.setLineWidth(T);
  doc.circle(sideCx, sideCy, rCone, 'S');
  doc.setLineWidth(S);
  doc.circle(sideCx, sideCy, rBore, 'S');
  doc.circle(sideCx, sideCy, rInner, 'S');

  for (let i = 0; i < boltCount; i++) {
    const ang = ((i * 45 + 22.5) * Math.PI) / 180;
    const hx = sideCx + boltRadius * Math.cos(ang);
    const hy = sideCy + boltRadius * Math.sin(ang);
    doc.setFillColor(255, 255, 255);
    doc.setLineWidth(S);
    doc.circle(hx, hy, boltMinorHalf, 'FD');
    doc.setLineWidth(T);
    drawArc3Quarter(doc, hx, hy, boltMajorHalf);
    const dx = Math.cos(ang) * 7.5;
    const dy = Math.sin(ang) * 7.5;
    const pxp = -Math.sin(ang) * 7.5;
    const pyp = Math.cos(ang) * 7.5;
    doc.setLineWidth(GOST_STROKES.hairline);
    doc.line(hx - dx, hy - dy, hx + dx, hy + dy);
    doc.line(hx - pxp, hy - pyp, hx + pxp, hy + pyp);
  }

  const d4Ang = (-45 * Math.PI) / 180;
  const d4Hx = sideCx + boltRadius * Math.cos(d4Ang);
  const d4Hy = sideCy + boltRadius * Math.sin(d4Ang);
  doc.setFillColor(0, 0, 0);
  doc.setLineWidth(T);
  doc.circle(d4Hx, d4Hy, 0.65, 'F');
  doc.line(d4Hx, d4Hy, sideCx + 66, 16);
  doc.line(sideCx + 66, 16, sideCx + 96, 16);
  gostText(doc, 'Деф. 4 (8 отв. М12)', sideCx + 81, 13.2, 3.0, { maxWidth: 28 });

  // Технические требования (снизу слева в Q1: x=24..234, y=245..286)
  gostText(doc, 'Технические требования', 129, 245.5, 3.3);
  doc.setLineWidth(T);
  doc.line(106, 247.8, 152, 247.8);
  T170_TECH_REQ_LINES.forEach((line, idx) => {
    gostText(doc, line, 24, 252.0 + idx * 4.45, 2.35, { align: 'left', maxWidth: 208 });
  });

  // Форма 1 в правом нижнем углу Q1 (x=238, y=237 -> с просветом 5 мм до осей 428 и 297)
  drawForm1TitleBlock(doc, split.q1x + split.quadW - 185, split.q1y + split.quadH - 55, {
    designation,
    titleLines: ['Опорный каток'],
    materialLine: T170_PROJECT.partMaterial,
    massValue: '48,5',
    scale: scaleLabel,
    sheetNum: '2',
    sheetCount: '2',
    showBottomNotes: false,
  });

  // ============================================================
  // ЧАСТЬ 2 (Q2: x=20..423, y=302..589): ККС — КАРТА КОНТРОЛЯ И СОРТИРОВКИ
  // ============================================================
  const K = T170_KKS_LAYOUT;
  const q2x = split.q2x;
  const q2y = split.q2y;

  drawTechCardTopStamp(doc, q2x, q2y, designation);

  // Шапка ККС (y=18..40, высота 22 мм)
  const kHdrY = q2y + K.stampH;
  doc.setFillColor(255, 255, 255);
  doc.setLineWidth(S);
  doc.rect(q2x, kHdrY, K.w, K.hdrH, 'FD');
  doc.setLineWidth(T);
  [K.cols[1], K.cols[2], K.cols[3], K.cols[6]].forEach((cx) =>
    doc.line(q2x + cx, kHdrY, q2x + cx, kHdrY + K.hdrH),
  );
  doc.line(q2x + K.cols[3], kHdrY + 6, q2x + K.cols[6], kHdrY + 6);
  doc.line(q2x + K.cols[3], kHdrY + 12, q2x + K.cols[6], kHdrY + 12);
  doc.line(q2x + K.cols[4], kHdrY + 12, q2x + K.cols[4], kHdrY + K.hdrH);
  doc.line(q2x + K.cols[5], kHdrY + 12, q2x + K.cols[5], kHdrY + K.hdrH);

  gostText(doc, '№', q2x + 9, kHdrY + 8.5, 2.7, { maxWidth: 16 });
  gostText(doc, 'позиции', q2x + 9, kHdrY + 13.5, 2.5, { maxWidth: 16 });
  gostText(doc, 'Наименование', q2x + 51.5, kHdrY + 8.5, 2.9, { maxWidth: 63 });
  gostText(doc, 'дефектов', q2x + 51.5, kHdrY + 13.5, 2.9, { maxWidth: 63 });
  gostText(doc, 'Способ обнаружения', q2x + 128.5, kHdrY + 8.5, 2.8, { maxWidth: 83 });
  gostText(doc, 'дефектов, инструмент', q2x + 128.5, kHdrY + 13.5, 2.7, { maxWidth: 83 });

  gostText(doc, 'Размеры, мм', q2x + 223, kHdrY + 3, 2.7, { maxWidth: 98 });
  gostText(doc, 'допустимые без ремонта', q2x + 223, kHdrY + 9, 2.35, { maxWidth: 98 });
  gostText(doc, 'по чертежу', q2x + 189, kHdrY + 17, 2.45, { maxWidth: 32 });
  gostText(doc, 'новый', q2x + 223, kHdrY + 17, 2.45, { maxWidth: 32 });
  gostText(doc, 'бывшие в', q2x + 257, kHdrY + 14.9, 2.15, { maxWidth: 32 });
  gostText(doc, 'эксплуатации', q2x + 257, kHdrY + 18.8, 2.05, { maxWidth: 32 });

  gostText(doc, 'Заключение и способ', q2x + 338.5, kHdrY + 8.5, 2.8, { maxWidth: 124 });
  gostText(doc, 'устранения дефектов', q2x + 338.5, kHdrY + 13.5, 2.8, { maxWidth: 124 });

  // Тело ККС: 17 строк -> высота 233 мм (y=40..273)
  const kBodyY = kHdrY + K.hdrH;
  doc.setLineWidth(S);
  doc.rect(q2x, kBodyY, K.w, K.bodyH, 'FD');
  doc.setLineWidth(T);
  K.cols.slice(1, -1).forEach((cx) =>
    doc.line(q2x + cx, kBodyY, q2x + cx, kBodyY + K.bodyH),
  );

  for (let idx = 0; idx < K.rowsCount; idx++) {
    const ryPos = kBodyY + idx * K.rowH;
    if (idx > 0) doc.line(q2x, ryPos, q2x + K.w, ryPos);
    const d = ROLLER_DEFECTS[idx];
    if (!d) continue;

    gostText(doc, String(d.defectNum), q2x + 9, ryPos + K.rowH / 2, 3.1);
    wrapTextLines(d.defectDesc, 26)
      .slice(0, 4)
      .forEach((ln, li, arr) => {
        const yOff =
          arr.length === 1
            ? K.rowH / 2
            : arr.length === 2
              ? 4.6 + li * 4.4
              : arr.length === 3
                ? 3.1 + li * 3.75
                : 2.2 + li * 3.05;
        gostText(doc, ln, q2x + 20, ryPos + yOff, arr.length >= 4 ? 2.25 : 2.5, {
          align: 'left',
          maxWidth: 63,
        });
      });
    wrapTextLines(d.controlMethod, 32)
      .slice(0, 3)
      .forEach((ln, li, arr) => {
        const yOff =
          arr.length === 1 ? K.rowH / 2 : arr.length === 2 ? 4.6 + li * 4.4 : 3.1 + li * 3.75;
        gostText(doc, ln, q2x + 87, ryPos + yOff, 2.45, { align: 'left', maxWidth: 83 });
      });
    gostText(doc, d.byDrawing, q2x + 189, ryPos + K.rowH / 2, 2.7, { maxWidth: 32 });
    gostText(doc, d.newDim, q2x + 223, ryPos + K.rowH / 2, 2.7, { maxWidth: 32 });
    gostText(doc, d.usedPermissible, q2x + 257, ryPos + K.rowH / 2, 2.6, { maxWidth: 32 });
    wrapTextLines(d.restorationMethod, 52)
      .slice(0, 4)
      .forEach((ln, li, arr) => {
        const yOff =
          arr.length === 1
            ? K.rowH / 2
            : arr.length === 2
              ? 4.6 + li * 4.4
              : arr.length === 3
                ? 3.1 + li * 3.75
                : 2.2 + li * 3.05;
        gostText(doc, ln, q2x + 276, ryPos + yOff, arr.length >= 4 ? 2.25 : 2.5, {
          align: 'left',
          maxWidth: 125,
        });
      });
  }

  drawCardFooterBar(doc, q2x, q2y + split.footerY, 'ККС', 'Карта контроля и сортировки');

  // ============================================================
  // ЧАСТЬ 3 (Q3: x=433..836, y=5..292): МК ЛИСТ 1 (строки 01..20)
  // ============================================================
  const ML = T170_MK_LAYOUT;
  const q3x = split.q3x;
  const q3y = split.q3y;

  // Верхняя полоса Дубл./Взам./Подпись (слева) и таблица Изм. (справа)
  doc.setFillColor(255, 255, 255);
  doc.setLineWidth(S);
  doc.rect(q3x, q3y, 136, ML.topStripH, 'FD');
  doc.setLineWidth(T);
  doc.line(q3x, q3y + 6, q3x + 136, q3y + 6);
  doc.line(q3x, q3y + 12, q3x + 136, q3y + 12);
  [36, 68, 102].forEach((cx) => doc.line(q3x + cx, q3y, q3x + cx, q3y + ML.topStripH));
  gostText(doc, 'Дубл.', q3x + 18, q3y + 3, 2.7);
  gostText(doc, 'Взам.', q3x + 18, q3y + 9, 2.7);
  gostText(doc, 'Подпись', q3x + 18, q3y + 15, 2.7);

  doc.setLineWidth(S);
  doc.rect(q3x + 285, q3y, 118, ML.topStripH, 'FD');
  doc.setLineWidth(T);
  doc.line(q3x + 285, q3y + 6, q3x + ML.w, q3y + 6);
  doc.line(q3x + 285, q3y + 12, q3x + ML.w, q3y + 12);
  [301, 319, 347, 375].forEach((cx) => doc.line(q3x + cx, q3y, q3x + cx, q3y + ML.topStripH));
  gostText(doc, 'Изм', q3x + 293, q3y + 15, 2.5);
  gostText(doc, 'Лист', q3x + 310, q3y + 15, 2.5);
  gostText(doc, 'Докум', q3x + 333, q3y + 15, 2.5);
  gostText(doc, 'Подп', q3x + 361, q3y + 15, 2.5);
  gostText(doc, 'Дата', q3x + 389, q3y + 15, 2.5);

  drawTechCardTopStamp(doc, q3x, q3y + ML.topStripH, designation);
  drawMkTableHeader(doc, q3x, q3y + ML.topStripH + ML.stampH);
  drawMkRowsBody(
    doc,
    q3x,
    q3y + ML.topStripH + ML.stampH + ML.hdrH,
    split.footerY - (ML.topStripH + ML.stampH + ML.hdrH),
    mkSheet1Rows,
  );
  drawCardFooterBar(
    doc,
    q3x,
    q3y + split.footerY,
    'МК',
    `Маршрутная карта на ремонт Опорного катка ${T170_PROJECT.partNumber}`,
  );

  // ============================================================
  // ЧАСТЬ 4 (Q4: x=433..836, y=302..589): МК ЛИСТ 2 (строки 21..46)
  // ============================================================
  const q4x = split.q4x;
  const q4y = split.q4y;

  drawTechCardTopStamp(doc, q4x, q4y, designation);
  drawMkTableHeader(doc, q4x, q4y + ML.stampH);
  drawMkRowsBody(
    doc,
    q4x,
    q4y + ML.stampH + ML.hdrH,
    split.footerY - (ML.stampH + ML.hdrH),
    mkSheet2Rows,
  );
  drawCardFooterBar(
    doc,
    q4x,
    q4y + split.footerY,
    'МК',
    `Маршрутная карта на ремонт Опорного катка ${T170_PROJECT.partNumber}`,
  );

  gostText(doc, 'Копировал', q4x + 325, 591.1, 2.9);
  gostText(doc, 'Формат   А1', q4x + 389, 591.1, 2.9);
}

export function buildT170A1PdfBuffer(fontPath?: string): Buffer {
  const { width: W, height: H } = GOST_DIMENSIONS.A1;
  const bleed = SHEET_PAPER_BLEED;
  const pageW = W + bleed * 2;
  const pageH = H + bleed * 2;
  const txPt = (bleed * PT_PER_MM).toFixed(4);
  const tyPt = (-bleed * PT_PER_MM).toFixed(4);
  const applyBleedOffset = () => {
    doc.saveGraphicsState();
    (doc.internal as unknown as { write: (s: string) => void }).write(`1 0 0 1 ${txPt} ${tyPt} cm`);
  };

  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: [pageW, pageH],
    compress: true,
  });

  const resolvedFont =
    fontPath ?? path.resolve(process.cwd(), 'public', 'fonts', 'gost_B_italic.ttf');
  const fontB64 = fs.readFileSync(resolvedFont).toString('base64');
  doc.addFileToVFS('gost_B_italic.ttf', fontB64);
  doc.addFont('gost_B_italic.ttf', 'GOSTTypeB', 'normal');
  doc.setFont('GOSTTypeB', 'normal');
  doc.setTextColor(0, 0, 0);
  doc.setDrawColor(0, 0, 0);
  doc.setFillColor(0, 0, 0);

  // Лист № 1 А1: План участка (М 1:50) с белым полем 5 мм вокруг тонкой внешней рамки
  applyBleedOffset();
  renderSheet1Plan(doc);
  doc.restoreGraphicsState();

  // Лист № 2 А1: Ремонтный чертёж Опорный каток (М 1:1,25) + ККС + МК (2×2)
  doc.addPage([pageW, pageH], 'landscape');
  doc.setFont('GOSTTypeB', 'normal');
  doc.setTextColor(0, 0, 0);
  doc.setDrawColor(0, 0, 0);
  doc.setFillColor(0, 0, 0);
  applyBleedOffset();
  renderSheet2Roller(doc);
  doc.restoreGraphicsState();

  return Buffer.from(doc.output('arraybuffer'));
}
