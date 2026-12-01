import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import Ajv2020 from 'ajv/dist/2020.js';

const source = JSON.parse(fs.readFileSync('tokens/ajds.tokens.json', 'utf8'));
const validate = new Ajv2020({ strict:false }).compile(JSON.parse(fs.readFileSync('tokens/ajds.schema.json','utf8')));

test('canonical supported token schema passes and malformed colors fail', () => {
  assert.ok(validate(source));
  const bad = structuredClone(source);
  bad.primitive.color.signal.$value.components[0] = 2;
  assert.equal(validate(bad), false);
});

test('missing types and raw hex-as-DTCG-color are rejected', () => {
  const missing = structuredClone(source);
  delete missing.primitive.color.signal.$type;
  assert.equal(validate(missing), false);
  const hex = structuredClone(source);
  hex.primitive.color.signal.$value = '#E8FF5A';
  assert.equal(validate(hex), false);
});

test('all generated formats, canonical colors and contrast pairs are verified', () => {
  execFileSync(process.execPath,['scripts/validate-design.mjs'],{stdio:'pipe'});
});

test('cross-platform unit ambiguity and malformed shadows are rejected', () => {
  const duration = structuredClone(source);
  duration.motion.fast.$value.unit = 'px';
  assert.equal(validate(duration), false);
  const dimension = structuredClone(source);
  dimension.space['8'].$value.unit = 'ms';
  assert.equal(validate(dimension), false);
  const shadow = structuredClone(source);
  delete shadow.elevation.overlay.$value.color;
  assert.equal(validate(shadow), false);
});

test('CSS easing x coordinates are bounded while y overshoot remains valid', () => {
  const bad = structuredClone(source);
  bad.motion.ease.$value[0] = 2;
  assert.equal(validate(bad), false);
  const overshoot = structuredClone(source);
  overshoot.motion.ease.$value[1] = -1;
  assert.ok(validate(overshoot));
});
