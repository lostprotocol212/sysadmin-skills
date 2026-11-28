---
name: minecraft-zgc-tuning
description: Tune Java 21 Generational ZGC, heap headroom, and /spark profiling for lag-free Minecraft Paper/Purpur/Folia servers.
---

# Minecraft Generational ZGC & Tick Tuning Playbook

## 1. Prevent Container `oom-kill` (Never Set `-Xmx` = 100% RAM)
Leave 20-25% headroom below total VM/container RAM for JVM Metaspace, ZGC relocation buffers, Netty direct buffers, and OS page cache:
- `4 GB` host -> `-Xms3G -Xmx3G`
- `8 GB` host -> `-Xms6G -Xmx6G`
- `16 GB` host -> `-Xms12G -Xmx12G`

## 2. Java 21+ Generational ZGC Launch Command
```bash
java -Xms6G -Xmx6G \
  -XX:+UseZGC -XX:+ZGenerational -XX:+AlwaysPreTouch \
  -Dlog4j2.formatMsgNoLookups=true \
  -jar paper.jar --nogui
```

## 3. Separate Host CPU Steal vs Plugin Lag
```bash
# Check hypervisor steal (%st column on Linux)
vmstat 1 5
# Profile console latest.log cleanly
npx lagdoctor logs/latest.log
```
Inside Paper/Purpur console during slow ticks:
```text
spark profiler start --timeout 60 --thread *
```

## 4. Security Checklist
- Ensure `enable-rcon=false` in `server.properties` unless bound strictly to `127.0.0.1` behind WireGuard/SSH tunnel (`rcon.port=25575` must never bind `0.0.0.0` unprotected).
- Verify `online-mode=true` (or Velocity forwarding secret configured cleanly).
