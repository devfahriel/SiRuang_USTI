import { execFileSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const outDir = path.join(root, '.tmp-test');
const tscBin = path.join(root, 'node_modules', 'typescript', 'bin', 'tsc');

try {
  rmSync(outDir, { recursive: true, force: true });
  execFileSync(
    process.execPath,
    [
      tscBin,
      'tests/booking-utils.test.ts',
      '--outDir',
      '.tmp-test',
      '--module',
      'commonjs',
      '--moduleResolution',
      'node',
      '--target',
      'ES2020',
      '--esModuleInterop',
      '--skipLibCheck',
    ],
    { stdio: 'inherit' }
  );

  execFileSync(
    process.execPath,
    ['--test', path.join(outDir, 'tests', 'booking-utils.test.js')],
    { stdio: 'inherit' }
  );
} finally {
  rmSync(outDir, { recursive: true, force: true });
}
