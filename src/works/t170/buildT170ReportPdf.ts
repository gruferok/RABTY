import fs from 'node:fs';
import path from 'node:path';
import { jsPDF } from 'jspdf';
import {
  ROLLER_DEFECTS,
  ROLLER_ROUTE,
  T170_EQUIPMENT,
  T170_LABOR_DISTRIBUTION,
  T170_PROJECT,
  T170_REFERENCES,
  T170_STAFF,
  T170_TIME_FUNDS,
  T170_TOTAL_EQUIPMENT_AREA,
  T170_TRANSMISSION_NODES,
} from './t170Data';
import { T170_SPEC_GROUPED_ENTRIES } from './t170A1Layout';

export interface T170ReportPdfImages {
  transmissionNodesPng: Uint8Array;
  rollerIllustrationPng: Uint8Array;
  rollerSketchPng: Uint8Array;
}

const FONT_DIR = '/usr/share/fonts/truetype/liberation';
const FONT_FAMILY = 'LibSerif';

// А4 (210 × 297 мм) — ГОСТ 2.104-2006 Форма 2а
const PAGE_W = 210;
const PAGE_H = 297;

// Рамка Форма 2а: левое поле 20 мм, верх/право/низ 5 мм -> 185 × 287 мм
const FRAME_X = 20;
const FRAME_Y = 5;
const FRAME_W = 185;
const FRAME_H = 287;
const STAMP_H = 15; // 3 × 5 мм
const STAMP_TOP = FRAME_Y + FRAME_H - STAMP_H; // 277 мм

// Область текста внутри рамки
const TEXT_X = 25; // +5 мм от левой рамки
const TEXT_W = 175; // 25..200 мм (−5 мм от правой рамки)
const TEXT_TOP = 13; // +8 мм от верхней рамки
const TEXT_BOTTOM = 271; // −6 мм над верхней границей Формы 2а

const S_THICK = 0.6;
const S_THIN = 0.25;
const S_TABLE = 0.3;

const PT_TO_MM = 25.4 / 72;

type FontStyle = 'normal' | 'bold' | 'italic' | 'bolditalic';

interface RichRun {
  text: string;
  bold?: boolean;
  italic?: boolean;
  sub?: boolean;
  sup?: boolean;
}

function r(
  text: string,
  opts?: { bold?: boolean; italic?: boolean; sub?: boolean; sup?: boolean },
): RichRun {
  return { text, ...opts };
}

function registerFonts(doc: jsPDF) {
  const files: Array<[string, string, FontStyle]> = [
    ['LiberationSerif-Regular.ttf', 'LibSerif-Regular.ttf', 'normal'],
    ['LiberationSerif-Bold.ttf', 'LibSerif-Bold.ttf', 'bold'],
    ['LiberationSerif-Italic.ttf', 'LibSerif-Italic.ttf', 'italic'],
    ['LiberationSerif-BoldItalic.ttf', 'LibSerif-BoldItalic.ttf', 'bolditalic'],
  ];
  for (const [diskName, vfsName, style] of files) {
    const b64 = fs.readFileSync(path.join(FONT_DIR, diskName)).toString('base64');
    doc.addFileToVFS(vfsName, b64);
    doc.addFont(vfsName, FONT_FAMILY, style);
  }
  doc.setFont(FONT_FAMILY, 'normal');
}

function setFontStyle(doc: jsPDF, style: FontStyle, sizePt: number) {
  doc.setFont(FONT_FAMILY, style);
  doc.setFontSize(sizePt);
}

function drawForm2aFrame(doc: jsPDF, pageNum: number, opts?: { hidePageNum?: boolean }) {
  doc.setDrawColor(0, 0, 0);
  doc.setTextColor(0, 0, 0);

  // Внешняя рамка 185 × 287 мм
  doc.setLineWidth(S_THICK);
  doc.rect(FRAME_X, FRAME_Y, FRAME_W, FRAME_H, 'S');

  // Штамп Форма 2а: 185 × 15 мм (y = 277..292 мм), строго без щелей и смещений
  doc.rect(FRAME_X, STAMP_TOP, FRAME_W, STAMP_H, 'S');

  // Горизонтальные линии штампа
  doc.setLineWidth(S_THIN);
  doc.line(FRAME_X, STAMP_TOP + 5, FRAME_X + 65, STAMP_TOP + 5);
  doc.setLineWidth(S_THICK);
  doc.line(FRAME_X, STAMP_TOP + 10, FRAME_X + 65, STAMP_TOP + 10);

  // Вертикальные линии левого блока (7, 10, 23, 15, 10 = 65 мм)
  const vX = [27, 37, 60, 75, 85, 195];
  vX.forEach((x, idx) => {
    doc.setLineWidth(idx === 0 ? S_THIN : S_THICK);
    doc.line(x, STAMP_TOP, x, STAMP_TOP + STAMP_H);
  });

  // Деление ячейки «Лист» справа (x=195..205): 7 мм сверху + 8 мм снизу
  doc.setLineWidth(S_THIN);
  doc.line(195, STAMP_TOP + 7, 205, STAMP_TOP + 7);

  // Подписи левого блока (строка 3: y=287..292)
  const labels: Array<[number, string]> = [
    [23.5, 'Изм.'],
    [32.0, 'Лист'],
    [48.5, '№ докум.'],
    [67.5, 'Подп.'],
    [80.0, 'Дата'],
  ];
  setFontStyle(doc, 'italic', 8.5);
  for (const [lx, text] of labels) {
    doc.text(text, lx, STAMP_TOP + 12.6, { align: 'center', baseline: 'middle' });
  }

  // Обозначение работы по центру (x=85..195, y=277..292)
  setFontStyle(doc, 'italic', 14);
  doc.text(T170_PROJECT.designation, 140, STAMP_TOP + 7.6, {
    align: 'center',
    baseline: 'middle',
  });

  // Графа «Лист» и номер страницы (на странице «Содержание» номер листа остаётся пустым)
  setFontStyle(doc, 'italic', 8.5);
  doc.text('Лист', 200, STAMP_TOP + 3.6, { align: 'center', baseline: 'middle' });
  if (!opts?.hidePageNum) {
    setFontStyle(doc, 'italic', 11);
    doc.text(String(pageNum), 200, STAMP_TOP + 11.1, { align: 'center', baseline: 'middle' });
  }
}

function drawDoubleBorderTitlePage(doc: jsPDF) {
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.5);
  doc.rect(12, 12, PAGE_W - 24, PAGE_H - 24, 'S');
  doc.setLineWidth(0.25);
  doc.rect(13.5, 13.5, PAGE_W - 27, PAGE_H - 27, 'S');
}

function drawUnderlinedSegment(
  doc: jsPDF,
  label: string,
  value: string,
  x: number,
  y: number,
  maxWidth: number,
  sizePt: number,
  lineH: number,
  opts?: { fullWidth?: boolean; extraBlankLines?: number },
): number {
  setFontStyle(doc, 'normal', sizePt);
  const labelW = label ? doc.getTextWidth(label) : 0;
  if (label) {
    doc.text(label, x, y, { baseline: 'alphabetic' });
  }
  const firstAvail = maxWidth - labelW;
  const words = value.split(' ');
  const lines: string[] = [];
  let cur = '';
  let isFirst = true;

  for (const w of words) {
    const candidate = cur ? `${cur} ${w}` : w;
    const avail = isFirst ? firstAvail : maxWidth;
    if (doc.getTextWidth(candidate) <= avail || !cur) {
      cur = candidate;
    } else {
      lines.push(cur);
      cur = w;
      isFirst = false;
    }
  }
  if (cur) lines.push(cur);

  doc.setLineWidth(0.22);
  lines.forEach((line, idx) => {
    const lx = idx === 0 ? x + labelW : x;
    const ly = y + idx * lineH;
    const lineEnd = opts?.fullWidth ? x + maxWidth : lx + doc.getTextWidth(line);
    doc.text(line, lx, ly, { baseline: 'alphabetic' });
    doc.line(lx, ly + 0.9, lineEnd, ly + 0.9);
  });

  const extra = opts?.extraBlankLines ?? 0;
  for (let i = 0; i < extra; i++) {
    const ly = y + (lines.length + i) * lineH;
    doc.line(x, ly + 0.9, x + maxWidth, ly + 0.9);
  }

  return y + (lines.length + extra) * lineH;
}

class ReportBuilder {
  doc: jsPDF;
  pageNum = 0;
  y = TEXT_TOP;
  framed = false;
  tocRefs: Array<{ title: string; page: number; bold?: boolean }> = [];

  constructor() {
    this.doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: [PAGE_W, PAGE_H],
      compress: true,
    });
    registerFonts(this.doc);
    this.doc.setTextColor(0, 0, 0);
    this.doc.setDrawColor(0, 0, 0);
  }

  newPage(framed: boolean, opts?: { hidePageNum?: boolean }) {
    if (this.pageNum > 0) {
      this.doc.addPage([PAGE_W, PAGE_H], 'portrait');
    }
    this.pageNum += 1;
    this.framed = framed;
    this.doc.setTextColor(0, 0, 0);
    this.doc.setDrawColor(0, 0, 0);
    if (framed) {
      drawForm2aFrame(this.doc, this.pageNum, opts);
    }
    this.y = TEXT_TOP;
  }

  ensureSpace(heightMm: number) {
    if (this.y + heightMm > TEXT_BOTTOM) {
      this.newPage(true);
    }
  }

  structuralHeading(title: string, gapAfter = 4.5) {
    this.ensureSpace(12);
    setFontStyle(this.doc, 'bold', 14);
    this.doc.text(title, TEXT_X + TEXT_W / 2, this.y + 3.5, {
      align: 'center',
      baseline: 'alphabetic',
    });
    this.y += 7.5 + gapAfter;
  }

  sectionHeading(num: string, title: string) {
    this.ensureSpace(16);
    setFontStyle(this.doc, 'bold', 14);
    const lines = this.doc.splitTextToSize(`${num} ${title}`, TEXT_W) as string[];
    const lh = 6.2;
    for (const line of lines) {
      this.doc.text(line, TEXT_X + TEXT_W / 2, this.y + 3.5, {
        align: 'center',
        baseline: 'alphabetic',
      });
      this.y += lh;
    }
    this.y += 2.8;
  }

  subHeading(num: string, title: string) {
    this.ensureSpace(13);
    setFontStyle(this.doc, 'bold', 13);
    const lines = this.doc.splitTextToSize(`${num} ${title}`, TEXT_W - 12.5) as string[];
    const lh = 5.6;
    for (const line of lines) {
      this.doc.text(line, TEXT_X + 12.5, this.y + 3.2, { baseline: 'alphabetic' });
      this.y += lh;
    }
    this.y += 2.2;
  }

  paragraph(
    text: string,
    opts?: {
      indent?: boolean;
      sizePt?: number;
      lineMult?: number;
      align?: 'left' | 'justify' | 'center';
      spaceAfter?: number;
      bold?: boolean;
    },
  ) {
    const sizePt = opts?.sizePt ?? 12.5;
    const lineMult = opts?.lineMult ?? 1.42;
    const indentMm = opts?.indent === false ? 0 : 12.5;
    const align = opts?.align ?? 'justify';
    const spaceAfter = opts?.spaceAfter ?? 1.8;
    const lh = sizePt * PT_TO_MM * lineMult;

    setFontStyle(this.doc, opts?.bold ? 'bold' : 'normal', sizePt);

    // Разбиваем с учётом красной строки
    const words = text.split(/\s+/).filter(Boolean);
    const lines: string[] = [];
    let cur = '';
    let first = true;
    for (const w of words) {
      const avail = first ? TEXT_W - indentMm : TEXT_W;
      const cand = cur ? `${cur} ${w}` : w;
      if (this.doc.getTextWidth(cand) <= avail || !cur) {
        cur = cand;
      } else {
        lines.push(cur);
        cur = w;
        first = false;
      }
    }
    if (cur) lines.push(cur);

    lines.forEach((line, idx) => {
      this.ensureSpace(lh);
      const isLast = idx === lines.length - 1;
      const lx = idx === 0 ? TEXT_X + indentMm : TEXT_X;
      const lw = idx === 0 ? TEXT_W - indentMm : TEXT_W;

      if (align === 'center') {
        this.doc.text(line, TEXT_X + TEXT_W / 2, this.y + sizePt * PT_TO_MM, {
          align: 'center',
          baseline: 'alphabetic',
        });
      } else if (align === 'justify' && !isLast && line.includes(' ')) {
        const parts = line.split(' ');
        const wordsW = parts.reduce((s, p) => s + this.doc.getTextWidth(p), 0);
        const gap = (lw - wordsW) / (parts.length - 1);
        let cx = lx;
        for (const p of parts) {
          this.doc.text(p, cx, this.y + sizePt * PT_TO_MM, { baseline: 'alphabetic' });
          cx += this.doc.getTextWidth(p) + gap;
        }
      } else {
        this.doc.text(line, lx, this.y + sizePt * PT_TO_MM, { baseline: 'alphabetic' });
      }
      this.y += lh;
    });
    this.y += spaceAfter;
  }

  bullet(text: string, sizePt = 12) {
    const lh = sizePt * PT_TO_MM * 1.38;
    const indentMm = 12.5;
    setFontStyle(this.doc, 'normal', sizePt);
    const full = `– ${text}`;
    const words = full.split(/\s+/).filter(Boolean);
    const lines: string[] = [];
    let cur = '';
    let first = true;
    for (const w of words) {
      const avail = first ? TEXT_W - indentMm : TEXT_W;
      const cand = cur ? `${cur} ${w}` : w;
      if (this.doc.getTextWidth(cand) <= avail || !cur) {
        cur = cand;
      } else {
        lines.push(cur);
        cur = w;
        first = false;
      }
    }
    if (cur) lines.push(cur);

    lines.forEach((line, idx) => {
      this.ensureSpace(lh);
      const lx = idx === 0 ? TEXT_X + indentMm : TEXT_X;
      this.doc.text(line, lx, this.y + sizePt * PT_TO_MM, { baseline: 'alphabetic' });
      this.y += lh;
    });
    this.y += 1.2;
  }

  richParagraph(runs: RichRun[], sizePt = 12.5, spaceAfter = 1.8) {
    const lh = sizePt * PT_TO_MM * 1.42;
    const indentMm = 12.5;
    // Для простого абзаца с надстрочным допуском рендерим по словам/фрагментам с переносом
    this.ensureSpace(lh * 2);
    let cx = TEXT_X + indentMm;
    let baselineY = this.y + sizePt * PT_TO_MM;

    for (const run of runs) {
      const style: FontStyle =
        run.bold && run.italic ? 'bolditalic' : run.bold ? 'bold' : run.italic ? 'italic' : 'normal';
      const fs = run.sub || run.sup ? sizePt * 0.7 : sizePt;
      const dy = run.sub ? 1.1 : run.sup ? -1.4 : 0;
      setFontStyle(this.doc, style, fs);

      if (run.sub || run.sup) {
        const w = this.doc.getTextWidth(run.text);
        if (cx + w > TEXT_X + TEXT_W) {
          this.y += lh;
          this.ensureSpace(lh);
          cx = TEXT_X;
          baselineY = this.y + sizePt * PT_TO_MM;
        }
        this.doc.text(run.text, cx, baselineY + dy, { baseline: 'alphabetic' });
        cx += w;
        continue;
      }

      const tokens = run.text.split(/(\s+)/);
      for (const tok of tokens) {
        if (!tok) continue;
        const w = this.doc.getTextWidth(tok);
        if (/^\s+$/.test(tok)) {
          if (cx > TEXT_X) cx += w;
          continue;
        }
        if (cx + w > TEXT_X + TEXT_W && cx > TEXT_X) {
          this.y += lh;
          this.ensureSpace(lh);
          cx = TEXT_X;
          baselineY = this.y + sizePt * PT_TO_MM;
        }
        this.doc.text(tok, cx, baselineY, { baseline: 'alphabetic' });
        cx += w;
      }
    }
    this.y += lh + spaceAfter;
  }

  formula(runs: RichRun[], label: string) {
    this.ensureSpace(11);
    const sizePt = 12.5;
    // Измеряем полную ширину формулы
    let totalW = 0;
    for (const run of runs) {
      const style: FontStyle = run.italic ? 'italic' : run.bold ? 'bold' : 'normal';
      const fs = run.sub || run.sup ? sizePt * 0.7 : sizePt;
      setFontStyle(this.doc, style, fs);
      totalW += this.doc.getTextWidth(run.text);
    }

    const baselineY = this.y + 5.2;
    let cx = TEXT_X + Math.max(0, (TEXT_W - 14 - totalW) / 2);
    for (const run of runs) {
      const style: FontStyle = run.italic ? 'italic' : run.bold ? 'bold' : 'normal';
      const fs = run.sub || run.sup ? sizePt * 0.7 : sizePt;
      const dy = run.sub ? 1.1 : run.sup ? -1.4 : 0;
      setFontStyle(this.doc, style, fs);
      this.doc.text(run.text, cx, baselineY + dy, { baseline: 'alphabetic' });
      cx += this.doc.getTextWidth(run.text);
    }

    setFontStyle(this.doc, 'normal', sizePt);
    this.doc.text(`(${label})`, TEXT_X + TEXT_W, baselineY, {
      align: 'right',
      baseline: 'alphabetic',
    });
    this.y += 9.5;
  }

  formulaLegend(lines: string[]) {
    const sizePt = 11.5;
    const lh = sizePt * PT_TO_MM * 1.35;
    lines.forEach((line, idx) => {
      const text = idx === 0 ? `где  ${line}` : `       ${line}`;
      setFontStyle(this.doc, 'normal', sizePt);
      const wrapped = this.doc.splitTextToSize(text, TEXT_W) as string[];
      for (const wl of wrapped) {
        this.ensureSpace(lh);
        this.doc.text(wl, TEXT_X, this.y + sizePt * PT_TO_MM, { baseline: 'alphabetic' });
        this.y += lh;
      }
    });
    this.y += 2.0;
  }

  tableCaption(num: number, title: string) {
    this.ensureSpace(12);
    this.y += 1.5;
    setFontStyle(this.doc, 'normal', 11.5);
    this.doc.text(`Таблица ${num} – ${title}`, TEXT_X, this.y + 3.8, { baseline: 'alphabetic' });
    this.y += 6.0;
  }

  figure(png: Uint8Array, wMm: number, hMm: number, num: number, caption: string) {
    const totalH = hMm + 10;
    this.ensureSpace(totalH);
    const fx = TEXT_X + (TEXT_W - wMm) / 2;
    this.doc.addImage(png, 'PNG', fx, this.y, wMm, hMm, undefined, 'FAST');
    this.y += hMm + 4.5;
    setFontStyle(this.doc, 'normal', 11);
    const capLines = this.doc.splitTextToSize(`Рисунок ${num} – ${caption}`, TEXT_W) as string[];
    for (const cl of capLines) {
      this.doc.text(cl, TEXT_X + TEXT_W / 2, this.y, { align: 'center', baseline: 'alphabetic' });
      this.y += 4.5;
    }
    this.y += 2.5;
  }

  table(
    headers: string[],
    rows: Array<Array<string | number>>,
    colWidths: number[],
    aligns: Array<'left' | 'center' | 'right'>,
    opts?: { fontSizePt?: number; padY?: number; padX?: number; lineH?: number },
  ) {
    const fs = opts?.fontSizePt ?? 9.2;
    const padY = opts?.padY ?? 1.5;
    const padX = opts?.padX ?? 1.6;
    const lineH = opts?.lineH ?? fs * PT_TO_MM * 1.24;

    const measureRow = (cells: string[], bold: boolean) => {
      setFontStyle(this.doc, bold ? 'bold' : 'normal', fs);
      const wrapped = cells.map((c, i) =>
        this.doc.splitTextToSize(c, Math.max(4, colWidths[i] - padX * 2)) as string[],
      );
      const maxLines = Math.max(...wrapped.map((w) => Math.max(1, w.length)));
      return { wrapped, height: maxLines * lineH + padY * 2 };
    };

    const drawRow = (
      wrapped: string[][],
      rowH: number,
      bold: boolean,
      rowAligns: Array<'left' | 'center' | 'right'>,
      fill?: [number, number, number],
    ) => {
      let cx = TEXT_X;
      setFontStyle(this.doc, bold ? 'bold' : 'normal', fs);
      this.doc.setLineWidth(S_TABLE);
      this.doc.setDrawColor(0, 0, 0);

      for (let i = 0; i < colWidths.length; i++) {
        const cw = colWidths[i];
        if (fill) {
          this.doc.setFillColor(fill[0], fill[1], fill[2]);
          this.doc.rect(cx, this.y, cw, rowH, 'FD');
        } else {
          this.doc.rect(cx, this.y, cw, rowH, 'S');
        }

        const lines = wrapped[i] ?? [];
        const textBlockH = lines.length * lineH;
        const startY = this.y + (rowH - textBlockH) / 2 + fs * PT_TO_MM * 0.88;
        const al = rowAligns[i] ?? 'left';
        const tx = al === 'center' ? cx + cw / 2 : al === 'right' ? cx + cw - padX : cx + padX;

        lines.forEach((line, li) => {
          this.doc.text(line, tx, startY + li * lineH, { align: al, baseline: 'alphabetic' });
        });
        cx += cw;
      }
      this.y += rowH;
    };

    const hdr = measureRow(headers, true);
    this.ensureSpace(hdr.height + 10);
    drawRow(hdr.wrapped, hdr.height, true, headers.map(() => 'center'), [243, 244, 246]);

    for (const row of rows) {
      const strs = row.map((v) => String(v));
      const m = measureRow(strs, false);
      if (this.y + m.height > TEXT_BOTTOM) {
        this.newPage(true);
        drawRow(hdr.wrapped, hdr.height, true, headers.map(() => 'center'), [243, 244, 246]);
      }
      drawRow(m.wrapped, m.height, false, aligns);
    }
    this.y += 3.0;
  }

  groupedEquipmentTable() {
    // 175 мм суммарно
    const colW = [11, 27, 71, 12, 29, 25];
    const fs = 8.4;
    const padY = 1.1;
    const padX = 1.3;
    const lineH = fs * PT_TO_MM * 1.18;

    const headers = ['№ поз.', 'Обозначение', 'Наименование', 'Кол-во', 'Габариты, мм', 'Примечание'];
    const aligns: Array<'left' | 'center' | 'right'> = [
      'center',
      'left',
      'left',
      'center',
      'center',
      'right',
    ];

    const drawHeader = () => {
      setFontStyle(this.doc, 'bold', fs);
      const wrapped = headers.map((h, i) =>
        this.doc.splitTextToSize(h, colW[i] - padX * 2) as string[],
      );
      const maxL = Math.max(...wrapped.map((w) => w.length));
      const rh = maxL * lineH + padY * 2;
      let cx = TEXT_X;
      this.doc.setLineWidth(S_TABLE);
      for (let i = 0; i < colW.length; i++) {
        this.doc.setFillColor(243, 244, 246);
        this.doc.rect(cx, this.y, colW[i], rh, 'FD');
        const sy = this.y + (rh - wrapped[i].length * lineH) / 2 + fs * PT_TO_MM * 0.88;
        wrapped[i].forEach((ln, li) =>
          this.doc.text(ln, cx + colW[i] / 2, sy + li * lineH, {
            align: 'center',
            baseline: 'alphabetic',
          }),
        );
        cx += colW[i];
      }
      this.y += rh;
    };

    drawHeader();
    for (const entry of T170_SPEC_GROUPED_ENTRIES) {
      if (entry.kind === 'group') {
        const rh = 5.0;
        if (this.y + rh > TEXT_BOTTOM) {
          this.newPage(true);
          drawHeader();
        }
        this.doc.setFillColor(243, 244, 246);
        this.doc.setLineWidth(S_TABLE);
        this.doc.rect(TEXT_X, this.y, TEXT_W, rh, 'FD');
        setFontStyle(this.doc, 'bolditalic', fs);
        this.doc.text(entry.title, TEXT_X + TEXT_W / 2, this.y + rh / 2 + 0.8, {
          align: 'center',
          baseline: 'alphabetic',
        });
        this.y += rh;
        continue;
      }

      const row = entry.row;
      const vals = [row.pos, row.code, row.name, row.qty, row.dims, row.note];
      setFontStyle(this.doc, 'normal', fs);
      const wrapped = vals.map((v, i) =>
        this.doc.splitTextToSize(v, colW[i] - padX * 2) as string[],
      );
      const maxL = Math.max(...wrapped.map((w) => Math.max(1, w.length)));
      const rh = maxL * lineH + padY * 2;
      if (this.y + rh > TEXT_BOTTOM) {
        this.newPage(true);
        drawHeader();
      }
      let cx = TEXT_X;
      this.doc.setLineWidth(S_TABLE);
      for (let i = 0; i < colW.length; i++) {
        this.doc.rect(cx, this.y, colW[i], rh, 'S');
        const sy = this.y + (rh - wrapped[i].length * lineH) / 2 + fs * PT_TO_MM * 0.88;
        const al = aligns[i];
        const tx = al === 'center' ? cx + colW[i] / 2 : al === 'right' ? cx + colW[i] - padX : cx + padX;
        wrapped[i].forEach((ln, li) =>
          this.doc.text(ln, tx, sy + li * lineH, { align: al, baseline: 'alphabetic' }),
        );
        cx += colW[i];
      }
      this.y += rh;
    }

    // Итого
    const totalQty = T170_EQUIPMENT.reduce((s, e) => s + e.qty, 0);
    const totalPower = T170_EQUIPMENT.reduce((s, e) => s + e.powerKw * e.qty, 0);
    const totals = ['—', '—', 'ИТОГО по участку (Sоб = 65,18 м²)', String(totalQty), '288 м²', `${totalPower.toFixed(1).replace('.', ',')} кВт`];
    const rh = 5.6;
    if (this.y + rh > TEXT_BOTTOM) {
      this.newPage(true);
      drawHeader();
    }
    let cx = TEXT_X;
    setFontStyle(this.doc, 'bold', fs);
    for (let i = 0; i < colW.length; i++) {
      this.doc.setFillColor(248, 250, 252);
      this.doc.rect(cx, this.y, colW[i], rh, 'FD');
      const al = i === 2 ? 'left' : i === 5 ? 'right' : 'center';
      const tx = al === 'center' ? cx + colW[i] / 2 : al === 'right' ? cx + colW[i] - padX : cx + padX;
      this.doc.text(totals[i], tx, this.y + rh / 2 + 0.9, { align: al, baseline: 'alphabetic' });
      cx += colW[i];
    }
    this.y += rh + 3.0;
  }
}

export function buildT170ReportPdfBuffer(images: T170ReportPdfImages): Buffer {
  const b = new ReportBuilder();
  const doc = b.doc;

  const totalEquipQty = T170_EQUIPMENT.reduce((s, e) => s + e.qty, 0);
  const totalEquipPower = T170_EQUIPMENT.reduce((s, e) => s + e.powerKw * e.qty, 0);
  const totalRouteT0 = ROLLER_ROUTE.reduce((s, op) => s + op.tMainMin, 0);
  const totalRouteTk = ROLLER_ROUTE.reduce((s, op) => s + op.tPieceCalcMin, 0);

  // ==================== СТРАНИЦА 1 — ТИТУЛЬНЫЙ ЛИСТ (1 в 1 по образцу IMG_20261218_0001) ====================
  b.newPage(false);
  drawDoubleBorderTitlePage(doc);

  setFontStyle(doc, 'normal', 13);
  doc.text(T170_PROJECT.ministry, PAGE_W / 2, 26, { align: 'center', baseline: 'alphabetic' });
  setFontStyle(doc, 'bold', 13);
  const instLines = doc.splitTextToSize(T170_PROJECT.institutionFull, 170) as string[];
  instLines.forEach((ln, idx) =>
    doc.text(ln, PAGE_W / 2, 36 + idx * 6.2, { align: 'center', baseline: 'alphabetic' }),
  );

  setFontStyle(doc, 'bold', 24);
  doc.text('ПОЯСНИТЕЛЬНАЯ', PAGE_W / 2, 85, { align: 'center', baseline: 'alphabetic' });
  doc.text('ЗАПИСКА', PAGE_W / 2, 96, { align: 'center', baseline: 'alphabetic' });

  let ty = 120;
  ty = drawUnderlinedSegment(
    doc,
    'к курсовой работе по:  ',
    T170_PROJECT.disciplineSampleStyle,
    20,
    ty,
    170,
    12.5,
    10.5,
    { fullWidth: true },
  );
  ty += 7;
  ty = drawUnderlinedSegment(doc, 'на тему:  ', `${T170_PROJECT.topic}.`, 20, ty, 170, 12.5, 10.5, {
    fullWidth: true,
    extraBlankLines: 2,
  });
  ty += 1.5;
  setFontStyle(doc, 'normal', 12.5);
  doc.text(
    `студента специальности "${T170_PROJECT.specialtyCode}"       группы ${T170_PROJECT.group}`,
    20,
    ty,
    { baseline: 'alphabetic' },
  );

  // 3 строки подписей строго по образцу (равная ширина линий и скобок, сокращённые ФИО)
  const drawSampleSigRow = (role: string, name: string, yRow: number) => {
    const colRoleX = 48;
    const lineStartX = 79;
    const lineEndX = 117;
    const bracketLeftX = 121;
    const bracketRightX = 161;
    const nameCenterX = (bracketLeftX + bracketRightX) / 2;
    doc.setLineWidth(0.22);
    setFontStyle(doc, 'normal', 12);
    doc.text(role, colRoleX, yRow, { baseline: 'alphabetic' });
    doc.line(lineStartX, yRow + 0.9, lineEndX, yRow + 0.9);
    doc.text('(', bracketLeftX, yRow, { baseline: 'alphabetic' });
    doc.text(name, nameCenterX, yRow, { align: 'center', baseline: 'alphabetic' });
    doc.text(')', bracketRightX, yRow, { align: 'right', baseline: 'alphabetic' });
    doc.line(bracketLeftX, yRow + 0.9, bracketRightX, yRow + 0.9);
  };

  const sigBaseY = ty + 23;
  drawSampleSigRow('Выполнил', T170_PROJECT.studentShort, sigBaseY);
  drawSampleSigRow('Консультант', T170_PROJECT.reviewerShort, sigBaseY + 11.5);
  drawSampleSigRow('Проверил', T170_PROJECT.reviewerShort, sigBaseY + 23);

  setFontStyle(doc, 'bold', 13);
  doc.text(T170_PROJECT.year, PAGE_W / 2, 267, { align: 'center', baseline: 'alphabetic' });

  // ==================== СТРАНИЦА 2 — ЗАДАНИЕ ====================
  b.newPage(false);
  setFontStyle(doc, 'bold', 13);
  doc.text(T170_PROJECT.institutionTitleCase, PAGE_W / 2, 22, {
    align: 'center',
    baseline: 'alphabetic',
  });
  doc.text('ЗАДАНИЕ', PAGE_W / 2, 30, { align: 'center', baseline: 'alphabetic' });

  let ay = 40;
  ay = drawUnderlinedSegment(
    doc,
    'Для курсового проектирования ',
    T170_PROJECT.discipline,
    20,
    ay,
    175,
    11.5,
    5.8,
    { fullWidth: true },
  );
  ay += 2;
  setFontStyle(doc, 'normal', 11.5);
  doc.text(`студента ____4____ курса _______${T170_PROJECT.group}_______ группы`, 20, ay, {
    baseline: 'alphabetic',
  });
  ay += 8.5;
  setFontStyle(doc, 'normal', 12.5);
  doc.text(T170_PROJECT.studentDative, PAGE_W / 2, ay, { align: 'center', baseline: 'alphabetic' });
  doc.setLineWidth(0.25);
  doc.line(20, ay + 0.9, 195, ay + 0.9);
  setFontStyle(doc, 'normal', 8.5);
  doc.text('(фамилия, имя, отчество)', PAGE_W / 2, ay + 4.2, {
    align: 'center',
    baseline: 'alphabetic',
  });
  ay += 10.5;

  ay = drawUnderlinedSegment(doc, 'Тема проекта ', T170_PROJECT.topic, 20, ay, 175, 11.5, 5.9, {
    fullWidth: true,
    extraBlankLines: 1,
  });
  ay += 3;
  setFontStyle(doc, 'bold', 11.5);
  doc.text('Данные по проекту', PAGE_W / 2, ay, { align: 'center', baseline: 'alphabetic' });
  ay += 5.5;

  const drawAssignLines = (lines: string[], emptyRows = 0) => {
    setFontStyle(doc, 'normal', 10.5);
    doc.setLineWidth(0.22);
    for (const raw of lines) {
      const wrapped = doc.splitTextToSize(raw, 172) as string[];
      for (const wl of wrapped) {
        doc.text(wl, 21, ay, { baseline: 'alphabetic' });
        doc.line(20, ay + 1.4, 195, ay + 1.4);
        ay += 6.1;
      }
    }
    for (let i = 0; i < emptyRows; i++) {
      doc.line(20, ay + 1.4, 195, ay + 1.4);
      ay += 6.1;
    }
  };

  drawAssignLines(
    [
      'Курсовой проект должен быть выполнен в следующем объеме:',
      '1  Пояснительная записка – 23 листа машинописного текста',
      '2  Графическая часть – 2 листа А1',
      `3  Годовая производственная программа – ${T170_PROJECT.annualProgram} комплектов; удельная трудоёмкость – ${T170_PROJECT.unitLabor} чел.-ч; деталь – опорный каток гусеничного движителя (${T170_PROJECT.partNumber}).`,
      'Состав пояснительной записки:',
      '1. Пояснительная записка и расчетная часть проекта. Организационная часть. Краткое описание узла и его основных неисправностей. Определение трудоемкости ремонта. Состав участка. Расчёт годовых фондов времени рабочих и оборудования.',
      'Расчёт общей площади участка. Техника безопасности, противопожарные мероприятия и охрана окружающей среды.',
      '2. Технологическая часть. Разработка технологического процесса ремонта детали.',
    ],
    3,
  );

  ay += 4;
  setFontStyle(doc, 'bold', 11.5);
  doc.text('1. Графическая часть проекта', 20, ay, { baseline: 'alphabetic' });
  ay += 6.5;
  drawAssignLines(
    [
      '1. Лист № 1  А1 – План участка с расстановкой оборудования и экспликацией.',
      `2. Лист № 2  А1 – Ремонтный чертёж детали. Разработка маршрута восстановления – ${T170_PROJECT.partName.toLowerCase()} ${T170_PROJECT.partNumber}.`,
    ],
    2,
  );

  ay = Math.max(ay + 14, 232);
  setFontStyle(doc, 'normal', 11.5);
  doc.setLineWidth(0.22);

  // Левая колонка: Дата выдачи / Срок окончания — строго по образцу (только год)
  const dateLabelX = 20;
  const dateLineStartX = 56;
  const dateLineEndX = 104;
  doc.text('Дата выдачи', dateLabelX, ay, { baseline: 'alphabetic' });
  doc.text(T170_PROJECT.issueDate, dateLineStartX + 3, ay, { baseline: 'alphabetic' });
  doc.line(dateLineStartX, ay + 1.0, dateLineEndX, ay + 1.0);

  doc.text('Срок окончания', dateLabelX, ay + 7.5, { baseline: 'alphabetic' });
  doc.text(T170_PROJECT.dueDate, dateLineStartX + 3, ay + 7.5, { baseline: 'alphabetic' });
  doc.line(dateLineStartX, ay + 8.5, dateLineEndX, ay + 8.5);

  // Правая колонка: Преподаватель-руководитель проекта _______ Миняев Г.С. (строго по образцу)
  const revLabelX = 122;
  const revLineStartX = 139;
  const revLineEndX = 195;
  doc.text('Преподаватель-руководитель', revLabelX, ay, { baseline: 'alphabetic' });
  doc.text('проекта', revLabelX, ay + 7.5, { baseline: 'alphabetic' });
  doc.line(revLineStartX, ay + 8.5, revLineEndX, ay + 8.5);
  doc.text(T170_PROJECT.reviewerAssignment, revLineEndX - 3, ay + 7.5, {
    align: 'right',
    baseline: 'alphabetic',
  });

  // ==================== СТРАНИЦА 3 — СОДЕРЖАНИЕ (без номера листа в рамке) ====================
  b.newPage(true, { hidePageNum: true });
  const tocPageIndex = b.pageNum;
  // Заполним содержание после рендера всех разделов с 100% точными номерами страниц!

  // ==================== СТРАНИЦА 4 — ВВЕДЕНИЕ ====================
  b.newPage(true);
  b.tocRefs.push({ title: 'ВВЕДЕНИЕ', page: b.pageNum, bold: true });
  b.structuralHeading('ВВЕДЕНИЕ');
  b.paragraph(
    'Эффективная эксплуатация тяжёлых промышленных и сельскохозяйственных гусеничных тракторов класса тяги 10 тонн, к которым относится трактор Т-170 производства Челябинского тракторного завода, невозможна без своевременного технического обслуживания и качественного ремонта их агрегатов. Трансмиссия трактора Т-170 работает в условиях высоких динамических и ударных нагрузок, запылённости и перепадов температур, что приводит к интенсивному изнашиванию фрикционных пар, зубчатых зацеплений, подшипниковых узлов и корпусных деталей.',
  );
  b.paragraph(
    'Прогрессивной формой организации капитального и текущего ремонта является агрегатно-участковый метод на специализированных ремонтных участках. Выделение специализированного участка по ремонту узлов трансмиссии трактора Т-170 позволяет повысить производительность труда, внедрить поточные стенды разборки-сборки, механизировать моечные операции, обеспечить высокоточную дефектацию и восстановление изношенных деталей современными способами наплавки и термической обработки.',
  );
  b.paragraph(
    `Целью данной курсовой работы является технологическое и организационное проектирование участка по ремонту узлов трансмиссии трактора Т-170 при годовой производственной программе Nг = ${T170_PROJECT.annualProgram} комплектов и удельной трудоёмкости восстановления одного комплекта tудельн = ${T170_PROJECT.unitLabor} чел.-ч, а также разработка маршрутного технологического процесса восстановления детали «${T170_PROJECT.partName}».`,
  );
  b.paragraph(
    'Для достижения поставленной цели в работе решаются следующие задачи: анализ конструкции и характерных дефектов узлов трансмиссии трактора Т-170; расчёт годового объёма работ, фондов времени, численности персонала и технологического оборудования; разработка планировки участка с применением грузоподъёмных средств; проектирование технологического процесса восстановления опорного катка с расчётом режимов обработки и технического нормирования; обоснование мероприятий по охране труда и экологической безопасности.',
  );

  // ==================== СТРАНИЦА 5 — РАЗДЕЛ 1 и 1.1 ====================
  b.newPage(true);
  b.tocRefs.push({
    title: '1 ТЕХНОЛОГИЧЕСКИЙ РАСЧЁТ УЧАСТКА ПО РЕМОНТУ УЗЛОВ ТРАНСМИССИИ ТРАКТОРА Т-170',
    page: b.pageNum,
    bold: true,
  });
  b.sectionHeading('1', 'ТЕХНОЛОГИЧЕСКИЙ РАСЧЁТ УЧАСТКА ПО РЕМОНТУ УЗЛОВ ТРАНСМИССИИ ТРАКТОРА Т-170');
  b.tocRefs.push({
    title: '1.1 Характеристика объекта ремонта и анализ конструкции узлов трансмиссии',
    page: b.pageNum,
  });
  b.subHeading('1.1', 'Характеристика объекта ремонта и анализ конструкции узлов трансмиссии');
  b.paragraph(
    'Трактор Т-170 оснащается механической ступенчатой трансмиссией, передающей крутящий момент от дизельного двигателя Д-160 (мощностью 125 кВт / 170 л.с.) к ведущим звёздочкам гусеничного движителя. В комплект узлов трансмиссии, поступающих на проектируемый участок, входят: главная муфта сцепления, карданная передача, восьмискоростная коробка передач, задний мост с бортовыми фрикционами и тормозами, а также левый и правый двухступенчатые бортовые редукторы.',
  );
  b.paragraph(
    'Анализ ремонтного фонда показывает, что наибольшую трудоёмкость при ремонте имеют коробка передач (34 % от общей трудоёмкости комплекта) и задний мост с бортовыми фрикционами (24 %). Кинематическая схема расположения основных узлов приведена на рисунке 1, а их конструктивные особенности и типовые неисправности — в таблице 1.',
  );
  b.tableCaption(1, 'Состав комплекта узлов трансмиссии трактора Т-170 и характерные дефекты');
  b.table(
    ['№ п/п', 'Наименование и обозначение узла', 'Конструктивная особенность', 'Характерные дефекты при поступлении в ремонт', 'Доля, %'],
    T170_TRANSMISSION_NODES.map((n) => [
      n.index,
      n.nodeName,
      n.purposeAndDesign,
      n.typicalDefects,
      n.laborSharePct,
    ]),
    [11, 36, 44, 65, 19],
    ['center', 'left', 'left', 'left', 'center'],
    { fontSizePt: 8.8, padY: 1.4 },
  );

  // ==================== СТРАНИЦА 6 — Рисунок 1 + 1.2 ====================
  b.newPage(true);
  b.figure(
    images.transmissionNodesPng,
    172,
    72,
    1,
    'Схема расположения основных узлов трансмиссии трактора Т-170',
  );
  b.tocRefs.push({
    title: '1.2 Расчёт годовой трудоёмкости и распределение работ по видам',
    page: b.pageNum,
  });
  b.subHeading('1.2', 'Расчёт годовой трудоёмкости и распределение работ по видам');
  b.paragraph(
    `Исходными данными для расчёта годового объёма работ являются годовая производственная программа Nг = ${T170_PROJECT.annualProgram} компл. и удельная трудоёмкость восстановления одного комплекта узлов трансмиссии tуд = ${T170_PROJECT.unitLabor} чел.-ч. Годовая трудоёмкость работ проектируемого участка определяется по формуле:`,
  );
  b.formula(
    [
      r('T', { italic: true }),
      r('г', { sub: true }),
      r(' = N', { italic: true }),
      r('г', { sub: true }),
      r(' · t', { italic: true }),
      r('уд', { sub: true }),
      r(` = ${T170_PROJECT.annualProgram} · ${T170_PROJECT.unitLabor} = ${T170_PROJECT.totalLabor.toLocaleString('ru-RU')} чел.-ч`),
    ],
    '1.1',
  );
  b.formulaLegend([
    'Nг — годовая производственная программа ремонта узлов трансмиссии, компл.;',
    'tуд — удельная трудоёмкость восстановления одного комплекта, чел.-ч.',
  ]);
  b.tableCaption(2, 'Распределение годовой трудоёмкости участка по видам работ');
  b.table(
    ['№ п/п', 'Наименование вида работ', 'Доля, %', 'Годовая трудоёмкость, чел.-ч', 'Закреплённое отделение / пост'],
    [
      ...T170_LABOR_DISTRIBUTION.map((row) => [
        row.index,
        row.workType,
        row.sharePct,
        row.annualHours.toLocaleString('ru-RU'),
        row.postName,
      ]),
      ['—', 'ИТОГО по участку', 100, '35 000', 'Участок ремонта трансмиссии Т-170'],
    ],
    [12, 62, 18, 32, 51],
    ['center', 'left', 'center', 'right', 'left'],
    { fontSizePt: 9.0, padY: 1.4 },
  );

  // ==================== СТРАНИЦА 7 — 1.3 ====================
  b.newPage(true);
  b.tocRefs.push({
    title: '1.3 Режим работы участка и расчёт фондов времени',
    page: b.pageNum,
  });
  b.subHeading('1.3', 'Режим работы участка и расчёт фондов времени');
  b.paragraph(
    `На проектируемом участке принимается пятидневная рабочая неделя с работой в ${T170_TIME_FUNDS.shiftsCount} смену продолжительностью tсм = ${T170_TIME_FUNDS.shiftHours} ч. По производственному календарю на ${T170_PROJECT.year} год при ${T170_TIME_FUNDS.calendarDays} календарных днях и ${T170_TIME_FUNDS.weekendsAndHolidays} выходных и праздничных днях число рабочих дней составляет Dр = ${T170_TIME_FUNDS.workingDays} дн., в том числе ${T170_TIME_FUNDS.preHolidayHoursReduced} предпраздничных дня с сокращением смены на 1 ч.`,
  );
  b.paragraph('Номинальный годовой фонд времени рабочего вычисляется по формуле:');
  b.formula(
    [
      r('F', { italic: true }),
      r('н.р', { sub: true }),
      r(' = D', { italic: true }),
      r('р', { sub: true }),
      r(' · t', { italic: true }),
      r('см', { sub: true }),
      r(' − D', { italic: true }),
      r('пп', { sub: true }),
      r(` = ${T170_TIME_FUNDS.workingDays} · ${T170_TIME_FUNDS.shiftHours} − ${T170_TIME_FUNDS.preHolidayHoursReduced} = ${T170_TIME_FUNDS.nominalWorkerFund} ч`),
    ],
    '1.2',
  );
  b.formulaLegend([
    'Dр — число рабочих дней в году, дн.;',
    'tсм — продолжительность рабочей смены, ч;',
    'Dпп — суммарное сокращение рабочего времени в предпраздничные дни, ч.',
  ]);
  b.paragraph(
    'Действительный годовой фонд времени рабочего учитывает ежегодный оплачиваемый отпуск и потери рабочего времени по уважительным причинам:',
  );
  b.formula(
    [
      r('F', { italic: true }),
      r('д.р', { sub: true }),
      r(' = [(D', { italic: true }),
      r('р', { sub: true }),
      r(' − D', { italic: true }),
      r('отп', { sub: true }),
      r(') · t', { italic: true }),
      r('см', { sub: true }),
      r(' − D', { italic: true }),
      r('пп', { sub: true }),
      r('] · η', { italic: true }),
      r('п', { sub: true }),
      r(` = [(247 − 20) · 8 − 4] · 0,96 = ${T170_TIME_FUNDS.effectiveWorkerFund} ч`),
    ],
    '1.3',
  );
  b.formulaLegend([
    `Dотп — продолжительность очередного отпуска (${T170_TIME_FUNDS.vacationWorkingDays} раб. дн. при 28 календарных днях);`,
    `ηп — коэффициент использования рабочего времени (ηп = ${String(T170_TIME_FUNDS.illnessAndLossFactor).replace('.', ',')}).`,
  ]);
  b.paragraph(
    `Номинальный годовой фонд времени оборудования при односменной работе равен Fн.о = ${T170_TIME_FUNDS.nominalEquipmentFund} ч. Действительный фонд времени оборудования с учётом простоев в планово-предупредительном ремонте составляет:`,
  );
  b.formula(
    [
      r('F', { italic: true }),
      r('д.о', { sub: true }),
      r(' = F', { italic: true }),
      r('н.о', { sub: true }),
      r(' · η', { italic: true }),
      r('об', { sub: true }),
      r(` = ${T170_TIME_FUNDS.nominalEquipmentFund} · 0,94 = ${T170_TIME_FUNDS.effectiveEquipmentFund} ч`),
    ],
    '1.4',
  );
  b.formulaLegend([
    'Fн.о — номинальный годовой фонд времени работы оборудования, ч;',
    `ηоб — коэффициент использования оборудования по времени (ηоб = ${String(T170_TIME_FUNDS.equipmentUtilizationFactor).replace('.', ',')}).`,
  ]);

  // ==================== СТРАНИЦА 8 — 1.4 ====================
  b.newPage(true);
  b.tocRefs.push({
    title: '1.4 Расчёт численности работающих на участке',
    page: b.pageNum,
  });
  b.subHeading('1.4', 'Расчёт численности работающих на участке');
  b.paragraph(
    'Явочная и списочная численность основных производственных рабочих определяются исходя из годовой трудоёмкости работ, фондов времени и коэффициента перевыполнения норм выработки:',
  );
  b.formula(
    [
      r('R', { italic: true }),
      r('я', { sub: true }),
      r(' = T', { italic: true }),
      r('г', { sub: true }),
      r(' / (F', { italic: true }),
      r('н.р', { sub: true }),
      r(' · K', { italic: true }),
      r('в.н', { sub: true }),
      r(') = 35 000 / (1972 · 1,05) = 16,90 ≈ 17 чел.'),
    ],
    '1.5',
  );
  b.formulaLegend([
    'Tг — годовая трудоёмкость работ участка, чел.-ч;',
    'Fн.р — номинальный годовой фонд времени рабочего, ч;',
    'Kв.н — коэффициент выполнения норм выработки (Kв.н = 1,05).',
  ]);
  b.formula(
    [
      r('R', { italic: true }),
      r('сп', { sub: true }),
      r(' = T', { italic: true }),
      r('г', { sub: true }),
      r(' / (F', { italic: true }),
      r('д.р', { sub: true }),
      r(' · K', { italic: true }),
      r('в.н', { sub: true }),
      r(') = 35 000 / (1740 · 1,05) = 19,16 ≈ 20 чел.'),
    ],
    '1.6',
  );
  b.formulaLegend(['Fд.р — действительный годовой фонд времени рабочего, ч.']);
  b.paragraph(
    'Численность вспомогательных рабочих (стропальщик-транспортировщик, наладчик-электрик) принимается в размере 10 % от списочного состава основных рабочих: Rвсп = 20 · 0,10 = 2 чел. Численность ИТР и служащих (мастер участка, технолог-нормировщик) составляет 2 чел. Общая численность персонала участка — 24 человека. Распределение штата приведено в таблице 3.',
  );
  b.tableCaption(3, 'Штатная ведомость работающих на участке ремонта узлов трансмиссии');
  b.table(
    ['Категория персонала', 'Профессия / должность', 'Разряд', 'Явочное кол-во, чел.', 'Списочное кол-во, чел.'],
    [
      ...T170_STAFF.map((s) => [s.category, s.profession, s.grade, s.attendanceCount, s.payrollCount]),
      ['ИТОГО', 'Всего работающих на участке', '—', 21, 24],
    ],
    [40, 72, 15, 24, 24],
    ['left', 'left', 'center', 'center', 'center'],
    { fontSizePt: 8.8, padY: 1.4 },
  );

  // ==================== СТРАНИЦА 9 — 1.5 ====================
  b.newPage(true);
  b.tocRefs.push({
    title: '1.5 Расчёт и подбор основного технологического оборудования',
    page: b.pageNum,
  });
  b.subHeading('1.5', 'Расчёт и подбор основного технологического оборудования');
  b.paragraph(
    'Расчётное количество основного оборудования и рабочих постов определяется отношением годовой трудоёмкости соответствующего вида работ к действительному годовому фонду времени оборудования:',
  );
  b.formula(
    [
      r('n', { italic: true }),
      r('р', { sub: true }),
      r(' = T', { italic: true }),
      r('i', { sub: true }),
      r(' / (F', { italic: true }),
      r('д.о', { sub: true }),
      r(' · K', { italic: true }),
      r('в.н', { sub: true }),
      r(')'),
    ],
    '1.7',
  );
  b.formulaLegend([
    'Ti — годовая трудоёмкость i-го вида работ, чел.-ч;',
    'Fд.о — действительный годовой фонд времени оборудования, ч;',
    'Kв.н — коэффициент выполнения норм выработки (Kв.н = 1,05).',
  ]);
  b.paragraph(
    'Расчёт по ключевым группам оборудования (из 4900 чел.-ч разборочно-моечных работ на мойку приходится 2100 чел.-ч, на разборку — 2800 чел.-ч):',
  );
  b.bullet(
    'Моечное оборудование (T = 2100 чел.-ч): n = 2100 / (1854 · 1,05) = 1,08 → принимаем 1 камерную моечную машину АМ-275 и 1 погружную моечную машину ОМ-1410М для мелких деталей.',
  );
  b.bullet(
    'Разборочно-сборочные посты (T = 2800 + 9100 = 11 900 чел.-ч): n = 11 900 / (1854 · 1,05) = 6,11 → принимаем 3 поворотных стенда ОР-9641 и 4 двухместных слесарных верстака ОР-9514 (всего 7 постов, дополненных прессом П-6326).',
  );
  b.bullet(
    'Посты дефектации (T = 3500 чел.-ч): n = 3500 / (1854 · 1,05) = 1,80 → принимаем 2 стола дефектации ОР-13507 и магнитопорошковый дефектоскоп МД-12ПЭ.',
  );
  b.bullet(
    'Станочное и наплавочное оборудование (T = 11 900 чел.-ч): n = 11 900 / (1854 · 1,05) = 6,11 → принимаем 7 единиц основного металлорежущего и наплавочного оборудования (2 токарных станка 16К20, 1 фрезерный 6Р12, 1 круглошлифовальный 3У131, 1 сверлильный 2Н135, 2 наплавочные установки УД-209) и установку закалки ТВЧ ВЧГ-60/0.44.',
  );
  b.bullet(
    'Испытательно-обкаточные стенды (T = 5600 чел.-ч): n = 5600 / (1854 · 1,05) = 2,88 → принимаем 3 стенда (2 стенда обкатки КП и БР КИ-5278 и 1 стенд регулировки муфт сцепления КИ-4810).',
  );
  b.paragraph(
    'Полная спецификация технологического и подъёмно-транспортного оборудования с разбивкой по отделениям участка приведена в таблице 4.',
  );

  // ==================== СТРАНИЦА 10 — Таблица 4 ====================
  b.newPage(true);
  b.tableCaption(4, 'Перечень оборудования участка (по отделениям)');
  b.groupedEquipmentTable();

  // ==================== СТРАНИЦА 11 — РАЗДЕЛ 2 и 2.1 ====================
  b.newPage(true);
  b.tocRefs.push({
    title: '2 ОРГАНИЗАЦИЯ ПРОИЗВОДСТВА И ПЛАНИРОВКА УЧАСТКА',
    page: b.pageNum,
    bold: true,
  });
  b.sectionHeading('2', 'ОРГАНИЗАЦИЯ ПРОИЗВОДСТВА И ПЛАНИРОВКА УЧАСТКА');
  b.tocRefs.push({
    title: '2.1 Схема технологического процесса ремонта узлов трансмиссии',
    page: b.pageNum,
  });
  b.subHeading('2.1', 'Схема технологического процесса ремонта узлов трансмиссии');
  b.paragraph(
    'Организация производственного процесса на участке строится по предметно-замкнутому принципу с последовательным перемещением агрегатов от поста к посту при помощи электрической подвесной кран-балки грузоподъёмностью Q = 2,0 т и ручных тележек. Технологический маршрут ремонта включает следующие этапы:',
  );
  b.bullet(
    'Приёмка узлов трансмиссии из ремонтного фонда, регистрация и наружная мойка в камере АМ-275 щелочным раствором при температуре 75–85 °C.',
  );
  b.bullet(
    'Разборка агрегатов на поворотных стендах ОР-9641 с использованием пневмогайковёртов и гидравлического пресса П-6326 (выпрессовка подшипников, валов, шестерён).',
  );
  b.bullet(
    'Погружная мойка и обезжиривание разобранных деталей в моечной машине ОМ-1410М, сушка сжатым воздухом.',
  );
  b.bullet(
    'Дефектация деталей на столах ОР-13507 и магнитопорошковый контроль скрытых трещин на дефектоскопе МД-12ПЭ; сортировка на годные, подлежащие восстановлению и негодные; комплектование со склада обменного фонда.',
  );
  b.bullet(
    'Восстановление изношенных деталей на станочном и сварочно-наплавочном оборудовании (автоматическая наплавка под флюсом, токарная, фрезерная, шлифовальная обработка, закалка ТВЧ).',
  );
  b.bullet(
    'Узловая и общая сборка муфт сцепления, коробок передач, задних мостов и бортовых редукторов с контролем зазоров и натягов.',
  );
  b.bullet(
    'Стендовая обкатка под нагрузкой и приёмочный контроль на стендах КИ-5278 и КИ-4810 (проверка шума, нагрева, герметичности уплотнений и лёгкости переключения передач), окраска в камере КО-1600 и передача на склад готовых агрегатов.',
  );

  // ==================== СТРАНИЦА 12 — 2.2 ====================
  b.newPage(true);
  b.tocRefs.push({
    title: '2.2 Расчёт площади участка и обоснование строительных параметров',
    page: b.pageNum,
  });
  b.subHeading('2.2', 'Расчёт площади участка и обоснование строительных параметров');
  b.paragraph(
    `Суммарная площадь в плане, занимаемая оборудованием и верстаками по таблице 4, составляет Fоб = ${T170_TOTAL_EQUIPMENT_AREA.toFixed(2).replace('.', ',')} м². Ориентировочная производственная площадь участка рассчитывается по формуле:`,
  );
  b.formula(
    [
      r('F', { italic: true }),
      r('расч', { sub: true }),
      r(' = F', { italic: true }),
      r('об', { sub: true }),
      r(' · K', { italic: true }),
      r('п', { sub: true }),
      r(` = ${T170_TOTAL_EQUIPMENT_AREA.toFixed(2).replace('.', ',')} · 3,8 = ${(T170_TOTAL_EQUIPMENT_AREA * 3.8).toFixed(2).replace('.', ',')} м²`),
    ],
    '2.1',
  );
  b.formulaLegend([
    'Fоб — суммарная площадь в плане, занимаемая оборудованием, м²;',
    'Kп — нормативный коэффициент плотности расстановки оборудования (Kп = 3,5…4,5; принят Kп = 3,8).',
  ]);
  b.paragraph(
    'С учётом стандартной строительной сетки колонн производственных зданий (шаг колонн 6 м, пролёт 12 м) принимается помещение размером 24 × 12 м, что обеспечивает фактическую площадь Fприн = 288 м² (фактический коэффициент использования площади Kп.факт = 288 / 65,18 = 4,42, что находится в пределах нормы 3,5…4,5). Высота помещения до низа несущих конструкций ферм — 6,0 м.',
  );
  b.paragraph(
    'Компоновочное решение, расстановка 29 единиц технологического и подъёмно-транспортного оборудования, экспликация производственных отделений и технико-экономические показатели участка представлены на листе 1 графической части (формат А1, масштаб 1:50).',
  );

  // ==================== СТРАНИЦА 13 — РАЗДЕЛ 3 и 3.1 + Рисунок 2 ====================
  b.newPage(true);
  b.tocRefs.push({
    title: '3 ТЕХНОЛОГИЧЕСКИЙ ПРОЦЕСС ВОССТАНОВЛЕНИЯ ДЕТАЛИ «ОПОРНЫЙ КАТОК ГУСЕНИЧНОГО ДВИЖИТЕЛЯ»',
    page: b.pageNum,
    bold: true,
  });
  b.sectionHeading('3', 'ТЕХНОЛОГИЧЕСКИЙ ПРОЦЕСС ВОССТАНОВЛЕНИЯ ДЕТАЛИ «ОПОРНЫЙ КАТОК ГУСЕНИЧНОГО ДВИЖИТЕЛЯ»');
  b.tocRefs.push({
    title: '3.1 Назначение, условия работы и характеристика детали',
    page: b.pageNum,
  });
  b.subHeading('3.1', 'Назначение, условия работы и характеристика детали');
  b.paragraph(
    `Опорный каток гусеничного движителя (обозначение ${T170_PROJECT.partNumber}) воспринимает массу трактора Т-170 и передаёт её через гусеничную цепь на грунт, обеспечивая плавное перекатывание остова машины. В процессе эксплуатации каток испытывает высокие удельные контактные давления, ударные нагрузки от неровностей пути, а также интенсивный абразивный износ в среде грунта, песка и влаги.`,
  );
  b.paragraph(
    `Деталь представляет собой фасонную стальную отливку-тело вращения с двубортным ободом и ступицей с посадочными гнёздами под конические роликовые подшипники. Материал детали — ${T170_PROJECT.partMaterial}, масса катка — ${String(T170_PROJECT.partMassKg).replace('.', ',')} кг. Рабочая поверхность катания обода диаметром Ø210h11 мм подвергается поверхностной закалке ТВЧ до твёрдости 45…52 HRC. Общий вид детали и расположение восстанавливаемых элементов показаны на рисунке 2.`,
  );
  b.figure(
    images.rollerIllustrationPng,
    170,
    70.5,
    2,
    'Общий вид и основные конструктивные элементы опорного катка 50-21-147СП',
  );

  // ==================== СТРАНИЦА 14 — Рисунок 3 ====================
  b.newPage(true);
  b.figure(
    images.rollerSketchPng,
    172,
    102,
    3,
    'Ремонтный чертёж (эскиз) опорного катка 50-21-147СП с указанием дефектов 1…5',
  );
  b.richParagraph([
    r('При поступлении опорного катка в капитальный ремонт основным лимитирующим дефектом является радиальный износ беговой дорожки обода Ø210h11 и боковой износ направляющих реборд (размер 98'),
    r('+0,87', { sup: true }),
    r(' мм) в результате абразивного трения о звенья гусеничной цепи. Сопутствующими дефектами выступают износ посадочных гнёзд подшипников Ø130H7, срыв резьбы крепёжных отверстий крышки М12-6H и забоины конической фаски под торцовое уплотнение.'),
  ]);

  // ==================== СТРАНИЦА 15 — 3.2 + Таблица 5 ====================
  b.newPage(true);
  b.tocRefs.push({
    title: '3.2 Анализ основных дефектов и выбор способов восстановления',
    page: b.pageNum,
  });
  b.subHeading('3.2', 'Анализ основных дефектов и выбор способов восстановления');
  b.paragraph(
    'На основании технических требований на дефектацию тракторов Т-170 составлена карта дефектации и выбора рациональных способов восстановления опорного катка (таблица 5). Отбраковка по неустранимым дефектам (сквозные трещины ступицы или обода, откол реборд более 25 % окружности) выполняется при магнитопорошковом контроле на операции 010.',
  );
  b.tableCaption(5, 'Дефектация и способы восстановления детали «Опорный каток гусеничного движителя»');
  b.table(
    ['№ деф.', 'Наименование дефекта', 'Номинал, мм', 'Предел, мм', 'Средство контроля', 'Способ устранения дефекта'],
    ROLLER_DEFECTS.map((d) => [
      d.defectNum,
      d.defectDesc,
      d.nominalDim,
      d.limitDim,
      d.controlMethod,
      d.restorationMethod,
    ]),
    [11, 36, 22, 26, 28, 52],
    ['center', 'left', 'center', 'center', 'left', 'left'],
    { fontSizePt: 8.6, padY: 1.4 },
  );

  // ==================== СТРАНИЦА 16 — 3.3 + Таблица 6 ====================
  b.newPage(true);
  b.tocRefs.push({
    title: '3.3 Маршрутный технологический процесс восстановления',
    page: b.pageNum,
  });
  b.subHeading('3.3', 'Маршрутный технологический процесс восстановления');
  b.paragraph(
    'Выбор технологического маршрута обеспечивает минимальную себестоимость восстановления при полном восстановлении ресурса катка до уровня нового изделия (85–100 % доремонтного ресурса). Последовательность операций, применяемое оборудование, технологическая оснастка и расчётные нормы времени представлены в таблице 6.',
  );
  b.tableCaption(6, 'Маршрутная карта восстановления опорного катка (50-21-147СП)');
  b.table(
    ['№ оп.', 'Наименование операции', 'Оборудование', 'Приспособления и инструмент', 'Tо, мин', 'Tшт.к, мин'],
    [
      ...ROLLER_ROUTE.map((op) => [
        op.opNum,
        op.opName,
        op.equipment,
        op.tooling,
        op.tMainMin.toFixed(1).replace('.', ','),
        op.tPieceCalcMin.toFixed(1).replace('.', ','),
      ]),
      [
        '—',
        'ИТОГО на восстановление 1 детали',
        '—',
        '—',
        totalRouteT0.toFixed(1).replace('.', ','),
        totalRouteTk.toFixed(1).replace('.', ','),
      ],
    ],
    [12, 49, 37, 45, 15, 17],
    ['center', 'left', 'left', 'left', 'right', 'right'],
    { fontSizePt: 8.4, padY: 1.3 },
  );

  // ==================== СТРАНИЦА 17 — 3.4 часть 1 ====================
  b.newPage(true);
  b.tocRefs.push({
    title: '3.4 Расчёт режимов наплавки, резания и норм времени',
    page: b.pageNum,
  });
  b.subHeading('3.4', 'Расчёт режимов наплавки, резания и норм времени');
  b.paragraph(
    'Выполним подробный расчёт режимов и нормирование для двух ведущих операций восстановления: автоматической наплавки обода (оп. 020) и чистовой токарной обработки поверхности катания (оп. 025).',
  );
  b.paragraph(
    '1) Операция 020 — Автоматическая наплавка поверхности катания обода (с Ø203 до Ø213 мм под припуск на точение) и внутренних торцов реборд на установке УД-209 проволокой Нп-30ХГСА диаметром dп = 2,0 мм под слоем флюса АН-348А.',
  );
  b.paragraph(
    'Наплавка выполняется за i = 1 проход (толщина наплавляемого слоя h = 5,0 мм на сторону) по ширине обода Lн = 98 мм при шаге наплавки Sн = 6,0 мм/об, токе наплавки Iсв = 320 А, напряжении на дуге Uд = 28 В и скорости наплавки vн = 36 м/ч. Частота вращения катка на вращателе при среднем диаметре d = 205 мм:',
  );
  b.formula(
    [
      r('n', { italic: true }),
      r('вр', { sub: true }),
      r(' = (1000 · v', { italic: true }),
      r('н', { sub: true }),
      r(') / (60 · π · d) = (1000 · 36) / (60 · 3,14 · 205) = 0,93 об/мин'),
    ],
    '3.1',
  );
  b.formulaLegend([
    'vн — линейная скорость наплавки, м/ч;',
    'd — диаметр наплавляемой поверхности катка, мм.',
  ]);
  b.paragraph('Основное (машинное) время наплавки обода за i = 1 проход и обеих реборд (дополнительно Tреб = 4,4 мин):');
  b.formula(
    [
      r('T', { italic: true }),
      r('0', { sub: true }),
      r(' = (L', { italic: true }),
      r('н', { sub: true }),
      r(' · i) / (n', { italic: true }),
      r('вр', { sub: true }),
      r(' · S', { italic: true }),
      r('н', { sub: true }),
      r(') + T', { italic: true }),
      r('реб', { sub: true }),
      r(' = (98 · 1) / (0,93 · 6,0) + 4,4 = 17,6 + 4,4 = 22,0 мин'),
    ],
    '3.2',
  );
  b.formulaLegend([
    'Lн — длина наплавляемого участка обода, мм; i — число проходов наплавки;',
    'nвр — частота вращения детали, об/мин; Sн — шаг наплавки, мм/об;',
    'Tреб — основное время наплавки внутренних торцов реборд, мин.',
  ]);
  b.paragraph(
    'При вспомогательном времени tвсп = 3,4 мин и времени обслуживания 11 % (Kобс = 1,11) штучно-калькуляционное время составляет Tшт.к = (22,0 + 3,4) · 1,11 = 28,2 мин.',
  );

  // ==================== СТРАНИЦА 18 — 3.4 часть 2 ====================
  b.newPage(true);
  b.richParagraph([
    r('2) Операция 025 — Токарная чистовая обработка наплавленного обода до размера Ø210h11 мм и подрезка внутренних торцов реборд до ширины 98'),
    r('+0,87', { sup: true }),
    r(' мм на станке 16К20 резцами с пластинами Т15К6.'),
  ]);
  b.paragraph(
    'Глубина резания t = 1,5 мм (снятие припуска 3,0 мм на диаметр). Подача S = 0,35 мм/об. Расчётная скорость резания с учётом повышенной твёрдости наплавленного металла Нп-30ХГСА (поправочный коэффициент Kv = 0,56):',
  );
  b.formula(
    [
      r('v = (C', { italic: true }),
      r('v', { sub: true }),
      r(' / (T', { italic: true }),
      r('m', { sup: true }),
      r(' · t', { italic: true }),
      r('x', { sup: true }),
      r(' · S', { italic: true }),
      r('y', { sup: true }),
      r(')) · K', { italic: true }),
      r('v', { sub: true }),
      r(' = (340 / (60'),
      r('0,20', { sup: true }),
      r(' · 1,5'),
      r('0,15', { sup: true }),
      r(' · 0,35'),
      r('0,35', { sup: true }),
      r(')) · 0,56 = 114,1 м/мин'),
    ],
    '3.3',
  );
  b.formulaLegend([
    'Cv, m, x, y — коэффициент и показатели степени для твёрдого сплава Т15К6 (Cv = 340, m = 0,20, x = 0,15, y = 0,35);',
    'T — период стойкости резца (T = 60 мин); t — глубина резания, мм; S — подача, мм/об;',
    'Kv — общий поправочный коэффициент на твёрдость наплавленной стали (Kv = 0,56).',
  ]);
  b.paragraph('Расчётная частота вращения шпинделя для диаметра D = 213 мм:');
  b.formula([r('n = (1000 · v) / (π · D) = (1000 · 114,1) / (3,14 · 213) = 170,6 об/мин')], '3.4');
  b.formulaLegend([
    'v — расчётная скорость резания, м/мин;',
    'D — наружный диаметр обрабатываемой поверхности до прохода, мм.',
  ]);
  b.paragraph(
    'По паспортным данным станка 16К20 принимаем ближайшее меньшее стандартное значение nст = 160 об/мин. Фактическая скорость резания составит vф = (3,14 · 213 · 160) / 1000 = 107,0 м/мин. При длине рабочего хода Lрх = 104 мм за два прохода по ободу (3,7 мин) и подрезке реборд (4,1 мин) основное время равно T0 = 7,8 мин. С учётом вспомогательного времени установки на разжимную оправку (tвсп = 2,9 мин) и обслуживания 11 % штучно-калькуляционное время составляет Tшт.к = (7,8 + 2,9) · 1,11 = 11,9 мин.',
  );

  // ==================== СТРАНИЦА 19 — РАЗДЕЛ 4 и 4.1 ====================
  b.newPage(true);
  b.tocRefs.push({
    title: '4 ОХРАНА ТРУДА, ПРОМЫШЛЕННАЯ И ЭКОЛОГИЧЕСКАЯ БЕЗОПАСНОСТЬ',
    page: b.pageNum,
    bold: true,
  });
  b.sectionHeading('4', 'ОХРАНА ТРУДА, ПРОМЫШЛЕННАЯ И ЭКОЛОГИЧЕСКАЯ БЕЗОПАСНОСТЬ');
  b.tocRefs.push({
    title: '4.1 Требования безопасности при выполнении ремонтных работ',
    page: b.pageNum,
  });
  b.subHeading('4.1', 'Требования безопасности при выполнении ремонтных работ');
  b.paragraph(
    'Организация безопасных условий труда на участке ремонта узлов трансмиссии трактора Т-170 регламентируется ГОСТ 12.3.002-2014, ГОСТ 12.3.003-86 (электросварочные и наплавочные работы) и требованиями промышленной безопасности при эксплуатации грузоподъёмных механизмов. В проекте предусмотрены следующие технические и организационные решения:',
  );
  b.bullet(
    'Все станки (16К20, 6Р12, 3У131, 2Н135) оснащаются защитными экранами зоны резания, блокировками кожухов и локальным светодиодным освещением напряжением 24 В.',
  );
  b.bullet(
    'Наплавочные установки УД-209 и индукционная установка закалки ТВЧ ВЧГ-60/0.44 вынесены в изолированное помещение с экранированием дуги, диэлектрическими ковриками и контуром защитного заземления сопротивлением не более 4 Ом.',
  );
  b.bullet(
    'Транспортирование агрегатов массой свыше 20 кг (КПП — 480 кг, бортовые редукторы — 260 кг) выполняется исключительно электрической кран-балкой Q = 2,0 т с применением сертифицированных стропов и траверс.',
  );
  b.bullet(
    'Стенд обкатки КИ-5278 оборудуется защитным кожухом соединительных муфт, шумопоглощающими экранами и кнопками аварийного останова.',
  );

  // ==================== СТРАНИЦА 20 — 4.2 ====================
  b.newPage(true);
  b.tocRefs.push({
    title: '4.2 Расчёт искусственного освещения и вентиляции участка',
    page: b.pageNum,
  });
  b.subHeading('4.2', 'Расчёт искусственного освещения и вентиляции участка');
  b.paragraph(
    'Согласно СП 52.13330.2016 для слесарно-механических и сборочных работ средней точности нормируемая освещённость на уровне рабочих поверхностей составляет Eн = 300 лк. Требуемое количество светодиодных светильников типа ДСП-01-100-001 (световой поток одного светильника Φл = 10 000 лм, мощность 100 Вт) при площади участка S = 288 м² рассчитывается методом коэффициента использования светового потока:',
  );
  b.formula(
    [
      r('N = (E', { italic: true }),
      r('н', { sub: true }),
      r(' · S · K', { italic: true }),
      r('з', { sub: true }),
      r(' · Z) / (Φ', { italic: true }),
      r('л', { sub: true }),
      r(' · η', { italic: true }),
      r('и', { sub: true }),
      r(') = (300 · 288 · 1,4 · 1,15) / (10 000 · 0,62) = 22,44 ≈ 24 шт.'),
    ],
    '4.1',
  );
  b.formulaLegend([
    'Eн — нормируемая освещённость (300 лк); S — площадь помещения (288 м²);',
    'Kз — коэффициент запаса (1,4); Z — коэффициент неравномерности (1,15);',
    'Φл — световой поток светильника (10 000 лм); ηи — коэффициент использования (0,62).',
  ]);
  b.paragraph(
    'При установке 24 светильников фактическая освещённость на рабочих местах составит Eф = (24 · 10 000 · 0,62) / (288 · 1,4 · 1,15) = 321 лк, что превышает норму 300 лк. Суммарная мощность освещения — 2,4 кВт.',
  );
  b.richParagraph([
    r('Для поддержания допустимой концентрации вредных веществ в воздухе рабочей зоны (ГОСТ 12.1.005-88) проектируется общеобменная приточно-вытяжная вентиляция. При объёме помещения V = 288 · 6,0 = 1728 м³ и кратности воздухообмена Kкр = 3 ч'),
    r('−1', { sup: true }),
    r(' необходимый воздухообмен составляет:'),
  ]);
  b.formula(
    [
      r('L = V · K', { italic: true }),
      r('кр', { sub: true }),
      r(' = 1728 · 3 = 5184 м³/ч'),
    ],
    '4.2',
  );
  b.formulaLegend([
    'V — строительный объём производственного помещения, м³; Kкр — нормируемая кратность воздухообмена, ч',
  ]);
  // Дорисуем верхний индекс «−1» в конце пояснения к формуле (4.2), так как глиф ⁻ (U+207B) отсутствует в LiberationSerif
  {
    const legendPt = 11.5;
    const lineH = legendPt * PT_TO_MM * 1.35;
    const lastLineText = 'где  V — строительный объём производственного помещения, м³; Kкр — нормируемая кратность воздухообмена, ч';
    setFontStyle(doc, 'normal', legendPt);
    const wrapped = doc.splitTextToSize(lastLineText, TEXT_W) as string[];
    const tail = wrapped[wrapped.length - 1] ?? '';
    const tailW = doc.getTextWidth(tail);
    const lastBaseY = b.y - 2.0 - lineH + legendPt * PT_TO_MM;
    setFontStyle(doc, 'normal', legendPt * 0.7);
    const supText = '−1';
    doc.text(supText, TEXT_X + tailW, lastBaseY - 1.3, { baseline: 'alphabetic' });
    const supW = doc.getTextWidth(supText);
    setFontStyle(doc, 'normal', legendPt);
    doc.text('.', TEXT_X + tailW + supW, lastBaseY, { baseline: 'alphabetic' });
  }

  // ==================== СТРАНИЦА 21 — 4.3 ====================
  b.newPage(true);
  b.tocRefs.push({
    title: '4.3 Пожарная безопасность и охрана окружающей среды',
    page: b.pageNum,
  });
  b.subHeading('4.3', 'Пожарная безопасность и охрана окружающей среды');
  b.paragraph(
    'По взрывопожарной и пожарной опасности проектируемый участок относится к категории В (наличие смазочных масел, моющих составов и окрасочной камеры). Помещение оснащается автоматической пожарной сигнализацией, двумя пожарными кранами, порошковыми и углекислотными огнетушителями (ОП-5 и ОУ-5) из расчёта не менее одного огнетушителя на каждые 50 м² площади, а также ящиками с песком и кошмой у сварочного поста.',
  );
  b.paragraph(
    'Над камерой мойки АМ-275, наплавочными постами УД-209 и окрасочной камерой КО-1600 предусмотрены местные вытяжные зонты производительностью по 1500 м³/ч каждый с очисткой удаляемого воздуха через циклоны и гидрофильтры.',
  );
  b.paragraph(
    'Экологическая безопасность участка обеспечивается замкнутым оборотным циклом водоснабжения моечной машины АМ-275 с нефтемаслоотделителем и отстойником шлама. Отработанные трансмиссионные масла собираются в герметичную тару и передаются на регенерацию специализированным организациям. Металлическая стружка от станочных операций складируется в закрытые контейнеры по маркам стали для последующей переплавки.',
  );

  // ==================== СТРАНИЦА 22 — ЗАКЛЮЧЕНИЕ ====================
  b.newPage(true);
  b.tocRefs.push({ title: 'ЗАКЛЮЧЕНИЕ', page: b.pageNum, bold: true });
  b.structuralHeading('ЗАКЛЮЧЕНИЕ');
  b.paragraph(
    'В ходе выполнения курсовой работы разработан проект специализированного участка по ремонту узлов трансмиссии трактора Т-170 на годовую производственную программу Nг = 500 комплектов при удельной трудоёмкости восстановления tуд = 70 чел.-ч.',
  );
  b.paragraph(
    `Определён годовой объём работ участка в размере 35 000 чел.-ч, выполнено его распределение по технологическим видам работ и рассчитаны фонды времени рабочих и оборудования (Fд.р = 1740 ч, Fд.о = 1854 ч). Рассчитана численность персонала (17 явочных и 20 списочных основных рабочих, всего 24 работающих) и подобрано ${T170_EQUIPMENT.length} позиций (${totalEquipQty} единиц) оборудования.`,
  );
  b.paragraph(
    `Спроектирована планировка участка площадью 288 м² в пролёте 24 × 12 м с подвесной кран-балкой Q = 2,0 т. Разработан технологический процесс восстановления детали «Опорный каток гусеничного движителя» (50-21-147СП) с суммарным штучно-калькуляционным временем ${totalRouteTk.toFixed(1).replace('.', ',')} мин. Технико-экономические показатели проекта сведены в таблицу 7.`,
  );
  b.tableCaption(7, 'Основные технико-экономические показатели проектируемого участка');
  b.table(
    ['Наименование показателя', 'Ед. изм.', 'Значение'],
    [
      ['Годовая производственная программа', 'компл.', '500'],
      ['Годовая трудоёмкость работ участка', 'чел.-ч', '35 000'],
      ['Общая численность работающих (в т.ч. основные рабочие)', 'чел.', '24 (20)'],
      ['Количество единиц оборудования (в т.ч. кран-балка)', 'шт.', `${totalEquipQty} (1)`],
      ['Производственная площадь участка (размеры в плане 24 × 12 м)', 'м²', '288'],
      ['Удельная площадь на 1 производственного рабочего', 'м²/чел.', '14,4'],
      ['Суммарная установленная мощность технологического оборудования', 'кВт', totalEquipPower.toFixed(1).replace('.', ',')],
      ['Штучно-калькуляционное время восстановления опорного катка', 'мин', totalRouteTk.toFixed(1).replace('.', ',')],
    ],
    [112, 30, 33],
    ['left', 'center', 'right'],
    { fontSizePt: 9.8, padY: 1.8 },
  );

  // ==================== СТРАНИЦА 23 — СПИСОК ИСТОЧНИКОВ ====================
  b.newPage(true);
  b.tocRefs.push({ title: 'СПИСОК ИСПОЛЬЗОВАННЫХ ИСТОЧНИКОВ', page: b.pageNum, bold: true });
  b.structuralHeading('СПИСОК ИСПОЛЬЗОВАННЫХ ИСТОЧНИКОВ');
  T170_REFERENCES.forEach((ref, idx) => {
    b.paragraph(`${idx + 1}. ${ref}`, {
      sizePt: 11.5,
      lineMult: 1.32,
      align: 'left',
      spaceAfter: 2.0,
    });
  });

  // ==================== ЗАПОЛНЯЕМ СТРАНИЦУ 3 — СОДЕРЖАНИЕ (выравнивание по левому краю, без номеров страниц) ====================
  doc.setPage(tocPageIndex);
  let yToc = TEXT_TOP;
  setFontStyle(doc, 'bold', 14);
  doc.text('Содержание', TEXT_X + TEXT_W / 2, yToc + 3.5, {
    align: 'center',
    baseline: 'alphabetic',
  });
  yToc += 14;

  for (const item of b.tocRefs) {
    setFontStyle(doc, item.bold ? 'bold' : 'normal', item.bold ? 11.5 : 11);
    const lines = doc.splitTextToSize(item.title, TEXT_W - 2) as string[];
    const lh = item.bold ? 5.6 : 5.2;
    lines.forEach((ln, idx) => {
      const ly = yToc + idx * lh;
      doc.text(ln, TEXT_X, ly, { align: 'left', baseline: 'alphabetic' });
    });
    yToc += lines.length * lh + (item.bold ? 2.6 : 1.7);
  }

  return Buffer.from(doc.output('arraybuffer'));
}
