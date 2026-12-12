// Run with node --test tests/track-import.test.mjs on Node 22.18+.
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseGlucoseCsv, personalEntries } from '../src/lib/track-import.ts';

test('remove only the legacy sample and respect empty history', () => {
  const real = { id: 'log-1', glucose: 112 };
  assert.deepEqual(personalEntries([{ id: 'sample-1' }, real]), [real]);
  assert.deepEqual(personalEntries([]), []);
});

test('record IDs and glucose readings cannot be interchanged', () => {
  const result = parseGlucoseCsv('Record,Glucose mg/dL\n100,60\n101,210\n102,240');
  assert.equal(result.avgMgDl, 170);
  assert.equal(result.tirPercent, 0);
  assert.equal(result.below70Percent, 33);
  assert.equal(result.above180Percent, 67);
});

test('reads quoted fields, skips blanks and honours both boundaries', () => {
  const result = parseGlucoseCsv('Preamble\nName,Historic Glucose mg/dL,Scan Glucose mg/dL\n"Last, First",70,\nJoe,,204\nJoe,180,\nJoe,100.5,');
  assert.equal(result.tirPercent, 100);
  assert.equal(result.blanks, 1);
  assert.equal(result.readings, 3);
});

test('reject ambiguous units, repeated columns, duplicate times and invalid observations', () => {
  for (const data of [
    'Glucose mmol/L\n5\n6\n7',
    'ID,Glucose\n100,50\n101,70\n102,90',
    'Glucose mg/dL,Sensor Glucose mg/dL\n70,80\n90,120\n200,210',
    'Timestamp;Glucose (mg/dL)\nA;76\nB;75\nA;81',
    'Glucose_mgdL\n70\n180\nLO\n90'
  ]) assert.throws(() => parseGlucoseCsv(data));
});

test('does not silently truncate long CGM exports', () => {
  const result = parseGlucoseCsv('ID;Glucose (mg/dL)\n' + '101;90\n'.repeat(6000));
  assert.equal(result.readings, 6000);
});
