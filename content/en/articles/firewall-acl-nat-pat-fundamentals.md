---
title: "Firewall Rules, Extended ACLs & NAT/PAT Fundamentals"
category: "network-security"
subcategory: "firewall"
description: "Protect internal LANs and DMZ web servers with default-deny firewall policies, properly ordered ACLs, and outbound PAT overload."
author: "Nuth Kach"
date: "2026-12-10"
readingTime: 9
difficulty: "intermediate"
image: "assets/images/diagrams/firewall-dmz-nat.svg"
tags: ["firewall", "acl", "nat-pat", "dmz", "network-security"]
---

A perimeter firewall is the traffic gatekeeper between untrusted external networks, semi-trusted **DMZ** servers, and trusted internal **LAN** subnets. Combining stateful inspection, disciplined **Access Control Lists (ACLs)**, and **NAT/PAT** builds strong baseline defense in depth.

![Perimeter Firewall, DMZ Segmentation and NAT/PAT Architecture](assets/images/diagrams/firewall-dmz-nat.svg "Default-deny perimeter separating Untrusted WAN, DMZ VLAN 50, and Trusted LAN")

## Firewall Policy Principles

1. **Top-Down First-Match:** Packets are tested sequentially from rule 1 downward. The first match wins.
2. **Implicit Deny All:** Anything not explicitly permitted is dropped at the bottom.
3. **Least Privilege:** Open only exact destination IP + protocol + port tuples (e.g., `TCP 443`), never `permit ip any any` to production servers.
4. **Stateful Tracking:** Allow return traffic automatically for established sessions initiated from trusted zones.

## Named Extended ACLs (Cisco IOS)

Place **Extended ACLs** close to the source so unwanted packets are dropped early before crossing the core.

```cisco-ios
! Restrict DMZ inbound traffic to HTTPS only + block DMZ->LAN new sessions
ip access-list extended ACL_WAN_TO_DMZ
 remark Allow public HTTPS to Web Server in DMZ
 permit tcp any host 172.16.50.10 eq 443
 remark Deny all other inbound traffic and log
 deny ip any any log
exit

interface GigabitEthernet0/0
 description Outside WAN Interface
 ip access-group ACL_WAN_TO_DMZ in
exit
```

## NAT and PAT (Port Address Translation)

Because private RFC 1918 addresses (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`) are not routable on the public internet, edge devices translate them:

- **Static NAT (1:1):** Maps one private IP to one public IP (classic server mapping).
- **Dynamic NAT:** Maps private IPs from a pool of public IPs.
- **PAT / Overload (Many:1):** Shares one public IP across hundreds of internal hosts using unique Layer 4 source port numbers.

```cisco-ios
! Configure outbound PAT overload on Cisco IOS
access-list 10 permit 10.10.10.0 0.0.0.255

interface GigabitEthernet0/1
 description Inside LAN
 ip nat inside
exit

interface GigabitEthernet0/0
 description Outside WAN
 ip nat outside
exit

ip nat inside source list 10 interface GigabitEthernet0/0 overload
! Static port forward (DNAT) for public HTTPS to DMZ reverse proxy
ip nat inside source static tcp 172.16.50.10 443 203.0.113.10 443
```

## Equivalent MikroTik Rules

```mikrotik
/ip firewall filter
add chain=forward connection-state=established,related action=accept
add chain=forward connection-state=invalid action=drop
add chain=forward in-interface=ether1-wan dst-address=172.16.50.10 protocol=tcp dst-port=443 action=accept
add chain=forward in-interface=vlan50-dmz out-interface=vlan10-lan connection-state=new action=drop comment="Block DMZ->LAN"
add chain=forward in-interface=ether1-wan action=drop comment="Default drop inbound"

/ip firewall nat
add chain=srcnat out-interface=ether1-wan src-address=10.10.10.0/24 action=masquerade
```

## Verification Commands

```cisco-ios
Router# show access-lists
Router# show ip nat translations
Router# show ip nat statistics
```

> [!WARNING] Common Pitfall
> Forgetting to mark `ip nat inside` and `ip nat outside` on the correct interfaces is the #1 reason PAT counters remain zero in labs.
