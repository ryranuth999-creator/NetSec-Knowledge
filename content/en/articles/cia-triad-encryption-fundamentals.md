---
title: "The CIA Triad, Encryption & Authentication Fundamentals"
category: "general-security"
subcategory: "cia-triad"
description: "A practical guide to Confidentiality, Integrity, and Availability, symmetric vs asymmetric encryption, hashing, and MFA defenses."
author: "Nuth Kach"
date: "2026-12-05"
readingTime: 7
difficulty: "beginner"
image: "assets/images/cover-crypto.svg"
tags: ["cia-triad", "cryptography", "security-fundamentals", "mfa"]
---

Every cybersecurity tool, policy, and control maps back to three foundational properties known as the **CIA Triad**: **Confidentiality**, **Integrity**, and **Availability**. Understanding how cryptography and access control enforce these three pillars lets you choose the right defense for real risks.

![The CIA Triad Security Model Diagram](assets/images/diagrams/cia-triad.svg "Mapping practical technical controls onto Confidentiality, Integrity, and Availability")

## The Three Pillars of Information Security

| Pillar | Security Goal | Common Threat | Practical Controls |
| :--- | :--- | :--- | :--- |
| **Confidentiality** | Keep secrets hidden from unauthorized eyes | Eavesdropping, data leaks, stolen backups | AES-256, TLS 1.3, RBAC, MFA |
| **Integrity** | Prevent unauthorized tampering or silent corruption | MitM edits, malware binary swaps | SHA-256 hashes, digital signatures, Wazuh FIM |
| **Availability** | Keep systems reachable when authorized users need them | DDoS, ransomware, hardware failure | Redundancy, offline 3-2-1 backups, UPS, HA |

## Symmetric vs. Asymmetric Encryption vs. Hashing

New learners frequently mix up encryption, hashing, and encoding. Keep them distinct:

- **Symmetric Encryption (e.g., `AES-256-GCM`, `ChaCha20`):** Uses **one shared secret key** to encrypt and decrypt. Extremely fast — ideal for bulk traffic, VPN tunnels, and full-disk encryption.
- **Asymmetric Encryption (e.g., `RSA`, `ECC / Ed25519`):** Uses a mathematically linked **public key + private key pair**. Ideal for secure key exchange, TLS certificates, SSH login, and digital signatures.
- **Cryptographic Hashing (e.g., `SHA-256`, `Argon2id`):** **One-way** fixed-length fingerprint. You cannot decrypt a hash back into plaintext! Used for file verification and safely storing passwords (with unique random salt + slow KDF like Argon2id).

> [!WARNING] Encoding Is NOT Encryption
> Base64 and URL-encoding only change data representation for safe transport. Anyone can decode Base64 instantly without a key. Never use it to protect secrets!

## Authentication vs. Authorization (AAA)

1. **Authentication (Who are you?):** Something you *know* (passphrase), *have* (hardware FIDO2 key / TOTP app), or *are* (biometric). Combine two factors for **MFA**.
2. **Authorization (What can you do?):** Enforced through **RBAC (Role-Based Access Control)** and the **Principle of Least Privilege**.
3. **Accounting (What did you do?):** Tamper-resistant audit logs collected into a SIEM so incidents can be traced and investigated.

## Quick OpenSSL Lab Commands

```bash
# Verify file integrity with SHA-256
sha256sum ubuntu-server.iso

# Inspect a live TLS 1.3 certificate chain and expiration date
openssl s_client -connect example.com:443 -servername example.com </dev/null 2>/dev/null | openssl x509 -noout -subject -issuer -dates

# Generate a strong 32-byte random secret key
openssl rand -hex 32
```

## Summary Checklist

- [x] Encrypt sensitive data **in transit** (TLS 1.3 / IPsec / SSH) and **at rest** (AES-256).
- [x] Enforce **MFA** on admin panels, VPNs, email, and Git repositories.
- [x] Keep tested **offline backups** to guarantee Availability against ransomware.
