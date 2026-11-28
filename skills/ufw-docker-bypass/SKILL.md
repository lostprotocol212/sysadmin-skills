---
name: ufw-docker-bypass
description: Diagnose and eliminate silent Docker iptables NAT bypasses around UFW/nftables on Linux hosts.
---

# Docker + UFW Bypass Remediation Playbook

## 1. Read-Only Pre-Flight Diagnostics
Run these commands without mutating firewall state:
```bash
sudo ufw status verbose
ss -tulpn | grep -E 'docker-proxy|0\.0\.0\.0:(3306|5432|6379|9200|27017)'
docker ps --format "table {{.Names}}\t{{.Ports}}"
sudo iptables -L DOCKER-USER -n -v
```
Or run `npx portwhy` to map published container sockets automatically.

## 2. Primary Remediation: Loopback Binding
Bind internal datastores strictly to loopback inside `docker-compose.yml` when fronted by Caddy/Nginx on the same host:
```yaml
services:
  postgres:
    ports:
      - "127.0.0.1:5432:5432"
```

## 3. Host-Wide Defense: `/etc/ufw/after.rules` `DOCKER-USER` Chain
Append to `/etc/ufw/after.rules` before `COMMIT` (replace `eth0` with your primary WAN NIC from `ip -br route show default`):
```ini
*filter
:DOCKER-USER - [0:0]
-A DOCKER-USER -m conntrack --ctstate ESTABLISHED,RELATED -j RETURN
-A DOCKER-USER -i eth0 -p tcp -m multiport --dports 80,443 -j RETURN
-A DOCKER-USER -i eth0 -j DROP
-A DOCKER-USER -j RETURN
COMMIT
```
Reload safely while keeping an existing SSH terminal open:
```bash
sudo ufw reload
```

## 4. Verification & Rollback
- **Verify:** From an outside host, verify internal ports time out (`nc -zv -w 2 <PUBLIC_IP> 5432`) and `npx portwhy` shows `0` Docker bypasses.
- **Rollback:** `sudo iptables -F DOCKER-USER && sudo iptables -A DOCKER-USER -j RETURN`.
