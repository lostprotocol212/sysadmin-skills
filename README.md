# sysadmin-skills

[![CI](https://github.com/lostprotocol212/sysadmin-skills/actions/workflows/ci.yml/badge.svg)](https://github.com/lostprotocol212/sysadmin-skills/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE) [![Skills](https://img.shields.io/badge/skills-10%20MIT%20runbooks-emerald.svg)](#included-playbooks)

Drop-in MIT `.agents/skills` / `SKILL.md` operational playbooks, **multi-agent preset installer** (`claude`, `codex`, `cursor`, `gemini`, `antigravity`, `windsurf`), and **CI frontmatter linter** for systems engineers and coding agents.

![sysadmin-skills preview](assets/demo.svg)

## Quickstart

```bash
# List all 10 production runbooks
npx sysadmin-skills list

# Install directly into Claude Code, Cursor, Codex, Gemini CLI, or Antigravity
npx sysadmin-skills install --agent claude --all
npx sysadmin-skills install ufw-docker-bypass ssh-ephemeral-ca --agent cursor

# Search by topic or validate your custom skills directory in CI
npx sysadmin-skills search wireguard
npx sysadmin-skills validate ./skills
```

## Included Playbooks (10 Runbooks)

| Skill Slug | Scope & Operational Playbook |
| --- | --- |
| `ufw-docker-bypass` | Eliminate Docker PREROUTING NAT bypassing `ufw` via `DOCKER-USER` & loopback binds |
| `docker-compose-hardening` | `cap_drop: ALL`, read-only rootfs, non-root UID, and `no-new-privileges` |
| `ssh-ephemeral-ca` | Replace static root keys with short-lived Ed25519 certs & pinned `known_hosts` |
| `caddy-reverse-proxy-tls` | Automatic HTTPS, HSTS, security headers & loopback upstream proxies |
| `wireguard-mesh` | Encrypted private VM-to-DB meshes without public database ingress |
| `systemd-hardening` | Drop-in unit sandboxing verified with `systemd-analyze security` |
| `linux-oom-and-steal-triage` | Separate hypervisor `%st` CPU steal from OOM kills and PSI pressure |
| `minecraft-zgc-tuning` | Java 21 Generational ZGC flags leaving 20-25% container OS headroom |
| `zero-downtime-migration` | Atomic symlink release switching, expand/contract migrations & rollback |
| `postgres-rls-audit` | Audit PostgreSQL RLS policies, `BYPASSRLS` roles & indexed tenant columns |

Pairs with 25 zero-signup infrastructure tools at [serversareup.com/tools](https://serversareup.com/tools) and [serversareup.com/benchmarks](https://serversareup.com/benchmarks).
