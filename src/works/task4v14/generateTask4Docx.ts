import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  ImageRun,
  LineRuleType,
  Packer,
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
import { STAMP_METADATA } from '../../drawings/gostConfig';
import {
  TASK4_V14_END_FACES,
  TASK4_V14_GEOM_TOLERANCES,
  TASK4_V14_META,
  TASK4_V14_STEPS,
} from './task4v14Data';

const PAGE_W = 11906;
const PAGE_H = 16838;
const MARGIN_LEFT = 1701; // 30 мм
const MARGIN_RIGHT = 850; // 15 мм
const MARGIN_TOP = 1134; // 20 мм
const MARGIN_BOTTOM = 1134; // 20 мм
const CONTENT_W = PAGE_W - MARGIN_LEFT - MARGIN_RIGHT; // 9355 twips

const FONT_NAME = 'Times New Roman';
const SIZE_BODY = 28; // 14 пт
const SIZE_TABLE = 22; // 11 пт
const INDENT_125 = 709; // 1,25 см

const THIN_BORDER = {
  style: BorderStyle.SINGLE,
  size: 4,
  color: '000000',
};

const CELL_BORDERS = {
  top: THIN_BORDER,
  bottom: THIN_BORDER,
  left: THIN_BORDER,
  right: THIN_BORDER,
};

function run(text: string, opts?: { bold?: boolean; italic?: boolean; size?: number }): TextRun {
  return new TextRun({
    text,
    font: FONT_NAME,
    size: opts?.size ?? SIZE_BODY,
    color: '000000',
    bold: opts?.bold,
    italics: opts?.italic,
  });
}

function bodyPara(
  content: string | TextRun[],
  opts?: {
    indent?: boolean;
    align?: (typeof AlignmentType)[keyof typeof AlignmentType];
    spaceBefore?: number;
    spaceAfter?: number;
  },
): Paragraph {
  const children = typeof content === 'string' ? [run(content)] : content;
  return new Paragraph({
    children,
    alignment: opts?.align ?? AlignmentType.JUSTIFIED,
    indent: opts?.indent === false ? undefined : { firstLine: INDENT_125 },
    spacing: {
      line: 360,
      lineRule: LineRuleType.AUTO,
      before: opts?.spaceBefore ?? 0,
      after: opts?.spaceAfter ?? 60,
    },
    widowControl: true,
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
        margins: { top: 60, bottom: 60, left: 80, right: 80 },
        children: [
          new Paragraph({
            children: [run(h, { bold: true, size: SIZE_TABLE })],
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
            margins: { top: 50, bottom: 50, left: 80, right: 80 },
            children: [
              new Paragraph({
                children: [run(String(val), { size: SIZE_TABLE })],
                alignment: aligns?.[idx] ?? AlignmentType.LEFT,
                spacing: { line: 240, before: 0, after: 0 },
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

export function buildTask4V14Document(drawingPng?: Uint8Array): Document {
  const children: (Paragraph | Table)[] = [
    new Paragraph({
      children: [run('ЗАДАЧА 4 (ВАРИАНТ 14)', { bold: true, size: 32 })],
      alignment: AlignmentType.CENTER,
      spacing: { line: 360, before: 0, after: 120 },
    }),
    new Paragraph({
      children: [
        run(
          `Выполнил: ${STAMP_METADATA.developer}, ${STAMP_METADATA.group} · Проверил: ${STAMP_METADATA.reviewer}`,
          { size: 24 },
        ),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { line: 300, before: 0, after: 200 },
    }),

    bodyPara([
      run('Задание: ', { bold: true }),
      run(
        'Для детали «Вал ступенчатый» (рисунок 6, таблица 4, вариант 14) назначить параметры шероховатости всех поверхностей, назначить нормы отклонений формы и расположения и нанести их на рабочем чертеже детали формата А3.',
      ),
    ]),

    bodyPara([run('Исходные данные (таблица 4, вариант 14):', { bold: true })], {
      indent: false,
      spaceBefore: 120,
      spaceAfter: 60,
    }),
    bodyPara(
      'Диаметры ступеней: d₁ = 40 мм (Ø40m6), d₂ = 45 мм (Ø45f9), d₃ = 50 мм (Ø50k6), d₄ = 55 мм (Ø55h9), d₅ = 70 мм (Ø70p6), d₆ = 75 мм (упорный буртик), на 7-й ступени d₃k6 = Ø50k6, на 8-й ступени по рисунку 6 указано d₄h9 = Ø55h9.',
    ),
    bodyPara(
      'Длины ступеней: l₁ = 90 мм, l₂ = 34 мм, l₃ = 38 мм, l₄ = 60 мм, l₅ = 90 мм, l₆ = 28 мм, l₇ = 40 мм, l₈ = 34 мм. Общая длина вала L = 414 мм.',
    ),

    bodyPara([run('1. Назначаем нормы шероховатости в соответствии с таблицей 20 и ГОСТ 2789-73:', { bold: true })], {
      indent: false,
      spaceBefore: 160,
      spaceAfter: 80,
    }),

    bodyPara(
      '– Для Ø40m6 (интервал св. 18 до 50 мм, квалитет IT6): по таблице 20 рекомендуемое значение Ra ≤ 0,8 мкм (при 60 %) и Ra ≤ 0,4 мкм (при 40 %). Принимаем Ra 0,4 (посадочная шейка под полумуфту со шпонкой).',
    ),
    bodyPara(
      '– Для Ø45f9 (интервал св. 18 до 50 мм, квалитет IT9): по таблице 20 рекомендуемое значение Ra ≤ 3,2 мкм. Для обеспечения герметичности и долговечности работы манжетного уплотнения принимаем Ra 0,8.',
    ),
    bodyPara(
      '– Для мест Ø50k6 (ступени 3 и 7, интервал св. 18 до 50 мм, квалитет IT6): по таблице 20 рекомендуемое значение Ra ≤ 1,6 мкм (100 %) и Ra ≤ 0,8 мкм (60 %). Принимаем Ra 0,8 (посадочные шейки под подшипники качения).',
    ),
    bodyPara(
      '– Для Ø55h9 (ступени 4 и 8, интервал св. 50 до 120 мм, квалитет IT9): по таблице 20 рекомендуемое значение Ra ≤ 6,3 мкм (100 и 60 %), Ra ≤ 3,2 мкм (40 %). Принимаем Ra 2,5.',
    ),
    bodyPara(
      '– Для Ø70p6 (ступень 5, интервал св. 50 до 120 мм, квалитет IT6): по таблице 20 рекомендуемое значение Ra ≤ 0,8 мкм (при 60 %). Принимаем Ra 0,8 (посадка с натягом под зубчатое колесо).',
    ),
    bodyPara(
      '– Для Ø75 (ступень 6 — упорный буртик, несопрягаемая поверхность): принимаем Ra 2,5.',
    ),
    bodyPara(
      '– Торцевые поверхности — упорные буртики (у шеек Ø50k6 и Ø70p6): рекомендуемое Ra ≤ 3,2 мкм, принимаем Ra 2,5.',
    ),
    bodyPara(
      '– Торцевые поверхности — концевые (левый и правый торцы вала): Rz 6,3…12,5 мкм, принимаем Rz 12,5.',
    ),
    bodyPara(
      '– Боковые поверхности шпоночных пазов — принимаем Ra 3,2; неуказанные поверхности (фаски 1,6×45°, дно пазов) — Ra 6,3 (указано в правом верхнем углу чертежа).',
    ),

    new Paragraph({
      children: [run('Таблица 1 — Сводная ведомость шероховатости поверхностей (Вариант 14)', { size: 24 })],
      spacing: { line: 300, before: 140, after: 60 },
    }),
    gostTable(
      ['Ступень', 'Размер', 'Длина, мм', 'Квалитет / интервал', 'Реком. по табл. 20', 'Принято'],
      [
        ...TASK4_V14_STEPS.map((s) => [
          s.step,
          s.dimensionLabel,
          s.lengthMm,
          `${s.itGrade} (${s.sizeInterval})`,
          s.recommendedRa,
          s.assignedRoughness,
        ]),
        ...TASK4_V14_END_FACES.map((ef, i) => [
          `Т${i + 1}`,
          ef.surface,
          '—',
          'Торцы / пазы',
          ef.recommended,
          ef.assigned,
        ]),
      ],
      [750, 1750, 950, 1850, 2655, 1400],
      [
        AlignmentType.CENTER,
        AlignmentType.LEFT,
        AlignmentType.CENTER,
        AlignmentType.LEFT,
        AlignmentType.LEFT,
        AlignmentType.CENTER,
      ],
    ),

    bodyPara([run('2. Назначаем нормы отклонений формы и расположения (таблицы 24, 25, 26):', { bold: true })], {
      indent: false,
      spaceBefore: 180,
      spaceAfter: 80,
    }),
    bodyPara(
      'В качестве измерительных и конструкторских баз принимаем опорные подшипниковые шейки вала Ø50k6: левую шейку (ступень 3) обозначаем базой Б, правую шейку (ступень 7) обозначаем базой Г; общую ось подшипниковых опор — базой БГ.',
    ),
    ...TASK4_V14_GEOM_TOLERANCES.map((gt) =>
      bodyPara([
        run(`– ${gt.targetSurface}: `, { bold: true }),
        run(
          `${gt.toleranceName.toLowerCase()} (${gt.standardTable}, интервал ${gt.sizeInterval} мм, ${gt.accuracyGrade}) — Td = ${gt.toleranceMm} мм${gt.datumRef ? ` относительно общей оси баз ${gt.datumRef}` : ''}. ${gt.rationale}.`,
        ),
      ]),
    ),

    new Paragraph({
      children: [run('Таблица 2 — Назначенные допуски формы и расположения поверхностей', { size: 24 })],
      spacing: { line: 300, before: 140, after: 60 },
    }),
    gostTable(
      ['Поверхность', 'Вид допуска', 'Интервал, мм', 'Степень / таблица', 'Td, мм', 'База'],
      TASK4_V14_GEOM_TOLERANCES.map((g) => [
        g.targetSurface,
        `${g.symbol} ${g.toleranceName}`,
        g.sizeInterval,
        `${g.accuracyGrade}, ${g.standardTable}`,
        g.toleranceMm,
        g.datumRef || '—',
      ]),
      [2200, 1950, 1300, 2205, 900, 800],
      [
        AlignmentType.LEFT,
        AlignmentType.LEFT,
        AlignmentType.CENTER,
        AlignmentType.LEFT,
        AlignmentType.CENTER,
        AlignmentType.CENTER,
      ],
    ),

    bodyPara(
      [
        run('Примечание к рисунку 6 методического пособия: ', { bold: true }),
        run(
          'на схеме вала (рис. 6) 8-я ступень обозначена как d₄h9 (для варианта 14 по таблице 4 это Ø55h9), при том что на типовой схеме эта ступень показана уже 7-й ступени (Ø50k6). На чертеже приведено точное соответствие значениям таблицы 4, а также указаны шпоночные пазы на ступенях 1 и 5 с сечением А–А по ГОСТ 23360-78.',
        ),
      ],
      { spaceBefore: 140 },
    ),

    bodyPara(
      [run('3. Наносим обозначения норм шероховатости, формы и расположения на рабочем чертеже формата А3:', { bold: true })],
      { indent: false, spaceBefore: 140, spaceAfter: 80 },
    ),
  ];

  if (drawingPng) {
    children.push(
      new Paragraph({
        children: [
          new ImageRun({
            type: 'png',
            data: drawingPng,
            transformation: { width: 610, height: 430 },
            altText: {
              name: 'Рабочий чертёж вала А3 (Вариант 14)',
              title: 'Рабочий чертёж вала А3 (Вариант 14)',
              description: 'Вал ступенчатый (Вариант 14)',
            },
          }),
        ],
        alignment: AlignmentType.CENTER,
        spacing: { line: 240, before: 80, after: 60 },
      }),
      new Paragraph({
        children: [run(`Рисунок 1 — Рабочий чертёж детали «${TASK4_V14_META.partName}» (Вариант 14, формат А3, М 1:2)`, { size: 24 })],
        alignment: AlignmentType.CENTER,
        spacing: { line: 280, before: 0, after: 120 },
      }),
    );
  }

  return new Document({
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
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    font: FONT_NAME,
                    size: 24,
                    color: '000000',
                  }),
                ],
              }),
            ],
          }),
        },
        children,
      },
    ],
  });
}

async function svgElementToPngBytes(
  svgElement: SVGSVGElement,
  widthPx: number,
  heightPx: number,
): Promise<Uint8Array | undefined> {
  try {
    if (typeof document !== 'undefined' && 'fonts' in document) {
      await document.fonts.ready;
    }
    const clone = svgElement.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(clone);
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error('SVG rasterize error'));
        image.src = url;
      });
      const canvas = document.createElement('canvas');
      canvas.width = widthPx;
      canvas.height = heightPx;
      const ctx = canvas.getContext('2d');
      if (!ctx) return undefined;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, widthPx, heightPx);
      ctx.drawImage(img, 0, 0, widthPx, heightPx);
      const pngBlob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG export error'))), 'image/png');
      });
      return new Uint8Array(await pngBlob.arrayBuffer());
    } finally {
      URL.revokeObjectURL(url);
    }
  } catch {
    return undefined;
  }
}

export async function downloadTask4V14Docx(svgElement?: SVGSVGElement | null): Promise<void> {
  const drawingPng = svgElement ? await svgElementToPngBytes(svgElement, 1682, 1188) : undefined;
  const doc = buildTask4V14Document(drawingPng);
  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Zadacha_4_Variant_14_Val_Anikeev_2026.docx';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
