---
name: systemd-hardening
description: Harden Linux systemd services with sandbox directives and verify security exposure scores cleanly.
---

# Systemd Unit Sandboxing Playbook

## 1. Baseline Security Audit
Inspect existing exposure score before editing unit files:
```bash
systemd-analyze security <service-name>.service
systemctl cat <service-name>.service
```

## 2. Apply Drop-In Override (Never Mutate Vendor Units Directly)
Create `/etc/systemd/system/<service-name>.service.d/hardening.conf`:
```ini
[Service]
NoNewPrivileges=yes
PrivateTmp=yes
ProtectSystem=strict
ProtectHome=yes
ReadWritePaths=/var/lib/<service-name>
ProtectKernelTunables=yes
ProtectKernelModules=yes
ProtectControlGroups=yes
RestrictSUIDSGID=yes
RestrictNamespaces=yes
LockPersonality=yes
MemoryDenyWriteExecute=yes
```
Omit `MemoryDenyWriteExecute=yes` for Node.js, JVM, Python JIT, or .NET runtimes that require W^X JIT mappings.

## 3. Safe Reload & Verification
```bash
sudo systemctl daemon-reload
sudo systemctl restart <service-name>.service
sudo systemctl status <service-name>.service --no-pager
systemd-analyze security <service-name>.service
```

## 4. Rollback
Remove the drop-in and reload:
```bash
sudo rm /etc/systemd/system/<service-name>.service.d/hardening.conf && sudo systemctl daemon-reload && sudo systemctl restart <service-name>.service
```
