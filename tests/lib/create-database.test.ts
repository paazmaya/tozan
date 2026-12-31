import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import path from 'node:path';

import createDatabase, {
  migrateDatabase
} from '../../dist/lib/create-database.js';
import storeData from '../../dist/lib/store-data.js';
import { makeWorkspace } from '../helpers.ts';

const legacyStructure = `
  CREATE TABLE files (
    filepath TEXT PRIMARY KEY ON CONFLICT REPLACE,
    sha256 TEXT,
    filesize INTEGER,
    modified INTEGER
  ) WITHOUT ROWID
`;

test('createDatabase initializes an in-memory files table', () => {
  const database = createDatabase();
  const columns = database.prepare('PRAGMA table_info(files)').all();
  database.close();
  assert.deepEqual(columns.map((column) => column.name), [
    'filepath',
    'hash',
    'filesize',
    'modified'
  ]);
});

test('migrateDatabase renames sha256 and preserves the row', () => {
  const database = new DatabaseSync(':memory:');
  database.exec(legacyStructure);
  database.prepare('INSERT INTO files VALUES (?, ?, ?, ?)').run(
    'legacy.txt',
    'legacy-hash',
    12,
    34
  );

  assert.equal(migrateDatabase(database), true);
  assert.equal(migrateDatabase(database), false);
  const row = database.prepare('SELECT * FROM files').get();
  database.close();
  assert.deepEqual(row && { ...row }, {
    filepath: 'legacy.txt',
    hash: 'legacy-hash',
    filesize: 12,
    modified: 34
  });
});

test('file databases migrate on connection and roundtrip after reopening', () => {
  const workspace = makeWorkspace();
  const location = path.join(workspace.directory, 'legacy.sqlite');
  try {
    const legacy = new DatabaseSync(location);
    legacy.exec(legacyStructure);
    legacy.prepare('INSERT INTO files VALUES (?, ?, ?, ?)').run(
      'existing.txt',
      'existing-hash',
      1,
      2
    );
    legacy.close();

    const migrated = createDatabase(location);
    storeData([{
      filepath: 'new.txt',
      hash: 'new-hash',
      filesize: 3,
      modified: 4
    }], migrated);
    migrated.close();

    const reopened = createDatabase(location);
    const rows = reopened.prepare(
      'SELECT * FROM files ORDER BY filepath'
    ).all();
    reopened.close();
    assert.deepEqual(rows.map((row) => ({ ...row })), [
      { filepath: 'existing.txt', hash: 'existing-hash', filesize: 1, modified: 2 },
      { filepath: 'new.txt', hash: 'new-hash', filesize: 3, modified: 4 }
    ]);
  }
  finally {
    workspace.cleanup();
  }
});
