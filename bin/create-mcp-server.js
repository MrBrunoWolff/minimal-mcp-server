#!/usr/bin/env node
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    'package-manager': { type: 'string' },
    'no-install': { type: 'boolean' },
    help: { type: 'boolean', short: 'h' },
  },
});
if (positionals.length === 2 && positionals[0] === 'create')
  positionals.shift();
const [name] = positionals;
const pm =
  values['package-manager'] ??
  (spawnSync('bun', ['--version']).status === 0 ? 'bun' : 'npm');
if (
  values.help ||
  positionals.length !== 1 ||
  !/^[a-z0-9][a-z0-9._-]*$/.test(name) ||
  !['npm', 'bun'].includes(pm)
) {
  console.log(
    'Usage: npx @mrbrunowolff/minimal-mcp-server <project-name> [--package-manager npm|bun] [--no-install]'
  );
  process.exit(values.help ? 0 : 1);
}

const root = fileURLToPath(new URL('../', import.meta.url));
const target = path.resolve(name);
const write = (file, content) =>
  fs.writeFileSync(path.join(target, file), content);
const json = (file) =>
  JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const run = (cmd, args) =>
  execFileSync(cmd, args, { cwd: target, stdio: 'inherit' });
const pkg = json('package.json');
const quality = json('quality.config.json');
quality.stages.code = quality.stages.code.filter(
  ([command]) => command === 'bun'
);
for (const field of [
  'bin',
  'files',
  'publishConfig',
  'repository',
  'bugs',
  'homepage',
])
  delete pkg[field];
Object.assign(pkg, {
  name,
  private: true,
  version: '0.1.0',
  description: `MCP server for ${name}`,
});
delete pkg.scripts.prepublishOnly;
delete pkg.knip;

// Never remove an existing project or a partially installed project on failure.
fs.mkdirSync(target);
for (const file of [
  'src',
  'tests',
  'examples',
  'scripts/quality.mjs',
  'scripts/test-server.mjs',
  'tsconfig.json',
  'tsconfig.test.json',
  'vite.config.ts',
  '.oxlintrc.json',
  '.prettierrc',
  'LICENSE',
]) {
  fs.cpSync(path.join(root, file), path.join(target, file), {
    recursive: true,
  });
}
write('.gitignore', 'node_modules/\ndist/\ncoverage/\n.env*\n');
if (pm === 'bun') {
  pkg.packageManager = 'bun@1.5.0';
  fs.copyFileSync(
    path.join(root, 'bunfig.toml'),
    path.join(target, 'bunfig.toml')
  );
} else {
  delete quality.bun;
  for (const commands of Object.values(quality.stages)) {
    for (const command of commands) command[0] = 'npm';
  }
  delete pkg.devDependencies['@types/bun'];
  Object.assign(pkg.devDependencies, {
    typescript: '7.1.2',
    vitest: '5.1.2',
    '@vitest/coverage-v8': '5.1.2',
    oxfmt: '0.83.0',
    oxlint: '1.98.0',
  });
  Object.assign(pkg.scripts, {
    dev: 'vite build --watch',
    build: 'npm run type-check && vite build',
    'type-check': 'tsc --noEmit && tsc --noEmit -p tsconfig.test.json',
    test: 'vitest run',
    'test:watch': 'vitest',
    'test:coverage': 'vitest run --coverage',
    check: 'npm run lint && npm run knip',
    lint: 'oxlint --deny-warnings',
    'lint:fix': 'oxlint --fix',
    format: 'oxfmt --write .',
    'format:check': 'oxfmt --check .',
    audit: 'npm audit --audit-level=high',
    licenses: 'npm ls --omit=dev',
  });
  for (const file of fs.readdirSync(path.join(target, 'tests'), {
    recursive: true,
  })) {
    if (!file.endsWith('.test.ts')) continue;
    const test = path.join('tests', file);
    write(
      test,
      fs
        .readFileSync(path.join(target, test), 'utf8')
        .replaceAll("'bun:test'", "'vitest'")
    );
  }
  write(
    'tsconfig.test.json',
    JSON.stringify(
      {
        extends: './tsconfig.json',
        compilerOptions: { types: ['node'], rootDir: '.', noEmit: true },
        include: ['tests/**/*.ts'],
        exclude: [],
      },
      null,
      2
    ) + '\n'
  );
}
write('package.json', JSON.stringify(pkg, null, 2) + '\n');
write('quality.config.json', JSON.stringify(quality, null, 2) + '\n');
write(
  'README.md',
  `# ${name}\n\nUse Node.js 24 or later and ${pm}.\n\n\`\`\`sh\n${pm} install\n${pm} run check:ci\n${pm} run build\nnode dist/index.js\n\`\`\`\n\nAdd tools under src/tools and register them in src/server.ts. The server uses stdio.\n`
);
if (spawnSync('git', ['--version']).status === 0) run('git', ['init', '-q']);
if (!values['no-install']) {
  const cutoff = new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString();
  run(pm, pm === 'npm' ? ['install', '--before', cutoff] : ['install']);
  run(pm, ['run', 'format']);
}
console.log(
  `Created ${name}. Run ${pm} run build inside it, then node dist/index.js.`
);
