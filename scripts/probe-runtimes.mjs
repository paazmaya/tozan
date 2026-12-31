import { spawnSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const runtime = process.argv[2];
if (!['node', 'bun', 'deno'].includes(runtime)) {
  throw new Error('Pass node, bun, or deno as the runtime to probe');
}
const binary = runtime === 'deno'
  ? process.env.DENO_BINARY || 'deno'
  : runtime;

const output = path.join(root, '.runtime-probe');
rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });
const database = path.join(output, `${runtime}.sqlite`);

const execute = (command, args) => {
  const result = spawnSync(command, args, {
    cwd: root,
    encoding: 'utf8'
  });
  if (result.status !== 0) {
    process.stderr.write(result.stderr);
    process.stdout.write(result.stdout);
    throw new Error(`${command} exited with status ${result.status}`);
  }
  return result.stdout.trim();
};

try {
  const api = `
    import tozan from './dist/index.js';
    const ok = tozan('tests/fixtures', {
      database: ${JSON.stringify(database)},
      algorithm: 'sha256',
      ignoreDotFiles: true
    });
    if (!ok) process.exit(1);
  `;
  const evalArgs = runtime === 'deno'
    ? ['eval', '--allow-read', '--allow-write', api]
    : ['--eval', api];
  execute(binary, evalArgs);
  const cliArgs = runtime === 'deno'
    ? ['run', '--allow-read', '--allow-write', 'dist/bin/tozan.js', '--version']
    : ['dist/bin/tozan.js', '--version'];
  const version = execute(binary, cliArgs);
  if (version !== '8.0.0') {
    throw new Error(`${runtime} CLI returned unexpected version ${version}`);
  }
  console.log(`${runtime} package API and CLI probe passed`);
}
finally {
  rmSync(output, { recursive: true, force: true });
}
