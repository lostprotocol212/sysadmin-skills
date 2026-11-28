# sysadmin-skills

[![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Drop-in MIT `.agents/skills` / `SKILL.md` operational playbooks and safe CLI installer for **Claude Code, Codex CLI, Gemini CLI, Antigravity, Cursor & Windsurf**.

## Quickstart

```bash
# List available production runbooks
npx sysadmin-skills list

# Install all 6 playbooks into ./.agents/skills (or pass --target ~/.claude/skills)
npx sysadmin-skills install --all
```

## Included Playbooks
1. `ufw-docker-bypass`: Prevent published Docker ports from bypassing UFW via `DOCKER-USER` and loopback binds.
2. `wireguard-mesh`: Build zero-trust private WireGuard database/service meshes with strict UFW ingress.
3. `systemd-hardening`: Sandboxed systemd unit hardening (`NoNewPrivileges`, `ProtectSystem=strict`, `RestrictNamespaces`).
4. `minecraft-zgc-tuning`: Container-safe Java 21 Generational ZGC + Aikar flags + `/spark` profiling workflow.
5. `zero-downtime-migration`: Immutable atomic symlink deploy releases, migration locking, and fast health-check rollbacks.
6. `postgres-rls-audit`: PostgreSQL Row-Level Security audit queries, index checks, and multi-tenant isolation tests.

Pairs with 25 free zero-signup infrastructure tools at [serversareup.com/tools](https://serversareup.com/tools) and [serversareup.com/benchmarks](https://serversareup.com/benchmarks).
