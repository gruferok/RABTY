export interface ChemRow {
  pos: string;
  name: string;
  unitCount: string;
  mainBrand: string;
  mainGost: string;
  dupBrand: string;
  dupGost: string;
  resBrand: string;
  resGost: string;
  foreignBrand: string;
  foreignGost: string;
  tsmAmount: string;
  changePeriod: string;
  noteLines: string[];
  noteAlign?: 'start' | 'middle';
}

// Химотологическая карта Трактора К-701 — Лист 3 (позиции 1..4)
export const CHEM_ROWS_SHEET_3: ChemRow[] = [
  {
    pos: '1',
    name: 'Система смазки двигателей ЯМЗ',
    unitCount: '1',
    mainBrand: 'И-20А',
    mainGost: 'ГОСТ 20799-88',
    dupBrand: 'И-30А',
    dupGost: 'ГОСТ 20799-88',
    resBrand: 'И-40А',
    resGost: 'ГОСТ 20799-88',
    foreignBrand: 'Shell Morlina S2 BL',
    foreignGost: 'ГОСТ 6743-2',
    tsmAmount: '8',
    changePeriod: '40',
    noteLines: ['Смазывать кистью или маслёнкой по всей', 'длине цепи'],
  },
  {
    pos: '2',
    name: 'Оси вертикального шарнира рамы',
    unitCount: '2',
    mainBrand: 'Литол-24',
    mainGost: 'ГОСТ 21150-87',
    dupBrand: 'Солидол Ж',
    dupGost: 'ГОСТ 1033-79',
    resBrand: 'Циатим-201',
    resGost: 'ГОСТ 1033-79',
    foreignBrand: 'Shell Gadus S2',
    foreignGost: 'ГОСТ 51502-2',
    tsmAmount: '30',
    changePeriod: '100',
    noteLines: ['Смазка через пресс-маслёнки до появления', 'свежей смазки'],
  },
  {
    pos: '3',
    name: 'Пальцы гидроцилиндра гидросистемы управления поворотом',
    unitCount: '2',
    mainBrand: 'Литол-24',
    mainGost: 'ГОСТ 21150-87',
    dupBrand: 'Циатим-201',
    dupGost: 'ГОСТ 1033-79',
    resBrand: 'Солидол Ж',
    resGost: 'ГОСТ 1033-79',
    foreignBrand: 'SKF LGMT 2',
    foreignGost: 'ГОСТ 6743-9',
    tsmAmount: '25',
    changePeriod: '250',
    noteLines: ['Заполнить подшипник на 2/3 объема не', 'допускать перелива'],
  },
  {
    pos: '4',
    name: 'Картера главных передач ведущих мостов',
    unitCount: '2',
    mainBrand: 'Литол-24',
    mainGost: 'ГОСТ 21150-87',
    dupBrand: 'Циатим-201',
    dupGost: 'ГОСТ 1033-79',
    resBrand: 'Солидол Ж',
    resGost: 'ГОСТ 1033-79',
    foreignBrand: 'Mobilgrease XHP 222',
    foreignGost: 'ГОСТ 51502-9',
    tsmAmount: '25',
    changePeriod: '250',
    noteLines: ['Смазка через пресс-масленки'],
  },
];

// Химотологическая карта — Лист 2 (позиции 5..7)
export const CHEM_ROWS_SHEET_2: ChemRow[] = [
  {
    pos: '5',
    name: 'Опора кулаков рабочих тормозов',
    unitCount: '2',
    mainBrand: 'Литол-24',
    mainGost: 'ГОСТ 21150-87',
    dupBrand: 'Циатим-201',
    dupGost: 'ГОСТ 1033-79',
    resBrand: 'Солидол Ж',
    resGost: 'ГОСТ 1033-79',
    foreignBrand: 'Shell Gadus S2',
    foreignGost: 'ГОСТ 6743-2',
    tsmAmount: '20',
    changePeriod: '100',
    noteLines: ['Смазка через пресс-масленки до появления', 'свежей смазки'],
  },
  {
    pos: '6',
    name: 'Картеры промежуточной опоры',
    unitCount: '2',
    mainBrand: 'Литол-24',
    mainGost: 'ГОСТ 21150-87',
    dupBrand: 'Циатим-201',
    dupGost: 'ГОСТ 1033-79',
    resBrand: 'Солидол Ж',
    resGost: 'ГОСТ 1033-79',
    foreignBrand: 'SKF LGMT 2',
    foreignGost: 'ГОСТ 6743-9',
    tsmAmount: '30',
    changePeriod: '250',
    noteLines: ['Заполнять подшипники на 2/3 объема, не', 'допускать перегрева'],
  },
  {
    pos: '7',
    name: 'Гидросистемы навесного устройства и управления поворотом',
    unitCount: '',
    mainBrand: 'Литол-24',
    mainGost: 'ГОСТ 21150-87',
    dupBrand: 'Солидол Ж',
    dupGost: 'ГОСТ 1033-79',
    resBrand: 'Циатим-201',
    resGost: 'ГОСТ 1033-79',
    foreignBrand: 'Shell Gadus S2',
    foreignGost: 'ГОСТ 6743-2',
    tsmAmount: '40',
    changePeriod: '150',
    noteLines: ['Смазывать через пресс-масленки, удаляя', 'излишки смазки'],
    noteAlign: 'start',
  },
];

export interface TractorCallout {
  num: string;
  /** Target point on the tractor in local SVG coords (0..230 x 0..140) */
  targetX: number;
  targetY: number;
  /** Whether leader terminates with a dot (per GOST 2.109) */
  hasDot?: boolean;
  /** Horizontal shelf endpoints [x1, x2] at shelfY */
  shelfStartX: number;
  shelfEndX: number;
  shelfY: number;
  /** Leader attaches at shelfStartX ('left') or shelfEndX ('right') */
  leaderSide: 'left' | 'right';
}

export const TRACTOR_CALLOUTS: TractorCallout[] = [
  { num: '1', targetX: 43.0, targetY: 76.5, hasDot: true, shelfStartX: 34.5, shelfEndX: 43.0, shelfY: 30.5, leaderSide: 'right' },
  { num: '3', targetX: 84.8, targetY: 98.3, hasDot: true, shelfStartX: 52.5, shelfEndX: 60.5, shelfY: 30.5, leaderSide: 'right' },
  { num: '4', targetX: 129.0, targetY: 105.6, hasDot: true, shelfStartX: 147.2, shelfEndX: 155.2, shelfY: 30.5, leaderSide: 'left' },
  { num: '7', targetX: 138.8, targetY: 77.2, hasDot: false, shelfStartX: 162.0, shelfEndX: 168.0, shelfY: 30.5, leaderSide: 'left' },
  { num: '2', targetX: 153.2, targetY: 101.2, hasDot: true, shelfStartX: 169.5, shelfEndX: 176.2, shelfY: 30.5, leaderSide: 'left' },
  { num: '6', targetX: 158.0, targetY: 89.2, hasDot: false, shelfStartX: 179.0, shelfEndX: 186.2, shelfY: 30.5, leaderSide: 'left' },
  { num: '5', targetX: 189.6, targetY: 102.0, hasDot: true, shelfStartX: 194.2, shelfEndX: 201.8, shelfY: 30.5, leaderSide: 'left' },
];
