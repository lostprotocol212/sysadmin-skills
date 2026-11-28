import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
test('all 6 skills have valid YAML frontmatter', () => {
  const dirs = fs.readdirSync('skills');
  assert.equal(dirs.length, 6);
  for (const d of dirs) {
    const md = fs.readFileSync(`skills/${d}/SKILL.md`, 'utf8');
    assert.match(md, /^---\nname: /);
  }
});