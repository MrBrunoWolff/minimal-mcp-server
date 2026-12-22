import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const cwd = mkdtempSync(join(tmpdir(), 'mcp-package-'));
try {
  const [pack] = JSON.parse(
    execFileSync(
      'npm',
      ['pack', '--ignore-scripts', '--json', '--pack-destination', cwd],
      { encoding: 'utf8' }
    )
  );
  execFileSync('tar', ['-xzf', pack.filename], { cwd });
  const read = (file) => readFileSync(join(cwd, file), 'utf8');
  const manifest = JSON.parse(read('package/package.json'));
  assert.equal(manifest.engines?.bun, undefined);
  assert.equal(manifest.packageManager, undefined);
  assert.ok(existsSync(join(cwd, 'package', manifest.main)));
  for (const pm of ['npm', 'bun']) {
    execFileSync(
      process.execPath,
      [
        join('package', manifest.bin.create),
        pm + '-server',
        '--no-install',
        '--package-manager',
        pm,
      ],
      { cwd }
    );
    const project = (file) => read(join(pm + '-server', file));
    const pkg = JSON.parse(project('package.json'));
    assert.ok(pkg.private);
    assert.ok(project('src/index.ts'));
    assert.ok(
      project('tests/server.test.ts').includes(
        pm === 'npm' ? 'vitest' : 'bun:test'
      )
    );
    assert.equal(
      JSON.parse(project('quality.config.json')).stages.code.every(
        ([command]) => command === pm
      ),
      true
    );
    if (pm === 'npm')
      assert.doesNotMatch(JSON.stringify(pkg.scripts), /\bbun\b/);
  }
  console.log('Both project templates are present in the npm tarball.');
} finally {
  rmSync(cwd, { recursive: true, force: true });
}
