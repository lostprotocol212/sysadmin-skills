---
name: docker-compose-hardening
description: Lock down Docker Compose workloads with loopback ports, non-root users, cap_drop ALL, no-new-privileges, and memory bounds.
---

# Docker Compose Production Hardening Playbook

## 1. Security Baseline Per Service
Apply least-privilege kernel capabilities, non-root UID, loopback port bindings, and explicit memory ceilings:
```yaml
services:
  api:
    image: ghcr.io/example/api@sha256:0000000000000000000000000000000000000000000000000000000000000000
    user: "10001:10001"
    read_only: true
    tmpfs:
      - /tmp:noexec,nosuid,size=128m
    ports:
      - "127.0.0.1:3000:3000"
    cap_drop:
      - ALL
    security_opt:
      - no-new-privileges:true
    mem_limit: 1g
    restart: unless-stopped
```

## 2. Static Pre-Deploy Audit
Run `npx portwhy compose docker-compose.yml --fail-on high` and `npx ops-cage scan .` before deploying.
