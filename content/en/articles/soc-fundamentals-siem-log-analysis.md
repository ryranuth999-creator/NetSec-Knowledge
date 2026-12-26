---
title: "SOC Fundamentals: SIEM Pipelines, Log Analysis & Triage"
category: "security-operations"
subcategory: "soc-fundamentals"
description: "Learn how Tier 1–3 SOC analysts ingest logs, spot SSH and Windows brute-force patterns, map alerts to MITRE ATT&CK, and escalate incidents."
author: "Nuth Kach"
date: "2026-12-02"
readingTime: 9
difficulty: "intermediate"
image: "assets/images/cover-soc.jpg"
tags: ["soc", "siem", "log-analysis", "incident-response"]
---

Firewalls and endpoint tools block many attacks automatically, but defenders still need visibility into what actually happened across the environment. A **Security Operations Center (SOC)** combines people, repeatable playbooks, and a **SIEM (Security Information and Event Management)** platform to detect, investigate, and contain threats quickly.

## How a SOC Team Is Structured

| Role | Primary Responsibility | Typical Tools |
| :--- | :--- | :--- |
| **Tier 1 · Alert Analyst** | Monitor queues, triage true vs. false positives, enrich IPs/hashes | Wazuh/SIEM Dashboard, VirusTotal, AbuseIPDB |
| **Tier 2 · Incident Responder** | Deep log correlation, endpoint containment, root-cause timeline | Sysmon, Wireshark, EDR, Firewall CLI |
| **Tier 3 · Threat Hunter** | Proactive hunting for stealthy TTPs, custom detection engineering | MITRE ATT&CK, Sigma/XML rules, Zeek |

## The SIEM Pipeline

1. **Collect:** Gather logs from Linux (`/var/log/auth.log`), Windows Security/Sysmon Event Logs, firewalls (Syslog `514`), DNS, and cloud audit APIs.
2. **Normalize & Parse:** Extract structured fields (`src_ip`, `dst_port`, `user`, `event_id`, `action`) using decoders so cross-vendor logs are searchable.
3. **Correlate & Alert:** Match single high-risk events or multi-event chains (e.g., 10 failed SSH logins followed by 1 successful login from the same IP).
4. **Retain & Visualize:** Store indexed events securely for compliance, dashboards, and retrospective hunting.

## High-Value Log Signals to Watch

- **Linux (`auth.log` / `journald`):** Repeated `Failed password`, unexpected `Accepted publickey` from new countries, new `sudoers` edits, `useradd`.
- **Windows Security Events:** `4624` (logon success), `4625` (logon failure), `4688` (process creation), `4720` (new account created), `1102` (audit log cleared!).
- **Network / DNS:** Sudden spikes in NXDOMAIN responses, large outbound transfers at odd hours, repeated connections to raw IP addresses.

## Fast Linux Log Triage Example

```bash
# Rank top source IPs causing failed SSH logins
sudo grep "Failed password" /var/log/auth.log | awk '{print $(NF-3)}' | sort | uniq -c | sort -nr | head -n 10

# Inspect successful logins right after suspicious activity
sudo grep "Accepted " /var/log/auth.log | tail -n 15

# Spot newly created local user accounts
sudo grep "new user" /var/log/auth.log
```

## Incident Response Lifecycle (NIST 800-61)

1. **Preparation:** Asset inventory, centralized logging, backups, and tested contact lists.
2. **Detection & Analysis:** Confirm scope (which hosts/accounts), build UTC timeline, preserve evidence.
3. **Containment, Eradication & Recovery:** Isolate infected host (VLAN/firewall), rotate credentials, patch root cause, restore cleanly.
4. **Post-Incident Review:** Document lessons learned and turn findings into stronger detection rules.

> [!TIP] Time Synchronization Matters
> Always run **NTP** across every router, switch, server, and workstation using **UTC** timestamps. Misaligned clocks break incident timelines!
