import fs from 'node:fs';
import path from 'node:path';
import { AGENT_TARGETS, SKILLS_ROOT, SLUG_RE, assertContained, listSkills, readSkillContent } from './catalog.mjs';

export function resolveAgentTargetDir(agent, cwd = process.cwd()) {
  const key = String(agent || '').toLowerCase();
  const rel = AGENT_TARGETS[key];
  if (!rel) {
    throw new Error('Unknown agent preset "' + agent + '". Supported: ' + Object.keys(AGENT_TARGETS).join(', '));
  }
  return path.join(cwd, rel);
}

export function installSkills({
  slugs = [],
  all = false,
  agent,
  targetDir,
  skillsRoot = SKILLS_ROOT,
} = {}) {
  const resolvedDest = targetDir || (agent ? resolveAgentTargetDir(agent) : path.join(process.cwd(), '.agents', 'skills'));
  const available = listSkills(skillsRoot);
  const chosen = all ? available.map((s) => s.slug) : slugs.filter(Boolean);
  if (!chosen.length) throw new Error('Specify a skill slug or pass --all to install.');

  const destBase = path.resolve(resolvedDest);
  fs.mkdirSync(destBase, { recursive: true });
  const installed = [];

  for (const slug of chosen) {
    if (!SLUG_RE.test(slug)) {
      throw new Error('Invalid skill slug "' + slug + '". Path traversal or invalid characters rejected.');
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
