---
title: "Cisco Packet Tracer Lab: Small Campus Network Design"
category: "practical-labs"
subcategory: "packet-tracer"
description: "Build a complete multi-VLAN campus lab with LACP EtherChannel, RSTP root tuning, DHCP relay, Router-on-a-Stick, and troubleshooting checks."
author: "Nuth Kach"
date: "2026-11-24"
readingTime: 10
difficulty: "beginner"
image: "assets/images/cover-labs.svg"
tags: ["packet-tracer", "lab", "vlan", "dhcp", "troubleshooting"]
---

**Cisco Packet Tracer** is the fastest zero-cost way to practice campus switching, routing, and DHCP before touching physical rack gear. In this lab you will assemble a small campus network with redundant uplinks, segmented VLANs, and dynamic IP addressing.

![Campus VLAN and Router-on-a-Stick Topology](assets/images/diagrams/vlan-intervlan.svg "Lab topology connecting access VLANs through SW-CORE-01 to router R1")

## Lab Addressing Table

| VLAN | Purpose | Subnet | Gateway (`R1`) | DHCP Pool |
| :---: | :--- | :--- | :--- | :--- |
| 10 | Staff PCs | `10.10.10.0/24` | `10.10.10.1` | `.100 – .200` |
| 20 | Servers | `10.10.20.0/24` | `10.10.20.1` | Static IPs |
| 30 | Guest Wi-Fi | `10.10.30.0/24` | `10.10.30.1` | `.100 – .200` |
| 99 | Management | `10.10.99.0/24` | `10.10.99.1` | Static IPs |

## Step 1: Configure RSTP & LACP EtherChannel

When two switches connect via dual links (`Gi0/1` and `Gi0/2`), **EtherChannel (LACP)** bundles them into one higher-bandwidth logical interface so Spanning Tree does not block half your capacity:

```cisco-ios
! On SW-CORE-01: Become primary Root Bridge for VLANs 10,20,30,99
spanning-tree mode rapid-pvst
spanning-tree vlan 10,20,30,99 root primary

! Bundle dual uplinks using standards-based LACP (active mode)
interface range GigabitEthernet0/1 - 2
 channel-group 1 mode active
exit

interface Port-channel1
 switchport trunk encapsulation dot1q
 switchport mode trunk
 switchport trunk native vlan 99
 switchport trunk allowed vlan 10,20,30,99
exit
```

## Step 2: Configure DHCP Pools on `R1`

Exclude gateway and static ranges first so DHCP never hands out conflicting IP addresses:

```cisco-ios
ip dhcp excluded-address 10.10.10.1 10.10.10.99
ip dhcp excluded-address 10.10.30.1 10.10.30.99

ip dhcp pool STAFF_VLAN10
 network 10.10.10.0 255.255.255.0
 default-router 10.10.10.1
 dns-server 10.10.20.10
exit

ip dhcp pool GUEST_VLAN30
 network 10.10.30.0 255.255.255.0
 default-router 10.10.30.1
 dns-server 8.8.8.8
exit
```

## Step 3: Verification & Troubleshooting

```cisco-ios
SW-CORE-01# show etherchannel summary
SW-CORE-01# show spanning-tree vlan 10
R1# show ip dhcp binding
```

- [x] Verify `Po1` shows `(SU)` (Layer 2, In Use) with both member ports marked `(P)`.
- [x] Verify Staff PCs obtain `10.10.10.100+` automatically via DHCP.
- [x] Save every device config with `copy running-config startup-config`.
