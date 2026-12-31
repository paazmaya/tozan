import type { DatabaseSync } from 'node:sqlite';

import type { FileMetadata } from '../types.js';
import constants from './constants.js';

const storeData = (
  list: readonly FileMetadata[],
  database: DatabaseSync
): DatabaseSync | false => {
  if (!Array.isArray(list) || list.length === 0) {
    return false;
  }

  const statement = database.prepare(constants.INSERT_DATA);
  for (const item of list) {
    statement.run(item.filepath, item.hash, item.filesize, item.modified);
  }

  return database;
};

export default storeData;
