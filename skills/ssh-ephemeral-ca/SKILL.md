---
name: ssh-ephemeral-ca
description: Replace long-lived static root SSH keys with short-lived Ed25519 certificates or 60-3600s API-minted leases.
---

# Ephemeral SSH Keys & OpenSSH CA Playbook

## 1. Never Store Long-Lived Root Keys in CI Secrets
Static `~/.ssh/id_ed25519` private keys pasted into GitHub Secrets or agent workspaces survive employee turnover and VM rebuilds.

## 2. Create an OpenSSH User CA & Enforce Short Validity
```bash
ssh-keygen -t ed25519 -f /etc/ssh/ca_user_key -C "org-ephemeral-ssh-ca"
```
In `/etc/ssh/sshd_config.d/50-ephemeral-ca.conf`:
```ini
TrustedUserCAKeys /etc/ssh/ca_user_key.pub
PermitRootLogin prohibit-password
PasswordAuthentication no
```
Sign a 30-minute operator key:
```bash
ssh-keygen -s /etc/ssh/ca_user_key -I "deploy-$(date +%s)" -n root,deploy -V +30m id_ed25519.pub
```

## 3. Pin Host Keys Strictly in Automated Runners
Always capture and pass explicit `UserKnownHostsFile` with `StrictHostKeyChecking=yes` rather than `=no`:
```bash
ssh -o StrictHostKeyChecking=yes -o UserKnownHostsFile=./known_hosts deploy@host "systemctl status app"
```
