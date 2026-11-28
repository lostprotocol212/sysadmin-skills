#!/usr/bin/env node
import { VERSION, installSkills, listSkills, readSkillContent } from '../src/index.mjs';

const args = process.argv.slice(2);

function printHelp() {
  console.log(`sysadmin-skills v${VERSION} — MIT Agent SKILL.md playbooks & safe installer

Usage:
  sysadmin-skills list [--json]                  List available sysadmin playbooks
  sysadmin-skills show <slug>                    Print full SKILL.md content
  sysadmin-skills install <slug|--all> [opts]    Install SKILL.md files safely into .agents/skills

Options:
  --target <dir>         Destination skills root (default: ./.agents/skills)
  --all                  Install all 6 curated playbooks
  --json                 Structured JSON output
  --version, -v          Print version
  --help, -h             Show this help`);
}

function readOpt(flag) {
  const idx = args.indexOf(flag);
  if (idx !== -1 && args[idx + 1] && !args[idx + 1].startsWith('-')) return args[idx + 1];
  return undefined;
}

if (args.includes('--version') || args.includes('-v')) {
  console.log(VERSION);
  process.exit(0);
}

if (args.includes('--help') || args.includes('-h') || args.length === 0) {
  printHelp();
  process.exit(0);
}

const sub = args.find((a) => !a.startsWith('-'));
if (sub === 'list') {
  const skills = listSkills();
  if (args.includes('--json')) console.log(JSON.stringify(skills, null, 2));
  else {
    for (const s of skills) console.log(`- ${s.slug}: ${s.description}`);
  }
} else if (sub === 'show') {
  const slug = args.filter((a) => a !== 'show' && !a.startsWith('-'))[0];
  if (!slug) {
    console.error('Usage: sysadmin-skills show <slug>');
    process.exit(2);
  }
  console.log(readSkillContent(slug));
} else if (sub === 'install') {
  const target = readOpt('--target');
  const skipIdx = target ? args.indexOf(target) : -1;
  const slugs = args.filter((a, i) => i !== skipIdx && a !== 'install' && !a.startsWith('-'));
  const installed = installSkills({
    slugs,
    all: args.includes('--all'),
    ...(target ? { targetDir: target } : {}),
  });
  if (args.includes('--json')) console.log(JSON.stringify(installed, null, 2));
  else {
    for (const item of installed) console.log(`Installed ${item.slug} -> ${item.path}`);
  }
} else {
  printHelp();
  process.exit(1);
}
