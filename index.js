/**
 * tozan
 * https://github.com/paazmaya/tozan
 * Index filesystem by creating metadata database
 *
 * Copyright (c) Juga Paazmaya <paazmaya@yahoo.com> (https://paazmaya.fi)
 * Licensed under the MIT license
 */

import {
  execSync
} from 'node:child_process';

import arrayUniq from 'array-uniq';

import constants from './lib/constants.js';

import checkIntegrity from './lib/check-integrity.js';
import findFiles from './lib/find-files.js';
import processFiles from './lib/process-files.js';

/**
 * What is the version of OpenSSL binary?
 * Used for checking its existence.
 * Exposed for unit testing only.
 *
 * @param {string} command Command for checking version
 * @returns {string|boolean} Version or false
 */
export const openSSLVersion = (command) => {
  try {
    return execSync(command, constants.EXEC_OPTIONS);
  }
  catch {
    console.error('Looks like "openssl" is not available, hence cannot continue.');

    return false;
  }
};

/**
 * Checks that OpenSSL is available before getting a list of files and process them.
 *
 * @param {string} directory  Root directory in which images should be
 * @param {object} options    Indexing or integrity check options
 * @param {string} options.database Possible database file to be used with SQLite
 * @param {string} options.algorithm Hash algorithm to use
 * @param {boolean} options.ignoreDotFiles Ignore files and directories that begin with a dot
 * @param {boolean} [options.checkIntegrity] Check files without updating the database
 * @param {string} [options.originalDirectory] Directory as originally indexed
 *
 * @returns {boolean} Whether indexing succeeded or all checked files matched
 */
export default function tozan(directory, options) {

  if (options.originalDirectory !== undefined && !options.checkIntegrity) {
    console.error('--original-directory requires --check-integrity');

    return false;
  }

  const version = openSSLVersion(constants.OPENSSL_VERSION);
  if (!version) {
    return false;
  }

  console.log(`Using "${version.trim()}" for ${options.algorithm} hashing`);

  if (options.checkIntegrity) {
    return checkIntegrity(directory, options);
  }

  const files = arrayUniq(findFiles(directory, options));
  processFiles(files, options);

  return true;
}
