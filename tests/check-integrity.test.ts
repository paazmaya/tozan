import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  rmSync,
  symlinkSync,
  writeFileSync
} from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import { test } from 'node:test';

import tozan from '../dist/index.js';
import { makeWorkspace } from './helpers.ts';

const cli = 'dist/bin/tozan.js';
const run = (...args: string[]) =>
  spawnSync(process.execPath, [cli, ...args], {
    cwd: process.cwd(),
    encoding: 'utf8'
  });

test('checks recovered files against their original paths without changing the database', () => {
  const workspace = makeWorkspace();
  const original = path.join(workspace.directory, 'disk');
  const recovered = path.join(workspace.directory, 'new disk');
  const database = path.join(workspace.directory, 'index.sqlite');
  const relativeFile = path.join('photos', "let's go.jpg");
  const args = ['--database', database, '--hash', 'sha256'];

  try {
    mkdirSync(path.join(original, 'photos'), { recursive: true });
    writeFileSync(path.join(original, relativeFile), 'one');
    writeFileSync(path.join(original, 'other'), 'two');
    assert.equal(run(...args, original).status, 0);
    const before = readFileSync(database);

    renameSync(original, recovered);
    rmSync(path.join(recovered, 'other'));
    writeFileSync(path.join(recovered, '.hidden'), 'ignored');
    const check = [
      '--check-integrity',
      ...args,
      '--ignore-dot-files',
      '--original-directory',
      original,
      recovered
    ];

    const subset = run(...check);
    assert.equal(subset.status, 0, subset.stderr);
    assert.match(subset.stdout, /Matched 1 of 1/u);

    writeFileSync(path.join(recovered, relativeFile), 'two');
    writeFileSync(path.join(recovered, 'extra'), 'one');
    const changed = run(...check);
    assert.equal(changed.status, 1);
    assert.match(changed.stderr, /let's go\.jpg/u);
    assert.match(changed.stderr, /extra/u);
    assert.deepEqual(readFileSync(database), before);

    if (process.platform !== 'win32') {
      symlinkSync('missing', path.join(recovered, 'broken'));
      const unreadable = run(...check);
      assert.equal(unreadable.status, 1);
    }
  }
  finally {
    workspace.cleanup();
  }
});

test('integrity checks require an existing database and a check option', () => {
  const workspace = makeWorkspace();
  const database = path.join(workspace.directory, 'missing.sqlite');

  try {
    writeFileSync(path.join(workspace.directory, 'file'), 'one');
    mkdirSync(path.join(workspace.directory, 'empty'));
    const defaultDatabase = run('--check-integrity', workspace.directory);
    assert.equal(defaultDatabase.status, 1);
    assert.match(defaultDatabase.stderr, /--database/u);

    const missingDatabase = run(
      '--check-integrity',
      '--database',
      database,
      workspace.directory
    );
    assert.equal(missingDatabase.status, 1);
    assert.equal(tozan(workspace.directory, {
      database,
      checkIntegrity: true
    }), false);
    assert.equal(tozan(workspace.directory, {
      database,
      originalDirectory: workspace.directory
    }), false);
    assert.equal(run(
      '--original-directory',
      workspace.directory,
      '--database',
      database,
      workspace.directory
    ).status, 1);
    assert.equal(existsSync(database), false);
    assert.equal(run(
      '--check-integrity',
      '--database',
      database,
      path.join(workspace.directory, 'empty')
    ).status, 1);
  }
  finally {
    workspace.cleanup();
  }
});

test('reads legacy hashes without migrating the database', () => {
  const workspace = makeWorkspace();
  const database = path.join(workspace.directory, 'legacy.sqlite');
  const directory = path.join(workspace.directory, 'files');

  try {
    mkdirSync(directory);
    writeFileSync(path.join(directory, 'file'), 'one');
    assert.equal(tozan(directory, {
      database,
      algorithm: 'sha256'
    }), true);

    const connection = new DatabaseSync(database);
    connection.exec('ALTER TABLE files RENAME COLUMN hash TO sha256');
    connection.close();
    const before = readFileSync(database);

    assert.equal(tozan(directory, {
      database,
      algorithm: 'sha256',
      checkIntegrity: true
    }), true);
    assert.equal(tozan(directory, {
      database,
      algorithm: 'unknown',
      checkIntegrity: true
    }), false);
    assert.deepEqual(readFileSync(database), before);
  }
  finally {
    workspace.cleanup();
  }
});

test('integrity checks use the API default hash algorithm', () => {
  const workspace = makeWorkspace();
  const database = path.join(workspace.directory, 'default.sqlite');
  const directory = path.join(workspace.directory, 'files');

  try {
    mkdirSync(directory);
    writeFileSync(path.join(directory, 'file'), 'one');
    assert.equal(tozan(directory, { database }), true);
    assert.equal(tozan(directory, {
      database,
      checkIntegrity: true
    }), true);
  }
  finally {
    workspace.cleanup();
  }
});
