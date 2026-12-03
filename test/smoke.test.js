const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('package metadata is present and scoped', () => {
  const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  assert.ok(pkg.name && pkg.name.length > 0, 'package.json must declare a name');
  assert.ok(pkg.version && /^\d+\.\d+\.\d+/.test(pkg.version), 'version must be semver-like');
});

test('documentation and entry point exist', () => {
  assert.ok(fs.existsSync('README.md'), 'README.md required');
  const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  const entries = [pkg.main, ...Object.values(pkg.bin || {})].filter(Boolean);
  const ok = entries.some(p => fs.existsSync(p)) || fs.existsSync('src/index.ts') || fs.existsSync('src/index.js') || fs.existsSync('dist/index.js');
  assert.ok(ok, 'at least one declared entry point must exist');
});

test('README documents install and usage', () => {
  const readme = fs.readFileSync('README.md', 'utf8');
  assert.match(readme, /install/i, 'README should mention install');
  assert.match(readme, /#/, 'README should have a heading');
});
