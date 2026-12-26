---
title: "មូលដ្ឋានគ្រឹះ Firewall, Extended ACL និង NAT/PAT"
category: "network-security"
subcategory: "firewall"
description: "ការពារ LAN និង DMZ ដោយគោលនយោបាយ default-deny, លំដាប់ ACL ត្រឹមត្រូវ និង outbound PAT overload។"
author: "Nuth Kach"
date: "2026-12-10"
readingTime: 9
difficulty: "intermediate"
image: "assets/images/diagrams/firewall-dmz-nat.svg"
tags: ["firewall", "acl", "nat-pat", "dmz", "network-security"]
---

**Perimeter Firewall** ជាអ្នកត្រួតពិនិត្យចរាចរណ៍រវាង Internet (Untrusted), DMZ និងបណ្តាញខាងក្នុង (Trusted LAN)។ ការប្រើ stateful rules, **Extended ACLs** និង **NAT/PAT** បង្កើតបានជាការការពារជាស្រទាប់ដ៏រឹងមាំ។

![Firewall DMZ and NAT Architecture](assets/images/diagrams/firewall-dmz-nat.svg "ការបែងចែក WAN, DMZ VLAN 50 និង Trusted LAN")

## គោលការណ៍ Firewall

1. **Top-Down First-Match:** វិធានត្រូវបានពិនិត្យតាមលំដាប់ពីលើចុះក្រោម។
2. **Implicit Deny All:** ចរាចរណ៍ដែលមិនបានអនុញ្ញាតជាក់លាក់នឹងត្រូវទប់ស្កាត់។
3. **Least Privilege:** បើកតែ IP និង Port ដែលចាំបាច់ (ឧ. `TCP 443`)។

## Cisco Extended ACL & PAT Overload

```cisco-ios
ip access-list extended ACL_WAN_TO_DMZ
 permit tcp any host 172.16.50.10 eq 443
 deny ip any any log
exit

access-list 10 permit 10.10.10.0 0.0.0.255
ip nat inside source list 10 interface GigabitEthernet0/0 overload
ip nat inside source static tcp 172.16.50.10 443 203.0.113.10 443
```

## ការផ្ទៀងផ្ទាត់

```cisco-ios
Router# show access-lists
Router# show ip nat translations
Router# show ip nat statistics
```
