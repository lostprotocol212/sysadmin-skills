import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const VERSION = '1.1.0';
const PKG_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SKILLS_ROOT = path.join(PKG_ROOT, 'skills');
const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,62}$/;

function assertContained(rootDir, targetPath) {
  const resolvedRoot = path.resolve(rootDir);
  const resolvedTarget = path.resolve(targetPath);
  const rel = path.relative(resolvedRoot, resolvedTarget);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new Error(`Path traversal rejected: ${targetPath}`);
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
    out.push({
      slug: dir.name,
      description: descMatch ? descMatch[1].trim() : '',
      path: skillPath,
    });
  }
  return out.sort((a, b) => a.slug.localeCompare(b.slug));
}

export function readSkillContent(slug, skillsRoot = SKILLS_ROOT) {
  if (!SLUG_RE.test(String(slug || ''))) {
    throw new Error(`Invalid skill slug "${slug}". Allowed: lowercase alphanumeric and hyphens only.`);
  }
  const skillDir = assertContained(skillsRoot, path.join(skillsRoot, slug));
  const skillMd = path.join(skillDir, 'SKILL.md');
  if (!fs.existsSync(skillMd)) {
    throw new Error(`Skill "${slug}" not found.`);
  }
  return fs.readFileSync(skillMd, 'utf8');
}

export function installSkills({
  slugs = [],
  all = false,
  targetDir = path.join(process.cwd(), '.agents', 'skills'),
  skillsRoot = SKILLS_ROOT,
} = {}) {
  const available = listSkills(skillsRoot);
  const chosen = all
    ? available.map((s) => s.slug)
    : slugs.filter(Boolean);

  if (!chosen.length) {
    throw new Error('Specify a skill slug or pass --all to install.');
  }

  const destBase = path.resolve(targetDir);
  fs.mkdirSync(destBase, { recursive: true });
  const installed = [];

  for (const slug of chosen) {
    if (!SLUG_RE.test(slug)) {
      throw new Error(`Invalid skill slug "${slug}". Path traversal or invalid characters rejected.`);
    }
    const content = readSkillContent(slug, skillsRoot);
    const destSkillDir = assertContained(destBase, path.join(destBase, slug));
    fs.mkdirSync(destSkillDir, { recursive: true });
    const destFile = assertContained(destBase, path.join(destSkillDir, 'SKILL.md'));
    fs.writeFileSync(destFile, content, 'utf8');
    installed.push({ slug, path: destFile });
  }

  return installed;
}
