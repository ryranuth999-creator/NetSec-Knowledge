---
title: "Linux Server Hardening Essentials: SSH, UFW & Fail2ban"
category: "practical-labs"
subcategory: "linux-security"
description: "A repeatable checklist to harden Ubuntu servers: SSH key-only access, least-privilege UFW firewalling, fail2ban jails, and unattended upgrades."
author: "Nuth Kach"
date: "2026-11-20"
readingTime: 8
difficulty: "beginner"
image: "assets/images/cover-security.jpg"
tags: ["linux", "hardening", "ssh", "ufw", "fail2ban"]
---

A brand-new Linux server running default settings is frequently exposed to password brute-force bots within minutes of going online. Working through a disciplined baseline hardening checklist eliminates the vast majority of low-effort attacks immediately.

## Step 1: Patch & Enable Automatic Security Updates

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install unattended-upgrades fail2ban ufw -y
sudo dpkg-reconfigure --priority=low unattended-upgrades
```

## Step 2: Create a Dedicated Non-Root Admin & SSH Keys

Generate an **Ed25519** SSH key pair on your workstation before disabling password authentication:

```bash
# On your local workstation
ssh-keygen -t ed25519 -C "netadmin@lab"
ssh-copy-id netadmin@10.10.20.60
```

> [!CAUTION] Test Key Login First!
> Always keep your current SSH session open and verify key-based login in a **second terminal window** before turning off password authentication so you never lock yourself out.

## Step 3: Harden `sshd_config`

Create a clean drop-in config `/etc/ssh/sshd_config.d/99-hardening.conf`:

```ini
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes
PermitEmptyPasswords no
MaxAuthTries 3
LoginGraceTime 30
X11Forwarding no
ClientAliveInterval 300
ClientAliveCountMax 2
AllowUsers netadmin
```

Validate syntax before reloading SSH:

```bash
sudo sshd -t && sudo systemctl reload ssh
```

## Step 4: Configure Least-Privilege UFW Firewall

```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
# Restrict SSH strictly to your Management VLAN subnet
sudo ufw allow from 10.10.99.0/24 to any port 22 proto tcp
sudo ufw enable
sudo ufw status numbered
```

## Step 5: Enable Fail2ban SSH Jail

```ini
# /etc/fail2ban/jail.local
[DEFAULT]
bantime = 1h
findtime = 10m
maxretry = 5

[sshd]
enabled = true
backend = systemd
```

```bash
sudo systemctl restart fail2ban
sudo fail2ban-client status sshd
```

## Hardening Verification Checklist

- [x] Verify only intended listening ports appear in `ss -tulpn`.
- [x] Confirm direct `ssh root@server` and password login are both rejected.
- [x] Confirm `sudo ufw status verbose` reports `deny (incoming)`.
- [x] Forward `/var/log/auth.log` into **Wazuh** or centralized syslog for visibility.
