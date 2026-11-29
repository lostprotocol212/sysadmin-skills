---
name: linux-oom-and-steal-triage
description: Separate noisy-neighbor hypervisor %st CPU steal from OOM kills and disk fsync stalls in 60 seconds cleanly.
---

# Linux OOM, %st CPU Steal & Disk Stall Triage Playbook

## 1. Read-Only 30-Second Triage Commands
```bash
# 1. Check hypervisor CPU steal (%st column >= 1.5% signals noisy neighbor overselling)
vmstat 1 5

# 2. Inspect recent kernel OOM kills cleanly
sudo dmesg -T | grep -iE "killed process|out of memory|oom-kill" | tail -n 20

# 3. Inspect memory + pressure stall information (PSI)
free -h && head -n 5 /proc/pressure/memory /proc/pressure/cpu /proc/pressure/io

# 4. Run full zero-dependency CPU/memory/fsync/%st benchmark
npx vpsbench --quick
```

## 2. Corrective Actions
- If `%st > 2.0%` continuously under light load, migrate off oversubscribed shared cores.
- If `oom-kill` hits JVM or Next.js builds inside cgroups, set explicit heap limits leaving `20-25%` OS headroom.
