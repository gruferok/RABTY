import fs from 'node:fs';
import path from 'node:path';
import { jsPDF } from 'jspdf';
import {
  GOST_DIMENSIONS,
  GOST_FONT,
  GOST_STROKES,
  KOMPAS_WATERMARK,
} from '../../drawings/gostConfig';
import {
  ROLLER_DEFECTS,
  ROLLER_ROUTE,
  T170_PROJECT,
} from './t170Data';
import {
  T170_PLAN_BOXES,
  T170_PLAN_GEOMETRY,
  T170_PLAN_ZONE_EXPLICATION,
  T170_ROLLER_GEOMETRY,
  T170_SPEC_GROUPED_ENTRIES,
  T170_TECH_REQ_LINES,
  T170_TEP_ROWS,
} from './t170A1Layout';

const PT_PER_MM = 72 / 25.4;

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

function drawRoughnessMark(doc: jsPDF, x: number, y: number, label: string) {
  doc.setLineWidth(GOST_STROKES.thin);
  doc.line(x - 2.2, y - 3.8, x, y);
  doc.line(x, y, x + 4.4, y - 7.6);
  doc.line(x + 4.4, y - 7.6, x + 15.5, y - 7.6);
  gostText(doc, label, x + 10.2, y - 10.2, 3.1, { maxWidth: 12 });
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

function drawGostSheetBase(doc: jsPDF, topLeftDesignation: string) {
  const { width: W, height: H, marginLeft, marginTop, marginRight, marginBottom } =
    GOST_DIMENSIONS.A1;
  const S = GOST_STROKES.thick;
  const innerW = W - marginLeft - marginRight;
  const innerH = H - marginTop - marginBottom;
  const frameBottom = marginTop + innerH;

  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(GOST_STROKES.outerFrame);
  doc.rect(0, 0, W, H, 'S');
  doc.setLineWidth(S);
  doc.rect(marginLeft, marginTop, innerW, innerH, 'S');

  // Левые боковые графы (Инв. № подл., Перв. примен., Справ. № — подписи и даты пустые!)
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

  // Верхний левый перевёрнутый на 180° штамп
  doc.rect(marginLeft, marginTop, 70, 14, 'FD');
  gostText(doc, topLeftDesignation, marginLeft + 35, marginTop + 7, 5.2, { angle: 180, maxWidth: 58 });

  // Надписи КОМПАС-3D v23
  gostText(doc, KOMPAS_WATERMARK.copyright, 4.4, H - 8, 3.2, { align: 'left', angle: 90 });
  gostText(doc, KOMPAS_WATERMARK.nonCommercial, marginLeft, H - 2.4, 3.2, { align: 'left' });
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
    'План участка по ремонту узлов трансмиссии трактора Т-170 (М 1:50)',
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

  wallBar(-0.2, 0.2, wallThickM, 5.7);
  wallBar(-0.2, 8.0, wallThickM, 3.8);
  doc.setLineWidth(M);
  doc.line(px(-0.2), py(5.9), px(-1.1), py(6.7));
  doc.line(px(-0.2), py(8.0), px(-1.1), py(7.2));

  wallBar(23.8, 0.2, wallThickM, 6.1);
  doc.setLineWidth(M);
  doc.line(px(23.8), py(6.3), px(22.9), py(7.1));
  wallBar(23.8, 7.5, wallThickM, 4.3);

  doc.setFillColor(255, 255, 255);
  doc.setLineWidth(M);
  [0, 6, 12, 18, 24].forEach((mx) => {
    [0, 12].forEach((my) => {
      doc.rect(px(mx) - 4.4, py(my) - 5.6, 8.8, 11.2, 'FD');
    });
  });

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

  gostText(doc, 'I. Моечная', px(2.2), py(0.55), 3.4, { maxWidth: 72 });
  gostText(doc, 'II. Разборочная', px(6.4), py(0.55), 3.4, { maxWidth: 72 });
  gostText(doc, 'III. Дефектация', px(9.9), py(0.55), 3.4, { maxWidth: 54 });
  gostText(doc, 'IV. Станочный участок', px(15.1), py(0.55), 3.4, { maxWidth: 120 });
  gostText(doc, 'Наплавка и ТВЧ', px(21.3), py(0.55), 3.4, { maxWidth: 90 });
  gostText(doc, 'V. Склад фонда', px(2.7), py(8.45), 3.4, { maxWidth: 95 });
  gostText(doc, 'Слесарно-сборочная', px(8.2), py(8.45), 3.4, { maxWidth: 105 });
  gostText(doc, 'VI. Испытательная', px(15.5), py(8.45), 3.4, { maxWidth: 125 });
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
    scale: '1:50',
    sheetNum: '1',
    sheetCount: '2',
  });
}

function renderSheet2Roller(doc: jsPDF) {
  const S = GOST_STROKES.thick;
  const M = GOST_STROKES.medium;
  const T = GOST_STROKES.thin;
  const designation = T170_PROJECT.partDesignation; // КР 23.02.04.1370-26 КЗ

  drawGostSheetBase(doc, designation);

  // Внутреннее разбиение зон А / B / C
  doc.setLineWidth(S);
  doc.line(486, 5, 486, 589);
  doc.line(20, 352, 486, 352);

  // ================= ЗОНА A: ОПОРНЫЙ КАТОК (М 1:1) =================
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

  doc.setLineDashPattern([10, 2, 1.2, 2], 0);
  doc.setLineWidth(GOST_STROKES.hairline);
  doc.line(xL - 25, ry, xR + 24, ry);
  doc.line(rx, ry - rFlange - 10, rx, ry + rFlange + 8);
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

  // Глухие отверстия М12-6H
  [
    { startX: xL, dir: 1 },
    { startX: xR, dir: -1 },
  ].forEach((h) => {
    const yC = ry - boltRadius;
    const xThreadEnd = h.startX + h.dir * (boltDepth - 3.5);
    const xDrillStart = h.startX + h.dir * boltDepth;
    const xTip = h.startX + h.dir * (boltDepth + 3.0);

    doc.setFillColor(255, 255, 255);
    doc.rect(Math.min(h.startX, xDrillStart), yC - boltMinorHalf, Math.abs(xDrillStart - h.startX), boltMinorHalf * 2, 'F');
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

  // Нижний внешний вид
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

  // Размеры
  doc.setLineWidth(T);
  doc.line(xGL, ry - rTread, xL - 14, ry - rTread);
  doc.line(xGL, ry + rTread, xL - 14, ry + rTread);
  drawArrowV(doc, xL - 10, ry - rTread, ry + rTread, true);
  gostText(doc, 'Ø210h11', xL - 13.5, ry - 24, 4.0, { angle: 90 });

  doc.line(xL, ry - rFlange, xL - 23, ry - rFlange);
  doc.line(xL, ry + rFlange, xL - 23, ry + rFlange);
  drawArrowV(doc, xL - 19, ry - rFlange, ry + rFlange, true);
  gostText(doc, 'Ø246', xL - 22.5, ry - 24, 4.0, { angle: 90 });

  doc.line(xR - chamferLen, ry - rBore, xR + 13, ry - rBore);
  drawArrowV(doc, xR + 9.5, ry - rBore, ry + 7, false);
  gostText(doc, 'Ø130H7', xR + 6.5, ry - 32, 3.8, { angle: 90 });

  doc.line(xR - boreDepth, ry - rInner, xR + 23, ry - rInner);
  drawArrowV(doc, xR + 19.5, ry - rInner, ry + 7, false);
  gostText(doc, 'Ø86', xR + 16.5, ry - 22, 3.8, { angle: 90 });

  doc.line(xGL, ry + rTread, xGL, ry + rFlange + 13);
  doc.line(xGR, ry + rTread, xGR, ry + rFlange + 13);
  drawArrowH(doc, xGL, xGR, ry + rFlange + 9.5);
  gostText(doc, '98', rx - 3.0, ry + rFlange + 6.3, 3.8);
  gostText(doc, '+0,87', rx + 0.8, ry + rFlange + 4.8, 2.4, { align: 'left' });

  doc.line(xL, ry + rFlange, xL, ry + rFlange + 23);
  doc.line(xR, ry + rFlange, xR, ry + rFlange + 23);
  drawArrowH(doc, xL, xR, ry + rFlange + 19.5);
  gostText(doc, '166', rx, ry + rFlange + 16.3, 4.0);

  drawRoughnessMark(doc, rx + 14, ry - rTread, 'Ra 3,2');
  drawRoughnessMark(doc, xR + 1, ry - rBore, 'Ra 1,6');

  // Выноски Деф. 1, 2, 3, 5
  doc.setFillColor(0, 0, 0);
  doc.setLineWidth(T);
  doc.circle(rx - 26, ry - rTread, 0.7, 'F');
  doc.line(rx - 26, ry - rTread, rx - 36, ry - rFlange - 12);
  doc.line(rx - 36, ry - rFlange - 12, rx - 54, ry - rFlange - 12);
  gostText(doc, 'Деф. 1', rx - 45, ry - rFlange - 14.8, 3.6);

  doc.circle(xGL, ry + rTread + 8, 0.7, 'F');
  doc.line(xGL, ry + rTread + 8, xGL - 18, ry + rFlange + 6);
  doc.line(xGL - 18, ry + rFlange + 6, xL + 2, ry + rFlange + 6);
  gostText(doc, 'Деф. 2', xL + 11, ry + rFlange + 3.2, 3.6);

  doc.circle(xL + 22, ry - rBore, 0.7, 'F');
  doc.line(xL + 22, ry - rBore, xL - 8, ry - rFlange - 6);
  doc.line(xL - 8, ry - rFlange - 6, xL - 30, ry - rFlange - 6);
  gostText(doc, 'Деф. 3', xL - 19, ry - rFlange - 8.8, 3.6);

  doc.circle(xR - 5, ry - (rBore + rCone) / 2, 0.7, 'F');
  doc.line(xR - 5, ry - (rBore + rCone) / 2, xR + 12, ry - rFlange - 10);
  doc.line(xR + 12, ry - rFlange - 10, xR + 34, ry - rFlange - 10);
  gostText(doc, 'Деф. 5', xR + 23, ry - rFlange - 12.8, 3.5);
  gostText(doc, 'Ø146×15°', xR + 23, ry - rFlange - 7.0, 3.0);

  // Вид сбоку (sideCx=356, sideCy=152)
  doc.setLineDashPattern([10, 2, 1.2, 2], 0);
  doc.setLineWidth(GOST_STROKES.hairline);
  doc.line(sideCx - rFlange - 8, sideCy, sideCx + rFlange + 6, sideCy);
  doc.line(sideCx, sideCy - rFlange - 8, sideCx, sideCy + rFlange + 8);
  doc.setLineDashPattern([], 0);

  doc.setLineWidth(S);
  doc.circle(sideCx, sideCy, rFlange, 'S');
  doc.setLineWidth(M);
  doc.circle(sideCx, sideCy, rTread, 'S');
  doc.setLineDashPattern([8, 2, 1, 2], 0);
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
    doc.circle(hx, hy, boltMajorHalf, 'S');
    const dx = Math.cos(ang) * 9;
    const dy = Math.sin(ang) * 9;
    const pxp = -Math.sin(ang) * 9;
    const pyp = Math.cos(ang) * 9;
    doc.setLineWidth(GOST_STROKES.hairline);
    doc.line(hx - dx, hy - dy, hx + dx, hy + dy);
    doc.line(hx - pxp, hy - pyp, hx + pxp, hy + pyp);
  }

  const d4Ang = (-45 * Math.PI) / 180;
  const d4Hx = sideCx + boltRadius * Math.cos(d4Ang);
  const d4Hy = sideCy + boltRadius * Math.sin(d4Ang);
  doc.setFillColor(0, 0, 0);
  doc.setLineWidth(T);
  doc.circle(d4Hx, d4Hy, 0.7, 'F');
  doc.line(d4Hx, d4Hy, sideCx + 84, sideCy - rFlange - 6);
  doc.line(sideCx + 84, sideCy - rFlange - 6, sideCx + 116, sideCy - rFlange - 6);
  gostText(doc, 'Деф. 4 (8 отв. М12)', sideCx + 100, sideCy - rFlange - 9.0, 3.4, { maxWidth: 30 });

  // Технические требования слева от собственного штампа Форма 1
  gostText(doc, 'Технические требования', 160, 302.5, 3.6);
  doc.setLineWidth(T);
  doc.line(134, 305, 186, 305);
  T170_TECH_REQ_LINES.slice(0, 7).forEach((line, idx) => {
    gostText(doc, line, 25, 310.2 + idx * 5.6, 2.8, { align: 'left', maxWidth: 270 });
  });

  // Собственный штамп Форма 1 детали (301, 297)
  drawForm1TitleBlock(doc, 301, 297, {
    designation,
    titleLines: ['Опорный каток'],
    materialLine: T170_PROJECT.partMaterial,
    massValue: '48,5',
    scale: '1:1',
    sheetNum: '2',
    sheetCount: '2',
    showBottomNotes: false,
  });

  // ================= ЗОНА B: ККС (x=20..486, y=352..589) =================
  const kksX = 20;
  const kksY = 352;
  const kksW = 466;
  const kksStampH = 20;
  const kksHdrH = 22;
  const kksRowH = 13;
  const kksRowsCount = 15;
  const kksCols = [0, 18, 123, 218, 254, 290, 326, 466];

  doc.setFillColor(255, 255, 255);
  doc.setLineWidth(S);
  doc.rect(kksX, kksY, kksW, kksStampH, 'FD');
  doc.line(kksX + 175, kksY, kksX + 175, kksY + kksStampH);
  doc.line(kksX + 370, kksY, kksX + 370, kksY + kksStampH);
  [5, 10, 15].forEach((ryOff) => {
    doc.setLineWidth(ryOff === 5 ? S : T);
    doc.line(kksX, kksY + ryOff, kksX + 175, kksY + ryOff);
  });
  doc.setLineWidth(T);
  [28, 86, 132].forEach((cx) => doc.line(kksX + cx, kksY, kksX + cx, kksY + kksStampH));

  gostText(doc, 'Должность', kksX + 14, kksY + 2.5, 2.7);
  gostText(doc, 'Фамилия', kksX + 57, kksY + 2.5, 2.7);
  gostText(doc, 'Подп.', kksX + 109, kksY + 2.5, 2.7);
  gostText(doc, 'Дата', kksX + 153.5, kksY + 2.5, 2.7);
  gostText(doc, 'Разраб.', kksX + 2, kksY + 7.5, 2.8, { align: 'left' });
  gostText(doc, T170_PROJECT.studentShort, kksX + 30, kksY + 7.5, 2.9, { align: 'left' });
  gostText(doc, 'Пров.', kksX + 2, kksY + 12.5, 2.8, { align: 'left' });
  gostText(doc, T170_PROJECT.reviewerShort, kksX + 30, kksY + 12.5, 2.9, { align: 'left' });
  gostText(doc, 'Н. Контр.', kksX + 2, kksY + 17.5, 2.8, { align: 'left' });

  doc.line(kksX + 175, kksY + 11, kksX + 370, kksY + 11);
  gostText(doc, designation, kksX + 272.5, kksY + 5.5, 4.4, { maxWidth: 185 });
  gostText(doc, 'Карта контроля и сортировки (ККС)', kksX + 272.5, kksY + 15.5, 3.6, { maxWidth: 185 });
  gostText(doc, `${T170_PROJECT.institution} гр. ${T170_PROJECT.group}`, kksX + 418, kksY + 10, 4.8, {
    maxWidth: 90,
  });

  // Шапка ККС
  doc.setLineWidth(S);
  doc.rect(kksX, kksY + kksStampH, kksW, kksHdrH, 'FD');
  doc.setLineWidth(T);
  [kksCols[1], kksCols[2], kksCols[3], kksCols[6]].forEach((cx) =>
    doc.line(kksX + cx, kksY + kksStampH, kksX + cx, kksY + kksStampH + kksHdrH),
  );
  doc.line(kksX + kksCols[3], kksY + kksStampH + 6, kksX + kksCols[6], kksY + kksStampH + 6);
  doc.line(kksX + kksCols[3], kksY + kksStampH + 12, kksX + kksCols[6], kksY + kksStampH + 12);
  doc.line(kksX + kksCols[4], kksY + kksStampH + 12, kksX + kksCols[4], kksY + kksStampH + kksHdrH);
  doc.line(kksX + kksCols[5], kksY + kksStampH + 12, kksX + kksCols[5], kksY + kksStampH + kksHdrH);

  gostText(doc, '№', kksX + 9, kksY + kksStampH + 8.5, 2.7);
  gostText(doc, 'поз.', kksX + 9, kksY + kksStampH + 13.5, 2.6);
  gostText(doc, 'Наименование дефектов', kksX + 70.5, kksY + kksStampH + 11, 3.1, { maxWidth: 100 });
  gostText(doc, 'Способ обнаружения', kksX + 170.5, kksY + kksStampH + 8.5, 2.9, { maxWidth: 90 });
  gostText(doc, 'дефектов, инструмент', kksX + 170.5, kksY + kksStampH + 13.5, 2.9, { maxWidth: 90 });
  gostText(doc, 'Размеры, мм', kksX + 272, kksY + kksStampH + 3, 2.9);
  gostText(doc, 'допустимые без ремонта', kksX + 272, kksY + kksStampH + 9, 2.7);
  gostText(doc, 'по чертежу', kksX + 236, kksY + kksStampH + 17, 2.6, { maxWidth: 34 });
  gostText(doc, 'новый', kksX + 272, kksY + kksStampH + 17, 2.6, { maxWidth: 34 });
  gostText(doc, 'бывшие в', kksX + 308, kksY + kksStampH + 15.3, 2.4, { maxWidth: 34 });
  gostText(doc, 'эксплуатации', kksX + 308, kksY + kksStampH + 19.2, 2.4, { maxWidth: 34 });
  gostText(doc, 'Заключение и способ', kksX + 396, kksY + kksStampH + 8.5, 3.0, { maxWidth: 134 });
  gostText(doc, 'устранения дефектов', kksX + 396, kksY + kksStampH + 13.5, 3.0, { maxWidth: 134 });

  // Тело ККС
  doc.setLineWidth(S);
  doc.rect(kksX, kksY + kksStampH + kksHdrH, kksW, kksRowsCount * kksRowH, 'FD');
  doc.setLineWidth(T);
  kksCols.slice(1, -1).forEach((cx) =>
    doc.line(kksX + cx, kksY + kksStampH + kksHdrH, kksX + cx, kksY + kksStampH + kksHdrH + kksRowsCount * kksRowH),
  );
  for (let idx = 0; idx < kksRowsCount; idx++) {
    const ryPos = kksY + kksStampH + kksHdrH + idx * kksRowH;
    if (idx > 0) doc.line(kksX, ryPos, kksX + kksW, ryPos);
    const d = ROLLER_DEFECTS[idx];
    if (!d) continue;
    gostText(doc, String(d.defectNum), kksX + 9, ryPos + kksRowH / 2, 3.2);
    wrapTextLines(d.defectDesc, 32)
      .slice(0, 3)
      .forEach((ln, li, arr) => {
        const yOff = arr.length === 1 ? 6.5 : arr.length === 2 ? 4.4 + li * 4.2 : 2.9 + li * 3.6;
        gostText(doc, ln, kksX + 20, ryPos + yOff, 2.7, { align: 'left', maxWidth: 101 });
      });
    wrapTextLines(d.controlMethod, 30)
      .slice(0, 3)
      .forEach((ln, li, arr) => {
        const yOff = arr.length === 1 ? 6.5 : arr.length === 2 ? 4.4 + li * 4.2 : 2.9 + li * 3.6;
        gostText(doc, ln, kksX + 125, ryPos + yOff, 2.6, { align: 'left', maxWidth: 91 });
      });
    gostText(doc, d.byDrawing, kksX + 236, ryPos + kksRowH / 2, 2.9, { maxWidth: 34 });
    gostText(doc, d.newDim, kksX + 272, ryPos + kksRowH / 2, 2.9, { maxWidth: 34 });
    gostText(doc, d.usedPermissible, kksX + 308, ryPos + kksRowH / 2, 2.8, { maxWidth: 34 });
    wrapTextLines(d.restorationMethod.replace('^{+0,87}', '+0,87'), 46)
      .slice(0, 3)
      .forEach((ln, li, arr) => {
        const yOff = arr.length === 1 ? 6.5 : arr.length === 2 ? 4.4 + li * 4.2 : 2.9 + li * 3.6;
        gostText(doc, ln, kksX + 328, ryPos + yOff, 2.6, { align: 'left', maxWidth: 136 });
      });
  }

  // ================= ЗОНА C: МК ГОСТ 3.1118-82 (x=486..836, y=5..589) =================
  const mkX = 486;
  const mkY = 5;
  const mkW = 350;
  const mkStampH = 24;
  const mkHdrH = 21;
  const mkRowH = 10.5;
  const mkRowsCount = 50;

  doc.setFillColor(255, 255, 255);
  doc.setLineWidth(S);
  doc.rect(mkX, mkY, mkW, mkStampH, 'FD');
  doc.line(mkX + 130, mkY, mkX + 130, mkY + mkStampH);
  doc.line(mkX + 270, mkY, mkX + 270, mkY + mkStampH);
  [6, 12, 18].forEach((ryOff) => {
    doc.setLineWidth(ryOff === 6 ? S : T);
    doc.line(mkX, mkY + ryOff, mkX + 130, mkY + ryOff);
  });
  doc.setLineWidth(T);
  doc.line(mkX + 20, mkY, mkX + 20, mkY + mkStampH);
  doc.line(mkX + 38, mkY, mkX + 38, mkY + 6);
  doc.line(mkX + 74, mkY, mkX + 74, mkY + mkStampH);
  doc.line(mkX + 104, mkY, mkX + 104, mkY + mkStampH);

  gostText(doc, 'Изм.', mkX + 10, mkY + 3, 2.6);
  gostText(doc, 'Лист', mkX + 29, mkY + 3, 2.6);
  gostText(doc, '№ докум.', mkX + 56, mkY + 3, 2.6);
  gostText(doc, 'Подп.', mkX + 89, mkY + 3, 2.6);
  gostText(doc, 'Дата', mkX + 117, mkY + 3, 2.6);
  gostText(doc, 'Разраб.', mkX + 1.5, mkY + 9, 2.7, { align: 'left', maxWidth: 18 });
  gostText(doc, T170_PROJECT.studentShort, mkX + 22, mkY + 9, 2.9, { align: 'left', maxWidth: 50 });
  gostText(doc, 'Пров.', mkX + 1.5, mkY + 15, 2.7, { align: 'left', maxWidth: 18 });
  gostText(doc, T170_PROJECT.reviewerShort, mkX + 22, mkY + 15, 2.9, { align: 'left', maxWidth: 50 });
  gostText(doc, 'Н. Контр.', mkX + 1.5, mkY + 21, 2.7, { align: 'left', maxWidth: 18 });

  doc.setLineWidth(S);
  doc.line(mkX + 130, mkY + 12, mkX + 270, mkY + 12);
  gostText(doc, designation, mkX + 200, mkY + 6, 4.4, { maxWidth: 132 });
  doc.setLineWidth(T);
  doc.line(mkX + 176, mkY + 12, mkX + 176, mkY + mkStampH);
  doc.line(mkX + 222, mkY + 12, mkX + 222, mkY + mkStampH);
  doc.line(mkX + 130, mkY + 17, mkX + 270, mkY + 17);
  gostText(doc, 'Дубл.', mkX + 153, mkY + 14.5, 2.5);
  gostText(doc, 'Взам.', mkX + 199, mkY + 14.5, 2.5);
  gostText(doc, 'Подп. и дата', mkX + 246, mkY + 14.5, 2.5);

  doc.setLineWidth(S);
  doc.line(mkX + 270, mkY + 12, mkX + 350, mkY + 12);
  doc.setLineWidth(T);
  doc.line(mkX + 270, mkY + 6, mkX + 350, mkY + 6);
  doc.line(mkX + 294, mkY, mkX + 294, mkY + 12);
  doc.line(mkX + 322, mkY, mkX + 322, mkY + 12);
  gostText(doc, 'Лит.', mkX + 282, mkY + 3, 2.6);
  gostText(doc, 'Лист', mkX + 308, mkY + 3, 2.6);
  gostText(doc, 'Листов', mkX + 336, mkY + 3, 2.6);
  gostText(doc, '2', mkX + 308, mkY + 9, 3.2);
  gostText(doc, '2', mkX + 336, mkY + 9, 3.2);
  gostText(doc, `${T170_PROJECT.institution} гр. ${T170_PROJECT.group}`, mkX + 310, mkY + 18, 4.2, {
    maxWidth: 76,
  });

  // Шапка таблицы МК
  const mkHdrY = mkY + mkStampH;
  const mkXMarker = 8;
  const mkXShop = 15;
  const mkXSector = 27;
  const mkXRm = 39;
  const mkXOp = 51;
  const mkXNameStart = 65;
  const mkXNameEnd = 201;
  const mkNormWidths = [12, 12, 12, 12, 14, 17, 12, 12, 16, 15, 15];
  const mkNormLabels = ['СМ', 'ПР', 'Р', 'УТ', 'КР', 'КОИД', 'ЕН', 'ОП', 'Кшт', 'Тп.з', 'Тшт'];
  const mkKmWidths = [28, 26, 28, 32, 35];
  const mkKmLabels = ['ОПП', 'ЕВ', 'ЕН', 'КИ', 'Нрасх'];

  doc.setLineWidth(S);
  doc.rect(mkX, mkHdrY, mkW, mkHdrH, 'FD');
  doc.setLineWidth(T);
  doc.line(mkX, mkHdrY + 7, mkX + mkW, mkHdrY + 7);
  doc.line(mkX, mkHdrY + 14, mkX + mkW, mkHdrY + 14);
  [mkXSector, mkXRm, mkXOp, mkXNameStart, mkXNameEnd, mkXNameEnd + 85].forEach((cx) =>
    doc.line(mkX + cx, mkHdrY, mkX + cx, mkHdrY + 7),
  );
  gostText(doc, 'А', mkX + 4, mkHdrY + 3.5, 2.6);
  gostText(doc, '№', mkX + 11.5, mkHdrY + 3.5, 2.4);
  gostText(doc, 'Цех', mkX + 21, mkHdrY + 3.5, 2.4);
  gostText(doc, 'Уч.', mkX + 33, mkHdrY + 3.5, 2.4);
  gostText(doc, 'РМ', mkX + 45, mkHdrY + 3.5, 2.4);
  gostText(doc, 'Опер.', mkX + 58, mkHdrY + 3.5, 2.4);
  gostText(doc, 'Код, наименование операции', mkX + 133, mkHdrY + 3.5, 2.6);
  gostText(doc, 'Обозначение документа', mkX + 243.5, mkHdrY + 3.5, 2.5);
  gostText(doc, 'Норма', mkX + 318, mkHdrY + 3.5, 2.5);

  gostText(doc, 'Б', mkX + 4, mkHdrY + 10.5, 2.6);
  doc.line(mkX + mkXNameEnd, mkHdrY + 7, mkX + mkXNameEnd, mkHdrY + 14);
  gostText(doc, 'Код, наименование оборудования', mkX + 108, mkHdrY + 10.5, 2.6);
  let acc = mkX + mkXNameEnd;
  mkNormLabels.forEach((lbl, idx) => {
    const wCol = mkNormWidths[idx];
    if (idx > 0) doc.line(acc, mkHdrY + 7, acc, mkHdrY + 14);
    gostText(doc, lbl, acc + wCol / 2, mkHdrY + 10.5, 2.3, { maxWidth: wCol - 1.2 });
    acc += wCol;
  });

  gostText(doc, 'К/М', mkX + 4, mkHdrY + 17.5, 2.3);
  doc.line(mkX + mkXNameEnd, mkHdrY + 14, mkX + mkXNameEnd, mkHdrY + 21);
  gostText(doc, 'Наименование детали, сб. единицы или материала', mkX + 108, mkHdrY + 17.5, 2.5, {
    maxWidth: 180,
  });
  acc = mkX + mkXNameEnd;
  mkKmLabels.forEach((lbl, idx) => {
    const wCol = mkKmWidths[idx];
    if (idx > 0) doc.line(acc, mkHdrY + 14, acc, mkHdrY + 21);
    gostText(doc, lbl, acc + wCol / 2, mkHdrY + 17.5, 2.4, { maxWidth: wCol - 1.5 });
    acc += wCol;
  });

  // Тело МК (50 строк)
  const mkBodyY = mkHdrY + mkHdrH;
  doc.setLineWidth(S);
  doc.rect(mkX, mkBodyY, mkW, mkRowsCount * mkRowH, 'FD');
  doc.setLineWidth(T);
  doc.line(mkX + mkXMarker, mkHdrY, mkX + mkXMarker, mkBodyY + mkRowsCount * mkRowH);
  doc.line(mkX + mkXShop, mkHdrY, mkX + mkXShop, mkBodyY + mkRowsCount * mkRowH);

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

  interface MkRowData {
    rowNum: string;
    marker: 'А' | 'Б' | 'О' | 'Т' | 'М' | '';
    shop?: string;
    sector?: string;
    workplace?: string;
    opNum?: string;
    mainText: string;
    docCode?: string;
    equipMeta?: string[];
  }
  const mkRows: MkRowData[] = [];
  let rowNo = 1;
  const fmt = (n: number) => String(n).padStart(2, '0');
  mkRows.push({
    rowNum: fmt(rowNo++),
    marker: 'М',
    mainText: `${T170_PROJECT.partName} ${T170_PROJECT.partNumber} · ${T170_PROJECT.partMaterial}`,
    equipMeta: ['1', 'кг', '48,5', '0,82', '48,5'],
  });
  ROLLER_ROUTE.forEach((op, idx) => {
    mkRows.push({
      rowNum: fmt(rowNo++),
      marker: 'А',
      shop: '01',
      sector: '02',
      workplace: String(idx + 1).padStart(2, '0'),
      opNum: op.opNum,
      mainText: OP_SHORT_NAMES[op.opNum] ?? op.opName,
      docCode: `${designation} / ${op.opNum}`,
    });
    mkRows.push({
      rowNum: fmt(rowNo++),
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
    mkRows.push({
      rowNum: fmt(rowNo++),
      marker: 'О',
      mainText: op.opName.replace('^{+0,87}', '+0,87'),
    });
    mkRows.push({
      rowNum: fmt(rowNo++),
      marker: 'Т',
      mainText: `Оснастка: ${op.tooling}`,
    });
    if (rowNo <= mkRowsCount - 3) {
      mkRows.push({ rowNum: fmt(rowNo++), marker: '', mainText: '' });
    }
  });
  while (mkRows.length < mkRowsCount) {
    mkRows.push({ rowNum: fmt(rowNo++), marker: '', mainText: '' });
  }

  mkRows.slice(0, mkRowsCount).forEach((row, idx) => {
    const ryPos = mkBodyY + idx * mkRowH;
    const cy = ryPos + mkRowH / 2;
    doc.setLineWidth(T);
    if (idx > 0) doc.line(mkX, ryPos, mkX + mkW, ryPos);
    if (row.marker) gostText(doc, row.marker, mkX + 4, cy, 2.6);
    gostText(doc, row.rowNum, mkX + 11.5, cy, 2.4);

    if (row.marker === 'А') {
      [mkXSector, mkXRm, mkXOp, mkXNameStart, mkXNameEnd, mkXNameEnd + 85].forEach((cx) =>
        doc.line(mkX + cx, ryPos, mkX + cx, ryPos + mkRowH),
      );
      gostText(doc, row.shop ?? '', mkX + 21, cy, 2.6);
      gostText(doc, row.sector ?? '', mkX + 33, cy, 2.6);
      gostText(doc, row.workplace ?? '', mkX + 45, cy, 2.6);
      gostText(doc, row.opNum ?? '', mkX + 58, cy, 2.8);
      gostText(doc, row.mainText, mkX + mkXNameStart + 2, cy, 2.7, { align: 'left', maxWidth: 132 });
      gostText(doc, row.docCode ?? '', mkX + mkXNameEnd + 42.5, cy, 2.6, { maxWidth: 81 });
    } else if (row.marker === 'Б') {
      doc.line(mkX + mkXNameEnd, ryPos, mkX + mkXNameEnd, ryPos + mkRowH);
      gostText(doc, row.mainText, mkX + mkXShop + 2, cy, 2.7, { align: 'left', maxWidth: 182 });
      let cAcc = mkX + mkXNameEnd;
      (row.equipMeta ?? []).forEach((val, cIdx) => {
        const wCol = mkNormWidths[cIdx];
        if (cIdx > 0) doc.line(cAcc, ryPos, cAcc, ryPos + mkRowH);
        gostText(doc, val, cAcc + wCol / 2, cy, 2.4, { maxWidth: wCol - 1.2 });
        cAcc += wCol;
      });
    } else if (row.marker === 'М') {
      doc.line(mkX + mkXNameEnd, ryPos, mkX + mkXNameEnd, ryPos + mkRowH);
      gostText(doc, row.mainText, mkX + mkXShop + 2, cy, 2.7, { align: 'left', maxWidth: 182 });
      let cAcc = mkX + mkXNameEnd;
      (row.equipMeta ?? []).forEach((val, cIdx) => {
        const wCol = mkKmWidths[cIdx];
        if (cIdx > 0) doc.line(cAcc, ryPos, cAcc, ryPos + mkRowH);
        gostText(doc, val, cAcc + wCol / 2, cy, 2.5, { maxWidth: wCol - 1.5 });
        cAcc += wCol;
      });
    } else if (row.marker === 'О' || row.marker === 'Т') {
      gostText(doc, row.mainText, mkX + mkXShop + 2, cy, 2.6, { align: 'left', maxWidth: mkW - mkXShop - 4 });
    }
  });

  // Нижняя строка названия МК (y=575..589)
  const mkFootY = mkBodyY + mkRowsCount * mkRowH;
  doc.setLineWidth(S);
  doc.rect(mkX, mkFootY, mkW, 14, 'FD');
  doc.line(mkX + 26, mkFootY, mkX + 26, mkFootY + 14);
  gostText(doc, 'МК', mkX + 13, mkFootY + 7, 6.0);
  gostText(
    doc,
    `Маршрутная карта на ремонт детали «Опорный каток ${T170_PROJECT.partNumber}»`,
    mkX + 188,
    mkFootY + 7,
    4.8,
    { maxWidth: 316 },
  );

  gostText(doc, 'Копировал', mkX + 280, 591.2, 2.9);
  gostText(doc, 'Формат   А1', mkX + 339, 591.2, 2.9);
}

export function buildT170A1PdfBuffer(fontPath?: string): Buffer {
  const { width: W, height: H } = GOST_DIMENSIONS.A1;
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: [W, H],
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

  // Лист № 1 А1: План участка (М 1:50)
  renderSheet1Plan(doc);

  // Лист № 2 А1: Ремонтный чертёж Опорный каток (М 1:1) + ККС + МК
  doc.addPage([W, H], 'landscape');
  doc.setFont('GOSTTypeB', 'normal');
  doc.setTextColor(0, 0, 0);
  doc.setDrawColor(0, 0, 0);
  doc.setFillColor(0, 0, 0);
  renderSheet2Roller(doc);

  return Buffer.from(doc.output('arraybuffer'));
}
