---
title: "មន្ទីរពិសោធន៍ Cisco Packet Tracer៖ រចនាបណ្តាញ Campus ខ្នាតតូច"
category: "practical-labs"
subcategory: "packet-tracer"
description: "បង្កើត Campus Lab ពេញលេញជាមួយ VLAN, LACP EtherChannel, RSTP, DHCP relay និងវិធីដោះស្រាយបញ្ហា។"
author: "Nuth Kach"
date: "2026-11-24"
readingTime: 10
difficulty: "beginner"
image: "assets/images/cover-labs.svg"
tags: ["packet-tracer", "lab", "vlan", "dhcp", "troubleshooting"]
---

**Cisco Packet Tracer** អនុញ្ញាតឱ្យអ្នកអនុវត្ត Switching, VLAN, EtherChannel, RSTP និង DHCP ដោយឥតគិតថ្លៃ។

![Campus VLAN Topology](assets/images/diagrams/vlan-intervlan.svg "ប្លង់ Campus VLAN និង Router-on-a-Stick")

## កំណត់ RSTP និង LACP EtherChannel

```cisco-ios
spanning-tree mode rapid-pvst
spanning-tree vlan 10,20,30,99 root primary

interface range GigabitEthernet0/1 - 2
 channel-group 1 mode active
exit

interface Port-channel1
 switchport trunk encapsulation dot1q
 switchport mode trunk
 switchport trunk allowed vlan 10,20,30,99
exit
```

## ការផ្ទៀងផ្ទាត់

```cisco-ios
SW-CORE-01# show etherchannel summary
SW-CORE-01# show spanning-tree vlan 10
R1# show ip dhcp binding
```
