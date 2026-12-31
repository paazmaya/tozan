import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import path from 'node:path';

import tozan from '../dist/index.js';
import { makeWorkspace } from './helpers.ts';

test('the documented default API stores SHA-1 metadata without mutating its inputs', () => {
  assert.equal(tozan.length, 2);
  const workspace = makeWorkspace();
  const database = path.join(workspace.directory, 'tozan.sqlite');
  const options = { database, ignoreDotFiles: true };
  const original = structuredClone(options);

  try {
    assert.equal(tozan('tests/fixtures', options), true);
    assert.deepEqual(options, original);

    const connection = new DatabaseSync(database);
    const rows = connection.prepare('SELECT hash FROM files ORDER BY filepath').all();
    connection.close();
    assert.equal(rows.length, 3);
    assert.ok(rows.every((row) => typeof row.hash === 'string' && row.hash.length === 40));
  }
  finally {
    workspace.cleanup();
  }
});

test('empty and null API algorithms use the OpenSSL-compatible SHA-256 default', () => {
  for (const algorithm of ['', null]) {
    const workspace = makeWorkspace();
    const database = path.join(workspace.directory, 'tozan.sqlite');
    try {
      tozan('tests/fixtures', {
        database,
        algorithm,
        ignoreDotFiles: false
      });
      const connection = new DatabaseSync(database);
      const row = connection.prepare(
        'SELECT hash FROM files WHERE filepath = ?'
      ).get('tests/fixtures/.dot-file');
      connection.close();
      assert.equal(
        row?.hash,
        'e712b28bd056ac4c56a2bff25ef825e53ed2ec4d19e05de3a79060638fd80705'
      );
    }
    finally {
      workspace.cleanup();
    }
  }
});
