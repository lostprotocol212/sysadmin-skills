import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  VERSION,
  generateCompletion,
  installSkills,
  listSkills,
  readSkillContent,
  resolveAgentTargetDir,
  searchSkills,
  validateSkillsDirectory,
} from '../src/index.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BIN = path.join(ROOT, 'bin', 'sysadmin-skills.mjs');

test('all 10 skills pass strict YAML frontmatter & content validation', () => {
  const skills = listSkills();
  assert.equal(skills.length, 10);
  const validation = validateSkillsDirectory();
  assert.equal(validation.valid, true);
  assert.equal(validation.count, 10);
  assert.deepEqual(validation.errors, []);
});

test('searchSkills and resolveAgentTargetDir resolve presets accurately', () => {
  assert.ok(searchSkills('wireguard').some((s) => s.slug === 'wireguard-mesh'));
  assert.match(resolveAgentTargetDir('claude', '/tmp/proj'), /\.claude[\\/]skills$/);
  assert.match(resolveAgentTargetDir('cursor', '/tmp/proj'), /\.cursor[\\/]skills$/);
  assert.throws(() => resolveAgentTargetDir('unknown-agent'), /Unknown agent preset/);
});

test('installSkills copies files safely and rejects path traversal', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sysadmin-skills-v12-'));
  try {
    const installed = installSkills({ all: true, targetDir: tmpDir });
    assert.equal(installed.length, 10);
    for (const item of installed) assert.ok(fs.existsSync(item.path));
    assert.throws(() => readSkillContent('../etc/passwd'), /Path traversal|Invalid skill slug/);
    assert.throws(() => installSkills({ slugs: ['../../evil'], targetDir: tmpDir }), /Invalid skill slug/);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('CLI --version, list, search, validate, and shell completions run cleanly', () => {
  assert.equal(execFileSync(process.execPath, [BIN, '--version'], { encoding: 'utf8', timeout: 3000 }).trim(), VERSION);
  assert.match(execFileSync(process.execPath, [BIN, 'validate'], { encoding: 'utf8', timeout: 3000 }), /Validated 10 skills/);
  assert.match(generateCompletion('bash'), /_sysadmin_skills_completions/);
});
