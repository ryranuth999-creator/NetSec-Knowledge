---
title: "ត្រីកោណ CIA Triad, Encryption និងមូលដ្ឋានគ្រឹះ Authentication"
category: "general-security"
subcategory: "cia-triad"
description: "មេរៀនជាក់ស្តែងអំពី Confidentiality, Integrity, Availability, ការអ៊ីនគ្រីប, hashing និង MFA។"
author: "Nuth Kach"
date: "2026-12-05"
readingTime: 7
difficulty: "beginner"
image: "assets/images/cover-crypto.svg"
tags: ["cia-triad", "cryptography", "security-fundamentals", "mfa"]
---

រាល់វិធានការសន្តិសុខសាយប័រទាំងអស់ផ្អែកលើគោលការណ៍ស្នូលទាំង ៣ គឺ **CIA Triad**：**Confidentiality** (ភាពសម្ងាត់), **Integrity** (ភាពត្រឹមត្រូវ) និង **Availability** (ភាពអាចប្រើប្រាស់បាន)។

![CIA Triad Security Model](assets/images/diagrams/cia-triad.svg "វិធានការការពារសំខាន់ៗសម្រាប់ត្រីកោណ CIA Triad")

## សសរស្តម្ភទាំង ៣

- **Confidentiality:** ការពារទិន្នន័យពីការលួចមើល (AES-256, TLS 1.3, RBAC, MFA)។
- **Integrity:** ការពារការកែប្រែទិន្នន័យដោយគ្មានការអនុញ្ញាត (SHA-256, Digital Signatures, Wazuh FIM)។
- **Availability:** ធានាឱ្យប្រព័ន្ធដំណើរការជាបន្តបន្ទាប់ (Redundancy, Backup 3-2-1, DDoS Defense)។

## Symmetric, Asymmetric និង Hashing

- **Symmetric (`AES-256`):** ប្រើសោតែមួយសម្រាប់អ៊ីនគ្រីប និងដោះអ៊ីនគ្រីប (លឿនបំផុត)។
- **Asymmetric (`RSA`, `Ed25519`):** ប្រើគូសោ Public និង Private (TLS, SSH, ហត្ថលេខាឌីជីថល)។
- **Hashing (`SHA-256`, `Argon2id`):** បម្លែងទិន្នន័យទៅជាតម្លៃថេរមួយទិស មិនអាចបកត្រឡប់វិញបាន។

```bash
sha256sum ubuntu-server.iso
openssl rand -hex 32
```
