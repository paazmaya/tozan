/**
 * tozan
 * https://github.com/paazmaya/tozan
 * Index filesystem by creating metadata database
 *
 * Copyright (c) Juga Paazmaya <paazmaya@yahoo.com> (https://paazmaya.fi)
 * Licensed under the MIT license
 */

import path from 'node:path';

import arrayUniq from 'array-uniq';
import Better3 from 'better-sqlite3';

import constants from './constants.js';
import findFiles from './find-files.js';
import generateHash from './generate-hash.js';

/**
 * Check files still present on disk against an existing index.
 *
 * @param {string} directory Directory being checked
 * @param {object} options Check options
 * @param {string} options.database Existing database file
 * @param {string} options.algorithm Hash algorithm used when indexing
 * @param {boolean} [options.ignoreDotFiles] Ignore files and directories that begin with a dot
 * @param {string} [options.originalDirectory] Directory as originally indexed
 * @returns {boolean} Whether all files were found in the index and matched
 */
const checkIntegrity = (directory, options) => {
  if (!options.database || options.database === constants.DEFAULT_DATABASE) {
    console.error('Specify an existing database with --database to check integrity');

    return false;
  }

  let db = null;
  try {
    // Opening via createDatabase would migrate older indexes.
    db = new Better3(options.database, { readonly: true });
    const find = db.prepare('SELECT * FROM files WHERE filepath = ?');
    const files = arrayUniq(findFiles(directory, {
      ignoreDotFiles: options.ignoreDotFiles,
      strict: true
    }));
    if (files.length === 0) {
      console.error('No files to check');

      return false;
    }

    let matches = 0;

    for (const file of files) {
      const key = options.originalDirectory ?
        path.join(options.originalDirectory, path.relative(directory, file)) :
        file;
      const row = find.get(key);
      if (!row) {
        console.error(`File "${file}" not found in the database`);
        continue;
      }

      const hash = generateHash(file, options.algorithm);
      if (!hash) {
        // generateHash already reported the error.
        continue;
      }
      if (hash === (row.hash ?? row.sha256)) {
        ++matches;
      }
      else {
        console.error(`File "${file}" does not match the hash in the database`);
      }
    }

    console.log(`Matched ${matches} of ${files.length}`);

    return matches === files.length;
  }
  catch (error) {
    console.error(error.message);

    return false;
  }
  finally {
    db?.close();
  }
};

export default checkIntegrity;
