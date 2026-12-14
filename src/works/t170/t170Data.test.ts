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
import { buildT170A1PdfBuffer } from './buildA1Pdf';
import { buildT170Document } from './generateT170Docx';
import { buildRollerSketchSvg, buildWorkshopPlanSvg } from './t170Diagrams';
import { buildSimpleGuideDocx, buildSimpleGuideMarkdown } from './simpleGuideDocx';

test('T-170 project parameters and labor distribution match assignment N=500, t=70', () => {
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

test('Time funds, staffing, and equipment area calculations are consistent', () => {
  assert.equal(
    T170_TIME_FUNDS.workingDays * T170_TIME_FUNDS.shiftHours -
      T170_TIME_FUNDS.preHolidayHoursReduced,
    T170_TIME_FUNDS.nominalWorkerFund,
  );
  const totalPayroll = T170_STAFF.reduce((s, r) => s + r.payrollCount, 0);
  assert.equal(totalPayroll, 24);
  assert.equal(T170_EQUIPMENT.length, 18);
  assert.equal(T170_TOTAL_EQUIPMENT_AREA, 65.18);
});

test('Support roller defectation and route calculations sum correctly', () => {
  assert.equal(ROLLER_DEFECTS.length, 5);
  assert.equal(ROLLER_ROUTE.length, 9);
  const totalPieceCalc = Number(
    ROLLER_ROUTE.reduce((s, op) => s + op.tPieceCalcMin, 0).toFixed(1),
  );
  assert.equal(totalPieceCalc, 99.8);
});

test('Isomorphic SVG diagrams and DOCX binary archive generate cleanly', async () => {
  const planSvg = buildWorkshopPlanSvg();
  const rollerSvg = buildRollerSketchSvg();
  assert.ok(planSvg.includes('24 000') && planSvg.includes('12 000'));
  assert.ok(rollerSvg.includes('Ø210h11') && rollerSvg.includes('Ø130H7'));

  const doc = buildT170Document();
  const buf = await Packer.toBuffer(doc);
  assert.ok(buf.byteLength > 10000);
  // DOCX is a ZIP archive starting with PK\x03\x04
  assert.equal(buf[0], 0x50);
  assert.equal(buf[1], 0x4b);

  const md = buildSimpleGuideMarkdown();
  assert.ok(md.includes('500') && md.includes('35 000') && md.includes('Опорный каток'));
  const guideBuf = await Packer.toBuffer(buildSimpleGuideDocx());
  assert.ok(guideBuf.byteLength > 5000);
  assert.equal(guideBuf[0], 0x50);
  assert.equal(guideBuf[1], 0x4b);

  const a1Pdf = buildT170A1PdfBuffer();
  assert.ok(a1Pdf.byteLength > 20000);
  assert.equal(a1Pdf.subarray(0, 5).toString('ascii'), '%PDF-');
});
