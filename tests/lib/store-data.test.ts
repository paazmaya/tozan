import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';

import constants from '../../dist/lib/constants.js';
import storeData from '../../dist/lib/store-data.js';

test('storeData inserts metadata in a stable column order', () => {
  const database = new DatabaseSync(':memory:');
  database.exec(constants.CREATE_TABLE);
  const output = storeData([{
    modified: 4,
    filesize: 3,
    filepath: 'stable.txt',
    hash: 'the-hash'
  }], database);

  assert.equal(output, database);
  const row = database.prepare('SELECT * FROM files').get();
  assert.deepEqual(row && { ...row }, {
    filepath: 'stable.txt',
    hash: 'the-hash',
    filesize: 3,
    modified: 4
  });
  database.close();
});

test('storeData returns false for an empty batch', () => {
  const database = new DatabaseSync(':memory:');
  assert.equal(storeData([], database), false);
  database.close();
});
