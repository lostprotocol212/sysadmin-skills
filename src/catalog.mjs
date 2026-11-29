import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PKG_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SKILLS_ROOT = path.join(PKG_ROOT, 'skills');
export const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,62}$/;

export const AGENT_TARGETS = {
  antigravity: '.agents/skills',
  codex: '.agents/skills',
  gemini: '.agents/skills',
  claude: '.claude/skills',
  cursor: '.cursor/skills',
  windsurf: '.windsurf/skills',
};

export function assertContained(rootDir, targetPath) {
  const resolvedRoot = path.resolve(rootDir);
  const resolvedTarget = path.resolve(targetPath);
  const rel = path.relative(resolvedRoot, resolvedTarget);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new Error('Path traversal rejected: ' + targetPath);
  }
  return resolvedTarget;
}

export function listSkills(skillsRoot = SKILLS_ROOT) {
  if (!fs.existsSync(skillsRoot)) return [];
  const dirs = fs.readdirSync(skillsRoot, { withFileTypes: true }).filter((d) => d.isDirectory());
  const out = [];
  for (const dir of dirs) {
    if (!SLUG_RE.test(dir.name)) continue;
    const skillPath = path.join(skillsRoot, dir.name, 'SKILL.md');
    if (!fs.existsSync(skillPath)) continue;
    const raw = fs.readFileSync(skillPath, 'utf8');
    const descMatch = raw.match(/^description:\s*(.+)$/m);
    out.push({ slug: dir.name, description: descMatch ? descMatch[1].trim() : '', path: skillPath });
  }
  return out.sort((a, b) => a.slug.localeCompare(b.slug));
}

export function searchSkills(query, skillsRoot = SKILLS_ROOT) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return listSkills(skillsRoot);
  return listSkills(skillsRoot).filter((s) => {
    const raw = fs.readFileSync(s.path, 'utf8').toLowerCase();
    return s.slug.includes(q) || s.description.toLowerCase().includes(q) || raw.includes(q);
  });
}

export function readSkillContent(slug, skillsRoot = SKILLS_ROOT) {
  if (!SLUG_RE.test(String(slug || ''))) {
    throw new Error('Invalid skill slug "' + slug + '". Allowed: lowercase alphanumeric and hyphens only.');
  }
  const skillDir = assertContained(skillsRoot, path.join(skillsRoot, slug));
  const skillMd = path.join(skillDir, 'SKILL.md');
  if (!fs.existsSync(skillMd)) throw new Error('Skill "' + slug + '" not found.');
  return fs.readFileSync(skillMd, 'utf8');
}
