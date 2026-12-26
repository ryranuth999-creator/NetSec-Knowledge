---
title: "Building a Wazuh SIEM Home Lab from Scratch"
category: "practical-labs"
subcategory: "wazuh-home-lab"
description: "Deploy Wazuh Manager, Indexer, and Dashboard, enroll Ubuntu & Windows agents, write a custom XML rule, and simulate an SSH alert."
author: "Nuth Kach"
date: "2026-11-28"
readingTime: 12
difficulty: "intermediate"
image: "assets/images/diagrams/wazuh-soc-lab.svg"
tags: ["wazuh", "siem", "home-lab", "soc"]
---

**Wazuh** is an open-source XDR and SIEM platform ideal for both real organizations and hands-on SOC home labs. It combines log analysis, **File Integrity Monitoring (FIM)**, vulnerability detection, configuration assessment (SCA), and **MITRE ATT&CK** mapping inside one unified dashboard.

![Wazuh SIEM Home Lab Architecture](assets/images/diagrams/wazuh-soc-lab.svg "Centralized Wazuh Manager, Indexer, Dashboard, and enrolled endpoint agents")

## Lab Hardware Sizing

| VM Role | OS | vCPU | RAM | Disk | Example IP |
| :--- | :--- | :---: | :---: | :---: | :--- |
| Wazuh All-in-One | Ubuntu 22.04/24.04 LTS | 4 | 8 GB | 50 GB | `10.10.20.50` |
| Monitored Linux Target | Ubuntu Server LTS | 2 | 2 GB | 20 GB | `10.10.20.60` |
| Monitored Windows Endpoint | Windows 10/11 VM | 2 | 4 GB | 40 GB | `10.10.20.70` |

> [!NOTE] Network Isolation
> Run home-lab VMs on a Host-Only or isolated NAT lab subnet inside VirtualBox, VMware, or Proxmox. Do not expose the Wazuh Dashboard directly to the public internet.

## Step 1: Deploy Wazuh All-in-One (Official Assistant)

On the clean Ubuntu Wazuh server, update packages and run the official quickstart installer:

```bash
sudo apt update && sudo apt upgrade -y
curl -sO https://packages.wazuh.com/4.9/wazuh-install.sh
sudo bash ./wazuh-install.sh -a
```

Save the generated `admin` password printed at the end of installation, then access `https://10.10.20.50` in your browser. Verify services are healthy:

```bash
sudo systemctl status wazuh-manager wazuh-indexer wazuh-dashboard --no-pager
```

## Step 2: Enroll the Ubuntu Endpoint Agent

Inside the Wazuh Dashboard → **Endpoints → Deploy new agent**, choose Linux DEB and point the manager address to `10.10.20.50`. Then on the target VM verify connection:

```bash
# On Wazuh Manager: confirm agent shows Active
sudo /var/ossec/bin/agent_control -l

# Confirm agent port 1514/1515 are reachable from endpoint
nc -zv 10.10.20.50 1514 1515
```

## Step 3: Add a Custom Detection Rule (XML)

Let's trigger a high-severity custom alert whenever a file inside `/etc/netsec-watch` is modified. Add this rule inside `/var/ossec/etc/rules/local_rules.xml`:

```xml
<group name="local,syslog,syscheck,">
  <rule id="100101" level="10">
    <if_group>syscheck</if_group>
    <field name="file">/etc/netsec-watch/</field>
    <description>NetSec Lab: Critical config file changed in /etc/netsec-watch/</description>
    <mitre>
      <id>T1565.001</id>
    </mitre>
  </rule>
</group>
```

Test rule syntax cleanly before restarting the manager:

```bash
sudo /var/ossec/bin/wazuh-logtest
sudo systemctl restart wazuh-manager
```

## Step 4: Trigger & Verify Security Alerts

1. Attempt **6 failed SSH logins** from another lab VM to `10.10.20.60`.
2. Open **Threat Hunting / Security Events** inside the Wazuh Dashboard.
3. Filter by `rule.mitre.id: T1110` (Brute Force) and inspect source IP, username, timestamp, and full raw log!

> [!TIP] Level Up Your Lab
> Forward your MikroTik or pfSense firewall Syslog (`UDP 514`) into Wazuh Manager, and install **Sysmon** on Windows for deep process-creation and PowerShell visibility.
