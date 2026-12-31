import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';

import canAccessFile from '../../dist/lib/can-access-file.js';
import findFiles from '../../dist/lib/find-files.js';
import { fixture } from '../helpers.ts';

test('findFiles filters dot files and recurses through directories', () => {
  assert.equal(findFiles('tests/fixtures', { ignoreDotFiles: true }).length, 3);
  assert.equal(findFiles('tests/fixtures', { ignoreDotFiles: false }).length, 4);
  assert.ok(findFiles('tests/fixtures', { ignoreDotFiles: true }).includes(
    fixture('$data.exp')
  ));
  assert.equal(findFiles('tests/lib', { ignoreDotFiles: true }).length > 0, true);
});

test('findFiles avoids symbolic link directory cycles', () => {
  const directory = mkdtempSync(path.join(tmpdir(), 'tozan-find-files-'));
  const filepath = path.join(directory, 'file.txt');

  try {
    writeFileSync(filepath, 'data');
    symlinkSync('.', path.join(directory, 'loop'), 'dir');

    assert.deepEqual(findFiles(directory, { ignoreDotFiles: false }), [filepath]);
  }
  finally {
    rmSync(directory, {
      recursive: true,
      force: true
    });
  }
});

test('canAccessFile reports accessibility', () => {
  assert.equal(canAccessFile(fixture('.dot-file')), true);
  assert.equal(canAccessFile('not-here'), false);
});
