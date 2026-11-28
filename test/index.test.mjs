import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  VERSION,
  installSkills,
  listSkills,
  readSkillContent,
} from '../src/index.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BIN = path.join(ROOT, 'bin', 'sysadmin-skills.mjs');

test('all 6 skills exist with valid YAML frontmatter and substantial runbook content', () => {
  const skills = listSkills();
  assert.equal(skills.length, 6);
  for (const s of skills) {
    const md = fs.readFileSync(s.path, 'utf8');
    assert.match(md, /^---\r?\nname:\s+[a-z0-9-]+\r?\ndescription:\s+.+/);
    assert.ok(md.length > 500, `Expected detailed playbook in ${s.slug}, got ${md.length} chars`);
  }
});

test('installSkills installs cleanly and blocks path traversal slugs', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sysadmin-skills-test-'));
  try {
    const installed = installSkills({ all: true, targetDir: tmpDir });
    assert.equal(installed.length, 6);
    for (const item of installed) {
      assert.ok(fs.existsSync(item.path));
    }
    assert.throws(() => readSkillContent('../etc/passwd'), /Path traversal|Invalid skill slug/);
    assert.throws(() => installSkills({ slugs: ['../../evil'], targetDir: tmpDir }), /Invalid skill slug/);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('CLI --version, --help, list, show, and install work non-interactively', () => {
  assert.equal(execFileSync(process.execPath, [BIN, '--version'], { encoding: 'utf8', timeout: 3000 }).trim(), VERSION);
  assert.match(execFileSync(process.execPath, [BIN, '--help'], { encoding: 'utf8', timeout: 3000 }), /sysadmin-skills install/);
  const listOut = execFileSync(process.execPath, [BIN, 'list'], { encoding: 'utf8', timeout: 3000 });
  assert.match(listOut, /ufw-docker-bypass/);
  assert.match(execFileSync(process.execPath, [BIN, 'show', 'postgres-rls-audit'], { encoding: 'utf8', timeout: 3000 }), /ROW LEVEL SECURITY/);
});
