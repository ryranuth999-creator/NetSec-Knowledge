---
title: "OSPF Single-Area & Multi-Area Configuration Guide"
category: "networking"
subcategory: "ospf-eigrp"
description: "Learn link-state neighbors, DR/BDR election, Area 0 backbone design, reference bandwidth tuning, authentication, and verification commands."
author: "Nuth Kach"
date: "2026-12-12"
readingTime: 10
difficulty: "intermediate"
image: "assets/images/diagrams/ospf-multi-area.svg"
tags: ["ospf", "routing", "cisco", "area-0"]
---

**OSPF (Open Shortest Path First)** is the most widely deployed open-standard interior gateway protocol (IGP) in enterprise networks. Using Dijkstra's SPF algorithm, every router builds a synchronized link-state database (LSDB) and computes loop-free shortest paths automatically.

![Multi-Area OSPF Backbone Area 0 Topology](assets/images/diagrams/ospf-multi-area.svg "Hierarchical Area 0 backbone connecting Branch Area 1 and Area 2 via ABRs")

## Key OSPF Concepts

- **Administrative Distance:** `110` on Cisco IOS (preferred over RIP `120`, overridden by static routes `1`).
- **Metric (Cost):** `Reference Bandwidth / Interface Bandwidth`. Always raise the reference bandwidth for Gigabit and 10G links so FastEthernet and 10G links do not tie at cost `1`.
- **Areas:** In Multi-Area OSPF, **every non-backbone area must connect directly to Area 0** (the backbone) via an **ABR (Area Border Router)**.
- **DR / BDR Election:** On multi-access Ethernet segments, routers elect a Designated Router and Backup DR to reduce LSA flooding overhead. Point-to-point links skip DR/BDR election.

## Area 0 & Multi-Area Configuration (Cisco IOS)

Below is the configuration for **ABR-1** connecting Branch Area 1 (`10.1.0.0/16`) into Backbone Area 0 (`172.16.0.0/30`):

```cisco-ios
router ospf 1
 router-id 2.2.2.2
 auto-cost reference-bandwidth 10000
 passive-interface default
 no passive-interface GigabitEthernet0/0
 no passive-interface GigabitEthernet0/1
 network 10.1.0.0 0.0.255.255 area 1
 network 172.16.0.0 0.0.0.3 area 0
exit

! Mark transit links point-to-point to skip DR/BDR wait timers
interface GigabitEthernet0/0
 description Link to CORE-1 (Area 0)
 ip ospf network point-to-point
exit
```

> [!IMPORTANT] Security Best Practice
> Use `passive-interface default` and explicitly enable only true router-to-router links. This stops user-facing LANs from receiving Hello packets or injecting rogue OSPF adjacencies.

## Neighbor Authentication

Protect routing updates from spoofing by enabling OSPF interface authentication:

```cisco-ios
interface GigabitEthernet0/0
 ip ospf authentication message-digest
 ip ospf message-digest-key 1 md5 Str0ngOspfLabKey!
exit
```

## OSPF Neighbor States & Verification

For two routers to reach **FULL** adjacency, their Area ID, Hello/Dead timers, subnet mask, authentication, and MTU must match.

```cisco-ios
ABR-1# show ip ospf neighbor
ABR-1# show ip ospf interface brief
ABR-1# show ip route ospf
ABR-1# show ip ospf database
```

| Symptom | Most Common Cause |
| :--- | :--- |
| Stuck in `INIT` | One-way Hello / ACL blocking protocol `89` |
| Stuck in `2-WAY` | Normal between two `DROTHER` routers |
| Stuck in `EXSTART` | Interface MTU mismatch on transit link |
| No neighbor seen | Area ID mismatch, subnet mismatch, or passive-interface set |
