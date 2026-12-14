import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  HeadingLevel,
  ImageRun,
  LineRuleType,
  Packer,
  PageBreak,
  PageNumber,
  Paragraph,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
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
import { buildRollerSketchSvg, buildWorkshopPlanSvg } from './t170Diagrams';

// ГОСТ 7.32-2017: А4 (210 x 297 мм), поля: левое 30 мм, правое 15 мм, верхнее/нижнее 20 мм
const PAGE_W = 11906;
const PAGE_H = 16838;
const MARGIN_LEFT = 1701; // 30 мм
const MARGIN_RIGHT = 850; // 15 мм
const MARGIN_TOP = 1134; // 20 мм
const MARGIN_BOTTOM = 1134; // 20 мм
const CONTENT_W = PAGE_W - MARGIN_LEFT - MARGIN_RIGHT; // 9355 twips (165 мм)

const FONT_NAME = 'Times New Roman';
const SIZE_BODY = 28; // 14 пт
const SIZE_TABLE = 24; // 12 пт
const INDENT_125 = 709; // 1,25 см

const THIN_BORDER = {
  style: BorderStyle.SINGLE,
  size: 4,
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

const NO_CELL_BORDERS = {
  top: NO_BORDER,
  bottom: NO_BORDER,
  left: NO_BORDER,
  right: NO_BORDER,
};

function run(
  text: string,
  opts?: { bold?: boolean; italic?: boolean; size?: number; sub?: boolean; sup?: boolean },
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
      after: 240,
    },
    pageBreakBefore,
    keepNext: true,
  });
}

function sectionHeading(num: string, title: string, pageBreakBefore = true): Paragraph {
  return new Paragraph({
    children: [run(`${num} ${title}`, { bold: true })],
    heading: HeadingLevel.HEADING_1,
    alignment: AlignmentType.LEFT,
    indent: { firstLine: INDENT_125 },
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

function subHeading(num: string, title: string): Paragraph {
  return new Paragraph({
    children: [run(`${num} ${title}`, { bold: true })],
    heading: HeadingLevel.HEADING_2,
    alignment: AlignmentType.LEFT,
    indent: { firstLine: INDENT_125 },
    spacing: {
      line: 360,
      lineRule: LineRuleType.AUTO,
      before: 200,
      after: 120,
    },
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
                spacing: { line: 300, before: 80, after: 80 },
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
                spacing: { line: 300, before: 80, after: 80 },
              }),
            ],
          }),
        ],
      }),
    ],
  });
}

/** Пояснение символов формулы по ГОСТ 7.32-2017 п. 6.7.1: первая строка начинается с «где» без двоеточия и без абзацного отступа */
function formulaLegend(lines: string[]): Paragraph[] {
  return lines.map((line, idx) =>
    bodyPara(idx === 0 ? `где ${line}` : `      ${line}`, {
      indent: false,
      align: AlignmentType.LEFT,
      spaceAfter: idx === lines.length - 1 ? 100 : 0,
    }),
  );
}

function gostTableCaption(num: number, title: string): Paragraph {
  return new Paragraph({
    children: [run(`Таблица ${num} — ${title}`)],
    alignment: AlignmentType.LEFT,
    spacing: {
      line: 360,
      lineRule: LineRuleType.AUTO,
      before: 180,
      after: 80,
    },
    keepNext: true,
  });
}

function gostTable(
  headers: string[],
  rows: (string | number)[][],
  colWidths: number[],
  aligns?: (typeof AlignmentType)[keyof typeof AlignmentType][],
): Table {
  const headerRow = new TableRow({
    tableHeader: true,
    cantSplit: true,
    children: headers.map((h, idx) =>
      new TableCell({
        width: { size: colWidths[idx], type: WidthType.DXA },
        borders: CELL_BORDERS,
        verticalAlign: VerticalAlign.CENTER,
        margins: { top: 60, bottom: 60, left: 90, right: 90 },
        children: [
          new Paragraph({
            children: [run(h, { bold: true, size: SIZE_TABLE })],
            alignment: AlignmentType.CENTER,
            spacing: { line: 260, before: 0, after: 0 },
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
            margins: { top: 50, bottom: 50, left: 90, right: 90 },
            children: [
              new Paragraph({
                children: [run(String(val), { size: SIZE_TABLE })],
                alignment: aligns?.[idx] ?? AlignmentType.LEFT,
                spacing: { line: 260, before: 0, after: 0 },
              }),
            ],
          }),
        ),
      }),
  );

  return new Table({
    width: { size: CONTENT_W, type: WidthType.DXA },
    layout: TableLayoutType.FIXED,
    rows: [headerRow, ...dataRows],
  });
}

function buildTitlePage(): (Paragraph | Table)[] {
  return [
    new Paragraph({
      children: [run('МИНИСТЕРСТВО ОБРАЗОВАНИЯ И НАУКИ', { bold: true, size: SIZE_BODY })],
      alignment: AlignmentType.CENTER,
      spacing: { line: 300, before: 0, after: 60 },
    }),
    new Paragraph({
      children: [run(`Образовательная организация ${T170_PROJECT.institution}`, { bold: true, size: SIZE_BODY })],
      alignment: AlignmentType.CENTER,
      spacing: { line: 300, before: 0, after: 80 },
    }),
    new Paragraph({
      children: [
        run(
          `Специальность ${T170_PROJECT.specialtyCode} «${T170_PROJECT.specialtyName}»`,
          { size: SIZE_TABLE },
        ),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { line: 300, before: 0, after: 900 },
    }),
    new Paragraph({
      children: [run('КУРСОВАЯ РАБОТА', { bold: true, size: 36 })],
      alignment: AlignmentType.CENTER,
      spacing: { line: 360, before: 400, after: 120 },
    }),
    new Paragraph({
      children: [run(`по дисциплине «${T170_PROJECT.discipline}»`, { size: SIZE_BODY })],
      alignment: AlignmentType.CENTER,
      spacing: { line: 360, before: 0, after: 360 },
    }),
    new Paragraph({
      children: [run(`Тема: «${T170_PROJECT.topic}»`, { bold: true, size: 30 })],
      alignment: AlignmentType.CENTER,
      spacing: { line: 360, before: 0, after: 180 },
    }),
    new Paragraph({
      children: [run(T170_PROJECT.designation, { size: SIZE_TABLE })],
      alignment: AlignmentType.CENTER,
      spacing: { line: 360, before: 0, after: 1400 },
    }),
    new Table({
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
          children: [
            new TableCell({
              width: { size: 4355, type: WidthType.DXA },
              borders: NO_CELL_BORDERS,
              children: [new Paragraph({ children: [] })],
            }),
            new TableCell({
              width: { size: 5000, type: WidthType.DXA },
              borders: NO_CELL_BORDERS,
              children: [
                bodyPara(
                  [
                    run('Выполнил: студент гр. '),
                    run(T170_PROJECT.group, { bold: true }),
                  ],
                  { indent: false, align: AlignmentType.LEFT, line: 320 },
                ),
                bodyPara(
                  [
                    run('_________________ '),
                    run(T170_PROJECT.studentFull),
                  ],
                  { indent: false, align: AlignmentType.LEFT, line: 320, spaceAfter: 200 },
                ),
                bodyPara([run('Проверил: преподаватель')], {
                  indent: false,
                  align: AlignmentType.LEFT,
                  line: 320,
                }),
                bodyPara(
                  [
                    run('_________________ '),
                    run(T170_PROJECT.reviewerShort),
                  ],
                  { indent: false, align: AlignmentType.LEFT, line: 320, spaceAfter: 200 },
                ),
                bodyPara([run('Дата защиты: «___» __________ 2026 г.')], {
                  indent: false,
                  align: AlignmentType.LEFT,
                  line: 320,
                }),
                bodyPara([run('Оценка: _____________________________')], {
                  indent: false,
                  align: AlignmentType.LEFT,
                  line: 320,
                }),
              ],
            }),
          ],
        }),
      ],
    }),
    new Paragraph({
      children: [run(`${T170_PROJECT.year} г.`)],
      alignment: AlignmentType.CENTER,
      spacing: { line: 300, before: 1500, after: 0 },
    }),
  ];
}

function buildAssignmentPage(): (Paragraph | Table)[] {
  return [
    new Paragraph({
      children: [new PageBreak()],
    }),
    new Paragraph({
      children: [run('ЗАДАНИЕ НА КУРСОВУЮ РАБОТУ', { bold: true, size: SIZE_BODY })],
      alignment: AlignmentType.CENTER,
      spacing: { line: 360, before: 0, after: 240 },
    }),
    bodyPara(
      [
        run('Студенту группы '),
        run(`${T170_PROJECT.institution} ${T170_PROJECT.group} `, { bold: true }),
        run(T170_PROJECT.studentFull, { bold: true }),
      ],
      { indent: false, align: AlignmentType.LEFT, spaceAfter: 120 },
    ),
    bodyPara(
      [
        run('1 Тема курсовой работы: ', { bold: true }),
        run(`«${T170_PROJECT.topic}».`),
      ],
      { indent: false, align: AlignmentType.LEFT, spaceAfter: 120 },
    ),
    bodyPara([run('2 Исходные данные к проекту:', { bold: true })], {
      indent: false,
      align: AlignmentType.LEFT,
      spaceAfter: 60,
    }),
    bodyPara(
      `– годовая производственная программа: Nг = ${T170_PROJECT.annualProgram} комплектов узлов трансмиссии трактора Т-170;`,
      { indent: true, align: AlignmentType.LEFT },
    ),
    bodyPara(
      `– удельная трудоёмкость восстановления одного комплекта узлов трансмиссии трактора: tудельн = ${T170_PROJECT.unitLabor} чел.-ч;`,
      { indent: true, align: AlignmentType.LEFT },
    ),
    bodyPara(
      `– деталь для разработки технологического процесса восстановления: ${T170_PROJECT.partName.toLowerCase()} (обозначение ${T170_PROJECT.partNumber}, материал ${T170_PROJECT.partMaterial}).`,
      { indent: true, align: AlignmentType.LEFT, spaceAfter: 160 },
    ),
    bodyPara([run('3 Содержание расчётно-пояснительной записки:', { bold: true })], {
      indent: false,
      align: AlignmentType.LEFT,
      spaceAfter: 60,
    }),
    bulletItem('Введение (назначение объекта ремонта, цель и задачи проектирования).'),
    bulletItem('Раздел 1. Технологический расчёт участка (анализ конструкции узлов трансмиссии Т-170, расчёт годовой трудоёмкости и распределение по видам работ, расчёт фондов времени, численности работающих и количества технологического оборудования).'),
    bulletItem('Раздел 2. Организация производства и планировка участка (схема технологического процесса, расчёт производственной площади и компоновка участка).'),
    bulletItem('Раздел 3. Технологический процесс восстановления детали «Опорный каток гусеничного движителя» (условия работы, дефектация, маршрут восстановления, расчёт режимов наплавки, резания и норм времени).'),
    bulletItem('Раздел 4. Охрана труда, промышленная и экологическая безопасность (расчёт освещения, вентиляции, требования безопасности и экологии).'),
    bulletItem('Заключение и список использованных источников.'),
    bodyPara([run('4 Графическая часть:', { bold: true })], {
      indent: false,
      align: AlignmentType.LEFT,
      spaceBefore: 160,
      spaceAfter: 60,
    }),
    bulletItem('Лист 1 (формат А1): Планировка участка по ремонту узлов трансмиссии трактора Т-170 (М 1:50) и ремонтный чертёж детали «Опорный каток гусеничного движителя» (М 1:1).'),
    bodyPara(
      [
        run('Руководитель работы: ', { bold: true }),
        run(`${T170_PROJECT.reviewerShort}   Подпись: ______________`),
      ],
      { indent: false, align: AlignmentType.LEFT, spaceBefore: 360, spaceAfter: 120 },
    ),
    bodyPara(
      [
        run('Задание принял к исполнению: ', { bold: true }),
        run(`${T170_PROJECT.studentShort}   Подпись: ______________`),
      ],
      { indent: false, align: AlignmentType.LEFT },
    ),
  ];
}

function buildTocPage(): (Paragraph | Table)[] {
  const entries: Array<{ label: string; page: string; bold?: boolean }> = [
    { label: 'ВВЕДЕНИЕ', page: '4', bold: true },
    { label: '1 ТЕХНОЛОГИЧЕСКИЙ РАСЧЁТ УЧАСТКА ПО РЕМОНТУ УЗЛОВ ТРАНСМИССИИ ТРАКТОРА Т-170', page: '5', bold: true },
    { label: '1.1 Характеристика объекта ремонта и анализ конструкции узлов трансмиссии', page: '5' },
    { label: '1.2 Расчёт годовой трудоёмкости и распределение работ по видам', page: '6' },
    { label: '1.3 Режим работы участка и расчёт фондов времени', page: '7' },
    { label: '1.4 Расчёт численности работающих на участке', page: '8' },
    { label: '1.5 Расчёт и подбор основного технологического оборудования', page: '9' },
    { label: '2 ОРГАНИЗАЦИЯ ПРОИЗВОДСТВА И ПЛАНИРОВКА УЧАСТКА', page: '12', bold: true },
    { label: '2.1 Схема технологического процесса ремонта узлов трансмиссии', page: '12' },
    { label: '2.2 Расчёт площади участка и обоснование строительных параметров', page: '12' },
    { label: '3 ТЕХНОЛОГИЧЕСКИЙ ПРОЦЕСС ВОССТАНОВЛЕНИЯ ДЕТАЛИ «ОПОРНЫЙ КАТОК ГУСЕНИЧНОГО ДВИЖИТЕЛЯ»', page: '14', bold: true },
    { label: '3.1 Назначение, условия работы и характеристика детали', page: '14' },
    { label: '3.2 Анализ основных дефектов и выбор способов восстановления', page: '15' },
    { label: '3.3 Маршрутный технологический процесс восстановления', page: '16' },
    { label: '3.4 Расчёт режимов наплавки, резания и норм времени', page: '17' },
    { label: '4 ОХРАНА ТРУДА, ПРОМЫШЛЕННАЯ И ЭКОЛОГИЧЕСКАЯ БЕЗОПАСНОСТЬ', page: '19', bold: true },
    { label: '4.1 Требования безопасности при выполнении ремонтных работ', page: '19' },
    { label: '4.2 Расчёт искусственного освещения и вентиляции участка', page: '19' },
    { label: '4.3 Пожарная безопасность и охрана окружающей среды', page: '20' },
    { label: 'ЗАКЛЮЧЕНИЕ', page: '21', bold: true },
    { label: 'СПИСОК ИСПОЛЬЗОВАННЫХ ИСТОЧНИКОВ', page: '22', bold: true },
  ];

  const rows = entries.map(
    (item) =>
      new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            width: { size: CONTENT_W - 900, type: WidthType.DXA },
            borders: NO_CELL_BORDERS,
            children: [
              new Paragraph({
                children: [run(item.label, { bold: item.bold, size: SIZE_TABLE })],
                alignment: AlignmentType.LEFT,
                spacing: { line: 300, before: 40, after: 40 },
              }),
            ],
          }),
          new TableCell({
            width: { size: 900, type: WidthType.DXA },
            borders: NO_CELL_BORDERS,
            verticalAlign: VerticalAlign.BOTTOM,
            children: [
              new Paragraph({
                children: [run(item.page, { bold: item.bold, size: SIZE_TABLE })],
                alignment: AlignmentType.RIGHT,
                spacing: { line: 300, before: 40, after: 40 },
              }),
            ],
          }),
        ],
      }),
  );

  return [
    structuralHeading('СОДЕРЖАНИЕ', false, false),
    new Table({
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
      rows,
    }),
  ];
}

export interface DiagramImagesInput {
  workshopPlanPng?: Uint8Array;
  rollerSketchPng?: Uint8Array;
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
    spacing: { line: 240, before: 160, after: 80 },
    keepNext: true,
  });
}

function figureCaption(num: number, title: string): Paragraph {
  return new Paragraph({
    children: [run(`Рисунок ${num} — ${title}`, { size: SIZE_BODY })],
    alignment: AlignmentType.CENTER,
    spacing: { line: 300, before: 0, after: 180 },
  });
}

export function buildT170Document(diagrams?: DiagramImagesInput): Document {
  const workshopSvg = buildWorkshopPlanSvg();
  const rollerSvg = buildRollerSketchSvg();

  const totalEquipQty = T170_EQUIPMENT.reduce((s, e) => s + e.qty, 0);
  const totalEquipPower = T170_EQUIPMENT.reduce((s, e) => s + e.powerKw * e.qty, 0);
  const totalRouteT0 = ROLLER_ROUTE.reduce((s, r) => s + r.tMainMin, 0);
  const totalRouteTk = ROLLER_ROUTE.reduce((s, r) => s + r.tPieceCalcMin, 0);

  const mainContent: (Paragraph | Table)[] = [
    ...buildTocPage(),

    // ВВЕДЕНИЕ
    structuralHeading('ВВЕДЕНИЕ', true),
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

    // РАЗДЕЛ 1
    sectionHeading('1', 'ТЕХНОЛОГИЧЕСКИЙ РАСЧЁТ УЧАСТКА ПО РЕМОНТУ УЗЛОВ ТРАНСМИССИИ ТРАКТОРА Т-170', true),

    subHeading('1.1', 'Характеристика объекта ремонта и анализ конструкции узлов трансмиссии'),
    bodyPara(
      'Трактор Т-170 оснащается механической ступенчатой трансмиссией, передающей крутящий момент от дизельного двигателя Д-160 (мощностью 125 кВт / 170 л.с.) к ведущим звёздочкам гусеничного движителя. В комплект узлов трансмиссии, поступающих на проектируемый участок, входят: главная муфта сцепления, карданная передача, восьмискоростная коробка передач, задний мост с бортовыми фрикционами и тормозами, а также левый и правый двухступенчатые бортовые редукторы.',
    ),
    bodyPara(
      'Анализ ремонтного фонда показывает, что наибольшую трудоёмкость при ремонте имеют коробка передач (34 % от общей трудоёмкости комплекта) и задний мост с бортовыми фрикционами (24 %). Характеристика основных узлов и их типовые неисправности приведены в таблице 1.',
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
      [650, 2000, 2400, 3205, 1100],
      [AlignmentType.CENTER, AlignmentType.LEFT, AlignmentType.LEFT, AlignmentType.LEFT, AlignmentType.CENTER],
    ),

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
    bodyPara(
      'Годовая трудоёмкость распределяется по технологическим видам работ в соответствии с нормативами для специализированных агрегатно-ремонтных участков гусеничных тракторов. Результаты расчёта сведены в таблицу 2.',
    ),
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
      [700, 3255, 1100, 1800, 2500],
      [AlignmentType.CENTER, AlignmentType.LEFT, AlignmentType.CENTER, AlignmentType.RIGHT, AlignmentType.LEFT],
    ),

    subHeading('1.3', 'Режим работы участка и расчёт фондов времени'),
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
      `ηп — коэффициент использования рабочего времени (ηп = ${T170_TIME_FUNDS.illnessAndLossFactor}).`,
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
      `ηоб — коэффициент использования оборудования по времени (ηоб = ${T170_TIME_FUNDS.equipmentUtilizationFactor}).`,
    ]),

    subHeading('1.4', 'Расчёт численности работающих на участке'),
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
    ...formulaLegend([
      'Fд.р — действительный годовой фонд времени рабочего, ч.',
    ]),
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
      [2200, 3555, 900, 1350, 1350],
      [AlignmentType.LEFT, AlignmentType.LEFT, AlignmentType.CENTER, AlignmentType.CENTER, AlignmentType.CENTER],
    ),

    subHeading('1.5', 'Расчёт и подбор основного технологического оборудования'),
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
    bodyPara('Полная спецификация технологического и подъёмно-транспортного оборудования приведена в таблице 4.'),
    gostTableCaption(4, 'Ведомость технологического и подъёмно-транспортного оборудования участка'),
    gostTable(
      ['Поз.', 'Наименование оборудования', 'Модель', 'Кол-во', 'Габариты, мм', 'Общая S, м²', 'Мощн., кВт'],
      [
        ...T170_EQUIPMENT.map((e) => [
          e.pos,
          e.name,
          e.model,
          e.qty,
          e.dimsMm,
          e.totalAreaM2.toFixed(2),
          (e.powerKw * e.qty).toFixed(1),
        ]),
        [
          '—',
          'ИТОГО по участку',
          '—',
          totalEquipQty,
          '—',
          T170_TOTAL_EQUIPMENT_AREA.toFixed(2),
          totalEquipPower.toFixed(1),
        ],
      ],
      [600, 3155, 1300, 750, 1350, 1100, 1100],
      [
        AlignmentType.CENTER,
        AlignmentType.LEFT,
        AlignmentType.LEFT,
        AlignmentType.CENTER,
        AlignmentType.CENTER,
        AlignmentType.RIGHT,
        AlignmentType.RIGHT,
      ],
    ),

    // РАЗДЕЛ 2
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

    subHeading('2.2', 'Расчёт площади участка и обоснование строительных параметров'),
    bodyPara(
      `Суммарная площадь в плане, занимаемая оборудованием и верстаками по таблице 4, составляет Fоб = ${T170_TOTAL_EQUIPMENT_AREA.toFixed(2)} м². Ориентировочная производственная площадь участка рассчитывается по формуле:`,
    ),
    formulaBlock(
      [
        run('F', { italic: true }),
        run('расч', { sub: true }),
        run(' = F', { italic: true }),
        run('об', { sub: true }),
        run(' · K', { italic: true }),
        run('п', { sub: true }),
        run(` = ${T170_TOTAL_EQUIPMENT_AREA.toFixed(2)} · 3,8 = ${(T170_TOTAL_EQUIPMENT_AREA * 3.8).toFixed(2)} м²`, { italic: false }),
      ],
      '2.1',
    ),
    ...formulaLegend([
      'Fоб — суммарная площадь в плане, занимаемая оборудованием, м²;',
      'Kп — нормативный коэффициент плотности расстановки оборудования (Kп = 3,5…4,5; принят Kп = 3,8).',
    ]),
    bodyPara(
      'С учётом стандартной строительной сетки колонн производственных зданий (шаг колонн 6 м, пролёт 12 м) принимается помещение размером 24 × 12 м, что обеспечивает фактическую площадь Fприн = 288 м² (фактический коэффициент использования площади Kп.факт = 288 / 65,18 = 4,42, что находится в пределах нормы 3,5…4,5). Высота помещения до низа несущих конструкций ферм — 6,0 м. Полы — бетонные с упрочнённым маслобензостойким топпингом. Моечно-разборочное и сварочно-наплавочное отделения выгорожены лёгкими перегородками с противопожарными проёмами.',
    ),
    makeDiagramParagraph(
      diagrams?.workshopPlanPng,
      workshopSvg,
      580,
      330,
      'Планировка участка по ремонту узлов трансмиссии трактора Т-170',
    ),
    figureCaption(1, 'Планировка участка по ремонту узлов трансмиссии трактора Т-170 (24 × 12 м)'),

    // РАЗДЕЛ 3
    sectionHeading('3', 'ТЕХНОЛОГИЧЕСКИЙ ПРОЦЕСС ВОССТАНОВЛЕНИЯ ДЕТАЛИ «ОПОРНЫЙ КАТОК ГУСЕНИЧНОГО ДВИЖИТЕЛЯ»', true),

    subHeading('3.1', 'Назначение, условия работы и характеристика детали'),
    bodyPara(
      `Опорный каток гусеничного движителя (обозначение ${T170_PROJECT.partNumber}) воспринимает массу трактора Т-170 и передаёт её через гусеничную цепь на грунт, обеспечивая плавное перекатывание остова машины. В процессе эксплуатации каток испытывает высокие удельные контактные давления, ударные нагрузки от неровностей пути, а также интенсивный абразивный износ в среде грунта, песка и влаги.`,
    ),
    bodyPara(
      `Деталь представляет собой фасонную стальную отливку-тело вращения с двубортным ободом и ступицей с посадочными гнёздами под конические роликовые подшипники. Материал детали — ${T170_PROJECT.partMaterial}, масса катка — ${T170_PROJECT.partMassKg} кг. Рабочая поверхность катания обода диаметром Ø210h11 мм подвергается поверхностной закалке ТВЧ на глубину 4…6 мм до твёрдости 45…52 HRC. Эскиз детали с указанием дефектных поверхностей показан на рисунке 2.`,
    ),
    makeDiagramParagraph(
      diagrams?.rollerSketchPng,
      rollerSvg,
      560,
      320,
      'Ремонтный эскиз опорного катка гусеничного движителя',
    ),
    figureCaption(2, 'Ремонтный эскиз детали «Опорный каток гусеничного движителя» (50-21-147СП)'),

    subHeading('3.2', 'Анализ основных дефектов и выбор способов восстановления'),
    bodyPara(
      'На основании статистических данных ремонтного производства и технических требований на дефектацию тракторов Т-170 составлена карта дефектации и выбора рациональных способов восстановления опорного катка (таблица 5). Отбраковка по неустранимым дефектам (сквозные трещины ступицы или обода, откол реборд более 25 % окружности) выполняется при магнитопорошковом контроле на операции 010.',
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
      [650, 2000, 1250, 1250, 1500, 2705],
      [AlignmentType.CENTER, AlignmentType.LEFT, AlignmentType.CENTER, AlignmentType.CENTER, AlignmentType.LEFT, AlignmentType.LEFT],
    ),

    subHeading('3.3', 'Маршрутный технологический процесс восстановления'),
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
          op.tMainMin.toFixed(1),
          op.tPieceCalcMin.toFixed(1),
        ]),
        [
          '—',
          'ИТОГО на восстановление 1 детали',
          '—',
          '—',
          totalRouteT0.toFixed(1),
          totalRouteTk.toFixed(1),
        ],
      ],
      [700, 2555, 2000, 2300, 850, 950],
      [AlignmentType.CENTER, AlignmentType.LEFT, AlignmentType.LEFT, AlignmentType.LEFT, AlignmentType.RIGHT, AlignmentType.RIGHT],
    ),

    subHeading('3.4', 'Расчёт режимов наплавки, резания и норм времени'),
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
      'Lн — длина наплавляемого участка обода, мм;',
      'i — число проходов наплавки;',
      'nвр — частота вращения детали, об/мин;',
      'Sн — шаг наплавки, мм/об;',
      'Tреб — основное время наплавки внутренних торцов реборд, мин.',
    ]),
    bodyPara(
      'При вспомогательном времени (установка на вращатель, засыпка флюса, зачистка шлаковой корки) tвсп = 3,4 мин и времени обслуживания и отдыха 11 % (Kобс = 1,11) штучно-калькуляционное время составляет Tшт.к = (22,0 + 3,4) · 1,11 = 28,2 мин.',
    ),
    bodyPara(
      '2) Операция 025 — Токарная чистовая обработка наплавленного обода до размера Ø210h11 мм и подрезка внутренних торцов реборд до ширины 98^{+0,87} мм на станке 16К20 резцами с пластинами Т15К6.',
      { indent: true },
    ),
    bodyPara(
      'Глубина резания t = 1,5 мм (снятие припуска 3,0 мм на диаметр). Подача S = 0,35 мм/об. Расчётная скорость резания по справочнику технолога-машиностроителя с учётом повышенной твёрдости наплавленного металла Нп-30ХГСА (поправочный коэффициент Kv = 0,56):',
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
      'T — период стойкости резца (T = 60 мин);',
      't — глубина резания, мм; S — подача, мм/об;',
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
      'По паспортным данным станка 16К20 принимаем ближайшее меньшее стандартное значение nст = 160 об/мин. Фактическая скорость резания составит vф = (3,14 · 213 · 160) / 1000 = 107,0 м/мин. При длине рабочего хода Lрх = 104 мм за два прохода по ободу (3,7 мин) и подрезке реборд (4,1 мин) основное время равно T0 = 3,7 + 4,1 = 7,8 мин. С учётом вспомогательного времени установки на разжимную оправку (tвсп = 2,9 мин) и обслуживания 11 % штучно-калькуляционное время составляет Tшт.к = (7,8 + 2,9) · 1,11 = 11,9 мин.',
    ),

    // РАЗДЕЛ 4
    sectionHeading('4', 'ОХРАНА ТРУДА, ПРОМЫШЛЕННАЯ И ЭКОЛОГИЧЕСКАЯ БЕЗОПАСНОСТЬ', true),

    subHeading('4.1', 'Требования безопасности при выполнении ремонтных работ'),
    bodyPara(
      'Организация безопасных условий труда на участке ремонта узлов трансмиссии трактора Т-170 регламентируется ГОСТ 12.3.002-2014, ГОСТ 12.3.003-86 (электросварочные и наплавочные работы) и требованиями промышленной безопасности при эксплуатации грузоподъёмных механизмов. В проекте предусмотрены следующие технические и организационные решения:',
    ),
    bulletItem('Все станки (16К20, 6Р12, 3У131, 2Н135) оснащаются защитными экранами зоны резания, блокировками кожухов и локальным светодиодным освещением напряжением 24 В.'),
    bulletItem('Наплавочные установки УД-209 и индукционная установка закалки ТВЧ ВЧГ-60/0.44 вынесены в изолированное помещение с экранированием дуги, диэлектрическими ковриками и контуром защитного заземления сопротивлением не более 4 Ом.'),
    bulletItem('Транспортирование агрегатов массой свыше 20 кг (КПП — 480 кг, бортовые редукторы — 260 кг) выполняется исключительно электрической кран-балкой Q = 2,0 т с применением сертифицированных стропов и траверс.'),
    bulletItem('Стенд обкатки КИ-5278 оборудуется защитным кожухом соединительных муфт и кнопками аварийного останова.'),

    subHeading('4.2', 'Расчёт искусственного освещения и вентиляции участка'),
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
      'Eн — нормируемая освещённость (Eн = 300 лк);',
      'S — площадь помещения (S = 288 м²);',
      'Kз — коэффициент запаса (Kз = 1,4);',
      'Z — коэффициент неравномерности освещения (Z = 1,15);',
      'Φл — световой поток одного светильника (Φл = 10 000 лм);',
      'ηи — коэффициент использования светового потока (ηи = 0,62).',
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
      'V — строительный объём производственного помещения, м³;',
      'Kкр — нормируемая кратность воздухообмена, ч⁻¹.',
    ]),
    bodyPara(
      'Кроме общеобменной вентиляции, над камерой мойки АМ-275, наплавочными постами УД-209 и окрасочной камерой КО-1600 предусмотрены местные вытяжные зонты производительностью по 1500 м³/ч каждый с очисткой воздуха через циклоны и гидрофильтры.',
    ),

    subHeading('4.3', 'Пожарная безопасность и охрана окружающей среды'),
    bodyPara(
      'По взрывопожарной и пожарной опасности проектируемый участок относится к категории В (наличие смазочных масел, моющих составов и окрасочной камеры). Помещение оснащается автоматической пожарной сигнализацией, двумя пожарными кранами, порошковыми и углекислотными огнетушителями (ОП-5 и ОУ-5) из расчёта не менее одного огнетушителя на каждые 50 м² площади, а также ящиками с песком и кошмой у сварочного поста.',
    ),
    bodyPara(
      'Экологическая безопасность участка обеспечивается замкнутым оборотным циклом водоснабжения моечной машины АМ-275 с нефтемаслоотделителем и отстойником шлама. Отработанные трансмиссионные масла собираются в герметичную тару и передаются на регенерацию специализированным организациям. Металлическая стружка от станочных операций складируется в закрытые контейнеры по маркам стали для последующей переплавки.',
    ),

    // ЗАКЛЮЧЕНИЕ
    structuralHeading('ЗАКЛЮЧЕНИЕ', true),
    bodyPara(
      'В ходе выполнения курсовой работы разработан проект специализированного участка по ремонту узлов трансмиссии трактора Т-170 на годовую производственную программу Nг = 500 комплектов при удельной трудоёмкости восстановления tуд = 70 чел.-ч.',
    ),
    bodyPara(
      `Определён годовой объём работ участка в размере 35 000 чел.-ч, выполнено его распределение по технологическим видам работ и рассчитаны фонды времени рабочих и оборудования (Fд.р = 1740 ч, Fд.о = 1854 ч). Рассчитана численность персонала (17 явочных и 20 списочных основных рабочих, всего 24 работающих с учётом вспомогательных рабочих и ИТР) и подобрано ${T170_EQUIPMENT.length} позиций (${totalEquipQty} единиц) технологического и подъёмно-транспортного оборудования.`,
    ),
    bodyPara(
      `Спроектирована планировка участка площадью 288 м² в пролёте 24 × 12 м с подвесной кран-балкой грузоподъёмностью 2,0 т, обеспечивающая поточное перемещение узлов трансмиссии. Разработан маршрутный технологический процесс восстановления детали «Опорный каток гусеничного движителя» (50-21-147СП), предусматривающий восстановление изношенных поверхностей катания автоматической наплавкой под флюсом АН-348А, чистовую токарную обработку и закалку ТВЧ до твёрдости 45…52 HRC с суммарным штучно-калькуляционным временем восстановления одной детали ${totalRouteTk.toFixed(1)} мин. Технико-экономические показатели проекта сведены в таблицу 7.`,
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
        ['Суммарная установленная мощность технологического оборудования', 'кВт', totalEquipPower.toFixed(1)],
        ['Штучно-калькуляционное время восстановления опорного катка', 'мин', totalRouteTk.toFixed(1)],
      ],
      [5755, 1800, 1800],
      [AlignmentType.LEFT, AlignmentType.CENTER, AlignmentType.RIGHT],
    ),

    // СПИСОК ИСПОЛЬЗОВАННЫХ ИСТОЧНИКОВ
    structuralHeading('СПИСОК ИСПОЛЬЗОВАННЫХ ИСТОЧНИКОВ', true),
    ...T170_REFERENCES.map((ref, idx) =>
      bodyPara(`${idx + 1}. ${ref}`, {
        indent: true,
        align: AlignmentType.JUSTIFIED,
        spaceAfter: 80,
      }),
    ),
  ];

  return new Document({
    creator: T170_PROJECT.studentFull,
    title: T170_PROJECT.topic,
    description: `Курсовая работа по ГОСТ 7.32-2017: ${T170_PROJECT.topic}`,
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
      paragraphStyles: [
        {
          id: 'TOC1',
          name: 'TOC 1',
          basedOn: 'Normal',
          run: { font: FONT_NAME, size: SIZE_BODY, bold: true, color: '000000' },
          paragraph: { spacing: { line: 360, before: 60, after: 40 } },
        },
        {
          id: 'TOC2',
          name: 'TOC 2',
          basedOn: 'Normal',
          run: { font: FONT_NAME, size: SIZE_BODY, color: '000000' },
          paragraph: {
            indent: { left: 400 },
            spacing: { line: 360, before: 20, after: 20 },
          },
        },
      ],
    },
    sections: [
      {
        properties: {
          page: {
            size: { width: PAGE_W, height: PAGE_H },
            margin: {
              top: MARGIN_TOP,
              bottom: MARGIN_BOTTOM,
              left: MARGIN_LEFT,
              right: MARGIN_RIGHT,
            },
          },
        },
        children: [...buildTitlePage(), ...buildAssignmentPage()],
      },
      {
        properties: {
          page: {
            size: { width: PAGE_W, height: PAGE_H },
            margin: {
              top: MARGIN_TOP,
              bottom: MARGIN_BOTTOM,
              left: MARGIN_LEFT,
              right: MARGIN_RIGHT,
            },
            pageNumbers: {
              start: 3,
            },
          },
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    font: FONT_NAME,
                    size: SIZE_TABLE,
                    color: '000000',
                  }),
                ],
              }),
            ],
          }),
        },
        children: mainContent,
      },
    ],
  });
}

async function svgToPngBytes(svgString: string, widthPx: number, heightPx: number): Promise<Uint8Array> {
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
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, widthPx, heightPx);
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
  const [workshopPlanPng, rollerSketchPng] = await Promise.all([
    svgToPngBytes(buildWorkshopPlanSvg(), 1760, 1000),
    svgToPngBytes(buildRollerSketchSvg(), 1680, 960),
  ]);
  const doc = buildT170Document({ workshopPlanPng, rollerSketchPng });
  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'KR_23.02.04_T170_Transmissiya_Anikeev_2026.docx';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
