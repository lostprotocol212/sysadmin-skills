---
name: zero-downtime-migration
description: Execute atomic symlink releases, pre-warmed health gates, and monotonic rollbacks for web/API services.
---

# Zero-Downtime Atomic Release & DB Migration Playbook

## 1. Pre-Migration Compatibility Gate
Ensure every schema migration is backward-compatible with both release `N` (currently serving traffic) and `N+1`:
- Expand phase: add nullable columns / new indexes (`CREATE INDEX CONCURRENTLY` on Postgres).
- Deploy code `N+1` writing dual-compatible shapes.
- Contract phase (next release): drop deprecated columns after old instances drain.

## 2. Immutable Build + Atomic Symlink Flip
Never rebuild inside the live serving directory while requests are active:
```bash
SHA="$(git rev-parse HEAD)"
RELEASE_DIR="/srv/releases/${SHA}"
git worktree add --detach "$RELEASE_DIR" "$SHA"
npm --prefix "$RELEASE_DIR" ci --omit=dev
npm --prefix "$RELEASE_DIR" run build
ln -sfn "$RELEASE_DIR" /srv/current.next
mv -Tf /srv/current.next /srv/current
```

## 3. Rolling Reload & Health Verification
```bash
sudo systemctl reload-or-restart app.service
curl -fsS --max-time 5 http://127.0.0.1:3000/api/health
```

## 4. Instant Rollback (< 2s)
Point `/srv/current` back to the previous tested immutable release directory and reload:
```bash
ln -sfn "/srv/releases/${PREV_SHA}" /srv/current.next && mv -Tf /srv/current.next /srv/current && sudo systemctl restart app.service
```
