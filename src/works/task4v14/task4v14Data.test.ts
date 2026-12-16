import test from 'node:test';
import assert from 'node:assert/strict';
import { Packer } from 'docx';
import {
  TASK4_V14_END_FACES,
  TASK4_V14_GEOM_TOLERANCES,
  TASK4_V14_META,
  TASK4_V14_STEPS,
} from './task4v14Data';
import { buildTask4V14Document } from './generateTask4Docx';

test('Task 4 Variant 14 dimensions match Table 4 and sum to 414 mm', () => {
  assert.equal(TASK4_V14_META.variant, 14);
  assert.equal(TASK4_V14_STEPS.length, 8);
  assert.deepEqual(
    TASK4_V14_STEPS.map((s) => s.diameterMm),
    [40, 45, 50, 55, 70, 75, 50, 55],
  );
  const totalLen = TASK4_V14_STEPS.reduce((sum, s) => sum + s.lengthMm, 0);
  assert.equal(totalLen, 414);
  assert.equal(totalLen, TASK4_V14_META.totalLengthMm);
});

test('Task 4 Variant 14 roughness and GD&T tolerances cover all required surfaces', () => {
  assert.equal(TASK4_V14_STEPS.every((s) => s.assignedRoughness.length > 0), true);
  assert.equal(TASK4_V14_END_FACES.length, 4);
  assert.equal(TASK4_V14_GEOM_TOLERANCES.length, 5);
});

test('Task 4 Variant 14 DOCX builds into a valid ZIP archive', async () => {
  const doc = buildTask4V14Document();
  const buf = await Packer.toBuffer(doc);
  assert.ok(buf.byteLength > 5000);
  assert.equal(buf[0], 0x50);
  assert.equal(buf[1], 0x4b);
});
