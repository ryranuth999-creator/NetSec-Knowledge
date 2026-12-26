---
title: "ការកំណត់ Site-to-Site IPsec VPN ជាមួយ IKEv2 មួយជំហានម្តងៗ"
category: "network-security"
subcategory: "vpn-ipsec"
description: "ស្វែងយល់ពី Phase 1/2 IPsec, AES-256-GCM, NAT exemption និងការផ្ទៀងផ្ទាត់ tunnel លើ Cisco IOS។"
author: "Nuth Kach"
date: "2026-12-08"
readingTime: 11
difficulty: "advanced"
image: "assets/images/diagrams/ipsec-vpn-tunnel.svg"
tags: ["vpn", "ipsec", "ikev2", "cryptography"]
---

**Site-to-Site IPsec VPN** អនុញ្ញាតឱ្យការិយាល័យ HQ និង Branch ភ្ជាប់គ្នាដោយសុវត្ថិភាពឆ្លងកាត់អ៊ីនធឺណិតសាធារណៈ ដោយប្រើការអ៊ីនគ្រីប **AES-256** និងការផ្ទៀងផ្ទាត់ **SHA-256**។

![Site-to-Site IPsec VPN Tunnel](assets/images/diagrams/ipsec-vpn-tunnel.svg "HQ ភ្ជាប់ទៅ Branch តាមរយៈ IKEv2 IPsec ESP tunnel")

## ដំណាក់កាលចរចាទាំងពីរ

1. **IKEv2 Phase 1:** ផ្ទៀងផ្ទាត់អត្តសញ្ញាណ និងបង្កើត control channel លើ `UDP 500/4500`។
2. **IPsec Phase 2:** កំណត់ subnet ត្រូវការពារ និងអនុវត្ត **ESP** encryption (`AES-256` / `SHA-256`)។

## Cisco IOS Configuration សង្ខេប

```cisco-ios
crypto ikev2 proposal PROP-NETSEC
 encryption aes-cbc-256
 integrity sha256
 group 14
exit

crypto ipsec transform-set TS-AES256 esp-aes 256 esp-sha256-hmac
 mode tunnel
exit

ip access-list extended ACL-VPN-TRAFFIC
 permit ip 10.10.0.0 0.0.0.255 10.20.0.0 0.0.0.255
exit
```

## ការលើកលែង NAT (NAT Exemption)

```cisco-ios
ip access-list extended ACL-NAT-OUT
 deny ip 10.10.0.0 0.0.0.255 10.20.0.0 0.0.0.255
 permit ip 10.10.0.0 0.0.0.255 any
exit
```

## ការផ្ទៀងផ្ទាត់ Tunnel

```cisco-ios
R-HQ# show crypto ikev2 sa
R-HQ# show crypto ipsec sa
```
