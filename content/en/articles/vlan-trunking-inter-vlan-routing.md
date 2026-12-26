---
title: "VLANs, 802.1Q Trunking & Inter-VLAN Routing (Cisco & MikroTik)"
category: "networking"
subcategory: "vlan-trunking"
description: "Design clean Layer 2 segmentation with IEEE 802.1Q trunks, secure native VLANs, and Router-on-a-Stick on both Cisco IOS and MikroTik RouterOS."
author: "Nuth Kach"
date: "2026-12-15"
readingTime: 9
difficulty: "intermediate"
image: "assets/images/diagrams/vlan-intervlan.svg"
tags: ["vlan", "trunking", "cisco", "mikrotik"]
---

A flat network where every PC, server, camera, and guest device shares one broadcast domain is slow and insecure. **VLANs (Virtual LANs)** split a single physical switch fabric into isolated Layer 2 segments, dramatically shrinking both broadcast noise and an attacker's lateral movement path.

![Campus VLAN and 802.1Q Trunking Topology](assets/images/diagrams/vlan-intervlan.svg "VLAN 10, 20, 30, and 99 trunked to R1 using Router-on-a-Stick")

## Access Ports vs. 802.1Q Trunk Ports

- **Access Port:** Carries traffic for **one untagged VLAN** (used for PCs, printers, servers, IP cameras).
- **Trunk Port:** Carries traffic for **multiple VLANs simultaneously** across switch-to-switch or switch-to-router uplinks by inserting a 4-byte **IEEE 802.1Q tag** containing the 12-bit VLAN ID (1–4094).

> [!WARNING] Native VLAN Security
> Always change the native VLAN away from default VLAN 1 to an unused or dedicated ID, and explicitly allow only the VLANs needed on each trunk to reduce VLAN hopping risk.

## Cisco IOS Configuration

### 1. Create VLANs & Configure Switch Ports

```cisco-ios
hostname SW-CORE-01
vlan 10
 name STAFF
vlan 20
 name SERVERS
vlan 30
 name GUEST
vlan 99
 name MGMT
exit

! Access ports for Staff PCs
interface range FastEthernet0/1 - 8
 switchport mode access
 switchport access vlan 10
 spanning-tree portfast
exit

! 802.1Q Trunk toward Router R1
interface GigabitEthernet0/1
 switchport trunk encapsulation dot1q
 switchport mode trunk
 switchport trunk native vlan 99
 switchport trunk allowed vlan 10,20,30,99
 switchport nonegotiate
exit
```

### 2. Router-on-a-Stick Subinterfaces

```cisco-ios
interface GigabitEthernet0/0
 no shutdown
exit

interface GigabitEthernet0/0.10
 description Staff VLAN Gateway
 encapsulation dot1Q 10
 ip address 10.10.10.1 255.255.255.0
exit

interface GigabitEthernet0/0.20
 description Servers VLAN Gateway
 encapsulation dot1Q 20
 ip address 10.10.20.1 255.255.255.0
exit

interface GigabitEthernet0/0.99
 description Native Management VLAN
 encapsulation dot1Q 99 native
 ip address 10.10.99.1 255.255.255.0
exit
```

## Equivalent MikroTik RouterOS (v7) Setup

If you are building the same topology with a MikroTik router connected to the trunk link:

```mikrotik
# Create VLAN interfaces on trunk port ether2
/interface vlan add name=vlan10-staff vlan-id=10 interface=ether2
/interface vlan add name=vlan20-servers vlan-id=20 interface=ether2
/interface vlan add name=vlan30-guest vlan-id=30 interface=ether2
/interface vlan add name=vlan99-mgmt vlan-id=99 interface=ether2

# Assign Layer 3 gateway IPs
/ip address add address=10.10.10.1/24 interface=vlan10-staff
/ip address add address=10.10.20.1/24 interface=vlan20-servers
/ip address add address=10.10.30.1/24 interface=vlan30-guest
/ip address add address=10.10.99.1/24 interface=vlan99-mgmt

# Block Guest VLAN from reaching internal RFC1918 subnets
/ip firewall filter add chain=forward in-interface=vlan30-guest dst-address=10.10.0.0/16 action=drop comment="Isolate Guest"
```

## Verification Checklist

```cisco-ios
SW-CORE-01# show vlan brief
SW-CORE-01# show interfaces trunk
SW-CORE-01# show mac address-table vlan 10
R1# show ip interface brief
R1# show ip route connected
```

- [x] Confirm trunk status reads `trunking` and both ends share the same native VLAN.
- [x] Confirm PCs in VLAN 10 can ping their gateway `10.10.10.1`.
- [x] Confirm Guest VLAN 30 is blocked by ACL/firewall from reaching Management VLAN 99.
