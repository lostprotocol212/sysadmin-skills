export const VERSION = '1.2.0';
export { shouldUseColor, createStyler } from './ansi.mjs';
export { AGENT_TARGETS, SKILLS_ROOT, SLUG_RE, listSkills, searchSkills, readSkillContent } from './catalog.mjs';
export { resolveAgentTargetDir, installSkills } from './installer.mjs';
export { validateSkillsDirectory } from './validator.mjs';
export { generateCompletion } from './completions.mjs';
