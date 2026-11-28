---
name: wireguard-mesh
description: Build private encrypted WireGuard meshes between app servers and databases without public DB exposure.
---

# Private WireGuard Mesh Playbook

## 1. Pre-Flight Inspection
```bash
ip link show wg0 2>/dev/null || echo "wg0 not configured"
sudo wg show 2>/dev/null || true
```

## 2. Generate Keys Strictly With `0600` Umask
```bash
(umask 077 && wg genkey | tee /etc/wireguard/privatekey | wg pubkey > /etc/wireguard/publickey)
```

## 3. Minimal `/etc/wireguard/wg0.conf`
Never assign `AllowedIPs = 0.0.0.0/0` on server-to-server database peers unless routing all WAN egress:
```ini
[Interface]
Address = 10.77.0.1/24
ListenPort = 51820
PrivateKey = <SERVER_PRIVATE_KEY>

[Peer]
PublicKey = <APP_NODE_PUBLIC_KEY>
AllowedIPs = 10.77.0.2/32
PersistentKeepalive = 25
```

## 4. Bind Databases to Mesh IP & Lock UFW
- PostgreSQL (`postgresql.conf`): `listen_addresses = '127.0.0.1,10.77.0.1'`
- Firewall:
```bash
sudo ufw allow 51820/udp comment 'WireGuard mesh'
sudo ufw allow in on wg0 to any port 5432 proto tcp comment 'Postgres via wg0 only'
```

## 5. Verification & Rollback
- **Verify:** `sudo systemctl enable --now wg-quick@wg0 && sudo wg show && ping -c 3 10.77.0.2`
- **Rollback:** `sudo systemctl disable --now wg-quick@wg0`
