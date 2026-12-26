---
title: "ការពង្រឹងសន្តិសុខ Linux Server៖ SSH, UFW និង Fail2ban"
category: "practical-labs"
subcategory: "linux-security"
description: "បញ្ជីត្រួតពិនិត្យសម្រាប់ការពារ Ubuntu server៖ SSH key-only, UFW, fail2ban និង automatic updates។"
author: "Nuth Kach"
date: "2026-11-20"
readingTime: 8
difficulty: "beginner"
image: "assets/images/cover-security.jpg"
tags: ["linux", "hardening", "ssh", "ufw", "fail2ban"]
---

Server Linux ថ្មីតែងតែរងការវាយប្រហារ brute-force ក្នុងរយៈពេលប៉ុន្មាននាទីប៉ុណ្ណោះ។ អនុវត្តជំហានខាងក្រោមដើម្បីការពារ Server របស់អ្នកឱ្យបានរឹងមាំ។

## ១. ដំឡើងកំណែអាប់ដេត និងឧបករណ៍

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install unattended-upgrades fail2ban ufw -y
```

## ២. ពង្រឹង SSH (`/etc/ssh/sshd_config.d/99-hardening.conf`)

```ini
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes
MaxAuthTries 3
AllowUsers netadmin
```

## ៣. បើក UFW Firewall និង Fail2ban

```bash
sudo ufw default deny incoming
sudo ufw allow from 10.10.99.0/24 to any port 22 proto tcp
sudo ufw enable
sudo fail2ban-client status sshd
```
