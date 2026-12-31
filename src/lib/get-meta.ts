import { statSync } from 'node:fs';

import type { FileMetadata } from '../types.js';
import generateHash from './generate-hash.js';

const errorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

const getMeta = (
  filepath: string | null | undefined,
  algorithm: string | null | undefined
): FileMetadata | false => {
  if (!filepath) {
    return false;
  }

  let stat;
  try {
    stat = statSync(filepath);
  }
  catch (error: unknown) {
    console.error(`Could not access the file "${filepath}"`);
    console.error(errorMessage(error));
    return false;
  }

  const hash = generateHash(filepath, algorithm);
  if (!hash) {
    return false;
  }

  return {
    filepath,
    hash,
    filesize: stat.size,
    modified: stat.mtime.getTime()
  };
};

export default getMeta;
