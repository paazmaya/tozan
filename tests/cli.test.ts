import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import path from 'node:path';

import { makeWorkspace } from './helpers.ts';

const cli = 'dist/bin/tozan.js';
const run = (...args: string[]) =>
  spawnSync(process.execPath, [cli, ...args], {
    cwd: process.cwd(),
    encoding: 'utf8'
  });

test('CLI displays its version and help', () => {
  const version = run('--version');
  assert.equal(version.status, 0);
  assert.equal(version.stdout.trim(), '8.0.0');

  const help = run('--help');
  assert.equal(help.status, 0);
  assert.match(help.stdout, /tozan \[options\] <directory>/u);
  assert.match(help.stdout, /Hashing algorithm - default: sha1/u);
});

test('CLI reports invalid input and nonexistent directories', () => {
  const invalid = run('--not-an-option');
  assert.equal(invalid.status, 1);
  assert.match(invalid.stderr, /Unknown option/u);

  const missing = run();
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /Directory was not specified/u);

  const nonexistent = run('directory-that-does-not-exist');
  assert.equal(nonexistent.status, 1);
  assert.match(nonexistent.stderr, /does not exist/u);
});

test('CLI creates a persistent database with SHA-1 by default', () => {
  const workspace = makeWorkspace();
  const database = path.join(workspace.directory, 'cli.sqlite');
  try {
    const result = run('--database', database, '--ignore-dot-files', 'tests/fixtures');
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /node:crypto.*sha1/u);

    const connection = new DatabaseSync(database);
    const row = connection.prepare('SELECT hash FROM files LIMIT 1').get();
    connection.close();
    assert.equal(typeof row?.hash, 'string');
    if (typeof row?.hash === 'string') {
      assert.equal(row.hash.length, 40);
    }
  }
  finally {
    workspace.cleanup();
  }
});
