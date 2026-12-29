/**
 * tozan
 * https://github.com/paazmaya/tozan
 * Index filesystem by creating metadata database
 *
 * Copyright (c) Juga Paazmaya <paazmaya@yahoo.com> (https://paazmaya.fi)
 * Licensed under the MIT license
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  spawnSync
} from 'node:child_process';

import Better3 from 'better-sqlite3';
import tape from 'tape';

import tozan from '../index.js';

const run = (...args) => spawnSync(process.execPath, ['bin/tozan.js', ...args], {
  encoding: 'utf8'
});

const temporaryDirectory = (test) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'tozan-'));
  test.teardown(() => fs.rmSync(directory, { recursive: true }));

  return directory;
};

tape('check integrity of files recovered under a different directory', (test) => {
  const root = temporaryDirectory(test);
  const original = path.join(root, 'disk');
  const recovered = path.join(root, 'new disk');
  const database = path.join(root, 'index.db');
  const file = path.join('photos', "let's go.jpg");
  const args = ['-D', database, '-H', 'sha256'];

  fs.mkdirSync(path.join(original, 'photos'), { recursive: true });
  fs.writeFileSync(path.join(original, file), 'one');
  fs.writeFileSync(path.join(original, 'other'), 'two');
  test.equal(run(...args, original).status, 0);
  const before = fs.readFileSync(database);
  test.equal(run('-C', ...args, original).status, 0);

  fs.renameSync(original, recovered);
  fs.unlinkSync(path.join(recovered, 'other'));
  fs.writeFileSync(path.join(recovered, '.hidden'), 'ignored');
  const check = ['--check-integrity', ...args, '-i', '--original-directory', original, recovered];
  const subset = run(...check);
  test.equal(subset.status, 0, 'can verify just the recovered subset');
  test.ok(subset.stdout.includes('Matched 1 of 1'));

  if (process.platform !== 'win32') {
    const link = path.join(recovered, 'photos', 'broken');
    fs.symlinkSync('missing', link);
    test.equal(run(...check).status, 1, 'an unreadable entry cannot silently pass');
    fs.unlinkSync(link);
  }

  fs.writeFileSync(path.join(recovered, file), 'two');
  fs.writeFileSync(path.join(recovered, 'extra'), 'one');
  const result = run(...check);
  test.equal(result.status, 1);
  test.ok(result.stderr.includes(file), 'reports changed content even at the same size');
  test.ok(result.stderr.includes('extra'), 'reports files missing from the index');
  test.deepEqual(fs.readFileSync(database), before, 'does not update any rows');

  const empty = path.join(root, 'empty');
  fs.mkdirSync(empty);
  test.equal(run('-C', ...args, empty).status, 1, 'an empty directory is not a match');
  test.end();
});

tape('integrity checks require an existing database', (test) => {
  const root = temporaryDirectory(test);
  const database = path.join(root, 'missing.db');
  fs.writeFileSync(path.join(root, 'file'), 'one');

  const result = run('-C', root);
  test.equal(result.status, 1);
  test.ok(result.stderr.includes('--database'));
  test.equal(run('-C', '-D', database, root).status, 1);
  test.equal(run('--original-directory', root, '-D', database, root).status, 1);
  test.notOk(fs.existsSync(database));
  test.end();
});

tape('checkIntegrity reads legacy hashes without migrating the database', (test) => {
  const root = temporaryDirectory(test);
  const database = path.join(root, 'old.db');
  const directory = path.join(root, 'files');
  fs.mkdirSync(directory);
  fs.writeFileSync(path.join(directory, 'file'), 'one');
  const options = { database, algorithm: 'sha256' };
  tozan(directory, options);

  const db = new Better3(database);
  db.exec('ALTER TABLE files RENAME COLUMN hash TO sha256');
  db.close();
  const before = fs.readFileSync(database);

  test.ok(tozan(directory, { ...options, checkIntegrity: true }));
  test.notOk(tozan(directory, { ...options, checkIntegrity: true, algorithm: 'unknown' }));
  test.deepEqual(fs.readFileSync(database), before);
  test.end();
});
