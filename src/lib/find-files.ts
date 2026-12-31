import { readdirSync, realpathSync, statSync } from 'node:fs';
import path from 'node:path';

import type { FindFilesOptions } from '../types.js';
import canAccessFile from './can-access-file.js';
import constants from './constants.js';

const findFiles = (
  directory: string,
  options: FindFilesOptions,
  visited = new Set<string>()
): string[] => {
  const realDirectory = realpathSync(directory);
  if (visited.has(realDirectory)) {
    return [];
  }
  visited.add(realDirectory);

  let items = readdirSync(directory);

  if (options.ignoreDotFiles) {
    items = items.filter((item) => !constants.BEGIN_DOT.test(item));
  }

  return items
    .map((item) => path.join(directory, item))
    .filter((item) => options.strict === true || canAccessFile(item))
    .flatMap((item) => {
      const stat = statSync(item);
      if (stat.isDirectory()) {
        return findFiles(item, options, visited);
      }
      return stat.isFile() ? [item] : [];
    });
};

export default findFiles;
