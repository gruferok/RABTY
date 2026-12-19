import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  HeadingLevel,
  HeightRule,
  ImageRun,
  LineRuleType,
  Packer,
  PageBorderDisplay,
  PageBorderOffsetFrom,
  PageNumber,
  Paragraph,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TextRun,
  UnderlineType,
  VerticalAlign,
  WidthType,
  XmlComponent,
} from 'docx';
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
import {
  buildRollerIllustrationSvg,
  buildRollerSketchSvg,
  buildTransmissionNodesSvg,
} from './t170Diagrams';

// А4 (210 x 297 мм) в twips (1 мм = 56.6929 twips)
const PAGE_W = 11906;
const PAGE_H = 16838;

// Единые поля по всей пояснительной записке: левое 2,0 см, верх/право/низ 1,5 см (2×1,5×1,5×1,5 см)
const MARGIN_LEFT = 1134; // 20 мм (2,0 см)
const MARGIN_RIGHT = 850; // 15 мм (1,5 см)
const MARGIN_TOP = 850; // 15 мм (1,5 см)
const MARGIN_BOTTOM = 850; // 15 мм (1,5 см)
const FRAMED_LEFT = MARGIN_LEFT;
const FRAMED_RIGHT = MARGIN_RIGHT;
const FRAMED_TOP = MARGIN_TOP;
const FRAMED_BOTTOM = 1360; // 24 мм (4 мм зазор над верхней кромкой Формы 2а на 20 мм)
const FRAMED_FOOTER = 284; // 5 мм от нижнего края листа до низа Формы 2а
const CONTENT_W = PAGE_W - MARGIN_LEFT - MARGIN_RIGHT; // 9922 twips (175 мм)

const TITLE_MARGIN_L = MARGIN_LEFT;
const TITLE_MARGIN_R = MARGIN_RIGHT;
const TITLE_MARGIN_T = MARGIN_TOP;
const TITLE_MARGIN_B = MARGIN_BOTTOM;
const TITLE_CONTENT_W = CONTENT_W; // 9922 twips
const ASSIGN_MARGIN_L = MARGIN_LEFT;
const ASSIGN_MARGIN_R = MARGIN_RIGHT;
const ASSIGN_MARGIN_T = MARGIN_TOP;
const ASSIGN_MARGIN_B = MARGIN_BOTTOM;
const ASSIGN_CONTENT_W = CONTENT_W; // 9922 twips

const FONT_NAME = 'Times New Roman';
const SIZE_BODY = 28; // 14 пт
const SIZE_SMALL = 24; // 12 пт
const SIZE_COMPACT = 22; // 11 пт
const INDENT_125 = 709; // 1,25 см

const THIN_BORDER = {
  style: BorderStyle.SINGLE,
  size: 4,
  color: '000000',
};

const STAMP_BORDER = {
  style: BorderStyle.SINGLE,
  size: 14, // ~0,62 мм — яркая чёткая линия как в КОМПАС-3D
  color: '000000',
};

const STAMP_INNER_BORDER = {
  style: BorderStyle.SINGLE,
  size: 6,
  color: '000000',
};

const NO_BORDER = {
  style: BorderStyle.NONE,
  size: 0,
  color: 'FFFFFF',
};

const CELL_BORDERS = {
  top: THIN_BORDER,
  bottom: THIN_BORDER,
  left: THIN_BORDER,
  right: THIN_BORDER,
};

const STAMP_CELL_BORDERS = {
  top: STAMP_BORDER,
  bottom: STAMP_BORDER,
  left: STAMP_BORDER,
  right: STAMP_BORDER,
};

const NO_CELL_BORDERS = {
  top: NO_BORDER,
  bottom: NO_BORDER,
  left: NO_BORDER,
  right: NO_BORDER,
};

const BOTTOM_ONLY_BORDERS = {
  top: NO_BORDER,
  bottom: THIN_BORDER,
  left: NO_BORDER,
  right: NO_BORDER,
};

function run(
  text: string,
  opts?: {
    bold?: boolean;
    italic?: boolean;
    size?: number;
    sub?: boolean;
    sup?: boolean;
    underline?: boolean;
  },
): TextRun {
  return new TextRun({
    text,
    font: FONT_NAME,
    size: opts?.size ?? SIZE_BODY,
    color: '000000',
    bold: opts?.bold,
    italics: opts?.italic,
    subScript: opts?.sub,
    superScript: opts?.sup,
    underline: opts?.underline ? { type: UnderlineType.SINGLE, color: '000000' } : undefined,
  });
}

function bodyPara(
  content: string | TextRun[],
  opts?: {
    indent?: boolean;
    align?: (typeof AlignmentType)[keyof typeof AlignmentType];
    spaceBefore?: number;
    spaceAfter?: number;
    line?: number;
    pageBreakBefore?: boolean;
    keepNext?: boolean;
  },
): Paragraph {
  const children = typeof content === 'string' ? [run(content)] : content;
  return new Paragraph({
    children,
    alignment: opts?.align ?? AlignmentType.JUSTIFIED,
    indent: opts?.indent === false ? undefined : { firstLine: INDENT_125 },
    spacing: {
      line: opts?.line ?? 360,
      lineRule: LineRuleType.AUTO,
      before: opts?.spaceBefore ?? 0,
      after: opts?.spaceAfter ?? 0,
    },
    pageBreakBefore: opts?.pageBreakBefore,
    keepNext: opts?.keepNext,
    widowControl: true,
  });
}

function structuralHeading(title: string, pageBreakBefore = true, includeInToc = true): Paragraph {
  return new Paragraph({
    children: [run(title, { bold: true })],
    heading: includeInToc ? HeadingLevel.HEADING_1 : undefined,
    alignment: AlignmentType.CENTER,
    spacing: {
      line: 360,
      lineRule: LineRuleType.AUTO,
      before: 0,
      after: 200,
    },
    pageBreakBefore,
    keepNext: true,
  });
}

function sectionHeading(num: string, title: string, pageBreakBefore = true): Paragraph {
  return new Paragraph({
    children: [run(`${num} ${title}`, { bold: true })],
    heading: HeadingLevel.HEADING_1,
    alignment: AlignmentType.CENTER,
    spacing: {
      line: 360,
      lineRule: LineRuleType.AUTO,
      before: 0,
      after: 160,
    },
    pageBreakBefore,
    keepNext: true,
  });
}

function subHeading(num: string, title: string, pageBreakBefore = false): Paragraph {
  return new Paragraph({
    children: [run(`${num} ${title}`, { bold: true })],
    heading: HeadingLevel.HEADING_2,
    alignment: AlignmentType.LEFT,
    indent: { firstLine: INDENT_125 },
    spacing: {
      line: 360,
      lineRule: LineRuleType.AUTO,
      before: pageBreakBefore ? 0 : 160,
      after: 100,
    },
    pageBreakBefore,
    keepNext: true,
  });
}

function bulletItem(text: string): Paragraph {
  return bodyPara(`– ${text}`, { indent: true });
}

function formulaBlock(formulaRuns: TextRun[], numberLabel: string): Table {
  return new Table({
    width: { size: CONTENT_W, type: WidthType.DXA },
    layout: TableLayoutType.FIXED,
    borders: {
      top: NO_BORDER,
      bottom: NO_BORDER,
      left: NO_BORDER,
      right: NO_BORDER,
      insideHorizontal: NO_BORDER,
      insideVertical: NO_BORDER,
    },
    rows: [
      new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            width: { size: 1200, type: WidthType.DXA },
            borders: NO_CELL_BORDERS,
            children: [new Paragraph({ children: [] })],
          }),
          new TableCell({
            width: { size: CONTENT_W - 2400, type: WidthType.DXA },
            borders: NO_CELL_BORDERS,
            verticalAlign: VerticalAlign.CENTER,
            children: [
              new Paragraph({
                children: formulaRuns,
                alignment: AlignmentType.CENTER,
                spacing: { line: 280, before: 60, after: 60 },
              }),
            ],
          }),
          new TableCell({
            width: { size: 1200, type: WidthType.DXA },
            borders: NO_CELL_BORDERS,
            verticalAlign: VerticalAlign.CENTER,
            children: [
              new Paragraph({
                children: [run(`(${numberLabel})`)],
                alignment: AlignmentType.RIGHT,
                spacing: { line: 280, before: 60, after: 60 },
              }),
            ],
          }),
        ],
      }),
    ],
  });
}

function formulaLegend(lines: string[]): Paragraph[] {
  return lines.map((line, idx) =>
    bodyPara(idx === 0 ? `где ${line}` : `      ${line}`, {
      indent: false,
      align: AlignmentType.LEFT,
      spaceAfter: idx === lines.length - 1 ? 80 : 0,
    }),
  );
}

function gostTableCaption(num: number, title: string, pageBreakBefore = false): Paragraph {
  return new Paragraph({
    children: [run(`Таблица ${num} — ${title}`)],
    alignment: AlignmentType.LEFT,
    spacing: {
      line: 360,
      lineRule: LineRuleType.AUTO,
      before: pageBreakBefore ? 0 : 120,
      after: 60,
    },
    pageBreakBefore,
    keepNext: true,
  });
}

function gostTable(
  headers: string[],
  rows: (string | number)[][],
  colWidths: number[],
  aligns?: (typeof AlignmentType)[keyof typeof AlignmentType][],
  opts?: { fontSize?: number; padY?: number; padX?: number },
): Table {
  const fSize = opts?.fontSize ?? SIZE_SMALL;
  const padY = opts?.padY ?? 45;
  const padX = opts?.padX ?? 80;
  const totalW = colWidths.reduce((s, w) => s + w, 0);

  const headerRow = new TableRow({
    tableHeader: true,
    cantSplit: true,
    children: headers.map((h, idx) =>
      new TableCell({
        width: { size: colWidths[idx], type: WidthType.DXA },
        borders: CELL_BORDERS,
        verticalAlign: VerticalAlign.CENTER,
        margins: { top: padY, bottom: padY, left: padX, right: padX },
        children: [
          new Paragraph({
            children: [run(h, { bold: true, size: fSize })],
            alignment: AlignmentType.CENTER,
            spacing: { line: 240, before: 0, after: 0 },
          }),
        ],
      }),
    ),
  });

  const dataRows = rows.map(
    (r) =>
      new TableRow({
        cantSplit: true,
        children: r.map((val, idx) =>
          new TableCell({
            width: { size: colWidths[idx], type: WidthType.DXA },
            borders: CELL_BORDERS,
            verticalAlign: VerticalAlign.CENTER,
            margins: { top: padY, bottom: padY, left: padX, right: padX },
            children: [
              new Paragraph({
                children: [run(String(val), { size: fSize })],
                alignment: aligns?.[idx] ?? AlignmentType.LEFT,
                spacing: { line: 240, before: 0, after: 0 },
              }),
            ],
          }),
        ),
      }),
  );

  return new Table({
    width: { size: totalW, type: WidthType.DXA },
    layout: TableLayoutType.FIXED,
    rows: [headerRow, ...dataRows],
  });
}

/**
 * Таблица перечня оборудования с разбивкой на отделения (по образцу 0015..0016.pdf)
 */
function buildGroupedEquipmentTable(): Table {
  // Ширина = 9922 twips (175 мм)
  const colW = [620, 1520, 4042, 680, 1660, 1400];
  const fSize = 20; // 10 пт — компактно и гарантированно помещается на 1 лист (стр. 10)
  const pad = { top: 24, bottom: 24, left: 60, right: 60 };

  const headers = ['№ поз.', 'Обозначение', 'Наименование', 'Кол-во', 'Габариты, мм', 'Примечание'];
  const headerRow = new TableRow({
    tableHeader: true,
    cantSplit: true,
    children: headers.map((h, idx) =>
      new TableCell({
        width: { size: colW[idx], type: WidthType.DXA },
        borders: CELL_BORDERS,
        verticalAlign: VerticalAlign.CENTER,
        margins: pad,
        children: [
          new Paragraph({
            children: [run(h, { bold: true, size: fSize })],
            alignment: AlignmentType.CENTER,
            spacing: { line: 220, before: 0, after: 0 },
          }),
        ],
      }),
    ),
  });

  const bodyRows: TableRow[] = T170_SPEC_GROUPED_ENTRIES.map((entry) => {
    if (entry.kind === 'group') {
      return new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            columnSpan: 6,
            width: { size: CONTENT_W, type: WidthType.DXA },
            borders: CELL_BORDERS,
            verticalAlign: VerticalAlign.CENTER,
            margins: pad,
            shading: { fill: 'F3F4F6' },
            children: [
              new Paragraph({
                children: [run(entry.title, { bold: true, italic: true, size: fSize })],
                alignment: AlignmentType.CENTER,
                spacing: { line: 220, before: 0, after: 0 },
              }),
            ],
          }),
        ],
      });
    }

    const r = entry.row;
    const vals = [r.pos, r.code, r.name, r.qty, r.dims, r.note];
    const aligns = [
      AlignmentType.CENTER,
      AlignmentType.LEFT,
      AlignmentType.LEFT,
      AlignmentType.CENTER,
      AlignmentType.CENTER,
      AlignmentType.RIGHT,
    ];
    return new TableRow({
      cantSplit: true,
      children: vals.map((v, idx) =>
        new TableCell({
          width: { size: colW[idx], type: WidthType.DXA },
          borders: CELL_BORDERS,
          verticalAlign: VerticalAlign.CENTER,
          margins: pad,
          children: [
            new Paragraph({
              children: [run(v, { size: fSize })],
              alignment: aligns[idx],
              spacing: { line: 220, before: 0, after: 0 },
            }),
          ],
        }),
      ),
    });
  });

  const totalQty = T170_EQUIPMENT.reduce((s, e) => s + e.qty, 0);
  const totalPower = T170_EQUIPMENT.reduce((s, e) => s + e.powerKw * e.qty, 0);
  const totalRow = new TableRow({
    cantSplit: true,
    children: [
      '—',
      '—',
      'ИТОГО по участку (Sоб = 65,18 м²)',
      String(totalQty),
      '288 м²',
      `${totalPower.toFixed(1).replace('.', ',')} кВт`,
    ].map((v, idx) =>
      new TableCell({
        width: { size: colW[idx], type: WidthType.DXA },
        borders: CELL_BORDERS,
        verticalAlign: VerticalAlign.CENTER,
        margins: pad,
        children: [
          new Paragraph({
            children: [run(v, { bold: true, size: fSize })],
            alignment:
              idx === 2
                ? AlignmentType.LEFT
                : idx === 5
                  ? AlignmentType.RIGHT
                  : AlignmentType.CENTER,
            spacing: { line: 220, before: 0, after: 0 },
          }),
        ],
      }),
    ),
  });

  return new Table({
    width: { size: CONTENT_W, type: WidthType.DXA },
    layout: TableLayoutType.FIXED,
    rows: [headerRow, ...bodyRows, totalRow],
  });
}

/**
 * Страница 1 — Титульный лист по образцу:
 * - Двойная рамка страницы (без штампа Форма 2а)
 * - ГОУ ТО "НМК", ПОЯСНИТЕЛЬНАЯ ЗАПИСКА, полное ФИО Аникеев Антон Александрович,
 *   пустые строки для рукописного заполнения, выровненные по центру подписи, Оценка/Дата, 2026
 */
function buildTitlePage(): (Paragraph | Table)[] {
  const ruledLine = (label: string | null, value: string, width = TITLE_CONTENT_W, spaceAfter = 60) => {
    const labelW = label ? Math.min(3000, Math.max(1200, Math.round(label.length * 140))) : 0;
    const valW = width - labelW;
    return new Table({
      width: { size: width, type: WidthType.DXA },
      layout: TableLayoutType.FIXED,
      borders: {
        top: NO_BORDER,
        bottom: NO_BORDER,
        left: NO_BORDER,
        right: NO_BORDER,
        insideHorizontal: NO_BORDER,
        insideVertical: NO_BORDER,
      },
      rows: [
        new TableRow({
          cantSplit: true,
          children: [
            ...(label
              ? [
                  new TableCell({
                    width: { size: labelW, type: WidthType.DXA },
                    borders: NO_CELL_BORDERS,
                    margins: { top: 40, bottom: 20, left: 0, right: 60 },
                    children: [
                      new Paragraph({
                        children: [run(label, { size: SIZE_BODY })],
                        alignment: AlignmentType.LEFT,
                        spacing: { line: 260, before: 0, after: 0 },
                      }),
                    ],
                  }),
                ]
              : []),
            new TableCell({
              width: { size: valW, type: WidthType.DXA },
              borders: BOTTOM_ONLY_BORDERS,
              margins: { top: 40, bottom: 20, left: 20, right: 20 },
              children: [
                new Paragraph({
                  children: [run(value, { size: SIZE_BODY })],
                  alignment: label ? AlignmentType.LEFT : AlignmentType.CENTER,
                  spacing: { line: 260, before: 0, after: spaceAfter },
                }),
              ],
            }),
          ],
        }),
      ],
    });
  };

  const centeredSigRow = (role: string, name: string, _showCaption = false) =>
    new TableRow({
      cantSplit: true,
      children: [
        new TableCell({
          width: { size: 1700, type: WidthType.DXA },
          borders: NO_CELL_BORDERS,
          children: [new Paragraph({ children: [] })],
        }),
        new TableCell({
          width: { size: 1800, type: WidthType.DXA },
          borders: NO_CELL_BORDERS,
          margins: { top: 140, bottom: 20, left: 0, right: 80 },
          children: [
            new Paragraph({
              children: [run(role, { size: SIZE_SMALL })],
              alignment: AlignmentType.LEFT,
              spacing: { line: 240, before: 0, after: 0 },
            }),
          ],
        }),
        new TableCell({
          width: { size: 2200, type: WidthType.DXA },
          borders: BOTTOM_ONLY_BORDERS,
          margins: { top: 140, bottom: 20, left: 20, right: 20 },
          children: [new Paragraph({ children: [], spacing: { line: 240, before: 0, after: 0 } })],
        }),
        new TableCell({
          width: { size: 280, type: WidthType.DXA },
          borders: NO_CELL_BORDERS,
          children: [new Paragraph({ children: [] })],
        }),
        new TableCell({
          width: { size: 2400, type: WidthType.DXA },
          borders: BOTTOM_ONLY_BORDERS,
          margins: { top: 140, bottom: 20, left: 40, right: 40 },
          children: [
            new Paragraph({
              children: [run(`(   ${name}   )`, { size: SIZE_SMALL })],
              alignment: AlignmentType.CENTER,
              spacing: { line: 240, before: 0, after: 0 },
            }),
          ],
        }),
        new TableCell({
          width: { size: TITLE_CONTENT_W - 8380, type: WidthType.DXA },
          borders: NO_CELL_BORDERS,
          children: [new Paragraph({ children: [] })],
        }),
      ],
    });

  return [
    new Paragraph({
      children: [run(T170_PROJECT.ministry, { size: SIZE_BODY })],
      alignment: AlignmentType.CENTER,
      spacing: { line: 280, before: 80, after: 60 },
    }),
    new Paragraph({
      children: [run(T170_PROJECT.institutionFull, { bold: true, size: SIZE_BODY })],
      alignment: AlignmentType.CENTER,
      spacing: { line: 280, before: 0, after: 1400 },
    }),
    new Paragraph({
      children: [run('ПОЯСНИТЕЛЬНАЯ', { bold: true, size: 46 })],
      alignment: AlignmentType.CENTER,
      spacing: { line: 340, before: 160, after: 40 },
    }),
    new Paragraph({
      children: [run('ЗАПИСКА', { bold: true, size: 46 })],
      alignment: AlignmentType.CENTER,
      spacing: { line: 340, before: 0, after: 900 },
    }),
    new Paragraph({
      children: [
        run('к курсовой работе по:  ', { size: SIZE_BODY }),
        run(T170_PROJECT.disciplineSampleStyle, { size: SIZE_BODY, underline: true }),
      ],
      alignment: AlignmentType.LEFT,
      spacing: { line: 420, before: 0, after: 200 },
    }),
    new Paragraph({
      children: [
        run('на тему:  ', { size: SIZE_BODY }),
        run(`${T170_PROJECT.topic}.`, { size: SIZE_BODY, underline: true }),
      ],
      alignment: AlignmentType.LEFT,
      spacing: { line: 420, before: 0, after: 20 },
    }),
    ruledLine(null, '', TITLE_CONTENT_W, 0),
    ruledLine(null, '', TITLE_CONTENT_W, 0),
    new Paragraph({
      children: [
        run(`студента специальности "${T170_PROJECT.specialtyCode}"       группы ${T170_PROJECT.group}`, {
          size: SIZE_BODY,
        }),
      ],
      alignment: AlignmentType.LEFT,
      spacing: { line: 320, before: 180, after: 900 },
    }),
    new Table({
      width: { size: TITLE_CONTENT_W, type: WidthType.DXA },
      layout: TableLayoutType.FIXED,
      borders: {
        top: NO_BORDER,
        bottom: NO_BORDER,
        left: NO_BORDER,
        right: NO_BORDER,
        insideHorizontal: NO_BORDER,
        insideVertical: NO_BORDER,
      },
      rows: [
        centeredSigRow('Выполнил', T170_PROJECT.studentShort, false),
        centeredSigRow('Консультант', T170_PROJECT.reviewerShort, false),
        centeredSigRow('Проверил', T170_PROJECT.reviewerShort, false),
      ],
    }),
    new Paragraph({
      children: [run(T170_PROJECT.year, { bold: true, size: SIZE_BODY })],
      alignment: AlignmentType.CENTER,
      spacing: { line: 280, before: 1700, after: 0 },
    }),
  ];
}

/**
 * Страница 2 — Бланк «ЗАДАНИЕ» (без рамки)
 */
function buildAssignmentPage(): (Paragraph | Table)[] {
  const fullUnderlineRow = (text: string, minPad = 14) =>
    new TableRow({
      cantSplit: true,
      children: [
        new TableCell({
          width: { size: ASSIGN_CONTENT_W, type: WidthType.DXA },
          borders: BOTTOM_ONLY_BORDERS,
          margins: { top: minPad, bottom: minPad, left: 40, right: 40 },
          children: [
            new Paragraph({
              children: [run(text || ' ', { size: SIZE_SMALL })],
              alignment: AlignmentType.LEFT,
              spacing: { line: 235, before: 0, after: 0 },
            }),
          ],
        }),
      ],
    });

  return [
    new Paragraph({
      children: [run(T170_PROJECT.institutionTitleCase, { bold: true, size: SIZE_BODY })],
      alignment: AlignmentType.CENTER,
      spacing: { line: 260, before: 0, after: 60 },
    }),
    new Paragraph({
      children: [run('ЗАДАНИЕ', { bold: true, size: SIZE_BODY })],
      alignment: AlignmentType.CENTER,
      spacing: { line: 260, before: 0, after: 100 },
    }),
    new Paragraph({
      children: [
        run('Для курсового проектирования ', { size: SIZE_SMALL }),
        run(T170_PROJECT.discipline, { size: SIZE_SMALL, underline: true }),
      ],
      alignment: AlignmentType.LEFT,
      spacing: { line: 260, before: 0, after: 80 },
    }),
    new Paragraph({
      children: [
        run('студента ', { size: SIZE_SMALL }),
        run('____4____', { size: SIZE_SMALL, underline: true }),
        run(' курса ', { size: SIZE_SMALL }),
        run(`_______${T170_PROJECT.group}_______`, { size: SIZE_SMALL, underline: true }),
        run(' группы', { size: SIZE_SMALL }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { line: 260, before: 0, after: 40 },
    }),
    new Paragraph({
      children: [run(T170_PROJECT.studentDative, { size: SIZE_BODY, underline: true })],
      alignment: AlignmentType.CENTER,
      spacing: { line: 240, before: 0, after: 0 },
    }),
    new Paragraph({
      children: [run('(фамилия, имя, отчество)', { size: 18 })],
      alignment: AlignmentType.CENTER,
      spacing: { line: 200, before: 0, after: 80 },
    }),
    new Table({
      width: { size: ASSIGN_CONTENT_W, type: WidthType.DXA },
      layout: TableLayoutType.FIXED,
      borders: {
        top: NO_BORDER,
        bottom: THIN_BORDER,
        left: NO_BORDER,
        right: NO_BORDER,
        insideHorizontal: THIN_BORDER,
        insideVertical: NO_BORDER,
      },
      rows: [
        fullUnderlineRow(`Тема проекта:  ${T170_PROJECT.topic}`),
        fullUnderlineRow(' ', 90),
      ],
    }),
    new Paragraph({
      children: [run('Данные по проекту', { bold: true, size: SIZE_SMALL })],
      alignment: AlignmentType.CENTER,
      spacing: { line: 240, before: 100, after: 40 },
    }),
    new Table({
      width: { size: ASSIGN_CONTENT_W, type: WidthType.DXA },
      layout: TableLayoutType.FIXED,
      borders: {
        top: NO_BORDER,
        bottom: THIN_BORDER,
        left: NO_BORDER,
        right: NO_BORDER,
        insideHorizontal: THIN_BORDER,
        insideVertical: NO_BORDER,
      },
      rows: [
        fullUnderlineRow('Курсовой проект должен быть выполнен в следующем объеме:'),
        fullUnderlineRow('1  Пояснительная записка – 23 листа машинописного текста'),
        fullUnderlineRow('2  Графическая часть – 2 листа А1'),
        fullUnderlineRow(
          `3  Годовая производственная программа – ${T170_PROJECT.annualProgram} комплектов; удельная трудоёмкость – ${T170_PROJECT.unitLabor} чел.-ч; деталь – опорный каток гусеничного движителя (${T170_PROJECT.partNumber}).`,
        ),
        fullUnderlineRow('Состав пояснительной записки:'),
        fullUnderlineRow(
          '1. Пояснительная записка и расчетная часть проекта. Организационная часть. Краткое описание узла и его основных неисправностей. Определение трудоемкости ремонта. Состав участка. Расчёт годовых фондов времени рабочих и оборудования.',
        ),
        fullUnderlineRow(
          'Расчёт общей площади участка. Техника безопасности, противопожарные мероприятия и охрана окружающей среды.',
        ),
        fullUnderlineRow('2. Технологическая часть. Разработка технологического процесса ремонта детали.'),
        fullUnderlineRow(' ', 110),
        fullUnderlineRow(' ', 110),
        fullUnderlineRow(' ', 110),
      ],
    }),
    new Paragraph({
      children: [run('1. Графическая часть проекта', { bold: true, size: SIZE_SMALL })],
      alignment: AlignmentType.LEFT,
      spacing: { line: 250, before: 100, after: 40 },
    }),
    new Table({
      width: { size: ASSIGN_CONTENT_W, type: WidthType.DXA },
      layout: TableLayoutType.FIXED,
      borders: {
        top: NO_BORDER,
        bottom: THIN_BORDER,
        left: NO_BORDER,
        right: NO_BORDER,
        insideHorizontal: THIN_BORDER,
        insideVertical: NO_BORDER,
      },
      rows: [
        fullUnderlineRow('1. Лист № 1  А1 – План участка с расстановкой оборудования и экспликацией.'),
        fullUnderlineRow(
          `2. Лист № 2  А1 – Ремонтный чертёж детали. Разработка маршрута восстановления – ${T170_PROJECT.partName.toLowerCase()} ${T170_PROJECT.partNumber}.`,
        ),
        fullUnderlineRow(' ', 110),
        fullUnderlineRow(' ', 110),
      ],
    }),
    new Paragraph({ children: [], spacing: { before: 220, after: 0 } }),
    new Table({
      width: { size: ASSIGN_CONTENT_W, type: WidthType.DXA },
      layout: TableLayoutType.FIXED,
      borders: {
        top: NO_BORDER,
        bottom: NO_BORDER,
        left: NO_BORDER,
        right: NO_BORDER,
        insideHorizontal: NO_BORDER,
        insideVertical: NO_BORDER,
      },
      rows: [
        new TableRow({
          cantSplit: true,
          children: [
            new TableCell({
              width: { size: 2000, type: WidthType.DXA },
              borders: NO_CELL_BORDERS,
              margins: { top: 40, bottom: 20, left: 0, right: 60 },
              children: [
                new Paragraph({
                  children: [run('Дата выдачи', { size: SIZE_SMALL })],
                  alignment: AlignmentType.LEFT,
                  spacing: { line: 260, before: 0, after: 0 },
                }),
              ],
            }),
            new TableCell({
              width: { size: 2700, type: WidthType.DXA },
              borders: BOTTOM_ONLY_BORDERS,
              margins: { top: 40, bottom: 20, left: 80, right: 40 },
              children: [
                new Paragraph({
                  children: [run(T170_PROJECT.issueDate, { size: SIZE_SMALL })],
                  alignment: AlignmentType.LEFT,
                  spacing: { line: 260, before: 0, after: 0 },
                }),
              ],
            }),
            new TableCell({
              width: { size: 1100, type: WidthType.DXA },
              borders: NO_CELL_BORDERS,
              children: [new Paragraph({ children: [] })],
            }),
            new TableCell({
              width: { size: ASSIGN_CONTENT_W - 5800, type: WidthType.DXA },
              borders: NO_CELL_BORDERS,
              margins: { top: 40, bottom: 20, left: 0, right: 0 },
              children: [
                new Paragraph({
                  children: [run('Преподаватель-руководитель', { size: SIZE_SMALL })],
                  alignment: AlignmentType.LEFT,
                  spacing: { line: 260, before: 0, after: 0 },
                }),
              ],
            }),
          ],
        }),
        new TableRow({
          cantSplit: true,
          children: [
            new TableCell({
              width: { size: 2000, type: WidthType.DXA },
              borders: NO_CELL_BORDERS,
              margins: { top: 80, bottom: 20, left: 0, right: 60 },
              children: [
                new Paragraph({
                  children: [run('Срок окончания', { size: SIZE_SMALL })],
                  alignment: AlignmentType.LEFT,
                  spacing: { line: 260, before: 0, after: 0 },
                }),
              ],
            }),
            new TableCell({
              width: { size: 2700, type: WidthType.DXA },
              borders: BOTTOM_ONLY_BORDERS,
              margins: { top: 80, bottom: 20, left: 80, right: 40 },
              children: [
                new Paragraph({
                  children: [run(T170_PROJECT.dueDate, { size: SIZE_SMALL })],
                  alignment: AlignmentType.LEFT,
                  spacing: { line: 260, before: 0, after: 0 },
                }),
              ],
            }),
            new TableCell({
              width: { size: 1100, type: WidthType.DXA },
              borders: NO_CELL_BORDERS,
              children: [new Paragraph({ children: [] })],
            }),
            new TableCell({
              width: { size: ASSIGN_CONTENT_W - 5800, type: WidthType.DXA },
              borders: BOTTOM_ONLY_BORDERS,
              margins: { top: 80, bottom: 20, left: 0, right: 40 },
              children: [
                new Paragraph({
                  children: [
                    run('проекта\t\t', { size: SIZE_SMALL }),
                    run(T170_PROJECT.reviewerAssignment, { size: SIZE_SMALL }),
                  ],
                  alignment: AlignmentType.LEFT,
                  spacing: { line: 260, before: 0, after: 0 },
                }),
              ],
            }),
          ],
        }),
      ],
    }),
  ];
}

/**
 * Страница 3 — Содержание (без номеров страниц, все названия глав по центру)
 */
function buildTocPage(): (Paragraph | Table)[] {
  const entries: Array<{ label: string; bold?: boolean }> = [
    { label: 'ВВЕДЕНИЕ', bold: true },
    { label: '1 ТЕХНОЛОГИЧЕСКИЙ РАСЧЁТ УЧАСТКА ПО РЕМОНТУ УЗЛОВ ТРАНСМИССИИ ТРАКТОРА Т-170', bold: true },
    { label: '1.1 Характеристика объекта ремонта и анализ конструкции узлов трансмиссии' },
    { label: '1.2 Расчёт годовой трудоёмкости и распределение работ по видам' },
    { label: '1.3 Режим работы участка и расчёт фондов времени' },
    { label: '1.4 Расчёт численности работающих на участке' },
    { label: '1.5 Расчёт и подбор основного технологического оборудования' },
    { label: '2 ОРГАНИЗАЦИЯ ПРОИЗВОДСТВА И ПЛАНИРОВКА УЧАСТКА', bold: true },
    { label: '2.1 Схема технологического процесса ремонта узлов трансмиссии' },
    { label: '2.2 Расчёт площади участка и обоснование строительных параметров' },
    { label: '3 ТЕХНОЛОГИЧЕСКИЙ ПРОЦЕСС ВОССТАНОВЛЕНИЯ ДЕТАЛИ «ОПОРНЫЙ КАТОК ГУСЕНИЧНОГО ДВИЖИТЕЛЯ»', bold: true },
    { label: '3.1 Назначение, условия работы и характеристика детали' },
    { label: '3.2 Анализ основных дефектов и выбор способов восстановления' },
    { label: '3.3 Маршрутный технологический процесс восстановления' },
    { label: '3.4 Расчёт режимов наплавки, резания и норм времени' },
    { label: '4 ОХРАНА ТРУДА, ПРОМЫШЛЕННАЯ И ЭКОЛОГИЧЕСКАЯ БЕЗОПАСНОСТЬ', bold: true },
    { label: '4.1 Требования безопасности при выполнении ремонтных работ' },
    { label: '4.2 Расчёт искусственного освещения и вентиляции участка' },
    { label: '4.3 Пожарная безопасность и охрана окружающей среды' },
    { label: 'ЗАКЛЮЧЕНИЕ', bold: true },
    { label: 'СПИСОК ИСПОЛЬЗОВАННЫХ ИСТОЧНИКОВ', bold: true },
  ];

  const paragraphs = entries.map(
    (item) =>
      new Paragraph({
        children: [run(item.label, { bold: item.bold, size: item.bold ? 23 : SIZE_SMALL })],
        alignment: AlignmentType.LEFT,
        spacing: {
          line: 290,
          before: item.bold ? 110 : 35,
          after: item.bold ? 45 : 35,
        },
      }),
  );

  return [structuralHeading('Содержание', false, false), ...paragraphs];
}

/**
 * Вспомогательный SVG внешней рамки (без нижней линии — её образует верхняя граница Формы 2а).
 * Координаты x = 15,01..200,03 мм (185,01 мм), y = 7..277 мм.
 */
export function buildGostOuterFrameSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 297" width="794" height="1123">
  <path d="M 15.01 277 L 15.01 7 L 200.03 7 L 200.03 277" fill="none" stroke="#000000" stroke-width="0.62" />
</svg>`;
}

/**
 * Нижний колонтитул Секции 3: основная надпись по ГОСТ 2.104-2006 Форма 2а (185 × 15 мм)
 * Ширина 10518 twips, сдвиг -298 twips от FRAMED_LEFT (1134) -> 836..11354 twips,
 * внешние вертикальные границы совпадают по центру с pageBorderLeft/Right до 0,01 мм.
 */
function buildForm2aFooter(hidePageNum = false): Footer {
  const colWidths = [410, 560, 1480, 960, 590, 5838, 680]; // сумма = 10518 twips
  const rowHeight = { value: 284, rule: HeightRule.EXACT }; // 5 мм * 3 = 15 мм
  const pad0 = { top: 10, bottom: 10, left: 16, right: 16 };

  const cellBordersFor = (colIdx: number, rowIdx: number) => ({
    top: rowIdx === 0 ? STAMP_BORDER : rowIdx === 2 ? STAMP_BORDER : STAMP_INNER_BORDER,
    bottom: rowIdx === 2 ? STAMP_BORDER : rowIdx === 1 ? STAMP_BORDER : STAMP_INNER_BORDER,
    left: colIdx === 0 || colIdx === 5 || colIdx === 6 ? STAMP_BORDER : STAMP_INNER_BORDER,
    right: colIdx === 4 || colIdx === 5 || colIdx === 6 ? STAMP_BORDER : STAMP_INNER_BORDER,
  });

  const blankCell = (colIdx: number, rowIdx: number) =>
    new TableCell({
      width: { size: colWidths[colIdx], type: WidthType.DXA },
      borders: cellBordersFor(colIdx, rowIdx),
      margins: pad0,
      children: [new Paragraph({ children: [], spacing: { before: 0, after: 0, line: 200 } })],
    });

  const labelCell = (colIdx: number, text: string) =>
    new TableCell({
      width: { size: colWidths[colIdx], type: WidthType.DXA },
      borders: cellBordersFor(colIdx, 2),
      verticalAlign: VerticalAlign.CENTER,
      margins: pad0,
      children: [
        new Paragraph({
          children: [run(text, { italic: true, size: 17 })],
          alignment: AlignmentType.CENTER,
          spacing: { before: 0, after: 0, line: 200 },
        }),
      ],
    });

  const stampTable = new Table({
    width: { size: 10518, type: WidthType.DXA },
    columnWidths: colWidths,
    indent: { size: -298, type: WidthType.DXA }, // 1134 - 298 = 836 twips (центр линии pageBorderLeft)
    layout: TableLayoutType.FIXED,
    margins: pad0,
    borders: {
      top: STAMP_BORDER,
      bottom: STAMP_BORDER,
      left: STAMP_BORDER,
      right: STAMP_BORDER,
      insideHorizontal: STAMP_INNER_BORDER,
      insideVertical: STAMP_INNER_BORDER,
    },
    rows: [
      new TableRow({
        cantSplit: true,
        height: rowHeight,
        children: [
          blankCell(0, 0),
          blankCell(1, 0),
          blankCell(2, 0),
          blankCell(3, 0),
          blankCell(4, 0),
          new TableCell({
            rowSpan: 3,
            width: { size: colWidths[5], type: WidthType.DXA },
            borders: STAMP_CELL_BORDERS,
            verticalAlign: VerticalAlign.CENTER,
            margins: pad0,
            children: [
              new Paragraph({
                children: [run(T170_PROJECT.designation, { italic: true, size: 28 })],
                alignment: AlignmentType.CENTER,
                spacing: { before: 0, after: 0, line: 240 },
              }),
            ],
          }),
          new TableCell({
            width: { size: colWidths[6], type: WidthType.DXA },
            borders: {
              top: STAMP_BORDER,
              bottom: STAMP_INNER_BORDER,
              left: STAMP_BORDER,
              right: STAMP_BORDER,
            },
            verticalAlign: VerticalAlign.CENTER,
            margins: pad0,
            children: [
              new Paragraph({
                children: [run('Лист', { italic: true, size: 17 })],
                alignment: AlignmentType.CENTER,
                spacing: { before: 0, after: 0, line: 200 },
              }),
            ],
          }),
        ],
      }),
      new TableRow({
        cantSplit: true,
        height: rowHeight,
        children: [
          blankCell(0, 1),
          blankCell(1, 1),
          blankCell(2, 1),
          blankCell(3, 1),
          blankCell(4, 1),
          new TableCell({
            rowSpan: 2,
            width: { size: colWidths[6], type: WidthType.DXA },
            borders: {
              top: STAMP_INNER_BORDER,
              bottom: STAMP_BORDER,
              left: STAMP_BORDER,
              right: STAMP_BORDER,
            },
            verticalAlign: VerticalAlign.CENTER,
            margins: pad0,
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 0, after: 0, line: 220 },
                children: hidePageNum
                  ? []
                  : [
                      new TextRun({
                        children: [PageNumber.CURRENT],
                        font: FONT_NAME,
                        size: 22,
                        italics: true,
                        color: '000000',
                      }),
                    ],
              }),
            ],
          }),
        ],
      }),
      new TableRow({
        cantSplit: true,
        height: rowHeight,
        children: [
          labelCell(0, 'Изм.'),
          labelCell(1, 'Лист'),
          labelCell(2, '№ документа'),
          labelCell(3, 'Подпись'),
          labelCell(4, 'Дата'),
        ],
      }),
    ],
  });

  // Обязательный завершающий абзац по ECMA-376, схлопнутый до 1 пт, чтобы Word не добавлял пустую строку под Формой 2а
  const collapsedTail = new Paragraph({
    children: [new TextRun({ text: '', size: 2 })],
    spacing: { before: 0, after: 0, line: 20, lineRule: LineRuleType.EXACT },
  });

  return new Footer({
    children: [stampTable, collapsedTail],
  });
}

export interface DiagramImagesInput {
  rollerSketchPng?: Uint8Array;
  rollerIllustrationPng?: Uint8Array;
  transmissionNodesPng?: Uint8Array;
}

const FALLBACK_1PX_PNG = Uint8Array.from([
  137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82,
  0, 0, 0, 1, 0, 0, 0, 1, 8, 6, 0, 0, 0, 31, 21, 196, 137,
  0, 0, 0, 11, 73, 68, 65, 84, 120, 156, 99, 96, 0, 2, 0, 0,
  5, 0, 1, 13, 10, 45, 180, 0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130,
]);

function makeDiagramParagraph(
  pngBytes: Uint8Array | undefined,
  svgString: string,
  widthPx: number,
  heightPx: number,
  name: string,
  pageBreakBefore = false,
): Paragraph {
  const imageRun = pngBytes
    ? new ImageRun({
        type: 'png',
        data: pngBytes,
        transformation: { width: widthPx, height: heightPx },
        altText: { name, title: name, description: name },
      })
    : new ImageRun({
        type: 'svg',
        data: new TextEncoder().encode(svgString),
        fallback: { type: 'png', data: FALLBACK_1PX_PNG },
        transformation: { width: widthPx, height: heightPx },
        altText: { name, title: name, description: name },
      });

  return new Paragraph({
    children: [imageRun],
    alignment: AlignmentType.CENTER,
    spacing: { line: 240, before: pageBreakBefore ? 0 : 120, after: 60 },
    pageBreakBefore,
    keepNext: true,
  });
}

function figureCaption(num: number, title: string): Paragraph {
  return new Paragraph({
    children: [run(`Рисунок ${num} — ${title}`, { size: SIZE_BODY })],
    alignment: AlignmentType.CENTER,
    spacing: { line: 280, before: 0, after: 140 },
  });
}

export function buildT170Document(diagrams?: DiagramImagesInput): Document {
  const transmissionSvg = buildTransmissionNodesSvg();
  const rollerIllustrationSvg = buildRollerIllustrationSvg();
  const rollerSvg = buildRollerSketchSvg();

  const totalEquipQty = T170_EQUIPMENT.reduce((s, e) => s + e.qty, 0);
  const totalEquipPower = T170_EQUIPMENT.reduce((s, e) => s + e.powerKw * e.qty, 0);
  const totalRouteT0 = ROLLER_ROUTE.reduce((s, r) => s + r.tMainMin, 0);
  const totalRouteTk = ROLLER_ROUTE.reduce((s, r) => s + r.tPieceCalcMin, 0);

  const mainContent: (Paragraph | Table)[] = [
    // Страница 4 — ВВЕДЕНИЕ
    structuralHeading('ВВЕДЕНИЕ', false),
    bodyPara(
      'Эффективная эксплуатация тяжёлых промышленных и сельскохозяйственных гусеничных тракторов класса тяги 10 тонн, к которым относится трактор Т-170 производства Челябинского тракторного завода, невозможна без своевременного технического обслуживания и качественного ремонта их агрегатов. Трансмиссия трактора Т-170 работает в условиях высоких динамических и ударных нагрузок, запылённости и перепадов температур, что приводит к интенсивному изнашиванию фрикционных пар, зубчатых зацеплений, подшипниковых узлов и корпусных деталей.',
    ),
    bodyPara(
      'Прогрессивной формой организации капитального и текущего ремонта является агрегатно-участковый метод на специализированных ремонтных участках. Выделение специализированного участка по ремонту узлов трансмиссии трактора Т-170 позволяет повысить производительность труда, внедрить поточные стенды разборки-сборки, механизировать моечные операции, обеспечить высокоточную дефектацию и восстановление изношенных деталей современными способами наплавки и термической обработки.',
    ),
    bodyPara(
      `Целью данной курсовой работы является технологическое и организационное проектирование участка по ремонту узлов трансмиссии трактора Т-170 при годовой производственной программе Nг = ${T170_PROJECT.annualProgram} комплектов и удельной трудоёмкости восстановления одного комплекта tудельн = ${T170_PROJECT.unitLabor} чел.-ч, а также разработка маршрутного технологического процесса восстановления детали «${T170_PROJECT.partName}».`,
    ),
    bodyPara(
      'Для достижения поставленной цели в работе решаются следующие задачи: анализ конструкции и характерных дефектов узлов трансмиссии трактора Т-170; расчёт годового объёма работ, фондов времени, численности персонала и технологического оборудования; разработка планировки участка с применением грузоподъёмных средств; проектирование технологического процесса восстановления опорного катка с расчётом режимов обработки и технического нормирования; обоснование мероприятий по охране труда и экологической безопасности.',
    ),

    // Страница 5 — РАЗДЕЛ 1 и 1.1
    sectionHeading('1', 'ТЕХНОЛОГИЧЕСКИЙ РАСЧЁТ УЧАСТКА ПО РЕМОНТУ УЗЛОВ ТРАНСМИССИИ ТРАКТОРА Т-170', true),

    subHeading('1.1', 'Характеристика объекта ремонта и анализ конструкции узлов трансмиссии'),
    bodyPara(
      'Трактор Т-170 оснащается механической ступенчатой трансмиссией, передающей крутящий момент от дизельного двигателя Д-160 (мощностью 125 кВт / 170 л.с.) к ведущим звёздочкам гусеничного движителя. В комплект узлов трансмиссии, поступающих на проектируемый участок, входят: главная муфта сцепления, карданная передача, восьмискоростная коробка передач, задний мост с бортовыми фрикционами и тормозами, а также левый и правый двухступенчатые бортовые редукторы.',
    ),
    bodyPara(
      'Анализ ремонтного фонда показывает, что наибольшую трудоёмкость при ремонте имеют коробка передач (34 % от общей трудоёмкости комплекта) и задний мост с бортовыми фрикционами (24 %). Кинематическая схема расположения основных узлов приведена на рисунке 1, а их конструктивные особенности и типовые неисправности — в таблице 1.',
    ),
    gostTableCaption(1, 'Состав комплекта узлов трансмиссии трактора Т-170 и характерные дефекты'),
    gostTable(
      ['№ п/п', 'Наименование и обозначение узла', 'Конструктивная особенность', 'Характерные дефекты при поступлении в ремонт', 'Доля трудоёмкости, %'],
      T170_TRANSMISSION_NODES.map((n) => [
        n.index,
        n.nodeName,
        n.purposeAndDesign,
        n.typicalDefects,
        n.laborSharePct,
      ]),
      [620, 2100, 2500, 3602, 1100],
      [AlignmentType.CENTER, AlignmentType.LEFT, AlignmentType.LEFT, AlignmentType.LEFT, AlignmentType.CENTER],
      { fontSize: SIZE_COMPACT, padY: 32 },
    ),

    // Страница 6 — Рисунок 1 + 1.2
    makeDiagramParagraph(
      diagrams?.transmissionNodesPng,
      transmissionSvg,
      560,
      235,
      'Кинематическая схема узлов трансмиссии трактора Т-170',
      true,
    ),
    figureCaption(1, 'Схема расположения основных узлов трансмиссии трактора Т-170'),

    subHeading('1.2', 'Расчёт годовой трудоёмкости и распределение работ по видам'),
    bodyPara(
      `Исходными данными для расчёта годового объёма работ являются годовая производственная программа Nг = ${T170_PROJECT.annualProgram} компл. и удельная трудоёмкость восстановления одного комплекта узлов трансмиссии tуд = ${T170_PROJECT.unitLabor} чел.-ч. Годовая трудоёмкость работ проектируемого участка определяется по формуле:`,
    ),
    formulaBlock(
      [
        run('T', { italic: true }),
        run('г', { sub: true }),
        run(' = N', { italic: true }),
        run('г', { sub: true }),
        run(' · t', { italic: true }),
        run('уд', { sub: true }),
        run(` = ${T170_PROJECT.annualProgram} · ${T170_PROJECT.unitLabor} = ${T170_PROJECT.totalLabor.toLocaleString('ru-RU')} чел.-ч`, { italic: false }),
      ],
      '1.1',
    ),
    ...formulaLegend([
      'Nг — годовая производственная программа ремонта узлов трансмиссии, компл.;',
      'tуд — удельная трудоёмкость восстановления одного комплекта, чел.-ч.',
    ]),
    gostTableCaption(2, 'Распределение годовой трудоёмкости участка по видам работ'),
    gostTable(
      ['№ п/п', 'Наименование вида работ', 'Доля работ, %', 'Годовая трудоёмкость, чел.-ч', 'Закреплённое отделение / пост'],
      [
        ...T170_LABOR_DISTRIBUTION.map((r) => [
          r.index,
          r.workType,
          r.sharePct,
          r.annualHours.toLocaleString('ru-RU'),
          r.postName,
        ]),
        ['—', 'ИТОГО по участку', 100, '35 000', 'Участок ремонта трансмиссии Т-170'],
      ],
      [700, 3622, 1100, 1800, 2700],
      [AlignmentType.CENTER, AlignmentType.LEFT, AlignmentType.CENTER, AlignmentType.RIGHT, AlignmentType.LEFT],
      { fontSize: SIZE_COMPACT, padY: 32 },
    ),

    // Страница 7 — 1.3
    subHeading('1.3', 'Режим работы участка и расчёт фондов времени', true),
    bodyPara(
      `На проектируемом участке принимается пятидневная рабочая неделя с работой в ${T170_TIME_FUNDS.shiftsCount} смену продолжительностью tсм = ${T170_TIME_FUNDS.shiftHours} ч. По производственному календарю на ${T170_PROJECT.year} год при ${T170_TIME_FUNDS.calendarDays} календарных днях и ${T170_TIME_FUNDS.weekendsAndHolidays} выходных и праздничных днях число рабочих дней составляет Dр = ${T170_TIME_FUNDS.workingDays} дн., в том числе ${T170_TIME_FUNDS.preHolidayHoursReduced} предпраздничных дня с сокращением смены на 1 ч.`,
    ),
    bodyPara('Номинальный годовой фонд времени рабочего вычисляется по формуле:'),
    formulaBlock(
      [
        run('F', { italic: true }),
        run('н.р', { sub: true }),
        run(' = D', { italic: true }),
        run('р', { sub: true }),
        run(' · t', { italic: true }),
        run('см', { sub: true }),
        run(' − D', { italic: true }),
        run('пп', { sub: true }),
        run(` = ${T170_TIME_FUNDS.workingDays} · ${T170_TIME_FUNDS.shiftHours} − ${T170_TIME_FUNDS.preHolidayHoursReduced} = ${T170_TIME_FUNDS.nominalWorkerFund} ч`, { italic: false }),
      ],
      '1.2',
    ),
    ...formulaLegend([
      'Dр — число рабочих дней в году, дн.;',
      'tсм — продолжительность рабочей смены, ч;',
      'Dпп — суммарное сокращение рабочего времени в предпраздничные дни, ч.',
    ]),
    bodyPara(
      'Действительный годовой фонд времени рабочего учитывает ежегодный оплачиваемый отпуск и потери рабочего времени по уважительным причинам:',
    ),
    formulaBlock(
      [
        run('F', { italic: true }),
        run('д.р', { sub: true }),
        run(' = [(D', { italic: true }),
        run('р', { sub: true }),
        run(' − D', { italic: true }),
        run('отп', { sub: true }),
        run(') · t', { italic: true }),
        run('см', { sub: true }),
        run(' − D', { italic: true }),
        run('пп', { sub: true }),
        run('] · η', { italic: true }),
        run('п', { sub: true }),
        run(` = [(247 − 20) · 8 − 4] · 0,96 = ${T170_TIME_FUNDS.effectiveWorkerFund} ч`, { italic: false }),
      ],
      '1.3',
    ),
    ...formulaLegend([
      `Dотп — продолжительность очередного отпуска (${T170_TIME_FUNDS.vacationWorkingDays} раб. дн. при 28 календарных днях);`,
      `ηп — коэффициент использования рабочего времени (ηп = ${String(T170_TIME_FUNDS.illnessAndLossFactor).replace('.', ',')}).`,
    ]),
    bodyPara(
      `Номинальный годовой фонд времени оборудования при односменной работе равен Fн.о = ${T170_TIME_FUNDS.nominalEquipmentFund} ч. Действительный фонд времени оборудования с учётом простоев в планово-предупредительном ремонте составляет:`,
    ),
    formulaBlock(
      [
        run('F', { italic: true }),
        run('д.о', { sub: true }),
        run(' = F', { italic: true }),
        run('н.о', { sub: true }),
        run(' · η', { italic: true }),
        run('об', { sub: true }),
        run(` = ${T170_TIME_FUNDS.nominalEquipmentFund} · 0,94 = ${T170_TIME_FUNDS.effectiveEquipmentFund} ч`, { italic: false }),
      ],
      '1.4',
    ),
    ...formulaLegend([
      'Fн.о — номинальный годовой фонд времени работы оборудования, ч;',
      `ηоб — коэффициент использования оборудования по времени (ηоб = ${String(T170_TIME_FUNDS.equipmentUtilizationFactor).replace('.', ',')}).`,
    ]),

    // Страница 8 — 1.4
    subHeading('1.4', 'Расчёт численности работающих на участке', true),
    bodyPara(
      'Явочная и списочная численность основных производственных рабочих определяются исходя из годовой трудоёмкости работ, фондов времени и коэффициента перевыполнения норм выработки:',
    ),
    formulaBlock(
      [
        run('R', { italic: true }),
        run('я', { sub: true }),
        run(' = T', { italic: true }),
        run('г', { sub: true }),
        run(' / (F', { italic: true }),
        run('н.р', { sub: true }),
        run(' · K', { italic: true }),
        run('в.н', { sub: true }),
        run(') = 35 000 / (1972 · 1,05) = 16,90 ≈ 17 чел.', { italic: false }),
      ],
      '1.5',
    ),
    ...formulaLegend([
      'Tг — годовая трудоёмкость работ участка, чел.-ч;',
      'Fн.р — номинальный годовой фонд времени рабочего, ч;',
      'Kв.н — коэффициент выполнения норм выработки (Kв.н = 1,05).',
    ]),
    formulaBlock(
      [
        run('R', { italic: true }),
        run('сп', { sub: true }),
        run(' = T', { italic: true }),
        run('г', { sub: true }),
        run(' / (F', { italic: true }),
        run('д.р', { sub: true }),
        run(' · K', { italic: true }),
        run('в.н', { sub: true }),
        run(') = 35 000 / (1740 · 1,05) = 19,16 ≈ 20 чел.', { italic: false }),
      ],
      '1.6',
    ),
    ...formulaLegend(['Fд.р — действительный годовой фонд времени рабочего, ч.']),
    bodyPara(
      'Численность вспомогательных рабочих (стропальщик-транспортировщик, наладчик-электрик) принимается в размере 10 % от списочного состава основных рабочих: Rвсп = 20 · 0,10 = 2 чел. Численность ИТР и служащих (мастер участка, технолог-нормировщик) составляет 2 чел. Общая численность персонала участка — 24 человека. Распределение штата приведено в таблице 3.',
    ),
    gostTableCaption(3, 'Штатная ведомость работающих на участке ремонта узлов трансмиссии'),
    gostTable(
      ['Категория персонала', 'Профессия / должность', 'Разряд', 'Явочное кол-во, чел.', 'Списочное кол-во, чел.'],
      [
        ...T170_STAFF.map((s) => [
          s.category,
          s.profession,
          s.grade,
          s.attendanceCount,
          s.payrollCount,
        ]),
        ['ИТОГО', 'Всего работающих на участке', '—', 21, 24],
      ],
      [2300, 4022, 900, 1350, 1350],
      [AlignmentType.LEFT, AlignmentType.LEFT, AlignmentType.CENTER, AlignmentType.CENTER, AlignmentType.CENTER],
      { fontSize: SIZE_COMPACT, padY: 32 },
    ),

    // Страница 9 — 1.5 расчёт
    subHeading('1.5', 'Расчёт и подбор основного технологического оборудования', true),
    bodyPara(
      'Расчётное количество основного оборудования и рабочих постов определяется отношением годовой трудоёмкости соответствующего вида работ к действительному годовому фонду времени оборудования:',
    ),
    formulaBlock(
      [
        run('n', { italic: true }),
        run('р', { sub: true }),
        run(' = T', { italic: true }),
        run('i', { sub: true }),
        run(' / (F', { italic: true }),
        run('д.о', { sub: true }),
        run(' · K', { italic: true }),
        run('в.н', { sub: true }),
        run(')', { italic: false }),
      ],
      '1.7',
    ),
    ...formulaLegend([
      'Ti — годовая трудоёмкость i-го вида работ, чел.-ч;',
      'Fд.о — действительный годовой фонд времени оборудования, ч;',
      'Kв.н — коэффициент выполнения норм выработки (Kв.н = 1,05).',
    ]),
    bodyPara('Расчёт по ключевым группам оборудования (из 4900 чел.-ч разборочно-моечных работ на мойку приходится 2100 чел.-ч, на разборку — 2800 чел.-ч):', { indent: true }),
    bulletItem('Моечное оборудование (T = 2100 чел.-ч): n = 2100 / (1854 · 1,05) = 1,08 → принимаем 1 камерную моечную машину АМ-275 и 1 погружную моечную машину ОМ-1410М для мелких деталей.'),
    bulletItem('Разборочно-сборочные посты (T = 2800 + 9100 = 11 900 чел.-ч): n = 11 900 / (1854 · 1,05) = 6,11 → принимаем 3 поворотных стенда ОР-9641 и 4 двухместных слесарных верстака ОР-9514 (всего 7 постов, дополненных прессом П-6326).'),
    bulletItem('Посты дефектации (T = 3500 чел.-ч): n = 3500 / (1854 · 1,05) = 1,80 → принимаем 2 стола дефектации ОР-13507 и магнитопорошковый дефектоскоп МД-12ПЭ.'),
    bulletItem('Станочное и наплавочное оборудование (T = 11 900 чел.-ч): n = 11 900 / (1854 · 1,05) = 6,11 → принимаем 7 единиц основного металлорежущего и наплавочного оборудования (2 токарных станка 16К20, 1 фрезерный 6Р12, 1 круглошлифовальный 3У131, 1 сверлильный 2Н135, 2 наплавочные установки УД-209) и установку закалки ТВЧ ВЧГ-60/0.44.'),
    bulletItem('Испытательно-обкаточные стенды (T = 5600 чел.-ч): n = 5600 / (1854 · 1,05) = 2,88 → принимаем 3 стенда (2 стенда обкатки КП и БР КИ-5278 и 1 стенд регулировки муфт сцепления КИ-4810).'),
    bodyPara('Полная спецификация технологического и подъёмно-транспортного оборудования с разбивкой по отделениям участка приведена в таблице 4.'),

    // Страница 10 — Таблица 4 (с группировкой по отделениям по образцу 0015..0016.pdf)
    gostTableCaption(4, 'Перечень оборудования участка (по отделениям)', true),
    buildGroupedEquipmentTable(),

    // Страница 11 — РАЗДЕЛ 2 и 2.1
    sectionHeading('2', 'ОРГАНИЗАЦИЯ ПРОИЗВОДСТВА И ПЛАНИРОВКА УЧАСТКА', true),

    subHeading('2.1', 'Схема технологического процесса ремонта узлов трансмиссии'),
    bodyPara(
      'Организация производственного процесса на участке строится по предметно-замкнутому принципу с последовательным перемещением агрегатов от поста к посту при помощи электрической подвесной кран-балки грузоподъёмностью Q = 2,0 т и ручных тележек. Технологический маршрут ремонта включает следующие этапы:',
    ),
    bulletItem('Приёмка узлов трансмиссии из ремонтного фонда, регистрация и наружная мойка в камере АМ-275 щелочным раствором при температуре 75–85 °C.'),
    bulletItem('Разборка агрегатов на поворотных стендах ОР-9641 с использованием пневмогайковёртов и гидравлического пресса П-6326 (выпрессовка подшипников, валов, шестерён).'),
    bulletItem('Погружная мойка и обезжиривание разобранных деталей в моечной машине ОМ-1410М, сушка сжатым воздухом.'),
    bulletItem('Дефектация деталей на столах ОР-13507 и магнитопорошковый контроль скрытых трещин на дефектоскопе МД-12ПЭ; сортировка на годные, подлежащие восстановлению и негодные; комплектование со склада обменного фонда.'),
    bulletItem('Восстановление изношенных деталей на станочном и сварочно-наплавочном оборудовании (автоматическая наплавка под флюсом, токарная, фрезерная, шлифовальная обработка, закалка ТВЧ).'),
    bulletItem('Узловая и общая сборка муфт сцепления, коробок передач, задних мостов и бортовых редукторов с контролем зазоров и натягов.'),
    bulletItem('Стендовая обкатка под нагрузкой и приёмочный контроль на стендах КИ-5278 и КИ-4810 (проверка шума, нагрева, герметичности уплотнений и лёгкости переключения передач), окраска в камере КО-1600 и передача на склад готовых агрегатов.'),

    // Страница 12 — 2.2 (без дублирующего рисунка планировки — план вынесен на Лист 1 А1)
    subHeading('2.2', 'Расчёт площади участка и обоснование строительных параметров', true),
    bodyPara(
      `Суммарная площадь в плане, занимаемая оборудованием и верстаками по таблице 4, составляет Fоб = ${T170_TOTAL_EQUIPMENT_AREA.toFixed(2).replace('.', ',')} м². Ориентировочная производственная площадь участка рассчитывается по формуле:`,
    ),
    formulaBlock(
      [
        run('F', { italic: true }),
        run('расч', { sub: true }),
        run(' = F', { italic: true }),
        run('об', { sub: true }),
        run(' · K', { italic: true }),
        run('п', { sub: true }),
        run(` = ${T170_TOTAL_EQUIPMENT_AREA.toFixed(2).replace('.', ',')} · 3,8 = ${(T170_TOTAL_EQUIPMENT_AREA * 3.8).toFixed(2).replace('.', ',')} м²`, { italic: false }),
      ],
      '2.1',
    ),
    ...formulaLegend([
      'Fоб — суммарная площадь в плане, занимаемая оборудованием, м²;',
      'Kп — нормативный коэффициент плотности расстановки оборудования (Kп = 3,5…4,5; принят Kп = 3,8).',
    ]),
    bodyPara(
      'С учётом стандартной строительной сетки колонн производственных зданий (шаг колонн 6 м, пролёт 12 м) принимается помещение размером 24 × 12 м, что обеспечивает фактическую площадь Fприн = 288 м² (фактический коэффициент использования площади Kп.факт = 288 / 65,18 = 4,42, что находится в пределах нормы 3,5…4,5). Высота помещения до низа несущих конструкций ферм — 6,0 м.',
    ),
    bodyPara(
      'Компоновочное решение, расстановка 29 единиц технологического и подъёмно-транспортного оборудования, экспликация производственных отделений и технико-экономические показатели участка представлены на листе 1 графической части (формат А1, масштаб 1:50).',
    ),

    // Страница 13 — РАЗДЕЛ 3 и 3.1 + Рисунок 2 (общий вид детали по образцу 0006.pdf)
    sectionHeading('3', 'ТЕХНОЛОГИЧЕСКИЙ ПРОЦЕСС ВОССТАНОВЛЕНИЯ ДЕТАЛИ «ОПОРНЫЙ КАТОК ГУСЕНИЧНОГО ДВИЖИТЕЛЯ»', true),

    subHeading('3.1', 'Назначение, условия работы и характеристика детали'),
    bodyPara(
      `Опорный каток гусеничного движителя (обозначение ${T170_PROJECT.partNumber}) воспринимает массу трактора Т-170 и передаёт её через гусеничную цепь на грунт, обеспечивая плавное перекатывание остова машины. В процессе эксплуатации каток испытывает высокие удельные контактные давления, ударные нагрузки от неровностей пути, а также интенсивный абразивный износ в среде грунта, песка и влаги.`,
    ),
    bodyPara(
      `Деталь представляет собой фасонную стальную отливку-тело вращения с двубортным ободом и ступицей с посадочными гнёздами под конические роликовые подшипники. Материал детали — ${T170_PROJECT.partMaterial}, масса катка — ${String(T170_PROJECT.partMassKg).replace('.', ',')} кг. Рабочая поверхность катания обода диаметром Ø210h11 мм подвергается поверхностной закалке ТВЧ до твёрдости 45…52 HRC. Общий вид детали и расположение восстанавливаемых элементов показаны на рисунке 2.`,
    ),
    makeDiagramParagraph(
      diagrams?.rollerIllustrationPng,
      rollerIllustrationSvg,
      560,
      235,
      'Общий вид детали Опорный каток 50-21-147СП',
    ),
    figureCaption(2, 'Общий вид и основные конструктивные элементы опорного катка 50-21-147СП'),

    // Страница 14 — Рисунок 3 (ремонтный эскиз) + вводная к дефектации
    makeDiagramParagraph(
      diagrams?.rollerSketchPng,
      rollerSvg,
      560,
      332,
      'Ремонтный эскиз опорного катка гусеничного движителя',
      true,
    ),
    figureCaption(3, 'Ремонтный чертёж (эскиз) опорного катка 50-21-147СП с указанием дефектов 1…5'),
    bodyPara([
      run('При поступлении опорного катка в капитальный ремонт основным лимитирующим дефектом является радиальный износ беговой дорожки обода Ø210h11 и боковой износ направляющих реборд (размер 98'),
      run('+0,87', { sup: true }),
      run(' мм) в результате абразивного трения о звенья гусеничной цепи. Сопутствующими дефектами выступают износ посадочных гнёзд подшипников Ø130H7, срыв резьбы крепёжных отверстий крышки М12-6H и забоины конической фаски под торцовое уплотнение.'),
    ]),

    // Страница 15 — 3.2 + Таблица 5
    subHeading('3.2', 'Анализ основных дефектов и выбор способов восстановления', true),
    bodyPara(
      'На основании технических требований на дефектацию тракторов Т-170 составлена карта дефектации и выбора рациональных способов восстановления опорного катка (таблица 5). Отбраковка по неустранимым дефектам (сквозные трещины ступицы или обода, откол реборд более 25 % окружности) выполняется при магнитопорошковом контроле на операции 010.',
    ),
    gostTableCaption(5, 'Дефектация и способы восстановления детали «Опорный каток гусеничного движителя»'),
    gostTable(
      ['№ деф.', 'Наименование дефекта', 'Номинальный размер, мм', 'Предельный размер, мм', 'Средство контроля', 'Способ устранения дефекта'],
      ROLLER_DEFECTS.map((d) => [
        d.defectNum,
        d.defectDesc,
        d.nominalDim,
        d.limitDim,
        d.controlMethod,
        d.restorationMethod,
      ]),
      [620, 2100, 1250, 1250, 1600, 3102],
      [AlignmentType.CENTER, AlignmentType.LEFT, AlignmentType.CENTER, AlignmentType.CENTER, AlignmentType.LEFT, AlignmentType.LEFT],
      { fontSize: SIZE_COMPACT, padY: 32 },
    ),

    // Страница 16 — 3.3 + Таблица 6
    subHeading('3.3', 'Маршрутный технологический процесс восстановления', true),
    bodyPara(
      'Выбор технологического маршрута обеспечивает минимальную себестоимость восстановления при полном восстановлении ресурса катка до уровня нового изделия (85–100 % доремонтного ресурса). Последовательность операций, применяемое оборудование, технологическая оснастка и расчётные нормы времени представлены в таблице 6.',
    ),
    gostTableCaption(6, 'Маршрутная карта восстановления опорного катка (50-21-147СП)'),
    gostTable(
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
      [680, 2800, 2100, 2562, 840, 940],
      [AlignmentType.CENTER, AlignmentType.LEFT, AlignmentType.LEFT, AlignmentType.LEFT, AlignmentType.RIGHT, AlignmentType.RIGHT],
      { fontSize: 20, padY: 28 },
    ),

    // Страница 17 — 3.4 часть 1 (Операция 020)
    subHeading('3.4', 'Расчёт режимов наплавки, резания и норм времени', true),
    bodyPara(
      'Выполним подробный расчёт режимов и нормирование для двух ведущих операций восстановления: автоматической наплавки обода (оп. 020) и чистовой токарной обработки поверхности катания (оп. 025).',
    ),
    bodyPara(
      '1) Операция 020 — Автоматическая наплавка поверхности катания обода (с Ø203 до Ø213 мм под припуск на точение) и внутренних торцов реборд на установке УД-209 проволокой Нп-30ХГСА диаметром dп = 2,0 мм под слоем флюса АН-348А.',
      { indent: true },
    ),
    bodyPara(
      'Наплавка выполняется за i = 1 проход (толщина наплавляемого слоя h = 5,0 мм на сторону) по ширине обода Lн = 98 мм при шаге наплавки Sн = 6,0 мм/об, токе наплавки Iсв = 320 А, напряжении на дуге Uд = 28 В и скорости наплавки vн = 36 м/ч. Частота вращения катка на вращателе при среднем диаметре d = 205 мм:',
    ),
    formulaBlock(
      [
        run('n', { italic: true }),
        run('вр', { sub: true }),
        run(' = (1000 · v', { italic: true }),
        run('н', { sub: true }),
        run(') / (60 · π · d) = (1000 · 36) / (60 · 3,14 · 205) = 0,93 об/мин', { italic: false }),
      ],
      '3.1',
    ),
    ...formulaLegend([
      'vн — линейная скорость наплавки, м/ч;',
      'd — диаметр наплавляемой поверхности катка, мм.',
    ]),
    bodyPara('Основное (машинное) время наплавки обода за i = 1 проход и обеих реборд (дополнительно Tреб = 4,4 мин):'),
    formulaBlock(
      [
        run('T', { italic: true }),
        run('0', { sub: true }),
        run(' = (L', { italic: true }),
        run('н', { sub: true }),
        run(' · i) / (n', { italic: true }),
        run('вр', { sub: true }),
        run(' · S', { italic: true }),
        run('н', { sub: true }),
        run(') + T', { italic: true }),
        run('реб', { sub: true }),
        run(' = (98 · 1) / (0,93 · 6,0) + 4,4 = 17,6 + 4,4 = 22,0 мин', { italic: false }),
      ],
      '3.2',
    ),
    ...formulaLegend([
      'Lн — длина наплавляемого участка обода, мм; i — число проходов наплавки;',
      'nвр — частота вращения детали, об/мин; Sн — шаг наплавки, мм/об;',
      'Tреб — основное время наплавки внутренних торцов реборд, мин.',
    ]),
    bodyPara(
      'При вспомогательном времени tвсп = 3,4 мин и времени обслуживания 11 % (Kобс = 1,11) штучно-калькуляционное время составляет Tшт.к = (22,0 + 3,4) · 1,11 = 28,2 мин.',
    ),

    // Страница 18 — 3.4 часть 2 (Операция 025)
    bodyPara(
      [
        run('2) Операция 025 — Токарная чистовая обработка наплавленного обода до размера Ø210h11 мм и подрезка внутренних торцов реборд до ширины 98'),
        run('+0,87', { sup: true }),
        run(' мм на станке 16К20 резцами с пластинами Т15К6.'),
      ],
      { indent: true, pageBreakBefore: true },
    ),
    bodyPara(
      'Глубина резания t = 1,5 мм (снятие припуска 3,0 мм на диаметр). Подача S = 0,35 мм/об. Расчётная скорость резания с учётом повышенной твёрдости наплавленного металла Нп-30ХГСА (поправочный коэффициент Kv = 0,56):',
    ),
    formulaBlock(
      [
        run('v = (C', { italic: true }),
        run('v', { sub: true }),
        run(' / (T', { italic: true }),
        run('m', { sup: true }),
        run(' · t', { italic: true }),
        run('x', { sup: true }),
        run(' · S', { italic: true }),
        run('y', { sup: true }),
        run(')) · K', { italic: true }),
        run('v', { sub: true }),
        run(' = (340 / (60', { italic: false }),
        run('0,20', { sup: true }),
        run(' · 1,5', { italic: false }),
        run('0,15', { sup: true }),
        run(' · 0,35', { italic: false }),
        run('0,35', { sup: true }),
        run(')) · 0,56 = 114,1 м/мин', { italic: false }),
      ],
      '3.3',
    ),
    ...formulaLegend([
      'Cv, m, x, y — коэффициент и показатели степени для твёрдого сплава Т15К6 (Cv = 340, m = 0,20, x = 0,15, y = 0,35);',
      'T — период стойкости резца (T = 60 мин); t — глубина резания, мм; S — подача, мм/об;',
      'Kv — общий поправочный коэффициент на твёрдость наплавленной стали (Kv = 0,56).',
    ]),
    bodyPara('Расчётная частота вращения шпинделя для диаметра D = 213 мм:'),
    formulaBlock(
      [
        run('n = (1000 · v) / (π · D) = (1000 · 114,1) / (3,14 · 213) = 170,6 об/мин', { italic: false }),
      ],
      '3.4',
    ),
    ...formulaLegend([
      'v — расчётная скорость резания, м/мин;',
      'D — наружный диаметр обрабатываемой поверхности до прохода, мм.',
    ]),
    bodyPara(
      'По паспортным данным станка 16К20 принимаем ближайшее меньшее стандартное значение nст = 160 об/мин. Фактическая скорость резания составит vф = (3,14 · 213 · 160) / 1000 = 107,0 м/мин. При длине рабочего хода Lрх = 104 мм за два прохода по ободу (3,7 мин) и подрезке реборд (4,1 мин) основное время равно T0 = 7,8 мин. С учётом вспомогательного времени установки на разжимную оправку (tвсп = 2,9 мин) и обслуживания 11 % штучно-калькуляционное время составляет Tшт.к = (7,8 + 2,9) · 1,11 = 11,9 мин.',
    ),

    // Страница 19 — РАЗДЕЛ 4 и 4.1
    sectionHeading('4', 'ОХРАНА ТРУДА, ПРОМЫШЛЕННАЯ И ЭКОЛОГИЧЕСКАЯ БЕЗОПАСНОСТЬ', true),

    subHeading('4.1', 'Требования безопасности при выполнении ремонтных работ'),
    bodyPara(
      'Организация безопасных условий труда на участке ремонта узлов трансмиссии трактора Т-170 регламентируется ГОСТ 12.3.002-2014, ГОСТ 12.3.003-86 (электросварочные и наплавочные работы) и требованиями промышленной безопасности при эксплуатации грузоподъёмных механизмов. В проекте предусмотрены следующие технические и организационные решения:',
    ),
    bulletItem('Все станки (16К20, 6Р12, 3У131, 2Н135) оснащаются защитными экранами зоны резания, блокировками кожухов и локальным светодиодным освещением напряжением 24 В.'),
    bulletItem('Наплавочные установки УД-209 и индукционная установка закалки ТВЧ ВЧГ-60/0.44 вынесены в изолированное помещение с экранированием дуги, диэлектрическими ковриками и контуром защитного заземления сопротивлением не более 4 Ом.'),
    bulletItem('Транспортирование агрегатов массой свыше 20 кг (КПП — 480 кг, бортовые редукторы — 260 кг) выполняется исключительно электрической кран-балкой Q = 2,0 т с применением сертифицированных стропов и траверс.'),
    bulletItem('Стенд обкатки КИ-5278 оборудуется защитным кожухом соединительных муфт, шумопоглощающими экранами и кнопками аварийного останова.'),

    // Страница 20 — 4.2
    subHeading('4.2', 'Расчёт искусственного освещения и вентиляции участка', true),
    bodyPara(
      'Согласно СП 52.13330.2016 для слесарно-механических и сборочных работ средней точности нормируемая освещённость на уровне рабочих поверхностей составляет Eн = 300 лк. Требуемое количество светодиодных светильников типа ДСП-01-100-001 (световой поток одного светильника Φл = 10 000 лм, мощность 100 Вт) при площади участка S = 288 м² рассчитывается методом коэффициента использования светового потока:',
    ),
    formulaBlock(
      [
        run('N = (E', { italic: true }),
        run('н', { sub: true }),
        run(' · S · K', { italic: true }),
        run('з', { sub: true }),
        run(' · Z) / (Φ', { italic: true }),
        run('л', { sub: true }),
        run(' · η', { italic: true }),
        run('и', { sub: true }),
        run(') = (300 · 288 · 1,4 · 1,15) / (10 000 · 0,62) = 22,44 ≈ 24 шт.', { italic: false }),
      ],
      '4.1',
    ),
    ...formulaLegend([
      'Eн — нормируемая освещённость (300 лк); S — площадь помещения (288 м²);',
      'Kз — коэффициент запаса (1,4); Z — коэффициент неравномерности (1,15);',
      'Φл — световой поток светильника (10 000 лм); ηи — коэффициент использования (0,62).',
    ]),
    bodyPara(
      'При установке 24 светильников фактическая освещённость на рабочих местах составит Eф = (24 · 10 000 · 0,62) / (288 · 1,4 · 1,15) = 321 лк, что превышает норму 300 лк. Суммарная мощность освещения — 2,4 кВт.',
    ),
    bodyPara(
      'Для поддержания допустимой концентрации вредных веществ в воздухе рабочей зоны (ГОСТ 12.1.005-88) проектируется общеобменная приточно-вытяжная вентиляция. При объёме помещения V = 288 · 6,0 = 1728 м³ и кратности воздухообмена Kкр = 3 ч⁻¹ необходимый воздухообмен составляет:',
    ),
    formulaBlock(
      [
        run('L = V · K', { italic: true }),
        run('кр', { sub: true }),
        run(' = 1728 · 3 = 5184 м³/ч', { italic: false }),
      ],
      '4.2',
    ),
    ...formulaLegend([
      'V — строительный объём производственного помещения, м³; Kкр — нормируемая кратность воздухообмена, ч⁻¹.',
    ]),

    // Страница 21 — 4.3
    subHeading('4.3', 'Пожарная безопасность и охрана окружающей среды', true),
    bodyPara(
      'По взрывопожарной и пожарной опасности проектируемый участок относится к категории В (наличие смазочных масел, моющих составов и окрасочной камеры). Помещение оснащается автоматической пожарной сигнализацией, двумя пожарными кранами, порошковыми и углекислотными огнетушителями (ОП-5 и ОУ-5) из расчёта не менее одного огнетушителя на каждые 50 м² площади, а также ящиками с песком и кошмой у сварочного поста.',
    ),
    bodyPara(
      'Над камерой мойки АМ-275, наплавочными постами УД-209 и окрасочной камерой КО-1600 предусмотрены местные вытяжные зонты производительностью по 1500 м³/ч каждый с очисткой удаляемого воздуха через циклоны и гидрофильтры.',
    ),
    bodyPara(
      'Экологическая безопасность участка обеспечивается замкнутым оборотным циклом водоснабжения моечной машины АМ-275 с нефтемаслоотделителем и отстойником шлама. Отработанные трансмиссионные масла собираются в герметичную тару и передаются на регенерацию специализированным организациям. Металлическая стружка от станочных операций складируется в закрытые контейнеры по маркам стали для последующей переплавки.',
    ),

    // Страница 22 — ЗАКЛЮЧЕНИЕ
    structuralHeading('ЗАКЛЮЧЕНИЕ', true),
    bodyPara(
      'В ходе выполнения курсовой работы разработан проект специализированного участка по ремонту узлов трансмиссии трактора Т-170 на годовую производственную программу Nг = 500 комплектов при удельной трудоёмкости восстановления tуд = 70 чел.-ч.',
    ),
    bodyPara(
      `Определён годовой объём работ участка в размере 35 000 чел.-ч, выполнено его распределение по технологическим видам работ и рассчитаны фонды времени рабочих и оборудования (Fд.р = 1740 ч, Fд.о = 1854 ч). Рассчитана численность персонала (17 явочных и 20 списочных основных рабочих, всего 24 работающих) и подобрано ${T170_EQUIPMENT.length} позиций (${totalEquipQty} единиц) оборудования.`,
    ),
    bodyPara(
      `Спроектирована планировка участка площадью 288 м² в пролёте 24 × 12 м с подвесной кран-балкой Q = 2,0 т. Разработан технологический процесс восстановления детали «Опорный каток гусеничного движителя» (50-21-147СП) с суммарным штучно-калькуляционным временем ${totalRouteTk.toFixed(1).replace('.', ',')} мин. Технико-экономические показатели проекта сведены в таблицу 7.`,
    ),
    gostTableCaption(7, 'Основные технико-экономические показатели проектируемого участка'),
    gostTable(
      ['Наименование показателя', 'Единица измерения', 'Значение'],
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
      [6322, 1800, 1800],
      [AlignmentType.LEFT, AlignmentType.CENTER, AlignmentType.RIGHT],
      { fontSize: SIZE_COMPACT, padY: 34 },
    ),

    // Страница 23 — СПИСОК ИСПОЛЬЗОВАННЫХ ИСТОЧНИКОВ
    structuralHeading('СПИСОК ИСПОЛЬЗОВАННЫХ ИСТОЧНИКОВ', true),
    ...T170_REFERENCES.map((ref, idx) =>
      bodyPara(`${idx + 1}. ${ref}`, {
        indent: true,
        align: AlignmentType.JUSTIFIED,
        spaceAfter: 70,
        line: 320,
      }),
    ),
  ];

  const doubleBorder = {
    style: BorderStyle.DOUBLE,
    size: 10,
    space: 24,
    color: '000000',
  };

  const doc = new Document({
    creator: T170_PROJECT.studentShort,
    title: T170_PROJECT.topic,
    description: `Курсовая работа ${T170_PROJECT.designation}: ${T170_PROJECT.topic}`,
    styles: {
      default: {
        document: {
          run: {
            font: FONT_NAME,
            size: SIZE_BODY,
            color: '000000',
          },
          paragraph: {
            spacing: { line: 360, lineRule: LineRuleType.AUTO },
          },
        },
        heading1: {
          run: {
            font: FONT_NAME,
            size: SIZE_BODY,
            bold: true,
            color: '000000',
          },
        },
        heading2: {
          run: {
            font: FONT_NAME,
            size: SIZE_BODY,
            bold: true,
            color: '000000',
          },
        },
      },
    },
    sections: [
      // Секция 1: Страница 1 — Титульный лист с двойной рамкой без нижнего штампа
      {
        properties: {
          page: {
            size: { width: PAGE_W, height: PAGE_H },
            margin: {
              top: TITLE_MARGIN_T,
              bottom: TITLE_MARGIN_B,
              left: TITLE_MARGIN_L,
              right: TITLE_MARGIN_R,
            },
            borders: {
              pageBorders: {
                display: PageBorderDisplay.ALL_PAGES,
                offsetFrom: PageBorderOffsetFrom.PAGE,
              },
              pageBorderTop: doubleBorder,
              pageBorderBottom: doubleBorder,
              pageBorderLeft: doubleBorder,
              pageBorderRight: doubleBorder,
            },
          },
        },
        children: buildTitlePage(),
      },
      // Секция 2: Страница 2 — ЗАДАНИЕ без рамки и без нижнего штампа
      {
        properties: {
          page: {
            size: { width: PAGE_W, height: PAGE_H },
            margin: {
              top: ASSIGN_MARGIN_T,
              bottom: ASSIGN_MARGIN_B,
              left: ASSIGN_MARGIN_L,
              right: ASSIGN_MARGIN_R,
            },
          },
        },
        children: buildAssignmentPage(),
      },
      // Секция 3: Страница 3 — Содержание в рамке Форма 2а (без номера листа в штампе)
      {
        properties: {
          page: {
            size: { width: PAGE_W, height: PAGE_H },
            margin: {
              top: FRAMED_TOP,
              bottom: FRAMED_BOTTOM,
              left: FRAMED_LEFT,
              right: FRAMED_RIGHT,
              header: 0,
              footer: FRAMED_FOOTER,
            },
            borders: {
              pageBorders: {
                display: PageBorderDisplay.ALL_PAGES,
                offsetFrom: PageBorderOffsetFrom.TEXT,
              },
              pageBorderTop: {
                style: BorderStyle.SINGLE,
                size: 14,
                space: 28,
                color: '000000',
              },
              pageBorderLeft: {
                style: BorderStyle.SINGLE,
                size: 14,
                space: 14,
                color: '000000',
              },
              pageBorderRight: {
                style: BorderStyle.SINGLE,
                size: 14,
                space: 14,
                color: '000000',
              },
              pageBorderBottom: {
                style: BorderStyle.SINGLE,
                size: 14,
                space: 7,
                color: '000000',
              },
            },
          },
        },
        footers: {
          default: buildForm2aFooter(true),
        },
        children: buildTocPage(),
      },
      // Секция 4: Страницы 4..23 — Основная часть в рамке ГОСТ 2.104-2006 Форма 2а
      {
        properties: {
          page: {
            size: { width: PAGE_W, height: PAGE_H },
            margin: {
              top: FRAMED_TOP,
              bottom: FRAMED_BOTTOM,
              left: FRAMED_LEFT,
              right: FRAMED_RIGHT,
              header: 0,
              footer: FRAMED_FOOTER,
            },
            borders: {
              pageBorders: {
                display: PageBorderDisplay.ALL_PAGES,
                offsetFrom: PageBorderOffsetFrom.TEXT,
              },
              pageBorderTop: {
                style: BorderStyle.SINGLE,
                size: 14,
                space: 28, // 15 мм - 9,88 мм = 5,12 мм от верха листа (ГОСТ 2.104)
                color: '000000',
              },
              pageBorderLeft: {
                style: BorderStyle.SINGLE,
                size: 14,
                space: 14, // 20 мм - 4,94 мм = 15,06 мм (совпадает с Формой 2а до 0 twip)
                color: '000000',
              },
              pageBorderRight: {
                style: BorderStyle.SINGLE,
                size: 14,
                space: 14, // 15 мм - 4,94 мм = 10,05 мм справа (x=199,95 мм, совпадает с Формой 2а до 0 twip)
                color: '000000',
              },
              pageBorderBottom: {
                style: BorderStyle.SINGLE,
                size: 14,
                space: 7, // 24 мм - 2,47 мм = 21,53 мм -> сливается с верхней границей Формы 2а
                color: '000000',
              },
            },
            pageNumbers: {
              start: 4,
            },
          },
        },
        footers: {
          default: buildForm2aFooter(false),
        },
        children: mainContent,
      },
    ],
  });

  // Запрещаем MS Word / WPS обводить колонтитулы рамкой страницы — рамка строго заканчивается на верхней границе Формы 2а
  const settingsRoot = (doc as unknown as { settings?: { root?: unknown[] } }).settings?.root;
  if (Array.isArray(settingsRoot)) {
    class RawSettingsFlag extends XmlComponent {
      constructor(tag: string) {
        super(tag);
      }
    }
    settingsRoot.splice(
      1,
      0,
      new RawSettingsFlag('w:bordersDoNotSurroundHeader'),
      new RawSettingsFlag('w:bordersDoNotSurroundFooter'),
    );
  }

  return doc;
}

async function svgToPngBytes(
  svgString: string,
  widthPx: number,
  heightPx: number,
  transparent = false,
): Promise<Uint8Array> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    await document.fonts.ready;
  }
  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Не удалось растеризовать схему для DOCX'));
      image.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = widthPx;
    canvas.height = heightPx;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D недоступен');
    if (!transparent) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, widthPx, heightPx);
    }
    ctx.drawImage(img, 0, 0, widthPx, heightPx);
    const pngBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG export failed'))), 'image/png');
    });
    const buf = await pngBlob.arrayBuffer();
    return new Uint8Array(buf);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function downloadT170Docx(): Promise<void> {
  const [
    rollerSketchPng,
    rollerIllustrationPng,
    transmissionNodesPng,
  ] = await Promise.all([
    svgToPngBytes(buildRollerSketchSvg(), 1720, 1020),
    svgToPngBytes(buildRollerIllustrationSvg(), 1640, 680),
    svgToPngBytes(buildTransmissionNodesSvg(), 1720, 720),
  ]);
  const doc = buildT170Document({
    rollerSketchPng,
    rollerIllustrationPng,
    transmissionNodesPng,
  });
  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'KR_23.02.04.1370-26_T170_Anikeev_2026.docx';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
