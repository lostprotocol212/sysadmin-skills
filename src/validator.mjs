import fs from 'node:fs';
import path from 'node:path';
import { SKILLS_ROOT, SLUG_RE } from './catalog.mjs';

export function validateSkillsDirectory(skillsRoot = SKILLS_ROOT) {
  const results = [];
  if (!fs.existsSync(skillsRoot)) {
    return { valid: false, count: 0, errors: ['Skills directory does not exist: ' + skillsRoot], results };
  }
  const dirs = fs.readdirSync(skillsRoot, { withFileTypes: true }).filter((d) => d.isDirectory());
  const errors = [];

  for (const d of dirs) {
    const skillPath = path.join(skillsRoot, d.name, 'SKILL.md');
    const itemErrors = [];
    if (!SLUG_RE.test(d.name)) itemErrors.push('Invalid directory slug (use lowercase alphanumeric + hyphens)');
    if (!fs.existsSync(skillPath)) {
      itemErrors.push('Missing SKILL.md');
    } else {
      const md = fs.readFileSync(skillPath, 'utf8');
      const fmMatch = md.match(/^---\r?\n([\s\S]*?)\r?\n---/);
      if (!fmMatch) {
        itemErrors.push('Missing YAML frontmatter delimited by ---');
      } else {
        const fm = fmMatch[1];
        const nameMatch = fm.match(/^name:\s*(.+)$/m);
        const descMatch = fm.match(/^description:\s*(.+)$/m);
        if (!nameMatch) itemErrors.push('Missing frontmatter field: name');
        else if (nameMatch[1].trim() !== d.name) itemErrors.push('Frontmatter name "' + nameMatch[1].trim() + '" must match folder "' + d.name + '"');
        if (!descMatch || descMatch[1].trim().length < 15) itemErrors.push('Missing or too-short frontmatter field: description (>= 15 chars)');
      }
      if (md.length < 250) itemErrors.push('Runbook body too short (< 250 chars); provide diagnostics, steps & rollback');
    }
    if (itemErrors.length) errors.push(...itemErrors.map((e) => d.name + ': ' + e));
    results.push({ slug: d.name, valid: itemErrors.length === 0, errors: itemErrors });
  }

  return { valid: errors.length === 0 && results.length > 0, count: results.length, errors, results };
}
