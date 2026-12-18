import { T170_EQUIPMENT, T170_PROJECT } from './t170Data';

export interface PlanEquipmentBox {
  pos: number;
  x: number; // center X in meters (0..24)
  y: number; // center Y in meters (0..12)
  w: number; // width in meters
  h: number; // height in meters
}

/**
 * Все 28 напольных единиц оборудования участка (поз. 1..17) с учётом фактического количества (qty)
 * и без наложений на стены, проходы и колонны сетки 24 х 12 м.
 */
export const T170_PLAN_BOXES: PlanEquipmentBox[] = [
  // Моечно-разборочная (x = 0.2..4.2, y = 0.2..5.4)
  { pos: 1, x: 2.2, y: 2.0, w: 2.4, h: 1.8 },
  { pos: 2, x: 2.0, y: 3.85, w: 1.6, h: 1.2 },

  // Разборочно-сборочная (x = 4.4..8.2, y = 0.2..5.5)
  { pos: 3, x: 5.4, y: 1.9, w: 1.7, h: 1.1 },
  { pos: 3, x: 7.3, y: 1.9, w: 1.7, h: 1.1 },
  { pos: 3, x: 5.4, y: 3.5, w: 1.7, h: 1.1 },
  { pos: 4, x: 7.3, y: 4.5, w: 1.45, h: 0.9 },

  // Дефектация и комплектование (x = 8.6..11.4, y = 0.2..5.5)
  { pos: 5, x: 9.9, y: 1.8, w: 2.0, h: 1.0 },
  { pos: 5, x: 9.9, y: 3.1, w: 2.0, h: 1.0 },
  { pos: 6, x: 9.9, y: 4.5, w: 1.5, h: 0.9 },

  // Станочно-наплавочная (x = 12.4..18.6, y = 0.2..5.5 — справа от пути кран-балки 11.7..12.3)
  { pos: 7, x: 13.9, y: 1.75, w: 2.55, h: 1.15 },
  { pos: 7, x: 13.9, y: 3.15, w: 2.55, h: 1.15 },
  { pos: 8, x: 13.8, y: 4.65, w: 2.28, h: 1.5 },
  { pos: 9, x: 17.0, y: 2.0, w: 2.5, h: 1.5 },
  { pos: 10, x: 17.0, y: 4.4, w: 1.23, h: 0.9 },

  // Сварочно-наплавочная и ТВЧ (x = 18.8..23.8, y = 0.2..5.4)
  { pos: 11, x: 20.2, y: 2.0, w: 2.0, h: 1.2 },
  { pos: 11, x: 22.5, y: 2.0, w: 2.0, h: 1.2 },
  { pos: 12, x: 21.3, y: 4.1, w: 1.8, h: 1.2 },

  // Склад обменного фонда (x = 0.3..5.2, y = 8.3..11.7)
  { pos: 16, x: 1.5, y: 9.4, w: 2.0, h: 0.8 },
  { pos: 16, x: 3.9, y: 9.4, w: 2.0, h: 0.8 },
  { pos: 16, x: 2.7, y: 10.7, w: 2.0, h: 0.8 },

  // Слесарно-сборочная (x = 5.6..11.2, y = 8.3..11.7)
  { pos: 13, x: 6.9, y: 9.5, w: 2.0, h: 0.8 },
  { pos: 13, x: 9.4, y: 9.5, w: 2.0, h: 0.8 },
  { pos: 13, x: 6.9, y: 10.7, w: 2.0, h: 0.8 },
  { pos: 13, x: 9.4, y: 10.7, w: 2.0, h: 0.8 },

  // Испытательная (x = 12.4..19.3, y = 8.3..11.7 — справа от пути кран-балки 11.7..12.3)
  { pos: 14, x: 13.25, y: 10.1, w: 1.5, h: 1.0 },
  { pos: 15, x: 15.45, y: 10.1, w: 2.3, h: 1.4 },
  { pos: 15, x: 18.05, y: 10.1, w: 2.3, h: 1.4 },

  // Окрасочно-сушильная камера (x = 19.6..23.8, y = 8.2..11.8)
  { pos: 17, x: 21.7, y: 10.2, w: 2.0, h: 1.5 },
];

export interface SpecItemRow {
  pos: string;
  code: string;
  name: string;
  qty: string;
  dims: string;
  note: string;
  zone: string;
}

export const T170_SPEC_ROWS: SpecItemRow[] = T170_EQUIPMENT.map((eq) => {
  const totalKw = Number((eq.powerKw * eq.qty).toFixed(1));
  return {
    pos: String(eq.pos),
    code: eq.model.replace(' (ОМ-5359)', '').replace(' (КИ-13919)', ''),
    name: eq.name
      .replace(' (камерная)', '')
      .replace(' для деталей', '')
      .replace(' с усилием 400 кН', ' 400 кН')
      .replace(' с контрольной плитой и инструментом', '')
      .replace(' высокочастотная', '')
      .replace(' двухместный с тисками', ' двухместный')
      .replace(' и готовых агрегатов', '')
      .replace(' для агрегатов', '')
      .replace(' (Q = 2,0 т)', ' 2 т'),
    qty: String(eq.qty),
    dims: eq.dimsMm.replace('Пролёт ', 'L='),
    note: totalKw > 0 ? `${String(totalKw).replace('.', ',')} кВт` : `${String(eq.totalAreaM2).replace('.', ',')} м²`,
    zone: eq.zone,
  };
});

export type GroupedSpecEntry =
  | { kind: 'group'; title: string }
  | { kind: 'item'; row: SpecItemRow };

const ZONE_GROUP_TITLES: Record<string, string> = {
  'Моечно-разборочная': 'Моечно-разборочное отделение',
  'Разборочно-сборочная': 'Разборочное отделение',
  'Дефектация и комплектование': 'Дефектовочное отделение',
  'Станочно-наплавочная': 'Станочное отделение',
  'Сварочно-наплавочная': 'Сварочно-наплавочное отделение',
  'Сборочная': 'Слесарно-сборочное отделение',
  'Испытательная': 'Испытательное и окрасочное отделение',
  'Склад обменного фонда': 'Склад обменного фонда',
  'Весь пролёт': 'Подъёмно-транспортное оборудование',
};

export const T170_SPEC_GROUPED_ENTRIES: GroupedSpecEntry[] = (() => {
  const result: GroupedSpecEntry[] = [];
  const seenZones = new Set<string>();
  for (const row of T170_SPEC_ROWS) {
    if (!seenZones.has(row.zone)) {
      seenZones.add(row.zone);
      result.push({
        kind: 'group',
        title: ZONE_GROUP_TITLES[row.zone] ?? row.zone,
      });
    }
    result.push({ kind: 'item', row });
  }
  return result;
})();

export const T170_PLAN_ZONE_EXPLICATION: Array<{ num: string; name: string; area: string }> = [
  { num: 'I', name: 'Моечно-разборочное отделение', area: '24,0 м²' },
  { num: 'II', name: 'Разборочно-сборочное отделение', area: '24,0 м²' },
  { num: 'III', name: 'Отделение дефектации и комплектования', area: '18,0 м²' },
  { num: 'IV', name: 'Станочно-наплавочное и сварочное отделение', area: '74,0 м²' },
  { num: 'V', name: 'Склад обменного фонда и слесарно-сборочные посты', area: '48,0 м²' },
  { num: 'VI', name: 'Испытательное и окрасочное отделение', area: '48,0 м²' },
  { num: 'VII', name: 'Центральный транспортный проезд', area: '52,0 м²' },
];

/**
 * Технические требования по ГОСТ 2.316-2008 (для чертежа детали 50-21-147СП).
 */
export const T170_TECH_REQ_LINES: string[] = [
  '1. Материал детали — сталь 45Л ГОСТ 977-88, масса 48,5 кг.',
  '2. Поверхность катания Ø210h11 и внутренние торцы реборд (размер 98+0,87)',
  '   наплавить проволокой Нп-30ХГСА ГОСТ 10543-98 под флюсом АН-348А на УД-209.',
  '3. После чистовой обработки поверхность катания закалить ТВЧ до 45...52 HRC на глубину 2,5...3,5 мм.',
  '4. Биение поверхности катания Ø210h11 относительно оси отверстий Ø130H7 не более 0,15 мм.',
  '5. Посадочные гнезда Ø130H7 расточить и шлифовать; отверстия М12-6H (8 отв.) заварить и перенарезать.',
  '6. Неуказанные предельные отклонения размеров по H14, h14, ±IT14/2 (ГОСТ 30893.1-2002).',
  '7. Шероховатость необрабатываемых поверхностей — Ra 6,3.',
];

export const T170_TEP_ROWS: Array<[string, string]> = [
  ['Годовая программа Nг / трудоёмкость Tг', `${T170_PROJECT.annualProgram} компл. / 35 000 чел.-ч`],
  ['Штат участка / количество оборудования', '24 чел. (Rя=17, Rсп=20) / 29 ед. (263,5 кВт)'],
  ['Площадь участка / оборудования (Kп = 3,8)', '288 м² (24 × 12 м) / 65,18 м²'],
  ['Трудоёмкость восстановления катка Тшт.к', '99,8 мин (маршрут 9 операций)'],
];

export const T170_PLAN_GEOMETRY = {
  scale: 20, // 1 м = 20 мм (М 1:50)
  x: 68,
  y: 66,
  w: 480, // 24 * 20 мм
  h: 240, // 12 * 20 мм
  wallThickM: 0.4,
  partThickM: 0.2,
  topWindows: [
    [1.0, 3.3],
    [6.8, 10.8],
    [13.0, 17.0],
    [19.6, 23.0],
  ] as Array<[number, number]>,
  bottomWindows: [
    [1.2, 4.8],
    [7.2, 10.8],
    [13.2, 16.8],
    [19.2, 22.8],
  ] as Array<[number, number]>,
};

export const T170_SHEET2_SPLIT = {
  // Рамка А1: x=20..836 (816 мм), y=5..589 (584 мм)
  // 4 самостоятельные части 403 × 287 мм с просветом 10 мм (по 5 мм с каждой стороны тонких линий разделения), как на образце КОМПАС-3D
  frameX: 20,
  frameY: 5,
  frameW: 816,
  frameH: 584,
  midX: 428,
  midY: 297,
  gapHalf: 5,
  q1x: 20,
  q1y: 5,
  q2x: 20,
  q2y: 302,
  q3x: 433,
  q3y: 5,
  q4x: 433,
  q4y: 302,
  quadW: 403,
  quadH: 287,
  footerY: 273, // 287 - 14
};

export const T170_ROLLER_GEOMETRY = {
  // Координаты в левой верхней части Q1 (x=20..423, y=5..292; масштаб М 1:1,25 -> k=0.8)
  scaleFactor: 0.8,
  scaleLabel: '1 : 1,25',
  rx: 112, // центр главного вида (ширина 166*0.8=132.8 мм: x=45.6..178.4)
  ry: 118, // ось катка (высота 246*0.8=196.8 мм: y=19.6..216.4)
  sideCx: 319, // центр вида слева (Ø246*0.8=196.8 мм: x=220.6..417.4, y=19.6..216.4)
  sideCy: 118,
  halfW: 83 * 0.8, // 66.4
  halfGroove: 49 * 0.8, // 39.2
  rFlange: 123 * 0.8, // 98.4 (Ø246)
  rTread: 105 * 0.8, // 84.0 (Ø210)
  rCone: 73 * 0.8, // 58.4 (Ø146)
  rBore: 65 * 0.8, // 52.0 (Ø130)
  rInner: 43 * 0.8, // 34.4 (Ø86)
  boreDepth: 46 * 0.8, // 36.8
  chamferLen: 10 * 0.8, // 8.0
  boltRadius: 84 * 0.8, // 67.2 (Ø168 делительная окружность)
  boltDepth: 18 * 0.8, // 14.4
  boltMinorHalf: 5.1 * 0.8, // 4.08
  boltMajorHalf: 6.0 * 0.8, // 4.8
  boltCount: 8,
};

export interface RollerMkRow {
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

export const T170_STAMP_COLS = [12, 12, 18, 12, 28, 38, 22, 21, 18, 18, 18, 108, 78]; // сумма = 403 мм

export const T170_KKS_LAYOUT = {
  w: 403,
  h: 287,
  stampH: 18, // 3 × 6 мм
  hdrH: 22, // y=18..40
  rowsCount: 17,
  rowH: 233 / 17, // 17 строк -> 233 мм (y=40..273)
  bodyH: 233,
  footerH: 14, // y=273..287 мм
  cols: [0, 18, 85, 172, 206, 240, 274, 403],
};

export const T170_MK_LAYOUT = {
  w: 403,
  h: 287,
  topStripH: 18, // Лист 1: Дубл./Взам./Подпись + Изм./Лист/Докум./Подп./Дата
  stampH: 18, // 3 × 6 мм
  hdrH: 21, // А(7) + Б(7) + К/М(7)
  footerH: 14, // y=273..287 мм
  sheet1RowsCount: 20, // строки 01..20 (y=57..273, h=216 -> 10.8 мм)
  sheet2RowsCount: 26, // строки 21..46 (y=39..273, h=234 -> 9.0 мм)
  xMarker: 10,
  xNum: 20,
  xShop: 32,
  xSector: 44,
  xRm: 56,
  xOp: 72,
  xNameEnd: 213,
  normWidths: [14, 14, 14, 14, 14, 18, 16, 16, 22, 23, 25], // сумма = 190 мм
  normLabels: ['СМ', 'ПР', 'Р', 'УТ', 'КР', 'КОИД', 'ЕН', 'ОП', 'Кшт', 'То', 'Тшт'],
  kmWidths: [36, 36, 38, 40, 40], // сумма = 190 мм
  kmLabels: ['ОПП', 'ЕВ', 'ЕН', 'КИ', 'Нрасх'],
};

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

export function buildRollerMkSheets(
  route: ReadonlyArray<{
    opNum: string;
    opName: string;
    equipment: string;
    tooling: string;
    tMainMin: number;
    tPieceCalcMin: number;
  }>,
  designation: string,
): { sheet1: RollerMkRow[]; sheet2: RollerMkRow[] } {
  const all: RollerMkRow[] = [];
  let num = 1;
  const fmt = (n: number) => String(n).padStart(2, '0');

  // Строка 01 — К/М (деталь и материал)
  all.push({
    rowNum: fmt(num++),
    marker: 'М',
    mainText: `${T170_PROJECT.partName} ${T170_PROJECT.partNumber} · ${T170_PROJECT.partMaterial}`,
    equipMeta: ['1', 'кг', '48,5', '0,82', '48,5'],
  });

  route.forEach((op, idx) => {
    const rmNum = String(idx + 1).padStart(2, '0');
    all.push({
      rowNum: fmt(num++),
      marker: 'А',
      shop: '01',
      sector: '02',
      workplace: rmNum,
      opNum: op.opNum,
      mainText: OP_SHORT_NAMES[op.opNum] ?? op.opName,
      docCode: `${designation} / ${op.opNum}`,
    });
    all.push({
      rowNum: fmt(num++),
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
    all.push({
      rowNum: fmt(num++),
      marker: 'О',
      mainText: op.opName,
    });
    all.push({
      rowNum: fmt(num++),
      marker: 'Т',
      mainText: `Оснастка: ${op.tooling}`,
    });
    if (idx < route.length - 1 && num !== 21) {
      all.push({ rowNum: fmt(num++), marker: '', mainText: '' });
    } else if (idx === 3) {
      // На границе 20 -> 21 пустая строка будет строкой 21 на листе 2
      all.push({ rowNum: fmt(num++), marker: '', mainText: '' });
    }
  });

  while (all.length < 46) {
    all.push({ rowNum: fmt(num++), marker: '', mainText: '' });
  }

  return {
    sheet1: all.slice(0, 20),
    sheet2: all.slice(20, 46),
  };
}
