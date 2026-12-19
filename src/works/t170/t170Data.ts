export interface T170ProjectParams {
  studentFull: string;
  studentDative: string;
  studentShort: string;
  reviewerShort: string;
  reviewerAssignment: string;
  group: string;
  institution: string;
  ministry: string;
  institutionFull: string;
  institutionTitleCase: string;
  specialtyCode: string;
  specialtyName: string;
  discipline: string;
  disciplineSampleStyle: string;
  workType: string;
  topic: string;
  designation: string;
  planDesignation: string;
  partDesignation: string;
  year: string;
  issueDate: string;
  dueDate: string;
  annualProgram: number; // N_г, компл.
  unitLabor: number; // t_уд, чел.-ч
  totalLabor: number; // T_г = N_г * t_уд, чел.-ч
  partName: string;
  partNumber: string;
  partMaterial: string;
  partMassKg: number;
}

export const T170_PROJECT: T170ProjectParams = {
  studentFull: 'Аникеев Антон Александрович',
  studentDative: 'Аникееву Антону Александровичу',
  studentShort: 'Аникеев А.А.',
  reviewerShort: 'Миняев Г.С.',
  reviewerAssignment: 'Миняев Г.С.',
  group: 'М-23-2',
  institution: 'НМК',
  ministry: 'МИНИСТЕРСТВО ОБРАЗОВАНИЯ ТУЛЬСКОЙ ОБЛАСТИ',
  institutionFull: 'ГПОУ ТО "НОВОМОСКОВСКИЙ МНОГОПРОФИЛЬНЫЙ КОЛЛЕДЖ"',
  institutionTitleCase: 'ГПОУ ТО «Новомосковский многопрофильный колледж»',
  specialtyCode: '23.02.04',
  specialtyName:
    'Техническая эксплуатация подъёмно-транспортных, строительных, дорожных машин и оборудования (по отраслям)',
  discipline:
    'Ремонт подъёмно-транспортных, строительных, дорожных машин в стационарных мастерских и на месте выполнения работ.',
  disciplineSampleStyle:
    'Ремонт подъёмно-транспортных, строительных, дорожных машин в стационарных мастерских и на месте выполнения работ.',
  workType: 'Курсовая работа',
  topic: 'Проект участка по ремонту узлов трансмиссии трактора Т-170',
  designation: 'КР 23.02.04.1370-26',
  planDesignation: 'КР 23.02.04.1370-26 ПЦ',
  partDesignation: 'КР 23.02.04.1370-26 КЗ',
  year: '2026',
  issueDate: '2026 г.',
  dueDate: '2026 г.',
  annualProgram: 500,
  unitLabor: 70,
  totalLabor: 35000,
  partName: 'Опорный каток гусеничного движителя',
  partNumber: '50-21-147СП',
  partMaterial: 'Сталь 45Л ГОСТ 977-88',
  partMassKg: 48.5,
};

export interface TransmissionNodeInfo {
  index: number;
  nodeName: string;
  purposeAndDesign: string;
  typicalDefects: string;
  laborSharePct: number;
  unitLaborHours: number;
}

export const T170_TRANSMISSION_NODES: TransmissionNodeInfo[] = [
  {
    index: 1,
    nodeName: 'Главная муфта сцепления (18-14-126СП)',
    purposeAndDesign:
      'Сухая двухдисковая, постоянно замкнутого типа с гидросервированным механизмом управления и тормозком',
    typicalDefects:
      'Износ и коробление накладок ведомых дисков, задиры нажимного диска, потеря упругости пружин, износ выжимного подшипника и шлицев вала',
    laborSharePct: 16,
    unitLaborHours: 11.2,
  },
  {
    index: 2,
    nodeName: 'Карданная передача и промежуточное соединение',
    purposeAndDesign:
      'Соединительный вал с двумя упругими зубчато-резиновыми (или крестовинными) муфтами между сцеплением и КП',
    typicalDefects:
      'Износ эвольвентных зубьев и резиновых втулок, ослабление болтовых соединений фланцев, радиальное биение вала более 0,4 мм',
    laborSharePct: 6,
    unitLaborHours: 4.2,
  },
  {
    index: 3,
    nodeName: 'Коробка передач (50-12-100СП)',
    purposeAndDesign:
      'Механическая четырёхвальная с шестернями постоянного зацепления (8 передач вперёд и 4 назад) и механизмом переключения',
    typicalDefects:
      'Выкрашивание и излом зубьев шестерён, износ шлицев валов, посадочных гнезд подшипников в картере, износ вилок и фиксаторов переключения',
    laborSharePct: 34,
    unitLaborHours: 23.8,
  },
  {
    index: 4,
    nodeName: 'Задний мост и бортовые фрикционы (50-13-100)',
    purposeAndDesign:
      'Коническая главная передача со спиральным зубом и два многодисковых сухих бортовых фрикциона с ленточными остановочными тормозами',
    typicalDefects:
      'Выкрашивание зубьев конической пары, износ ведущих и ведомых дисков фрикциона, износ фрикционных лент тормозов и барабанов',
    laborSharePct: 24,
    unitLaborHours: 16.8,
  },
  {
    index: 5,
    nodeName: 'Бортовые редукторы (50-19-100)',
    purposeAndDesign:
      'Двухступенчатые цилиндрические прямозубые и шевронные редукторы с разгруженными полуосями и уплотнениями типа «дуокон»',
    typicalDefects:
      'Износ подшипников ступицы, течь масла через торцовые уплотнения, износ зубьев ведомых шестерён, трещины и выкрашивание посадочных гнезд картера',
    laborSharePct: 20,
    unitLaborHours: 14.0,
  },
];

export interface LaborDistributionRow {
  index: number;
  workType: string;
  sharePct: number;
  annualHours: number;
  postName: string;
}

export const T170_LABOR_DISTRIBUTION: LaborDistributionRow[] = [
  {
    index: 1,
    workType: 'Наружная мойка, разборка узлов и мойка деталей',
    sharePct: 14,
    annualHours: 4900,
    postName: 'Отделение мойки и разборки',
  },
  {
    index: 2,
    workType: 'Дефектация, контроль и комплектование деталей',
    sharePct: 10,
    annualHours: 3500,
    postName: 'Пост дефектации и комплектования',
  },
  {
    index: 3,
    workType: 'Восстановление деталей (слесарно-механические, наплавочные, термические работы)',
    sharePct: 34,
    annualHours: 11900,
    postName: 'Станочно-наплавочный участок',
  },
  {
    index: 4,
    workType: 'Узловая и общая сборка агрегатов трансмиссии',
    sharePct: 26,
    annualHours: 9100,
    postName: 'Посты сборки узлов трансмиссии',
  },
  {
    index: 5,
    workType: 'Стендовая обкатка, регулировка и приёмочный контроль',
    sharePct: 16,
    annualHours: 5600,
    postName: 'Испытательное отделение',
  },
];

export interface TimeFundSummary {
  calendarDays: number;
  weekendsAndHolidays: number;
  workingDays: number;
  preHolidayHoursReduced: number;
  shiftHours: number;
  shiftsCount: number;
  nominalWorkerFund: number; // F_н.р
  vacationWorkingDays: number;
  illnessAndLossFactor: number; // eta_п
  effectiveWorkerFund: number; // F_д.р
  nominalEquipmentFund: number; // F_н.о
  equipmentUtilizationFactor: number; // eta_об
  effectiveEquipmentFund: number; // F_д.о
}

export const T170_TIME_FUNDS: TimeFundSummary = {
  calendarDays: 365,
  weekendsAndHolidays: 118,
  workingDays: 247,
  preHolidayHoursReduced: 4,
  shiftHours: 8,
  shiftsCount: 1,
  nominalWorkerFund: 1972, // 247 * 8 - 4
  vacationWorkingDays: 20, // 28 календарных дней
  illnessAndLossFactor: 0.96,
  effectiveWorkerFund: 1740, // ((247 - 20)*8 - 4) * 0.96 = 1739.52 -> 1740 ч
  nominalEquipmentFund: 1972,
  equipmentUtilizationFactor: 0.94,
  effectiveEquipmentFund: 1854, // 1972 * 0.94 = 1853.68 -> 1854 ч
};

export interface StaffRow {
  category: string;
  profession: string;
  grade: string;
  attendanceCount: number;
  payrollCount: number;
}

export const T170_STAFF: StaffRow[] = [
  {
    category: 'Основные производственные рабочие',
    profession: 'Слесарь-ремонтник (разборка, мойка, дефектация, сборка)',
    grade: '3–5',
    attendanceCount: 9,
    payrollCount: 10,
  },
  {
    category: 'Основные производственные рабочие',
    profession: 'Станочник широкого профиля (токарь, фрезеровщик, шлифовщик)',
    grade: '4–5',
    attendanceCount: 3,
    payrollCount: 4,
  },
  {
    category: 'Основные производственные рабочие',
    profession: 'Электрогазосварщик / наплавщик',
    grade: '4–5',
    attendanceCount: 2,
    payrollCount: 2,
  },
  {
    category: 'Основные производственные рабочие',
    profession: 'Слесарь-испытатель (обкатка и регулировка узлов трансмиссии)',
    grade: '5',
    attendanceCount: 2,
    payrollCount: 2,
  },
  {
    category: 'Основные производственные рабочие',
    profession: 'Контролёр-дефектовщик / комплектовщик',
    grade: '4',
    attendanceCount: 1,
    payrollCount: 2,
  },
  {
    category: 'Вспомогательные рабочие',
    profession: 'Стропальщик-транспортировщик / наладчик оборудования',
    grade: '3–4',
    attendanceCount: 2,
    payrollCount: 2,
  },
  {
    category: 'ИТР и служащие',
    profession: 'Мастер участка, технолог-нормировщик',
    grade: '—',
    attendanceCount: 2,
    payrollCount: 2,
  },
];

export interface EquipmentItem {
  pos: number;
  name: string;
  model: string;
  qty: number;
  dimsMm: string;
  unitAreaM2: number;
  totalAreaM2: number;
  powerKw: number;
  zone: string;
  /** Plan placement in meters on 24m x 12m grid */
  planX: number;
  planY: number;
  planW: number;
  planH: number;
}

export const T170_EQUIPMENT: EquipmentItem[] = [
  {
    pos: 1,
    name: 'Установка для наружной мойки агрегатов (камерная)',
    model: 'АМ-275 (ОМ-5359)',
    qty: 1,
    dimsMm: '2400×1800',
    unitAreaM2: 4.32,
    totalAreaM2: 4.32,
    powerKw: 18.0,
    zone: 'Моечно-разборочная',
    planX: 2.3,
    planY: 2.0,
    planW: 2.4,
    planH: 1.8,
  },
  {
    pos: 2,
    name: 'Моечная машина погружного типа для деталей',
    model: 'ОМ-1410М',
    qty: 1,
    dimsMm: '1600×1200',
    unitAreaM2: 1.92,
    totalAreaM2: 1.92,
    powerKw: 12.0,
    zone: 'Моечно-разборочная',
    planX: 2.1,
    planY: 4.3,
    planW: 1.6,
    planH: 1.2,
  },
  {
    pos: 3,
    name: 'Стенд поворотный для разборки и сборки КП и БР Т-170',
    model: 'ОР-9641',
    qty: 3,
    dimsMm: '1800×1100',
    unitAreaM2: 1.98,
    totalAreaM2: 5.94,
    powerKw: 1.5,
    zone: 'Разборочно-сборочная',
    planX: 6.2,
    planY: 2.0,
    planW: 1.8,
    planH: 1.1,
  },
  {
    pos: 4,
    name: 'Пресс гидравлический с усилием 400 кН',
    model: 'П-6326',
    qty: 1,
    dimsMm: '1450×900',
    unitAreaM2: 1.31,
    totalAreaM2: 1.31,
    powerKw: 5.5,
    zone: 'Разборочно-сборочная',
    planX: 5.6,
    planY: 4.2,
    planW: 1.45,
    planH: 0.9,
  },
  {
    pos: 5,
    name: 'Стол дефектации с контрольной плитой и инструментом',
    model: 'ОР-13507',
    qty: 2,
    dimsMm: '2000×1000',
    unitAreaM2: 2.0,
    totalAreaM2: 4.0,
    powerKw: 0.5,
    zone: 'Дефектация и комплектование',
    planX: 9.2,
    planY: 2.0,
    planW: 2.0,
    planH: 1.0,
  },
  {
    pos: 6,
    name: 'Дефектоскоп магнитопорошковый стационарный',
    model: 'МД-12ПЭ',
    qty: 1,
    dimsMm: '1500×900',
    unitAreaM2: 1.35,
    totalAreaM2: 1.35,
    powerKw: 4.0,
    zone: 'Дефектация и комплектование',
    planX: 9.2,
    planY: 3.8,
    planW: 1.5,
    planH: 0.9,
  },
  {
    pos: 7,
    name: 'Токарно-винторезный станок',
    model: '16К20',
    qty: 2,
    dimsMm: '2795×1190',
    unitAreaM2: 3.33,
    totalAreaM2: 6.66,
    powerKw: 11.0,
    zone: 'Станочно-наплавочная',
    planX: 13.6,
    planY: 1.9,
    planW: 2.8,
    planH: 1.2,
  },
  {
    pos: 8,
    name: 'Вертикально-фрезерный станок',
    model: '6Р12',
    qty: 1,
    dimsMm: '2280×1950',
    unitAreaM2: 4.45,
    totalAreaM2: 4.45,
    powerKw: 7.5,
    zone: 'Станочно-наплавочная',
    planX: 13.6,
    planY: 4.1,
    planW: 2.28,
    planH: 1.95,
  },
  {
    pos: 9,
    name: 'Круглошлифовальный станок',
    model: '3У131',
    qty: 1,
    dimsMm: '2620×1560',
    unitAreaM2: 4.09,
    totalAreaM2: 4.09,
    powerKw: 9.0,
    zone: 'Станочно-наплавочная',
    planX: 17.0,
    planY: 2.0,
    planW: 2.62,
    planH: 1.56,
  },
  {
    pos: 10,
    name: 'Вертикально-сверлильный станок',
    model: '2Н135',
    qty: 1,
    dimsMm: '1225×895',
    unitAreaM2: 1.1,
    totalAreaM2: 1.1,
    powerKw: 4.0,
    zone: 'Станочно-наплавочная',
    planX: 16.9,
    planY: 4.2,
    planW: 1.23,
    planH: 0.9,
  },
  {
    pos: 11,
    name: 'Установка автоматической наплавки под слоем флюса',
    model: 'УД-209 / А-1416',
    qty: 2,
    dimsMm: '2100×1300',
    unitAreaM2: 2.73,
    totalAreaM2: 5.46,
    powerKw: 22.0,
    zone: 'Сварочно-наплавочная',
    planX: 20.6,
    planY: 2.0,
    planW: 2.1,
    planH: 1.3,
  },
  {
    pos: 12,
    name: 'Установка закалки ТВЧ высокочастотная',
    model: 'ВЧГ-60/0.44',
    qty: 1,
    dimsMm: '1800×1200',
    unitAreaM2: 2.16,
    totalAreaM2: 2.16,
    powerKw: 60.0,
    zone: 'Сварочно-наплавочная',
    planX: 20.6,
    planY: 4.2,
    planW: 1.8,
    planH: 1.2,
  },
  {
    pos: 13,
    name: 'Верстак слесарно-сборочный двухместный с тисками',
    model: 'ОР-9514',
    qty: 4,
    dimsMm: '2000×800',
    unitAreaM2: 1.6,
    totalAreaM2: 6.4,
    powerKw: 0,
    zone: 'Сборочная',
    planX: 7.4,
    planY: 9.2,
    planW: 2.0,
    planH: 0.8,
  },
  {
    pos: 14,
    name: 'Стенд регулировки главных муфт сцепления',
    model: 'КИ-4810',
    qty: 1,
    dimsMm: '1500×1000',
    unitAreaM2: 1.5,
    totalAreaM2: 1.5,
    powerKw: 1.5,
    zone: 'Испытательная',
    planX: 13.6,
    planY: 9.3,
    planW: 1.5,
    planH: 1.0,
  },
  {
    pos: 15,
    name: 'Стенд обкатки и испытания КП и бортовых редукторов',
    model: 'КИ-5278 (КИ-13919)',
    qty: 2,
    dimsMm: '2400×1400',
    unitAreaM2: 3.36,
    totalAreaM2: 6.72,
    powerKw: 30.0,
    zone: 'Испытательная',
    planX: 16.9,
    planY: 9.4,
    planW: 2.4,
    planH: 1.4,
  },
  {
    pos: 16,
    name: 'Стеллаж для обменного фонда и готовых агрегатов',
    model: 'СТ-400',
    qty: 3,
    dimsMm: '2000×800',
    unitAreaM2: 1.6,
    totalAreaM2: 4.8,
    powerKw: 0,
    zone: 'Склад обменного фонда',
    planX: 2.4,
    planY: 9.4,
    planW: 2.0,
    planH: 0.8,
  },
  {
    pos: 17,
    name: 'Камера окрасочно-сушильная для агрегатов',
    model: 'КО-1600',
    qty: 1,
    dimsMm: '2000×1500',
    unitAreaM2: 3.0,
    totalAreaM2: 3.0,
    powerKw: 6.0,
    zone: 'Испытательная',
    planX: 21.2,
    planY: 9.3,
    planW: 2.0,
    planH: 1.5,
  },
  {
    pos: 18,
    name: 'Кран-балка электрическая подвесная (Q = 2,0 т)',
    model: 'ТЭ-200',
    qty: 1,
    dimsMm: 'Пролёт 11000',
    unitAreaM2: 0,
    totalAreaM2: 0,
    powerKw: 4.5,
    zone: 'Весь пролёт',
    planX: 12.0,
    planY: 6.0,
    planW: 0,
    planH: 0,
  },
];

export const T170_TOTAL_EQUIPMENT_AREA = Number(
  T170_EQUIPMENT.reduce((sum, item) => sum + item.totalAreaM2, 0).toFixed(2),
); // 65.18 м² -> check: let's verify exact sum!

export interface RollerDefectRow {
  defectNum: number;
  defectDesc: string;
  nominalDim: string;
  permissibleDim: string;
  limitDim: string;
  byDrawing: string;
  newDim: string;
  usedPermissible: string;
  controlMethod: string;
  restorationMethod: string;
}

export const ROLLER_DEFECTS: RollerDefectRow[] = [
  {
    defectNum: 1,
    defectDesc: 'Износ цилиндрической поверхности катания (обода) по диаметру',
    nominalDim: 'Ø 210 (-0,72)',
    permissibleDim: 'Ø 202,0',
    limitDim: 'Ø 198,0',
    byDrawing: '210',
    newDim: '210',
    usedPermissible: '202',
    controlMethod: 'Штангенциркуль ШЦ-II-250-0,05 ГОСТ 166-89',
    restorationMethod:
      'Предварительная проточка до Ø203 мм, автоматическая наплавка под слоем флюса АН-348А проволокой Нп-30ХГСА, токарная обработка в Ø210h11, закалка ТВЧ до 45…52 HRC',
  },
  {
    defectNum: 2,
    defectDesc: 'Износ внутренних торцов реборд (ширина ручья между буртами)',
    nominalDim: '98 (+0,87)',
    permissibleDim: '102,0',
    limitDim: '105,0',
    byDrawing: '98',
    newDim: '98',
    usedPermissible: '102',
    controlMethod: 'Штангенциркуль ШЦ-II-250-0,05, шаблон',
    restorationMethod:
      'Автоматическая наплавка боковых поверхностей реборд под флюсом АН-348А с последующим подрезанием торцов на токарном станке до размера 98 (+0,87) мм',
  },
  {
    defectNum: 3,
    defectDesc: 'Износ посадочных отверстий ступицы под наружные кольца подшипников (с обеих сторон)',
    nominalDim: 'Ø 130 (+0,040)',
    permissibleDim: 'Ø 130,08',
    limitDim: 'Ø 130,15',
    byDrawing: '130',
    newDim: '130',
    usedPermissible: '130,08',
    controlMethod: 'Нутромер индикаторный НИ 100-160 ГОСТ 868-82',
    restorationMethod:
      'Растачивание, электродуговая наплавка (или осталивание) и последующее растачивание и внутреннее шлифование под номинальный размер Ø130H7',
  },
  {
    defectNum: 4,
    defectDesc: 'Износ или срыв резьбы в крепёжных отверстиях М12 (8 отв.) крышки уплотнения',
    nominalDim: 'М12-6H',
    permissibleDim: 'Не более 1 срыва нитки',
    limitDim: 'Более 2 ниток или выкрашивание',
    byDrawing: 'М12-6H',
    newDim: 'М12-6H',
    usedPermissible: 'до 1 нитки',
    controlMethod: 'Резьбовой калибр-пробка М12-6H, визуально',
    restorationMethod:
      'Заварка изношенных отверстий электродами УОНИ-13/55, сверление Ø10,2 мм и нарезание новой резьбы М12-6H на вертикально-сверлильном станке',
  },
  {
    defectNum: 5,
    defectDesc: 'Забоины и коррозия базовой конической фаски под торцовое уплотнение',
    nominalDim: 'Ø 146×15°',
    permissibleDim: 'Мелкие риски глубиной ≤ 0,1 мм',
    limitDim: 'Забоины глубиной > 0,2 мм',
    byDrawing: 'Ø146×15°',
    newDim: 'Ø146×15°',
    usedPermissible: 'риски ≤0,1',
    controlMethod: 'Визуальный осмотр с лупой ЛП-4×, угломер',
    restorationMethod: 'Зачистка и проточка уплотнительной фаски с выдержкой шероховатости Ra 1,6 мкм',
  },
];

export interface RouteOperationRow {
  opNum: string;
  opName: string;
  equipment: string;
  tooling: string;
  tMainMin: number;
  tPieceCalcMin: number;
}

export const ROLLER_ROUTE: RouteOperationRow[] = [
  {
    opNum: '005',
    opName: 'Очистная (удаление грязи, смазки, ржавчины)',
    equipment: 'Моечная машина ОМ-1410М',
    tooling: 'Корзина-контейнер, раствор «Лабомид-203» (t = 75–85 °C)',
    tMainMin: 6.0,
    tPieceCalcMin: 8.5,
  },
  {
    opNum: '010',
    opName: 'Дефектовочная (обмер и магнитный контроль трещин)',
    equipment: 'Стол дефектации ОР-13507, дефектоскоп МД-12ПЭ',
    tooling: 'ШЦ-II-250, нутромер НИ 100-160, калибр М12-6H',
    tMainMin: 4.5,
    tPieceCalcMin: 7.2,
  },
  {
    opNum: '015',
    opName: 'Токарная предварительная (удаление наклёпа обода до Ø203 мм, выравнивание реборд)',
    equipment: 'Токарно-винторезный станок 16К20',
    tooling: 'Трёхкулачковый патрон Ø250 мм, проходной резец Т15К6',
    tMainMin: 5.4,
    tPieceCalcMin: 8.6,
  },
  {
    opNum: '020',
    opName: 'Автоматическая наплавка обода и внутренних реборд под флюсом',
    equipment: 'Установка наплавочная УД-209 с источником ВДУ-506',
    tooling: 'Вращатель, проволока Нп-30ХГСА Ø2,0 мм, флюс АН-348А',
    tMainMin: 22.0,
    tPieceCalcMin: 28.2,
  },
  {
    opNum: '025',
    opName: 'Токарная чистовая (обточка обода до Ø210h11, подрезка реборд 98 (+0,87))',
    equipment: 'Токарно-винторезный станок 16К20',
    tooling: 'Оправка разжимная, проходной и подрезной резцы Т15К6',
    tMainMin: 7.8,
    tPieceCalcMin: 11.9,
  },
  {
    opNum: '030',
    opName: 'Термическая (закалка ТВЧ поверхности катания до 45…52 HRC)',
    equipment: 'Установка закалочная ВЧГ-60/0.44 со спрейером',
    tooling: 'Индуктор кольцевой с водяным охлаждением',
    tMainMin: 3.2,
    tPieceCalcMin: 5.5,
  },
  {
    opNum: '035',
    opName: 'Наплавка, расточка и шлифование посадочных гнезд Ø130H7 под подшипники',
    equipment: 'Установка УД-209, станок 16К20, станок 3У131',
    tooling: 'Расточной резец ВК8, шлифовальный круг 24А 40 СМ1 К',
    tMainMin: 11.4,
    tPieceCalcMin: 16.8,
  },
  {
    opNum: '040',
    opName: 'Восстановление крепёжных резьбовых отверстий М12',
    equipment: 'Пост ручной сварки, сверлильный станок 2Н135',
    tooling: 'Электроды УОНИ-13/55, сверло Ø10,2 мм, метчик М12',
    tMainMin: 4.8,
    tPieceCalcMin: 7.5,
  },
  {
    opNum: '045',
    opName: 'Контрольная ОТК (проверка размеров, твёрдости, биения)',
    equipment: 'Контрольный стол ОТК',
    tooling: 'Твердомер ТК-2М, индикатор ИЧ-10, нутромер, калибры',
    tMainMin: 3.5,
    tPieceCalcMin: 5.6,
  },
];

export const T170_REFERENCES: string[] = [
  'ГОСТ 7.32-2017. Система стандартов по информации, библиотечному и издательскому делу. Отчёт о научно-исследовательской работе. Структура и правила оформления. — Введ. 2018-07-01. — Москва : Стандартинформ, 2017. — 28 с.',
  'ГОСТ 2.105-2019. Единая система конструкторской документации. Общие требования к текстовым документам. — Введ. 2020-02-01. — Москва : Стандартинформ, 2019. — 36 с.',
  'ГОСТ 2.104-2006. Единая система конструкторской документации. Основные надписи. — Введ. 2006-09-01. — Москва : Стандартинформ, 2006. — 14 с.',
  'ГОСТ Р 7.0.100-2018. Библиографическая запись. Библиографическое описание. Общие требования и правила составления. — Введ. 2019-07-01. — Москва : Стандартинформ, 2018. — 124 с.',
  'ГОСТ 977-88. Отливки стальные. Общие технические условия. — Введ. 1990-01-01. — Москва : Изд-во стандартов, 2004. — 48 с.',
  'Карагодин, В. И. Ремонт автомобилей и двигателей : учебник для студ. учреждений сред. проф. образования / В. И. Карагодин, Н. Н. Митрохин. — 11-е изд., стер. — Москва : Академия, 2020. — 496 с. — ISBN 978-5-4468-8621-0.',
  'Комаров, В. А. Технология и организация ремонта подъёмно-транспортных, строительных, дорожных машин и оборудования : учебник / В. А. Комаров, А. В. Стребков. — Москва : ИНФРА-М, 2021. — 384 с.',
  'Бабусенко, С. М. Проектирование ремонтных предприятий : учебник / С. М. Бабусенко. — 3-е изд., перераб. и доп. — Москва : Колос, 2018. — 320 с.',
  'Тракторы Т-170 и их модификации. Руководство по текущему и капитальному ремонту / ЧТЗ-УРАЛТРАК. — Челябинск : Изд-во ЧТЗ, 2017. — 312 с.',
  'Справочник технолога-машиностроителя : в 2 т. Т. 2 / под ред. А. М. Дальского, А. Г. Косиловой, Р. К. Мещерякова, А. Г. Суслова. — 5-е изд., перераб. и доп. — Москва : Машиностроение, 2003. — 944 с.',
  'ГОСТ 12.3.002-2014. Система стандартов безопасности труда. Процессы производственные. Общие требования безопасности. — Москва : Стандартинформ, 2015. — 12 с.',
  'ГОСТ 12.1.005-88. Система стандартов безопасности труда. Общие санитарно-гигиенические требования к воздуху рабочей зоны. — Москва : Стандартинформ, 2008. — 49 с.',
];
