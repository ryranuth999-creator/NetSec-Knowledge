---
title: "Site-to-Site IPsec VPN with IKEv2: Step-by-Step Configuration"
category: "network-security"
subcategory: "vpn-ipsec"
description: "Understand Phase 1/2 IPsec negotiation, AES-256-GCM encryption, NAT exemption rules, and full Cisco IOS tunnel verification."
author: "Nuth Kach"
date: "2026-12-08"
readingTime: 11
difficulty: "advanced"
image: "assets/images/diagrams/ipsec-vpn-tunnel.svg"
tags: ["vpn", "ipsec", "ikev2", "cryptography"]
---

A **Site-to-Site IPsec VPN** lets two offices communicate securely across an untrusted public internet link. Packets are authenticated, encrypted, and integrity-checked so intermediate routers cannot read or tamper with corporate traffic.

![Site-to-Site IPsec VPN Tunnel Diagram](assets/images/diagrams/ipsec-vpn-tunnel.svg "HQ (10.10.0.0/24) connected securely to Branch (10.20.0.0/24) via IKEv2 IPsec")

## How IPsec Works: Two Negotiation Phases

1. **IKEv2 Phase 1 (Control Channel):** Peers authenticate each other (PSK or X.509 certificates), negotiate encryption/integrity/DH group, and create a secure tunnel to protect Phase 2 exchanges (UDP port `500`, or `4500` when NAT traversal is used).
2. **IPsec Phase 2 (Data Channel):** Defines which subnets are protected ("interesting traffic"), selects **ESP (Encapsulating Security Payload)** encryption (`AES-256` / `SHA-256` or `AES-256-GCM`), and establishes inbound/outbound Security Associations (SAs).

> [!NOTE] Prefer IKEv2 + Strong Crypto
> Avoid legacy `IKEv1`, `DES`, `3DES`, `MD5`, and `DH Group 2` in real designs. Modern deployments use **IKEv2**, **AES-256**, **SHA-256/384**, and **DH Group 14, 19, or 20**.

## Cisco IOS HQ Router Config (`R-HQ`)

```cisco-ios
! 1. Phase 1 IKEv2 Proposal & Policy
crypto ikev2 proposal PROP-NETSEC
 encryption aes-cbc-256
 integrity sha256
 group 14
exit

crypto ikev2 policy POL-NETSEC
 proposal PROP-NETSEC
exit

! 2. Keyring & Profile
crypto ikev2 keyring KR-BRANCH
 peer R-BRANCH
  address 203.0.113.2
  pre-shared-key local Replac3ThisStrongPSK!
  pre-shared-key remote Replac3ThisStrongPSK!
 exit
exit

crypto ikev2 profile PROF-BRANCH
 match identity remote address 203.0.113.2 255.255.255.255
 authentication local pre-share
 authentication remote pre-share
 keyring local KR-BRANCH
exit

! 3. Phase 2 Transform Set & Interesting Traffic ACL
crypto ipsec transform-set TS-AES256 esp-aes 256 esp-sha256-hmac
 mode tunnel
exit

ip access-list extended ACL-VPN-TRAFFIC
 permit ip 10.10.0.0 0.0.0.255 10.20.0.0 0.0.0.255
exit

! 4. Crypto Map applied to Outside Interface
crypto map CMAP-WAN 10 ipsec-isakmp
 set peer 203.0.113.2
 set transform-set TS-AES256
 set ikev2-profile PROF-BRANCH
 set pfs group14
 match address ACL-VPN-TRAFFIC
exit

interface GigabitEthernet0/0
 crypto map CMAP-WAN
exit
```

## Critical Step: NAT Exemption

If PAT overload also runs on `R-HQ`, you must exclude site-to-site traffic **before** permitting general internet NAT — otherwise packets get translated to the public IP and fail to match the VPN ACL.

```cisco-ios
ip access-list extended ACL-NAT-OUT
 deny ip 10.10.0.0 0.0.0.255 10.20.0.0 0.0.0.255
 permit ip 10.10.0.0 0.0.0.255 any
exit
```

## Verification & Troubleshooting

Remember: classic crypto-map tunnels only build SAs once **interesting traffic** flows (e.g., `ping 10.20.0.10 source 10.10.0.1`).

```cisco-ios
R-HQ# show crypto ikev2 sa
R-HQ# show crypto ipsec sa
```

Check that `#pkts encaps` and `#pkts decaps` increment symmetrically in `show crypto ipsec sa`. If `encaps` climbs while `decaps` stays `0`, verify the remote peer's firewall allows `UDP 500/4500`, `IP protocol 50 (ESP)`, and matching return ACLs!
