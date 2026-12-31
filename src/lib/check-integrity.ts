import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

import type { TozanOptions } from '../types.js';
import constants from './constants.js';
import findFiles from './find-files.js';
import generateHash from './generate-hash.js';

const checkIntegrity = (
  directory: string,
  options: TozanOptions
): boolean => {
  if (!options.database || options.database === constants.DEFAULT_DATABASE) {
    console.error('Specify an existing database with --database to check integrity');
    return false;
  }

  let database: DatabaseSync | undefined;
  try {
    database = new DatabaseSync(options.database, { readOnly: true });
    const files = [...new Set(findFiles(directory, {
      ignoreDotFiles: options.ignoreDotFiles,
      strict: true
    }))];
    if (files.length === 0) {
      console.error('No files to check');
      return false;
    }

    const columns = database.prepare('PRAGMA table_info(files)').all();
    const usesLegacyHash = columns.some((column) => column.name === 'sha256');
    const statement = database.prepare(
      usesLegacyHash
        ? 'SELECT sha256 AS hash FROM files WHERE filepath = ?'
        : 'SELECT hash FROM files WHERE filepath = ?'
    );
    let matches = 0;

    for (const file of files) {
      const key = options.originalDirectory === undefined
        ? file
        : path.join(options.originalDirectory, path.relative(directory, file));
      const row = statement.get(key);
      if (!row) {
        console.error(`File "${file}" not found in the database`);
        continue;
      }

      const algorithm = options.algorithm === undefined
        ? constants.DEFAULT_ALG
        : options.algorithm;
      const hash = generateHash(file, algorithm);
      if (hash && hash === row.hash) {
        matches++;
      }
      else if (hash) {
        console.error(`File "${file}" does not match the hash in the database`);
      }
    }

    console.log(`Matched ${matches} of ${files.length}`);
    return matches === files.length;
  }
  catch (error: unknown) {
    console.error(error instanceof Error ? error.message : String(error));
    return false;
  }
  finally {
    database?.close();
  }
};

export default checkIntegrity;
