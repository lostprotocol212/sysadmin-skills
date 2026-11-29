#!/usr/bin/env node
import {
  AGENT_TARGETS,
  VERSION,
  createStyler,
  generateCompletion,
  installSkills,
  listSkills,
  readSkillContent,
  searchSkills,
  shouldUseColor,
  validateSkillsDirectory,
} from '../src/index.mjs';

const args = process.argv.slice(2);

function readOpt(flag) {
  const idx = args.indexOf(flag);
  if (idx !== -1 && args[idx + 1] && !args[idx + 1].startsWith('-')) return args[idx + 1];
  return undefined;
}

function printHelp() {
  console.log(`sysadmin-skills v${VERSION} — MIT Agent SKILL.md playbooks, presets & validator

Usage:
  sysadmin-skills list [--json]                  List all 10 sysadmin runbooks
  sysadmin-skills search <keyword> [--json]      Search skills by topic or tool
  sysadmin-skills show <slug>                    Print full SKILL.md content
  sysadmin-skills install <slug|--all> [opts]    Install SKILL.md files safely
  sysadmin-skills validate [dir] [--json]        Validate SKILL.md frontmatter in CI
  sysadmin-skills completion <shell>             Print bash, zsh, fish, or pwsh completions

Options:
  --agent <name>         Target preset (${Object.keys(AGENT_TARGETS).join(' | ')})
  --target <dir>         Custom destination directory (default: ./.agents/skills)
  --all                  Install all curated playbooks
  --json                 Structured JSON output
  --no-color             Disable ANSI color (also honors NO_COLOR)
  --version, -v          Print version
  --help, -h             Show this help`);
}

if (args.includes('--version') || args.includes('-v')) { console.log(VERSION); process.exit(0); }
if (args.includes('--help') || args.includes('-h') || args.length === 0) { printHelp(); process.exit(0); }

const c = createStyler(shouldUseColor({ noColor: args.includes('--no-color') }));
const skipIdx = new Set();
for (const flag of ['--target', '--agent']) {
  const val = readOpt(flag);
  if (val) { skipIdx.add(args.indexOf(flag)); skipIdx.add(args.indexOf(flag) + 1); }
}
const positionals = args.filter((a, i) => !skipIdx.has(i) && !a.startsWith('-'));
const sub = positionals[0];

if (sub === 'completion') {
  if (!positionals[1]) { console.error('Usage: sysadmin-skills completion <bash|zsh|fish|pwsh>'); process.exit(2); }
  try { process.stdout.write(generateCompletion(positionals[1])); }
  catch (err) { console.error(err.message); process.exit(2); }
} else if (sub === 'list') {
  const skills = listSkills();
  if (args.includes('--json')) console.log(JSON.stringify(skills, null, 2));
  else for (const s of skills) console.log(c.cyan('- ' + s.slug) + ': ' + s.description);
} else if (sub === 'search') {
  const hits = searchSkills(positionals[1] || '');
  if (args.includes('--json')) console.log(JSON.stringify(hits, null, 2));
  else for (const s of hits) console.log(c.cyan('- ' + s.slug) + ': ' + s.description);
} else if (sub === 'show') {
  const slug = positionals[1];
  if (!slug) { console.error('Usage: sysadmin-skills show <slug>'); process.exit(2); }
  console.log(readSkillContent(slug));
} else if (sub === 'install') {
  const target = readOpt('--target');
  const agent = readOpt('--agent');
  const slugs = positionals.slice(1);
  const installed = installSkills({ slugs, all: args.includes('--all'), agent, targetDir: target });
  if (args.includes('--json')) console.log(JSON.stringify(installed, null, 2));
  else for (const item of installed) console.log(c.green('Installed ') + item.slug + ' -> ' + item.path);
} else if (sub === 'validate') {
  const report = validateSkillsDirectory(positionals[1]);
  if (args.includes('--json')) console.log(JSON.stringify(report, null, 2));
  else console.log(report.valid ? c.green('[PASS] Validated ' + report.count + ' skills cleanly.') : c.red('[FAIL] ' + report.errors.join('; ')));
  if (!report.valid) process.exitCode = 1;
} else {
  printHelp();
  process.exit(2);
}
