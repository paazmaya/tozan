import { DatabaseSync } from 'node:sqlite';

import constants from './constants.js';

export const migrateDatabase = (database: DatabaseSync): boolean => {
  const columns = database.prepare('PRAGMA table_info(files)').all();
  const isLegacy = columns.some((column) => column.name === 'sha256');

  if (isLegacy) {
    database.exec(constants.ALTER_TABLE);
  }

  return isLegacy;
};

const createDatabase = (
  location: string | null | undefined = constants.DEFAULT_DATABASE,
  structure: string | null | undefined = constants.CREATE_TABLE
): DatabaseSync => {
  const database = new DatabaseSync(location || constants.DEFAULT_DATABASE);

  if (migrateDatabase(database)) {
    console.log('Database table column name migrated from "sha256" to "hash"');
  }

  database.exec(structure || constants.CREATE_TABLE);
  return database;
};

export default createDatabase;
