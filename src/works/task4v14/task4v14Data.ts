export interface ShaftStepSpec {
  step: number;
  symbol: string;
  diameterMm: number;
  fit: string;
  dimensionLabel: string;
  lengthSymbol: string;
  lengthMm: number;
  purpose: string;
  itGrade: string;
  sizeInterval: string;
  recommendedRa: string;
  assignedRoughness: string;
  datumLabel?: 'Б' | 'Г';
  hasKeyway?: boolean;
  keywayWidthMm?: number;
  keywayLengthMm?: number;
}

export interface GeometricToleranceSpec {
  id: string;
  targetSurface: string;
  symbol: '◎' | '⌭' | '⊥';
  toleranceName: string;
  sizeInterval: string;
  accuracyGrade: string;
  toleranceMm: string;
  datumRef: string;
  standardTable: string;
  rationale: string;
}

export const TASK4_V14_META = {
  taskTitle: 'Задача 4',
  variant: 14,
  partName: 'Вал ступенчатый',
  designation: 'З4 23.02.04.014-2026',
  material: 'Сталь 45 ГОСТ 1050-2013',
  format: 'А3' as const,
  scale: '1:2',
  totalLengthMm: 414,
  defaultRoughness: 'Ra 6,3',
  chamferText: '1,6×45°',
};

export const TASK4_V14_STEPS: ShaftStepSpec[] = [
  {
    step: 1,
    symbol: 'd₁ m6',
    diameterMm: 40,
    fit: 'm6',
    dimensionLabel: 'Ø40m6',
    lengthSymbol: 'l₁',
    lengthMm: 90,
    purpose: 'Посадочная шейка под полумуфту / шкив (со шпонкой)',
    itGrade: 'IT6',
    sizeInterval: 'Св. 18 до 50',
    recommendedRa: 'Ra ≤ 0,8 мкм (при 60 %); Ra ≤ 0,4 мкм (при 40 %)',
    assignedRoughness: 'Ra 0,4',
    hasKeyway: true,
    keywayWidthMm: 12,
    keywayLengthMm: 70,
  },
  {
    step: 2,
    symbol: 'd₂ f9',
    diameterMm: 45,
    fit: 'f9',
    dimensionLabel: 'Ø45f9',
    lengthSymbol: 'l₂',
    lengthMm: 34,
    purpose: 'Шейка под крышку / манжетное уплотнение',
    itGrade: 'IT9',
    sizeInterval: 'Св. 18 до 50',
    recommendedRa: 'Ra ≤ 3,2 мкм (при 60 % и 40 %)',
    assignedRoughness: 'Ra 0,8',
  },
  {
    step: 3,
    symbol: 'd₃ k6',
    diameterMm: 50,
    fit: 'k6',
    dimensionLabel: 'Ø50k6',
    lengthSymbol: 'l₃',
    lengthMm: 38,
    purpose: 'Левая опорная шейка под подшипник качения (База Б)',
    itGrade: 'IT6',
    sizeInterval: 'Св. 18 до 50',
    recommendedRa: 'Ra ≤ 1,6 мкм (при 100 %); Ra ≤ 0,8 мкм (при 60 %)',
    assignedRoughness: 'Ra 0,8',
    datumLabel: 'Б',
  },
  {
    step: 4,
    symbol: 'd₄ h9',
    diameterMm: 55,
    fit: 'h9',
    dimensionLabel: 'Ø55h9',
    lengthSymbol: 'l₄',
    lengthMm: 60,
    purpose: 'Промежуточная шейка (под дистанционную втулку)',
    itGrade: 'IT9',
    sizeInterval: 'Св. 50 до 120',
    recommendedRa: 'Ra ≤ 6,3 мкм (при 100 и 60 %); Ra ≤ 3,2 мкм (при 40 %)',
    assignedRoughness: 'Ra 2,5',
  },
  {
    step: 5,
    symbol: 'd₅ p6',
    diameterMm: 70,
    fit: 'p6',
    dimensionLabel: 'Ø70p6',
    lengthSymbol: 'l₅',
    lengthMm: 90,
    purpose: 'Посадочная шейка под зубчатое колесо (со шпонкой)',
    itGrade: 'IT6',
    sizeInterval: 'Св. 50 до 120',
    recommendedRa: 'Ra ≤ 0,8 мкм (при 60 %)',
    assignedRoughness: 'Ra 0,8',
    hasKeyway: true,
    keywayWidthMm: 20,
    keywayLengthMm: 70,
  },
  {
    step: 6,
    symbol: 'd₆',
    diameterMm: 75,
    fit: '',
    dimensionLabel: 'Ø75',
    lengthSymbol: 'l₆',
    lengthMm: 28,
    purpose: 'Упорный буртик вала (несопрягаемая цилиндрическая поверхность)',
    itGrade: 'IT12–IT14',
    sizeInterval: 'Св. 50 до 120',
    recommendedRa: 'Ra ≤ 12,5 мкм',
    assignedRoughness: 'Ra 2,5',
  },
  {
    step: 7,
    symbol: 'd₃ k6',
    diameterMm: 50,
    fit: 'k6',
    dimensionLabel: 'Ø50k6',
    lengthSymbol: 'l₇',
    lengthMm: 40,
    purpose: 'Правая опорная шейка под подшипник качения (База Г)',
    itGrade: 'IT6',
    sizeInterval: 'Св. 18 до 50',
    recommendedRa: 'Ra ≤ 1,6 мкм (при 100 %); Ra ≤ 0,8 мкм (при 60 %)',
    assignedRoughness: 'Ra 0,8',
    datumLabel: 'Г',
  },
  {
    step: 8,
    symbol: 'd₄ h9',
    diameterMm: 55,
    fit: 'h9',
    dimensionLabel: 'Ø55h9',
    lengthSymbol: 'l₈',
    lengthMm: 34,
    purpose: 'Концевая шейка вала (по рисунку 6 и таблице 4)',
    itGrade: 'IT9',
    sizeInterval: 'Св. 50 до 120',
    recommendedRa: 'Ra ≤ 6,3 мкм (при 100 и 60 %); Ra ≤ 3,2 мкм (при 40 %)',
    assignedRoughness: 'Ra 2,5',
  },
];

export const TASK4_V14_END_FACES = [
  {
    surface: 'Торцевые поверхности — упорные буртики (у шеек Ø50k6 и Ø70p6)',
    recommended: 'Ra ≤ 3,2 мкм',
    assigned: 'Ra 2,5',
  },
  {
    surface: 'Концевые торцы вала (левый у Ø40m6 и правый у Ø55h9)',
    recommended: 'Rz 6,3…12,5 мкм',
    assigned: 'Rz 12,5',
  },
  {
    surface: 'Боковые поверхности шпоночных пазов (посадка под шпонку)',
    recommended: 'Ra ≤ 3,2 мкм',
    assigned: 'Ra 3,2',
  },
  {
    surface: 'Неуказанные поверхности (фаски, дно шпоночных пазов)',
    recommended: 'Ra ≤ 6,3 мкм',
    assigned: 'Ra 6,3 (в правом верхнем углу)',
  },
];

export const TASK4_V14_GEOM_TOLERANCES: GeometricToleranceSpec[] = [
  {
    id: 'coax-d1',
    targetSurface: 'Шейка Ø40m6 (ступень 1)',
    symbol: '◎',
    toleranceName: 'Допуск соосности',
    sizeInterval: 'Св. 25 до 40',
    accuracyGrade: '6-я степень',
    toleranceMm: '0,016',
    datumRef: 'БГ',
    standardTable: 'Таблица 26 (ГОСТ 24643-81)',
    rationale: 'Обеспечивает правильную центровку полумуфты/шкива относительно оси опор подшипников БГ',
  },
  {
    id: 'coax-d5',
    targetSurface: 'Шейка Ø70p6 (ступень 5)',
    symbol: '◎',
    toleranceName: 'Допуск соосности',
    sizeInterval: 'Св. 63 до 100',
    accuracyGrade: '6-я степень',
    toleranceMm: '0,025',
    datumRef: 'БГ',
    standardTable: 'Таблица 26 (ГОСТ 24643-81)',
    rationale: 'Ограничивает радиальное биение зубчатого колеса относительно общей базовой оси БГ',
  },
  {
    id: 'cyl-d3-left',
    targetSurface: 'Места Ø50k6 (ступени 3 и 7)',
    symbol: '⌭',
    toleranceName: 'Допуск цилиндричности',
    sizeInterval: 'Св. 40 до 63',
    accuracyGrade: '6-я степень',
    toleranceMm: '0,006',
    datumRef: '',
    standardTable: 'Таблица 24 (ГОСТ 24643-81)',
    rationale: 'Контроль конусообразности и овальности посадочных поверхностей под подшипники качения',
  },
  {
    id: 'perp-left',
    targetSurface: 'Торцевая поверхность упорного буртика у Ø50k6 (слева, d₄=55)',
    symbol: '⊥',
    toleranceName: 'Допуск перпендикулярности',
    sizeInterval: 'Св. 40 до 63',
    accuracyGrade: '4-я степень',
    toleranceMm: '0,004',
    datumRef: 'БГ',
    standardTable: 'Таблица 25 (ГОСТ 24643-81)',
    rationale: 'Исключает перекос внутреннего кольца левого подшипника при затяжке',
  },
  {
    id: 'perp-right',
    targetSurface: 'Торцевая поверхность упорного буртика Ø75 (справа у Ø50k6)',
    symbol: '⊥',
    toleranceName: 'Допуск перпендикулярности',
    sizeInterval: 'Св. 63 до 100',
    accuracyGrade: '4-я степень',
    toleranceMm: '0,005',
    datumRef: 'БГ',
    standardTable: 'Таблица 25 (ГОСТ 24643-81)',
    rationale: 'Исключает перекос внутреннего кольца правого подшипника и ступицы колеса',
  },
];

export const TASK4_V14_TECH_REQUIREMENTS = [
  '1. Неуказанные предельные отклонения размеров: валов — h14, отверстий — H14, остальных — ±IT14/2.',
  '2. Неуказанные фаски — 1,6×45°.',
  '3. Шейки под подшипники Ø50k6 закалить ТВЧ до твёрдости 45…50 HRC.',
  '4. Шпоночные пазы выполнить по ГОСТ 23360-78.',
  '5. Примечание по заданию (рис. 6): для 8-й ступени указан размер d₄h9 (Ø55h9 по табл. 4).',
];
