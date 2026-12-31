import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import path from 'node:path';

import processFiles from '../../dist/lib/process-files.js';
import { fixture, makeWorkspace } from '../helpers.ts';

test('processFiles handles no files', () => {
  assert.doesNotThrow(() => processFiles([], { algorithm: 'sha1' }));
});

test('processFiles does not mutate the caller file array', () => {
  const files = [
    fixture('.dot-file'),
    fixture('$data.exp')
  ];
  const original = [...files];
  const workspace = makeWorkspace();
  const database = path.join(workspace.directory, 'process.sqlite');
  try {
    processFiles(files, {
      database,
      algorithm: 'sha256'
    });
    assert.deepEqual(files, original);

    const connection = new DatabaseSync(database);
    const rows = connection.prepare('SELECT hash FROM files').all();
    connection.close();
    assert.equal(rows.length, 2);
    assert.ok(rows.every((row) => typeof row.hash === 'string' && row.hash.length === 64));
  }
  finally {
    workspace.cleanup();
  }
});

test('processFiles uses SHA-1 when its algorithm is omitted', () => {
  const workspace = makeWorkspace();
  const database = path.join(workspace.directory, 'default.sqlite');
  try {
    processFiles([fixture('.dot-file')], { database });
    const connection = new DatabaseSync(database);
    const row = connection.prepare('SELECT hash FROM files').get();
    connection.close();
    assert.equal(String(row?.hash).length, 40);
  }
  finally {
    workspace.cleanup();
  }
});
