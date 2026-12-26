---
title: "មូលដ្ឋានគ្រឹះ SOC៖ SIEM, ការវិភាគ Log និងការឆ្លើយតប Alert"
category: "security-operations"
subcategory: "soc-fundamentals"
description: "ស្វែងយល់ពីរបៀបដែលអ្នកវិភាគ SOC ប្រមូល log, រកឃើញ brute-force, ផ្គូផ្គង MITRE ATT&CK និងឆ្លើយតបឧបទ្ទវហេតុ។"
author: "Nuth Kach"
date: "2026-12-02"
readingTime: 9
difficulty: "intermediate"
image: "assets/images/cover-soc.jpg"
tags: ["soc", "siem", "log-analysis", "incident-response"]
---

**Security Operations Center (SOC)** រួមបញ្ចូលធនធានមនុស្ស នីតិវិធី និងប្រព័ន្ធ **SIEM** ដើម្បីរកឃើញ វិភាគ និងទប់ស្កាត់ការគំរាមកំហែងសាយប័រឱ្យបានទាន់ពេលវេលា។

## រចនាសម្ព័ន្ធក្រុម SOC

- **Tier 1 (Alert Analyst):** ពិនិត្យ alerts បែងចែក True/False Positives និងបញ្ជូនបន្ត។
- **Tier 2 (Incident Responder):** វិភាគ log ជ្រៅ ទប់ស្កាត់ endpoint និងរៀបចំ timeline។
- **Tier 3 (Threat Hunter):** ស្វែងរក TTPs លាក់ខ្លួន និងបង្កើតវិធានរកឃើញថ្មីៗ។

## ការវិភាគ SSH Log លើ Linux

```bash
sudo grep "Failed password" /var/log/auth.log | awk '{print $(NF-3)}' | sort | uniq -c | sort -nr | head -n 10
sudo grep "Accepted " /var/log/auth.log | tail -n 15
```

> [!TIP] សារៈសំខាន់នៃ NTP
> ត្រូវបើក **NTP** ដោយប្រើម៉ោង **UTC** លើឧបករណ៍ទាំងអស់ ដើម្បីឱ្យ log timeline ត្រូវគ្នាយ៉ាងច្បាស់លាស់។
