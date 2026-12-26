---
title: "VLAN, 802.1Q Trunking និង Inter-VLAN Routing (Cisco & MikroTik)"
category: "networking"
subcategory: "vlan-trunking"
description: "រចនាការបែងចែក Layer 2 ជាមួយ 802.1Q trunk, native VLAN និង Router-on-a-Stick លើ Cisco និង MikroTik។"
author: "Nuth Kach"
date: "2026-12-15"
readingTime: 9
difficulty: "intermediate"
image: "assets/images/diagrams/vlan-intervlan.svg"
tags: ["vlan", "trunking", "cisco", "mikrotik"]
---

**VLAN (Virtual LAN)** ជួយបំបែក Switch រូបវន្តមួយទៅជាបណ្តាញ Layer 2 ដាច់ដោយឡែកជាច្រើន កាត់បន្ថយ broadcast traffic និងបង្កើនសន្តិសុខដោយទប់ស្កាត់ការផ្លាស់ទីឆ្លងផ្នែក (lateral movement)។

![VLAN and 802.1Q Trunking Topology](assets/images/diagrams/vlan-intervlan.svg "VLAN 10, 20, 30 និង 99 ភ្ជាប់តាម 802.1Q Trunk ទៅ Router R1")

## Access Port និង Trunk Port

- **Access Port:** បញ្ជូនទិន្នន័យសម្រាប់ VLAN តែមួយ (សម្រាប់ PC, Printer, Server)។
- **Trunk Port:** បញ្ជូនទិន្នន័យ VLAN ច្រើនក្នុងខ្សែតែមួយ ដោយប្រើស្លាក **IEEE 802.1Q** (4 bytes)។

## ការកំណត់លើ Cisco IOS

```cisco-ios
vlan 10
 name STAFF
vlan 20
 name SERVERS
vlan 30
 name GUEST
vlan 99
 name MGMT
exit

interface GigabitEthernet0/1
 switchport trunk encapsulation dot1q
 switchport mode trunk
 switchport trunk native vlan 99
 switchport trunk allowed vlan 10,20,30,99
 switchport nonegotiate
exit
```

## ការកំណត់លើ MikroTik RouterOS

```mikrotik
/interface vlan add name=vlan10-staff vlan-id=10 interface=ether2
/interface vlan add name=vlan20-servers vlan-id=20 interface=ether2
/interface vlan add name=vlan30-guest vlan-id=30 interface=ether2
/ip address add address=10.10.10.1/24 interface=vlan10-staff
/ip address add address=10.10.20.1/24 interface=vlan20-servers
/ip firewall filter add chain=forward in-interface=vlan30-guest dst-address=10.10.0.0/16 action=drop
```

## ការផ្ទៀងផ្ទាត់

```cisco-ios
SW-CORE-01# show vlan brief
SW-CORE-01# show interfaces trunk
R1# show ip route connected
```
