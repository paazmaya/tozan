import { randomUUID } from 'node:crypto';
import { mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';

export const fixture = (...parts: string[]): string =>
  path.join('tests', 'fixtures', ...parts);

export const makeWorkspace = (): {
  directory: string;
  cleanup: () => void;
} => {
  const directory = path.join('.test-output', `${process.pid}-${randomUUID()}`);
  mkdirSync(directory, { recursive: true });
  return {
    directory,
    cleanup: () => rmSync(directory, { recursive: true, force: true })
  };
};
