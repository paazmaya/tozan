import constants from './lib/constants.js';
import findFiles from './lib/find-files.js';
import processFiles from './lib/process-files.js';
import type { TozanOptions } from './types.js';

export type {
  FileMetadata,
  FindFilesOptions,
  TozanOptions
} from './types.js';

export default function tozan(
  directory: string,
  options: TozanOptions
): boolean {
  const algorithm = options.algorithm === undefined
    ? constants.DEFAULT_ALG
    : options.algorithm;
  const files = [...new Set(findFiles(directory, options))];

  console.log(`Using "node:crypto" for ${algorithm || 'sha256'} hashing`);
  processFiles(files, {
    ...options,
    algorithm
  });
  return true;
}
