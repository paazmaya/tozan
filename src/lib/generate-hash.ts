import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const getAlgorithm = (algorithm: string | null | undefined): string =>
  algorithm || 'sha256';

const generateHash = (
  filepath: string | null | undefined,
  algorithm: string | null | undefined
): string | false => {
  if (!filepath) {
    return false;
  }

  const selectedAlgorithm = getAlgorithm(algorithm);
  try {
    return createHash(selectedAlgorithm).update(readFileSync(filepath)).digest('hex');
  }
  catch {
    console.error(`Failed to use algorithm "${algorithm}" with file "${filepath}"`);
    return false;
  }
};

export default generateHash;
