---
title: "Essential Networking & Linux CLI Commands Cheat Sheet"
category: "tools-resources"
subcategory: "cheat-sheets"
description: "One clean reference page combining everyday Linux diagnostics, Cisco IOS show commands, MikroTik CLI checks, and safe packet inspection."
author: "Nuth Kach"
date: "2026-11-16"
readingTime: 6
difficulty: "beginner"
image: "assets/images/cover-tools.svg"
tags: ["linux-commands", "networking-commands", "cheat-sheet", "cisco", "mikrotik"]
---

Bookmark this concise field reference whenever you are configuring a lab switch, auditing a firewall, or troubleshooting connectivity on a Linux host. Every command block has a one-click **Copy** button!

## Linux Networking & Diagnostics

```bash
# Interfaces, IP addresses, neighbors & routing table
ip -br addr show
ip neigh show
ip route show

# Open listening ports & owning processes
ss -tulpn

# DNS queries (short answer or full trace)
dig +short example.com A
dig example.com MX +noall +answer

# Safe live packet capture (CTRL+C to stop)
sudo tcpdump -i eth0 -n 'host 10.10.20.10 and (port 443 or port 53)'
```

## Cisco IOS Verification Commands

```cisco-ios
! General health & interfaces
show ip interface brief
show interfaces status
show running-config | section router ospf

! Layer 2 Switching
show vlan brief
show interfaces trunk
show etherchannel summary
show spanning-tree summary

! Routing, ACLs & NAT
show ip route
show ip ospf neighbor
show access-lists
show ip nat translations
```

## MikroTik RouterOS Quick Commands

```mikrotik
# Status checks
/interface print brief
/ip address print
/ip route print
/ip arp print
/ip firewall filter print stats
/ip firewall connection print where protocol="tcp"
/export hide-sensitive file=lab-backup
```

## High-Value Security & Service Checks

```bash
# Check failed SSH login attempts
sudo grep "Failed password" /var/log/auth.log | tail -n 20

# Inspect remote TLS certificate expiration
openssl s_client -connect example.com:443 -servername example.com </dev/null 2>/dev/null | openssl x509 -noout -dates

# Verify file SHA-256 hash
sha256sum downloaded-file.iso

# Check UFW & Fail2ban status
sudo ufw status numbered
sudo fail2ban-client status sshd
```

> [!TIP] Interactive Field Kit
> Visit our [Tools & Resources](tools/index.html) page for searchable command cards, common TCP/UDP ports, starter configs, and the built-in IPv4 Subnet & VLSM Calculator.
