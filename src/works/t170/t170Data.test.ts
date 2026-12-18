import test from 'node:test';
import assert from 'node:assert/strict';
import { Packer } from 'docx';
import {
  ROLLER_DEFECTS,
  ROLLER_ROUTE,
  T170_EQUIPMENT,
  T170_LABOR_DISTRIBUTION,
  T170_PROJECT,
  T170_STAFF,
  T170_TIME_FUNDS,
  T170_TOTAL_EQUIPMENT_AREA,
  T170_TRANSMISSION_NODES,
} from './t170Data';
import {
  T170_PLAN_ZONE_EXPLICATION,
  T170_SPEC_GROUPED_ENTRIES,
  T170_TECH_REQ_LINES,
} from './t170A1Layout';
import { buildT170A1PdfBuffer } from './buildA1Pdf';
import { buildT170Document } from './generateT170Docx';
import {
  buildRollerIllustrationSvg,
  buildRollerSketchSvg,
  buildTransmissionNodesSvg,
  buildWorkshopPlanSvg,
} from './t170Diagrams';
import { buildSimpleGuideDocx, buildSimpleGuideMarkdown } from './simpleGuideDocx';

test('T-170 project parameters, 1370 numbering, and Anikeev A. metadata match spec', () => {
  assert.equal(T170_PROJECT.studentShort, 'Аникеев А.');
  assert.equal(T170_PROJECT.studentDative, 'Аникееву Антону');
  assert.equal(T170_PROJECT.reviewerShort, 'Миняев Г.С.');
  assert.equal(T170_PROJECT.designation, 'КР 23.02.04.1370-26');
  assert.equal(T170_PROJECT.planDesignation, 'КР 23.02.04.1370-26 ПЦ');
  assert.equal(T170_PROJECT.partDesignation, 'КР 23.02.04.1370-26 КЗ');
  assert.equal(T170_PROJECT.year, '2026');
  assert.equal(T170_PROJECT.issueDate, '14 октября 2026 г.');
  assert.equal(T170_PROJECT.dueDate, '17 декабря 2026 г.');

  const allMetaValues = Object.values(T170_PROJECT).map((v) => String(v));
  for (const val of allMetaValues) {
    assert.ok(!val.includes('1455'), `Legacy 1455 found in ${val}`);
    assert.ok(!val.includes('2025'), `Legacy 2025 found in ${val}`);
    assert.ok(!val.includes('Аникеев А.А.'), `Legacy initials found in ${val}`);
  }

  assert.equal(T170_PROJECT.annualProgram, 500);
  assert.equal(T170_PROJECT.unitLabor, 70);
  assert.equal(T170_PROJECT.totalLabor, 35000);
  assert.equal(T170_PROJECT.partName, 'Опорный каток гусеничного движителя');

  const pctSum = T170_LABOR_DISTRIBUTION.reduce((s, r) => s + r.sharePct, 0);
  const hrsSum = T170_LABOR_DISTRIBUTION.reduce((s, r) => s + r.annualHours, 0);
  assert.equal(pctSum, 100);
  assert.equal(hrsSum, 35000);

  const nodeShareSum = T170_TRANSMISSION_NODES.reduce((s, n) => s + n.laborSharePct, 0);
  assert.equal(nodeShareSum, 100);
});

test('Time funds, staffing, grouped equipment specification, and zone explication are consistent', () => {
  assert.equal(
    T170_TIME_FUNDS.workingDays * T170_TIME_FUNDS.shiftHours -
      T170_TIME_FUNDS.preHolidayHoursReduced,
    T170_TIME_FUNDS.nominalWorkerFund,
  );
  const totalPayroll = T170_STAFF.reduce((s, r) => s + r.payrollCount, 0);
  assert.equal(totalPayroll, 24);
  assert.equal(T170_EQUIPMENT.length, 18);
  assert.equal(T170_TOTAL_EQUIPMENT_AREA, 65.18);

  const groupedItems = T170_SPEC_GROUPED_ENTRIES.filter((e) => e.kind === 'item');
  const groupedHeaders = T170_SPEC_GROUPED_ENTRIES.filter((e) => e.kind === 'group');
  assert.equal(groupedItems.length, 18);
  assert.equal(groupedHeaders.length, 9);
  assert.equal(T170_PLAN_ZONE_EXPLICATION.length, 7);

  const techJoined = T170_TECH_REQ_LINES.join(' ');
  for (let i = 1; i <= 7; i++) {
    assert.ok(techJoined.includes(`${i}. `), `Missing tech requirement item ${i}`);
  }
});

test('Support roller defectation (with KKS columns) and route calculations sum correctly', () => {
  assert.equal(ROLLER_DEFECTS.length, 5);
  for (const d of ROLLER_DEFECTS) {
    assert.ok(d.byDrawing.length > 0);
    assert.ok(d.newDim.length > 0);
    assert.ok(d.usedPermissible.length > 0);
    assert.ok(!/[\^_]\{/.test(JSON.stringify(d)), `Raw brace tolerance found in defect ${d.defectNum}`);
  }
  assert.equal(ROLLER_ROUTE.length, 9);
  for (const op of ROLLER_ROUTE) {
    assert.ok(!/[\^_]\{/.test(op.opName), `Raw brace tolerance found in op ${op.opNum}`);
  }
  const totalPieceCalc = Number(
    ROLLER_ROUTE.reduce((s, op) => s + op.tPieceCalcMin, 0).toFixed(1),
  );
  assert.equal(totalPieceCalc, 99.8);
});

test('Isomorphic SVG diagrams, Form 2a DOCX archive, and 2-page A1 PDF generate cleanly', async () => {
  const planSvg = buildWorkshopPlanSvg();
  const rollerSvg = buildRollerSketchSvg();
  const rollerIsoSvg = buildRollerIllustrationSvg();
  const nodesSvg = buildTransmissionNodesSvg();
  assert.ok(planSvg.includes('24 000') && planSvg.includes('12 000'));
  assert.ok(rollerSvg.includes('Ø210h11') && rollerSvg.includes('Ø130H7'));
  assert.ok(rollerIsoSvg.includes('Поверхность катания') && rollerIsoSvg.includes('Ø210h11'));
  assert.ok(nodesSvg.includes('50-12-100СП') && nodesSvg.includes('50-19-100'));

  const doc = buildT170Document();
  const buf = await Packer.toBuffer(doc);
  assert.ok(buf.byteLength > 10000);
  assert.equal(buf[0], 0x50);
  assert.equal(buf[1], 0x4b);

  const md = buildSimpleGuideMarkdown();
  assert.ok(md.includes('500') && md.includes('35 000') && md.includes('Опорный каток'));
  const guideBuf = await Packer.toBuffer(buildSimpleGuideDocx());
  assert.ok(guideBuf.byteLength > 5000);
  assert.equal(guideBuf[0], 0x50);
  assert.equal(guideBuf[1], 0x4b);

  const a1Pdf = buildT170A1PdfBuffer();
  assert.ok(a1Pdf.byteLength > 30000);
  assert.equal(a1Pdf.subarray(0, 5).toString('ascii'), '%PDF-');
  const pdfAscii = a1Pdf.toString('latin1');
  const pageMatches = pdfAscii.match(/\/Type\s*\/Page\b/g) ?? [];
  assert.equal(pageMatches.length, 2, 'T-170 A1 PDF must contain exactly 2 sheets');
});
