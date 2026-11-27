import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { rolldown } from 'rolldown';

const __filename = fileURLToPath(import.meta.url);
const frontendDir = path.resolve(path.dirname(__filename), '..');
const srcDir = path.join(frontendDir, 'src');

function findTests(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...findTests(fullPath));
    } else if (entry.name.endsWith('.test.ts')) {
      results.push(fullPath);
    }
  }
  return results.sort();
}

const tests = findTests(srcDir);
if (tests.length === 0) {
  console.error('No unit test files (*.test.ts) found in src/.');
  process.exit(1);
}

const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'carenest-unit-tests-'));

try {
  const outFiles = [];
  for (const testFile of tests) {
    const rel = path.relative(srcDir, testFile).replace(/\.ts$/, '.mjs');
    const outFile = path.join(outDir, rel);
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    const bundle = await rolldown({
      input: testFile,
      resolve: {
        alias: {
          '@': srcDir,
        },
      },
      external: (id) => id.startsWith('node:'),
    });
    await bundle.write({ file: outFile, format: 'esm' });
    await bundle.close();
    outFiles.push(outFile);
  }

  const result = spawnSync(process.execPath, ['--test', ...outFiles], {
    stdio: 'inherit',
  });
  process.exitCode = result.status ?? 1;
} finally {
  fs.rmSync(outDir, { recursive: true, force: true });
}
