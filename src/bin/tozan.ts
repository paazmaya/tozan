#!/usr/bin/env node

import { readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';

import tozan from '../index.js';
import constants from '../lib/constants.js';

interface PackageMetadata {
  name: string;
  version: string;
}

const isPackageMetadata = (value: unknown): value is PackageMetadata =>
  typeof value === 'object'
  && value !== null
  && 'name' in value
  && typeof value.name === 'string'
  && 'version' in value
  && typeof value.version === 'string';

const packageFile = new URL('../../package.json', import.meta.url);
const packageValue: unknown = JSON.parse(readFileSync(packageFile, 'utf8'));
if (!isPackageMetadata(packageValue)) {
  throw new Error('package.json does not contain valid name and version fields');
}

const help = `${packageValue.name} [options] <directory>

  -h, --help                   Help and usage instructions
  -V, --version                Version number
  -D, --database String        SQLite database to use - default: ${constants.DEFAULT_DATABASE}
  -C, --check-integrity        Check files against an existing database without updating it
      --original-directory String
                               Original directory in the database when checking recovered files
  -H, --hash String            Hashing algorithm - default: ${constants.DEFAULT_ALG}
  -i, --ignore-dot-files       Ignore files and directories that begin with a dot

Version ${packageValue.version}`;

const fail = (message: string): void => {
  console.error(message);
  console.log(help);
  process.exitCode = 1;
};

const main = (): void => {
  let parsed: ReturnType<typeof parseArgs>;
  try {
    parsed = parseArgs({
      args: process.argv.slice(2),
      allowPositionals: true,
      options: {
        help: { type: 'boolean', short: 'h' },
        version: { type: 'boolean', short: 'V' },
        database: {
          type: 'string',
          short: 'D',
          default: constants.DEFAULT_DATABASE
        },
        hash: {
          type: 'string',
          short: 'H',
          default: constants.DEFAULT_ALG
        },
        'check-integrity': { type: 'boolean', short: 'C' },
        'original-directory': { type: 'string' },
        'ignore-dot-files': { type: 'boolean', short: 'i' }
      }
    });
  }
  catch (error: unknown) {
    fail(error instanceof Error ? error.message : String(error));
    return;
  }

  const options = parsed.values;
  if (options.version === true) {
    console.log(packageValue.version);
    return;
  }
  if (options.help === true) {
    console.log(help);
    return;
  }
  if (parsed.positionals.length !== 1) {
    fail('Directory was not specified');
    return;
  }

  const directory = path.resolve(parsed.positionals[0] as string);
  try {
    if (!statSync(directory).isDirectory()) {
      throw new Error('The input is not a directory');
    }
  }
  catch {
    fail(`Directory "${directory}" does not exist`);
    return;
  }

  const success = tozan(directory, {
    ignoreDotFiles: options['ignore-dot-files'] === true,
    checkIntegrity: options['check-integrity'] === true,
    originalDirectory: typeof options['original-directory'] === 'string'
      ? path.resolve(options['original-directory'])
      : undefined,
    algorithm: typeof options.hash === 'string'
      ? options.hash
      : constants.DEFAULT_ALG,
    database: typeof options.database === 'string'
      ? options.database
      : constants.DEFAULT_DATABASE
  });
  if (!success) {
    process.exitCode = 1;
  }
};

main();
