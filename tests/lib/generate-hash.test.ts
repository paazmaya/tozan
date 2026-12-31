import assert from 'node:assert/strict';
import { test } from 'node:test';

import generateHash from '../../dist/lib/generate-hash.js';
import { fixture } from '../helpers.ts';

test('generateHash supports Node crypto algorithms and metacharacter filenames', () => {
  assert.equal(
    generateHash(fixture('.dot-file'), 'sha1'),
    '1f65f7b1de931871c52815db5e7011d106aaf1ff'
  );
  assert.equal(
    generateHash(fixture('$data.exp'), 'md5'),
    '1129a081e4cea80bfe8962f6db80bfa1'
  );
  assert.equal(
    generateHash(fixture("let's go.not"), 'md5'),
    '6e2aee8eaaf41d473adf69b85bf462cd'
  );
  const hash = generateHash(fixture('.dot-file'), 'sha512');
  assert.equal(typeof hash, 'string');
  if (typeof hash === 'string') {
    assert.equal(hash.length, 128);
  }
});

test('generateHash uses SHA-256 for empty, null, and undefined algorithms', () => {
  const expected = 'e712b28bd056ac4c56a2bff25ef825e53ed2ec4d19e05de3a79060638fd80705';
  for (const algorithm of ['', null, undefined]) {
    assert.equal(generateHash(fixture('.dot-file'), algorithm), expected);
  }
});

test('generateHash returns false for invalid files and algorithms', () => {
  assert.equal(generateHash(null, 'sha1'), false);
  assert.equal(generateHash('', 'sha1'), false);
  assert.equal(generateHash('not-here', 'sha1'), false);
  assert.equal(generateHash(fixture('.dot-file'), 'not-an-algorithm'), false);
});
