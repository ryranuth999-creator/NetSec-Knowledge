---
title: "សន្លឹកពាក្យបញ្ជា Networking និង Linux CLI សំខាន់ៗ"
category: "tools-resources"
subcategory: "cheat-sheets"
description: "ទំព័រសង្ខេបរួមបញ្ចូលពាក្យបញ្ជា Linux, Cisco IOS, MikroTik និងការពិនិត្យ packet។"
author: "Nuth Kach"
date: "2026-11-16"
readingTime: 6
difficulty: "beginner"
image: "assets/images/cover-tools.svg"
tags: ["linux-commands", "networking-commands", "cheat-sheet", "cisco", "mikrotik"]
---

រក្សាទុកទំព័រនេះសម្រាប់ប្រើប្រាស់ប្រចាំថ្ងៃ ពេលកំណត់ Switch, Firewall ឬដោះស្រាយបញ្ហាលើ Linux Server។

## Linux Networking

```bash
ip -br addr show
ip route show
ss -tulpn
sudo tcpdump -i eth0 -n 'host 10.10.20.10 and (port 443 or port 53)'
```

## Cisco IOS

```cisco-ios
show ip interface brief
show vlan brief
show interfaces trunk
show ip ospf neighbor
show ip nat translations
```

## MikroTik RouterOS

```mikrotik
/interface print brief
/ip address print
/ip route print
/ip firewall filter print stats
/export hide-sensitive file=lab-backup
```
