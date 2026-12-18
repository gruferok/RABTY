export const GOST_DIMENSIONS = {
  A1: {
    width: 841,
    height: 594,
    marginLeft: 20,
    marginTop: 5,
    marginRight: 5,
    marginBottom: 5,
  },
  A3: {
    width: 420.5,
    height: 297,
    marginLeft: 20,
    marginTop: 5,
    marginRight: 5,
    marginBottom: 5,
  },
} as const;

export const SHEET_PAPER_BLEED = 5;

// ГОСТ 2.303-68 line thicknesses (mm)
export const GOST_STROKES = {
  /** Основная сплошная толстая S = 0.7 мм */
  thick: 0.7,
  /** Средняя сплошная (контуры оборудования, второстепенные рамки) */
  medium: 0.4,
  /** Внешняя рамка формата (ГОСТ 2.301, тонкая сплошная S/2) */
  outerFrame: 0.35,
  /** Тонкая сплошная S/3..S/2 = 0.25 мм */
  thin: 0.25,
  /** Сверхтонкая для выносных и штриховки */
  hairline: 0.2,
} as const;

// ГОСТ 2.304-81 Тип Б с наклоном 75° (встроен в gost_B_italic.ttf)
// В gost_B_italic.ttf высота прописных букв составляет 1320/2048 = 0.64453125 от CSS font-size (em).
export const GOST_FONT = {
  family: "GOSTTypeB, 'Liberation Sans Narrow', sans-serif",
  slantDeg: 0,
  capRatio: 1320 / 2048,
  defaultScaleX: 0.78,
  /** Средняя ширина пропорционального символа в долях em в откалиброванном gost_B_italic.ttf */
  avgAdvanceEm: 0.45,
  // Стандартный ряд высот шрифтов ГОСТ 2.304-81 (мм): 2.5, 3.5, 5, 7, 10, 14
  sizes: {
    xs: 2.5,
    sm: 3.5,
    md: 5,
    lg: 7,
    xl: 10,
  },
} as const;

export const KOMPAS_WATERMARK = {
  copyright:
    'КОМПАС-3D v23 Учебная версия © 2024 ООО "АСКОН-Системы проектирования", Россия. Все права защищены',
  nonCommercial: 'Не для коммерческого использования',
} as const;

/**
 * Переводит номинальную высоту прописной буквы по ГОСТ (мм) в размер em для gost_B_italic.ttf.
 */
export function getEmFontSize(gostHeightMm: number): number {
  return Number((gostHeightMm / GOST_FONT.capRatio).toFixed(3));
}

/**
 * Оценивает ширину строки с учётом узких/широких символов в gost_B_italic.ttf и поджимает scaleX при наличии maxWidth.
 */
export function computeHorizontalScale(
  text: string,
  gostHeightMm: number,
  maxWidthMm?: number,
  baseScaleX: number = GOST_FONT.defaultScaleX,
): number {
  if (!maxWidthMm || !text) return baseScaleX;
  const emSize = gostHeightMm / GOST_FONT.capRatio;
  let units = 0;
  for (const ch of text) {
    if (ch === ' ' || ch === '.' || ch === ',' || ch === ':' || ch === ';' || ch === '-' || ch === '1') {
      units += 0.25;
    } else if ('ШЩЖМФЮЫшщжмфюыWMW№'.includes(ch)) {
      units += 0.62;
    } else {
      units += GOST_FONT.avgAdvanceEm;
    }
  }
  const estimatedWidth = units * emSize * baseScaleX;
  if (estimatedWidth <= maxWidthMm) return baseScaleX;
  return Number(Math.max(0.38, baseScaleX * (maxWidthMm / estimatedWidth)).toFixed(3));
}

export interface StampMetadata {
  projectCode: string;
  year: string;
  developer: string;
  reviewer: string;
  group: string;
  showSignatures: boolean;
}

export const STAMP_METADATA: StampMetadata = {
  projectCode: '23.02.04.163',
  year: '2026',
  developer: 'Аникеев А.А.',
  reviewer: 'Миняев Г.С.',
  group: 'НМК гр. М-23-2',
  showSignatures: false,
};

export function formatDesignation(
  suffix: 'ПЦ' | 'КЭ' | 'КХ',
  meta: StampMetadata = STAMP_METADATA,
): string {
  return `КП ${meta.projectCode}-${meta.year} ${suffix}`;
}

export function getInnerFrameBounds(format: 'A1' | 'A3', offsetX = 0, offsetY = 0) {
  const dim = GOST_DIMENSIONS[format];
  return {
    x: offsetX + dim.marginLeft,
    y: offsetY + dim.marginTop,
    width: dim.width - dim.marginLeft - dim.marginRight,
    height: dim.height - dim.marginTop - dim.marginBottom,
    right: offsetX + dim.width - dim.marginRight,
    bottom: offsetY + dim.height - dim.marginBottom,
  };
}

export const FORBIDDEN_LEGACY_STRINGS = [
  '2025',
  'Тоноян',
  'М-22-2',
  '1378',
] as const;

export function assertNoLegacyStrings(texts: string[]): string[] {
  const violations: string[] = [];
  for (const t of texts) {
    for (const forbidden of FORBIDDEN_LEGACY_STRINGS) {
      if (t.includes(forbidden)) {
        violations.push(`Found forbidden string "${forbidden}" in "${t}"`);
      }
    }
  }
  return violations;
}
