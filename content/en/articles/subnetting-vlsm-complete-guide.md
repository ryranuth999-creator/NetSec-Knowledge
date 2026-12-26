---
title: "IPv4 Subnetting & VLSM Complete Practical Guide"
category: "networking"
subcategory: "subnetting-vlsm"
description: "Master CIDR notation, fast block-size math, wildcard masks, and step-by-step VLSM allocation with a real campus addressing plan."
author: "Nuth Kach"
date: "2026-12-18"
readingTime: 10
difficulty: "beginner"
image: "assets/images/diagrams/vlsm-subnet-map.svg"
tags: ["subnetting", "vlsm", "ipv4", "cidr"]
---

IPv4 subnetting is one of the highest-return skills in networking and security. Whether you are sizing VLANs, writing Cisco ACL wildcard masks, or configuring firewall zones, knowing how to carve up prefixes cleanly prevents wasted addresses and broken routes.

![VLSM Allocation Blueprint for 192.168.10.0/24](assets/images/diagrams/vlsm-subnet-map.svg "Proportional VLSM subdivision of a /24 block")

## The Fast CIDR Cheat Table

Every bit borrowed from the host portion doubles the number of subnets and halves each subnet's size. Focus on the **magic number (block size)** in the interesting octet:

| Prefix | Subnet Mask | Wildcard Mask | Total IPs | Usable Hosts |
| :---: | :--- | :--- | :---: | :---: |
| `/24` | `255.255.255.0` | `0.0.0.255` | 256 | 254 |
| `/25` | `255.255.255.128` | `0.0.0.127` | 128 | 126 |
| `/26` | `255.255.255.192` | `0.0.0.63` | 64 | 62 |
| `/27` | `255.255.255.224` | `0.0.0.31` | 32 | 30 |
| `/28` | `255.255.255.240` | `0.0.0.15` | 16 | 14 |
| `/29` | `255.255.255.248` | `0.0.0.7` | 8 | 6 |
| `/30` | `255.255.255.252` | `0.0.0.3` | 4 | 2 |

> [!TIP] Host Formula
> Always remember: usable hosts = `2^h - 2` where `h` is the number of host bits (`32 - prefix`). Subtract 2 for the **network ID** and **broadcast address** (except `/31` point-to-point RFC 3021 links and `/32` host routes).

## Step-by-Step Subnetting Example

Suppose you are given `192.168.10.75/26`. Find the network ID, usable range, and broadcast address:

1. **Prefix `/26`** falls in the 4th octet (`255.255.255.192`).
2. **Block size** = `256 - 192 = 64`.
3. **Subnets count by 64**: `.0`, `.64`, `.128`, `.192`.
4. **75 sits inside `.64` – `.127`**:
   - Network ID: `192.168.10.64/26`
   - First usable IP: `192.168.10.65`
   - Last usable IP: `192.168.10.126`
   - Broadcast: `192.168.10.127`

## Variable-Length Subnet Masking (VLSM)

Fixed-length subnetting wastes IP addresses when one VLAN needs 100 hosts and a router-to-router link needs only 2. **VLSM** solves this with one golden rule: **always allocate the largest subnet first**.

### Campus Requirement (Base Block: `192.168.10.0/24`)

- **Staff LAN:** 100 hosts → needs `/25` (126 usable)
- **Servers VLAN:** 50 hosts → needs `/26` (62 usable)
- **Management VLAN:** 20 hosts → needs `/27` (30 usable)
- **WAN Link R1–R2:** 2 hosts → needs `/30` (2 usable)

| Segment | Needed | Allocated Block | Mask | Usable Range | Broadcast |
| :--- | :---: | :--- | :--- | :--- | :--- |
| Staff LAN | 100 | `192.168.10.0/25` | `255.255.255.128` | `.1 – .126` | `.127` |
| Servers VLAN | 50 | `192.168.10.128/26` | `255.255.255.192` | `.129 – .190` | `.191` |
| Management | 20 | `192.168.10.192/27` | `255.255.255.224` | `.193 – .222` | `.223` |
| WAN P2P | 2 | `192.168.10.224/30` | `255.255.255.252` | `.225 – .226` | `.227` |

Notice how `.228 – .255` (28 IPs) remains cleanly reserved for future growth!

## Verifying on Cisco & Linux

```cisco-ios
! Assign VLSM gateway addresses on router interfaces
Router(config)# interface GigabitEthernet0/0.10
Router(config-subif)# encapsulation dot1Q 10
Router(config-subif)# ip address 192.168.10.1 255.255.255.128
Router(config)# interface GigabitEthernet0/1
Router(config-if)# ip address 192.168.10.225 255.255.255.252
```

> [!IMPORTANT] Practice Tool
> Try the interactive [IPv4 Subnet & VLSM Calculator](tools/index.html#calculator) inside our Tools & Resources page to double-check binary bitmasks and automatic VLSM plans offline.
