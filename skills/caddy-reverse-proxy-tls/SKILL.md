---
name: caddy-reverse-proxy-tls
description: Harden Caddy v2 HTTPS reverse proxies with HSTS, security headers, strict localhost upstreams, and JSON logging.
---

# Hardened Caddy v2 TLS Reverse Proxy Playbook

## 1. Validate Upstream Loopback Binding
Never bind Node/Go app containers to `0.0.0.0:3000` when Caddy terminates TLS on the host; bind strictly `127.0.0.1:3000`.

## 2. Production `/etc/caddy/Caddyfile` Template
```caddyfile
app.example.com {
  encode zstd gzip
  header {
    Strict-Transport-Security "max-age=31536000; includeSubDomains; preload"
    X-Content-Type-Options "nosniff"
    X-Frame-Options "DENY"
    Referrer-Policy "strict-origin-when-cross-origin"
    -Server
  }
  reverse_proxy 127.0.0.1:3000 {
    health_uri /api/health
    health_interval 15s
  }
  log {
    output file /var/log/caddy/access.log {
      roll_size 50MiB
      roll_keep 5
    }
  }
}
```

## 3. Safe Validate, Reload & Rollback
```bash
sudo caddy validate --config /etc/caddy/Caddyfile
sudo systemctl reload caddy
```
