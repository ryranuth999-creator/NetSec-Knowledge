---
title: "មគ្គុទ្ទេសក៍កំណត់ OSPF Single-Area និង Multi-Area"
category: "networking"
subcategory: "ospf-eigrp"
description: "សិក្សាពី neighbor states, ការបោះឆ្នោត DR/BDR, Area 0 backbone, ការកែ bandwidth និងពាក្យបញ្ជាផ្ទៀងផ្ទាត់។"
author: "Nuth Kach"
date: "2026-12-12"
readingTime: 10
difficulty: "intermediate"
image: "assets/images/diagrams/ospf-multi-area.svg"
tags: ["ospf", "routing", "cisco", "area-0"]
---

**OSPF (Open Shortest Path First)** គឺជា Interior Gateway Protocol (IGP) ស្តង់ដារបើកចំហដ៏ពេញនិយមបំផុត។ វាប្រើក្បួន Dijkstra SPF ដើម្បីគណនាផ្លូវខ្លីបំផុត និងគ្មាន loop ដោយស្វ័យប្រវត្តិ។

![Multi-Area OSPF Topology](assets/images/diagrams/ospf-multi-area.svg "Area 0 backbone ភ្ជាប់ Area 1 និង Area 2 តាម ABRs")

## គោលការណ៍សំខាន់ៗ

- **Administrative Distance:** `110` លើ Cisco IOS។
- **Metric (Cost):** ត្រូវដំឡើង `auto-cost reference-bandwidth 10000` ដើម្បីឱ្យតំណ Gigabit និង 10G មាន cost ខុសគ្នា។
- **Area 0 (Backbone):** គ្រប់ Area ផ្សេងៗត្រូវតែភ្ជាប់ផ្ទាល់ទៅ Area 0 តាមរយៈ ABR។

## ការកំណត់ Multi-Area OSPF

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
```

## ពាក្យបញ្ជាផ្ទៀងផ្ទាត់

```cisco-ios
ABR-1# show ip ospf neighbor
ABR-1# show ip route ospf
ABR-1# show ip ospf database
```
