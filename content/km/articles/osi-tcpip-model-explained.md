---
title: "ការពន្យល់ម៉ូដែល OSI និង TCP/IP៖ របៀបដែលទិន្នន័យធ្វើដំណើរលើបណ្តាញ"
category: "networking"
subcategory: "tcpip-osi-model"
description: "ស្វែងយល់ពីស្រទាប់ទាំង ៧ នៃ OSI, TCP/IP encapsulation, PDUs, TCP និង UDP ព្រមទាំងវិធីដោះស្រាយបញ្ហាតាមស្រទាប់។"
author: "Nuth Kach"
date: "2026-12-20"
readingTime: 8
difficulty: "beginner"
image: "assets/images/diagrams/osi-tcpip-stack.svg"
tags: ["osi-model", "tcp-ip", "networking-fundamentals", "encapsulation"]
---

រាល់ពេលអ្នកបើកគេហទំព័រ HTTPS ឬប្រើពាក្យបញ្ជា `ping` កុំព្យូទ័ររបស់អ្នកបញ្ជូនទិន្នន័យឆ្លងកាត់ស្រទាប់ protocol ដែលមានរចនាសម្ព័ន្ធច្បាស់លាស់។ ការយល់ដឹងពី **ម៉ូដែល OSI (៧ ស្រទាប់)** និង **ម៉ូដែល TCP/IP (៤ ស្រទាប់)** ជួយឱ្យអ្នករចនាបណ្តាញ វិភាគ packet និងដោះស្រាយបញ្ហាបានលឿន។

![OSI 7-Layer Model vs TCP/IP Model](assets/images/diagrams/osi-tcpip-stack.svg "ការប្រៀបធៀប OSI និង TCP/IP ជាមួយ PDUs និងឧទាហរណ៍ protocols")

## ហេតុអ្វីបានជាមានម៉ូដែលពីរ?

ម៉ូដែល **OSI** ត្រូវបានបង្កើតឡើងជាឯកសារយោងស្តង់ដារសម្រាប់ការសិក្សា និងការរកបញ្ហាបណ្តាញ។ ចំណែកម៉ូដែល **TCP/IP** ឆ្លុះបញ្ចាំងដោយផ្ទាល់ពី protocol ពិតដែលដំណើរការលើអ៊ីនធឺណិតបច្ចុប្បន្ន ដោយបង្រួមស្រទាប់ ៧–៥ មកជា **Application** និងស្រទាប់ ២–១ មកជា **Network Access**។

> [!TIP] គន្លឹះសំខាន់
> វិស្វករបណ្តាញនិយាយជាលេខស្រទាប់ OSI (ឧ. "បញ្ហា Layer 2 VLAN" ឬ "ត្រូវបានប្លុកនៅ Layer 4") ទោះបីបណ្តាញពិតដំណើរការ TCP/IP ក៏ដោយ។

## ស្រទាប់ទាំង ៧ និង Protocols

| ស្រទាប់ | ឈ្មោះ | PDU | តួនាទីសំខាន់ | ឧទាហរណ៍ |
| :---: | :--- | :--- | :--- | :--- |
| 7 | Application | Data | សេវាកម្មបណ្តាញសម្រាប់អ្នកប្រើ | HTTP/HTTPS, DNS, SSH, DHCP |
| 6 | Presentation | Data | Encoding, compression, encryption | TLS, JSON, UTF-8 |
| 5 | Session | Data | ការគ្រប់គ្រង session | RPC, TLS sessions |
| 4 | Transport | Segment | ភាពជឿជាក់ និងលេខ port | TCP, UDP |
| 3 | Network | Packet | អាសយដ្ឋាន IP និង routing | IPv4, IPv6, ICMP, Routers |
| 2 | Data Link | Frame | ការបញ្ជូនតាម MAC address | Ethernet, 802.1Q, Switches |
| 1 | Physical | Bits | សញ្ញាអគ្គិសនី ពន្លឺ ឬ RF | Cat6, Fiber, Wi-Fi |

## Encapsulation និង TCP vs UDP

ពេលបញ្ជូនទិន្នន័យចុះក្រោម ស្រទាប់នីមួយៗបន្ថែម header ផ្ទាល់ខ្លួន៖ **Data → Segment → Packet → Frame → Bits**។ នៅ Layer 4៖

- **TCP:** ភ្ជាប់ទំនាក់ទំនងមុន (`SYN` → `SYN-ACK` → `ACK`), ធានាលំដាប់ និងបញ្ជូនឡើងវិញ (HTTPS, SSH)។
- **UDP:** លឿន និងស្រាល គ្មានការបញ្ជូនឡើងវិញដោយស្វ័យប្រវត្តិ (DNS, DHCP, VoIP, WireGuard)។

## ជំហានដោះស្រាយបញ្ហាតាមស្រទាប់

```bash
# Layer 1 & 2: ពិនិត្យស្ថានភាព link និង neighbor table
ip -br link show
ip neigh show

# Layer 3: ពិនិត្យ IP, default gateway និង routing
ip -br addr show
ip route show
ping -c 4 10.10.10.1

# Layer 4: ពិនិត្យ ports ដែលកំពុងបើក
ss -tulpn
nc -zv 10.10.20.10 443

# Layer 7: ពិនិត្យ DNS និង HTTPS
dig +short example.com
curl -I https://example.com
```
