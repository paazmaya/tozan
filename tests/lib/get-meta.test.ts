import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { test } from 'node:test';

import getMeta from '../../dist/lib/get-meta.js';
import { fixture } from '../helpers.ts';

test('getMeta returns typed file metadata', () => {
  const filepath = fixture('.dot-file');
  const metadata = getMeta(filepath, 'sha1');
  assert.notEqual(metadata, false);
  if (!metadata) {
    return;
  }
  assert.deepEqual(metadata, {
    filepath,
    hash: '1f65f7b1de931871c52815db5e7011d106aaf1ff',
    filesize: statSync(filepath).size,
    modified: statSync(filepath).mtime.getTime()
  });
});

test('getMeta handles empty files and hash or stat failures', () => {
  assert.equal(getMeta(null, 'sha1'), false);
  assert.equal(getMeta('', 'sha1'), false);
  assert.equal(getMeta('not-here', 'sha1'), false);
  assert.equal(getMeta(fixture('.dot-file'), 'invalid'), false);
  const empty = getMeta(fixture('empty-file-1.txt'), 'sha1');
  const hashed = getMeta(fixture('.dot-file'), 'md5');
  assert.notEqual(empty, false);
  assert.notEqual(hashed, false);
  if (empty && hashed) {
    assert.equal(empty.filesize, 2);
    assert.equal(typeof hashed.modified, 'number');
  }
});
