---
title: "មគ្គុទ្ទេសក៍អនុវត្តពេញលេញអំពី IPv4 Subnetting និង VLSM"
category: "networking"
subcategory: "subnetting-vlsm"
description: "ស្ទាត់ជំនាញ CIDR, វិធីគណនា block size លឿន, wildcard mask និងការបែងចែក VLSM ជាក់ស្តែង។"
author: "Nuth Kach"
date: "2026-12-18"
readingTime: 10
difficulty: "beginner"
image: "assets/images/diagrams/vlsm-subnet-map.svg"
tags: ["subnetting", "vlsm", "ipv4", "cidr"]
---

IPv4 Subnetting គឺជាជំនាញគ្រឹះសំខាន់បំផុតក្នុងផ្នែកបណ្តាញ និងសន្តិសុខ។ វាជួយឱ្យអ្នកបែងចែក VLAN, កំណត់ Cisco ACL wildcard masks និងរៀបចំតំបន់ Firewall បានយ៉ាងមានប្រសិទ្ធភាព។

![VLSM Allocation Blueprint](assets/images/diagrams/vlsm-subnet-map.svg "គម្រោងបែងចែក VLSM ពីបណ្តាញគោល 192.168.10.0/24")

## តារាង CIDR រហ័ស

| Prefix | Subnet Mask | Wildcard Mask | IP សរុប | Host ប្រើបាន |
| :---: | :--- | :--- | :---: | :---: |
| `/24` | `255.255.255.0` | `0.0.0.255` | 256 | 254 |
| `/25` | `255.255.255.128` | `0.0.0.127` | 128 | 126 |
| `/26` | `255.255.255.192` | `0.0.0.63` | 64 | 62 |
| `/27` | `255.255.255.224` | `0.0.0.31` | 32 | 30 |
| `/28` | `255.255.255.240` | `0.0.0.15` | 16 | 14 |
| `/30` | `255.255.255.252` | `0.0.0.3` | 4 | 2 |

> [!TIP] រូបមន្តគណនា Host
> ចំនួន Host ប្រើបាន = `2^h - 2` (ដក Network ID និង Broadcast address)។

## គោលការណ៍ VLSM (បែងចែកពីធំទៅតូច)

ឧទាហរណ៍សម្រាប់បណ្តាញ `192.168.10.0/24`៖

| ផ្នែក | Host ត្រូវការ | បណ្តាញ CIDR | ជួរ IP ប្រើបាន | Broadcast |
| :--- | :---: | :--- | :--- | :--- |
| Staff LAN | 100 | `192.168.10.0/25` | `.1 – .126` | `.127` |
| Servers VLAN | 50 | `192.168.10.128/26` | `.129 – .190` | `.191` |
| Management | 20 | `192.168.10.192/27` | `.193 – .222` | `.223` |
| WAN P2P | 2 | `192.168.10.224/30` | `.225 – .226` | `.227` |

## ឧទាហរណ៍កំណត់លើ Cisco IOS

```cisco-ios
Router(config)# interface GigabitEthernet0/0.10
Router(config-subif)# encapsulation dot1Q 10
Router(config-subif)# ip address 192.168.10.1 255.255.255.128
Router(config)# interface GigabitEthernet0/1
Router(config-if)# ip address 192.168.10.225 255.255.255.252
```

> [!IMPORTANT] សាកល្បងឧបករណ៍គណនា
> ប្រើ [កម្មវិធីគណនា IPv4 Subnet & VLSM](tools/index.html#calculator) នៅលើទំព័រឧបករណ៍ ដើម្បីផ្ទៀងផ្ទាត់ទម្រង់ Binary និង VLSM ដោយស្វ័យប្រវត្តិ។
