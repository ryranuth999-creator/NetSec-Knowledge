---
title: "OSI & TCP/IP Models Explained: How Data Travels Across a Network"
category: "networking"
subcategory: "tcpip-osi-model"
description: "Understand all 7 OSI layers, TCP/IP encapsulation, PDUs, TCP vs UDP, and how to troubleshoot layer by layer using real CLI tools."
author: "Nuth Kach"
date: "2026-12-20"
readingTime: 8
difficulty: "beginner"
image: "assets/images/diagrams/osi-tcpip-stack.svg"
tags: ["osi-model", "tcp-ip", "networking-fundamentals", "encapsulation"]
---

Every time you open an HTTPS website or run `ping`, your computer passes data through a structured stack of protocols. Understanding the **OSI 7-Layer Model** and the **TCP/IP 4-Layer Model** gives you a clear mental map for designing networks, reading packet captures, and troubleshooting outages fast.

![OSI 7-Layer Model vs TCP/IP Model and Encapsulation](assets/images/diagrams/osi-tcpip-stack.svg "OSI vs TCP/IP mapping with PDUs and example protocols")

## Why Two Models Exist

The **OSI (Open Systems Interconnection)** model was created as a universal teaching and troubleshooting reference dividing communication into seven distinct responsibilities. The **TCP/IP** model maps more closely to the real protocols powering the modern internet, grouping the top three OSI layers into **Application** and the bottom two into **Network Access**.

> [!TIP] Key Takeaway
> Engineers talk in OSI layer numbers ("that looks like a Layer 2 VLAN issue" or "blocked at Layer 4") even though real networks run TCP/IP protocols.

## The Seven Layers & Real Protocols

| OSI Layer | Name | PDU | Core Responsibility | Common Protocols / Devices |
| :---: | :--- | :--- | :--- | :--- |
| 7 | Application | Data | User-facing network services | HTTP/HTTPS, DNS, SSH, DHCP |
| 6 | Presentation | Data | Encoding, compression, encryption | TLS, JSON, UTF-8 |
| 5 | Session | Data | Dialog setup & session control | RPC, NetBIOS, TLS sessions |
| 4 | Transport | Segment | End-to-end reliability & ports | TCP, UDP |
| 3 | Network | Packet | Logical addressing & routing | IPv4, IPv6, ICMP, Routers |
| 2 | Data Link | Frame | Local delivery via MAC addresses | Ethernet, 802.1Q, Switches |
| 1 | Physical | Bits | Electrical, optical, or RF signals | Cat6, Fiber, Wi-Fi radio |

## Encapsulation & Decapsulation

When a host sends data downward through the stack, each layer wraps the payload with its own header (and trailer at Layer 2):

1. **Application** builds the HTTP request payload.
2. **Transport** adds a TCP header with source/destination ports (e.g., ephemeral `51422` → `443`).
3. **Network** wraps the segment in an IP packet (`10.10.10.25` → `93.184.216.34`).
4. **Data Link** adds Ethernet source/destination MAC addresses and an FCS error-check trailer.
5. **Physical** transmits raw bits across copper, fiber, or wireless spectrum.

On the destination server, the exact reverse (**decapsulation**) strips off each header until the web server receives the original HTTP payload.

## TCP vs UDP at Layer 4

Choosing between TCP and UDP affects reliability, latency, and firewall behavior:

- **TCP (Transmission Control Protocol):** Connection-oriented (`SYN` → `SYN-ACK` → `ACK`), ordered delivery, error retransmission, flow control. Used for HTTPS, SSH, SFTP, and database connections.
- **UDP (User Datagram Protocol):** Connectionless, minimal header overhead, no retransmission built in. Used for DNS queries, DHCP, NTP, VoIP, and WireGuard VPN.

## Layer-by-Layer Troubleshooting Workflow

Instead of guessing when an application fails, walk systematically from Layer 1 upward:

```bash
# Layer 1 & 2: Confirm link state (UP) and MAC/neighbor table
ip -br link show
ip neigh show

# Layer 3: Verify IP, default gateway, and routing reachability
ip -br addr show
ip route show
ping -c 4 10.10.10.1

# Layer 4: Verify TCP port reachability and listening sockets
ss -tulpn
nc -zv 10.10.20.10 443

# Layer 7: Inspect DNS resolution and HTTPS response headers
dig +short example.com
curl -I https://example.com
```

> [!NOTE] Bottom-Up vs Top-Down
> If **nobody** can reach the network, start at Layer 1 (cables, link LEDs, power). If **only one web app** fails while ping works, start at Layer 4 and Layer 7 (firewall ports, DNS, TLS certs).

## Summary

- Use the **OSI model** to isolate where packets fail during troubleshooting.
- Memorize the **PDU names**: Data → Segment → Packet → Frame → Bits.
- Pair theory with **Wireshark** or `tcpdump` to see every header live on the wire.
