import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GOST_DIMENSIONS,
  GOST_FONT,
  GOST_STROKES,
  KOMPAS_WATERMARK,
  STAMP_METADATA,
  formatDesignation,
  getInnerFrameBounds,
  assertNoLegacyStrings,
  getEmFontSize,
  computeHorizontalScale,
} from './gostConfig';
import { WORKSHOP_SPEC_ROWS, WORKSHOP_EQUIPMENT } from './sheet1Data';
import { CHEM_ROWS_SHEET_2, CHEM_ROWS_SHEET_3, TRACTOR_CALLOUTS } from './sheet2Data';

test('A1 and A3 GOST sheet dimensions and inner margins match GOST 2.301', () => {
  assert.equal(GOST_DIMENSIONS.A1.width, 841);
  assert.equal(GOST_DIMENSIONS.A1.height, 594);

  const a1Inner = getInnerFrameBounds('A1');
  assert.equal(a1Inner.x, 20);
  assert.equal(a1Inner.y, 5);
  assert.equal(a1Inner.width, 816);
  assert.equal(a1Inner.height, 584);

  const a3Inner = getInnerFrameBounds('A3', 420.5, 297);
  assert.equal(a3Inner.x, 440.5);
  assert.equal(a3Inner.y, 302);
  assert.equal(a3Inner.width, 395.5);
  assert.equal(a3Inner.height, 287);
});

test('GOST 2.303-68 line thickness ratios are compliant', () => {
  assert.ok(GOST_STROKES.thick >= 0.5 && GOST_STROKES.thick <= 1.4);
  assert.ok(GOST_STROKES.thin <= GOST_STROKES.thick / 2);
  assert.ok(GOST_STROKES.hairline < GOST_STROKES.thin);
});

test('GOST 2.304-81 font calibration produces exact physical cap height and constrains overflow', () => {
  const emFor3_5 = getEmFontSize(3.5);
  assert.ok(Math.abs(emFor3_5 * GOST_FONT.capRatio - 3.5) < 0.01);

  const shortScale = computeHorizontalScale('План цеха', 9.2, 64);
  assert.equal(shortScale, GOST_FONT.defaultScaleX);

  const longScale = computeHorizontalScale(
    'Прибор для диагностирования поршн. группы',
    4.1,
    80,
  );
  assert.ok(longScale < GOST_FONT.defaultScaleX);
  assert.ok(longScale >= 0.38);
});

test('All requested stamp edits and KOMPAS-3D watermark strings are preserved', () => {
  assert.equal(STAMP_METADATA.year, '2026');
  assert.equal(STAMP_METADATA.developer, 'Аникеев А.А.');
  assert.equal(STAMP_METADATA.group, 'НМК гр. М-23-2');
  assert.equal(STAMP_METADATA.projectCode, '23.02.04.163');
  assert.equal(STAMP_METADATA.showSignatures, false);
  assert.ok(KOMPAS_WATERMARK.copyright.includes('КОМПАС-3D'));
  assert.ok(KOMPAS_WATERMARK.nonCommercial.includes('Не для коммерческого использования'));

  const designations = [
    formatDesignation('ПЦ'),
    formatDesignation('КЭ'),
    formatDesignation('КХ'),
  ];

  assert.deepEqual(designations, [
    'КП 23.02.04.163-2026 ПЦ',
    'КП 23.02.04.163-2026 КЭ',
    'КП 23.02.04.163-2026 КХ',
  ]);

  const allStampTexts = [
    ...designations,
    STAMP_METADATA.developer,
    STAMP_METADATA.reviewer,
    STAMP_METADATA.group,
  ];
  assert.deepEqual(assertNoLegacyStrings(allStampTexts), []);
});

test('Workshop specification has 40 sequential items and floor plan placements exist', () => {
  assert.equal(WORKSHOP_SPEC_ROWS.length, 40);
  WORKSHOP_SPEC_ROWS.forEach((row, index) => {
    assert.equal(row.pos, index + 1);
    assert.ok(row.name.length > 0);
  });
  assert.ok(WORKSHOP_EQUIPMENT.length >= 40);
});

test('Chemological chart covers positions 1..7 and tractor has 7 callouts', () => {
  const allPos = [...CHEM_ROWS_SHEET_3, ...CHEM_ROWS_SHEET_2].map((r) => r.pos);
  assert.deepEqual(allPos, ['1', '2', '3', '4', '5', '6', '7']);
  assert.equal(TRACTOR_CALLOUTS.length, 7);
});
