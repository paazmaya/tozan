import type { TozanOptions } from '../types.js';
import constants from './constants.js';
import createDatabase from './create-database.js';
import getMeta from './get-meta.js';
import storeData from './store-data.js';

const processFiles = (
  files: readonly string[],
  options: TozanOptions
): void => {
  const database = createDatabase(options.database);
  const algorithm = options.algorithm === undefined
    ? constants.DEFAULT_ALG
    : options.algorithm;

  try {
    for (let offset = 0; offset < files.length; offset += constants.ITERATION_SIZE) {
      const data = files
        .slice(offset, offset + constants.ITERATION_SIZE)
        .map((file) => getMeta(file, algorithm))
        .filter((metadata) => metadata !== false);

      storeData(data, database);
    }
  }
  finally {
    database.close();
  }
};

export default processFiles;
