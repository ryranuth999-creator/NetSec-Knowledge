---
title: "ការបង្កើត Wazuh SIEM Home Lab ចាប់ពីដំបូង"
category: "practical-labs"
subcategory: "wazuh-home-lab"
description: "ដំឡើង Wazuh Manager, Indexer និង Dashboard, ភ្ជាប់ agents, សរសេរ XML rule និងសាកល្បង SSH alert។"
author: "Nuth Kach"
date: "2026-11-28"
readingTime: 12
difficulty: "intermediate"
image: "assets/images/diagrams/wazuh-soc-lab.svg"
tags: ["wazuh", "siem", "home-lab", "soc"]
---

**Wazuh** គឺជាវេទិកា Open-Source SIEM និង XDR ដែលល្អបំផុតសម្រាប់បង្កើត SOC Home Lab ផ្ទាល់ខ្លួន ដោយមានមុខងារ Log Analysis, File Integrity Monitoring (FIM) និង MITRE ATT&CK mapping។

![Wazuh SIEM Home Lab Architecture](assets/images/diagrams/wazuh-soc-lab.svg "ស្ថាបត្យកម្ម Wazuh Manager, Indexer, Dashboard និង agents")

## ជំហានដំឡើង All-in-One

```bash
sudo apt update && sudo apt upgrade -y
curl -sO https://packages.wazuh.com/4.9/wazuh-install.sh
sudo bash ./wazuh-install.sh -a
sudo systemctl status wazuh-manager wazuh-indexer wazuh-dashboard --no-pager
```

## ពិនិត្យ Agents និងបង្កើត Custom Rule

```bash
sudo /var/ossec/bin/agent_control -l
sudo /var/ossec/bin/wazuh-logtest
```

```xml
<group name="local,syslog,syscheck,">
  <rule id="100101" level="10">
    <if_group>syscheck</if_group>
    <field name="file">/etc/netsec-watch/</field>
    <description>NetSec Lab: Critical config file changed</description>
  </rule>
</group>
```
