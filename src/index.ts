import constants from './lib/constants.js';
import checkIntegrity from './lib/check-integrity.js';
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
  if (options.originalDirectory !== undefined && !options.checkIntegrity) {
    console.error('--original-directory requires --check-integrity');
    return false;
  }

  const algorithm = options.algorithm === undefined
    ? constants.DEFAULT_ALG
    : options.algorithm;

  console.log(`Using "node:crypto" for ${algorithm || 'sha256'} hashing`);
  if (options.checkIntegrity) {
    return checkIntegrity(directory, options);
  }

  const files = [...new Set(findFiles(directory, options))];
  processFiles(files, {
    ...options,
    algorithm
  });
  return true;
}
