/* ==========================================================================
   NetSec Knowledge — Site Configuration, Categories, Tools & Labs Data
   Pure static data store (zero backend required)
   ========================================================================== */

(function () {
  'use strict';

  function getRoot() {
    return (document.documentElement.getAttribute('data-root') || '.').replace(/\/+$/, '');
  }

  function resolvePath(relPath) {
    if (!relPath) return '';
    if (/^(https?:|mailto:|tel:|#|data:)/i.test(relPath)) return relPath;
    const clean = relPath.replace(/^\.?\//, '');
    const root = getRoot();
    return root === '.' ? './' + clean : root + '/' + clean;
  }

  function getArticleUrl(article) {
    if (!article || !article.slug) return resolvePath('articles/index.html');
    if (article.source === 'api') {
      return resolvePath('article/index.html?slug=' + encodeURIComponent(article.slug) + '&source=api');
    }
    if (article.hasStaticPage) {
      return resolvePath('articles/' + article.slug + '/index.html');
    }
    return resolvePath('article/index.html?slug=' + encodeURIComponent(article.slug));
  }

  const SITE_CONFIG = {
    name: 'NetSec Knowledge',
    tagline: {
      en: 'Learn Networking. Understand Security. Share Knowledge.',
      km: 'រៀនបណ្តាញកុំព្យូទ័រ។ យល់ពីសន្តិសុខ។ ចែករំលែកចំណេះដឹង។'
    },
    siteUrl: 'https://netsec.42web.io',
    // Localhost -> local PHP server; InfinityFree (*.42web.io) -> same-origin /backend/public; GitHub Pages -> static mode
    apiBaseUrl: /^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname)
      ? 'http://127.0.0.1:8080'
      : window.location.hostname.endsWith('42web.io')
        ? '/backend/public'
        : '',
    author: {
      name: 'Nuth Kach',
      role: {
        en: 'Network & Cybersecurity Enthusiast · Technical Writer',
        km: 'អ្នកស្រលាញ់ផ្នែកបណ្តាញ និងសន្តិសុខសាយប័រ · អ្នកសរសេរអត្ថបទបច្ចេកទេស'
      },
      email: 'contact@netsecknowledge.example',
      github: 'https://github.com/ryranuth999-creator/NetSec-Knowledge',
      linkedin: 'https://linkedin.com/in/netsec-knowledge',
      telegram: 'https://t.me/netsecknowledge',
      avatar: 'assets/images/author-emblem.svg'
    }
  };

  /* All 6 Main Categories & ALL 48 Subcategories */
  const CATEGORIES = [
    {
      id: 'networking',
      icon: 'network',
      image: 'assets/images/cover-networking.svg',
      name: { en: 'Networking', km: 'បណ្តាញកុំព្យូទ័រ (Networking)' },
      desc: {
        en: 'Core enterprise switching, routing protocols, IP addressing, and vendor CLI workflows across Cisco and MikroTik.',
        km: 'មូលដ្ឋានគ្រឹះនៃ Switching, Routing, ការគ្រប់គ្រងអាសយដ្ឋាន IP និងការកំណត់ Cisco និង MikroTik។'
      },
      subcategories: [
        { id: 'networking-fundamentals', name: { en: 'Networking Fundamentals', km: 'មូលដ្ឋានគ្រឹះបណ្តាញ' }, desc: { en: 'Topologies, cables, LAN/WAN concepts, Ethernet frames, and unicast/broadcast.', km: 'ប្រភេទ Topology, ខ្សែ, LAN/WAN, Ethernet frame និង unicast/broadcast។' } },
        { id: 'tcpip-osi-model', name: { en: 'TCP/IP and OSI Model', km: 'ម៉ូដែល TCP/IP និង OSI' }, desc: { en: 'Seven-layer encapsulation, TCP handshakes, UDP, ports, and packet flow.', km: 'Encapsulation ៧ ស្រទាប់, TCP handshake, UDP, ports និងដំណើរ packet។' } },
        { id: 'ipv4-ipv6', name: { en: 'IPv4 and IPv6', km: 'IPv4 និង IPv6' }, desc: { en: 'Address classes, RFC1918 private ranges, IPv6 prefixes, and SLAAC.', km: 'Class អាសយដ្ឋាន, ជួរឯកជន RFC1918, prefix នៃ IPv6 និង SLAAC។' } },
        { id: 'subnetting-vlsm', name: { en: 'Subnetting and VLSM', km: 'Subnetting និង VLSM' }, desc: { en: 'CIDR calculation, variable-length masking, and address summarization.', km: 'ការគណនា CIDR, VLSM និងការសង្ខេបបណ្តាញ (summarization)។' } },
        { id: 'vlan-trunking', name: { en: 'VLAN and Trunking', km: 'VLAN និង Trunking' }, desc: { en: 'IEEE 802.1Q tagging, native VLANs, Router-on-a-Stick, and SVI routing.', km: '802.1Q tagging, native VLAN, Router-on-a-Stick និង SVI routing។' } },
        { id: 'stp-etherchannel', name: { en: 'STP and EtherChannel', km: 'STP និង EtherChannel' }, desc: { en: 'Loop prevention with RSTP, root bridge election, LACP, and PAgP bundling.', km: 'ការការពារ loop ដោយ RSTP, root bridge, LACP និង PAgP។' } },
        { id: 'static-dynamic-routing', name: { en: 'Static and Dynamic Routing', km: 'Static និង Dynamic Routing' }, desc: { en: 'Administrative distance, floating static routes, and protocol selection.', km: 'Administrative distance, floating static routes និងការជ្រើសរើស protocol។' } },
        { id: 'ospf-eigrp', name: { en: 'OSPF and EIGRP', km: 'OSPF និង EIGRP' }, desc: { en: 'Link-state LSAs, areas, DR/BDR election, EIGRP feasibility, and metrics.', km: 'LSAs, areas, ការបោះឆ្នោត DR/BDR, EIGRP feasibility និង metric។' } },
        { id: 'dhcp-dns', name: { en: 'DHCP and DNS', km: 'DHCP និង DNS' }, desc: { en: 'DORA lease cycle, relay agents, authoritative records, and DNS security.', km: 'វដ្ត DORA, relay agent, records និងសន្តិសុខ DNS។' } },
        { id: 'cisco-mikrotik', name: { en: 'Cisco and MikroTik', km: 'Cisco និង MikroTik' }, desc: { en: 'Side-by-side Cisco IOS and RouterOS configuration patterns and tips.', km: 'ការប្រៀបធៀបការកំណត់ Cisco IOS និង MikroTik RouterOS។' } }
      ]
    },
    {
      id: 'network-security',
      icon: 'shield',
      image: 'assets/images/cover-security.jpg',
      name: { en: 'Network Security', km: 'សន្តិសុខបណ្តាញ (Network Security)' },
      desc: {
        en: 'Perimeter defenses, packet filtering, encrypted tunnels, intrusion detection, segmentation, and device hardening.',
        km: 'ការការពារបរិមាត្រ, ការច្រោះ packet, VPN tunnel, IDS/IPS, ការបែងចែកបណ្តាញ និង Hardening។'
      },
      subcategories: [
        { id: 'firewall', name: { en: 'Firewall', km: 'Firewall (ជញ្ជាំងភ្លើង)' }, desc: { en: 'Stateful inspection, zone-based rules, DMZ design, and default-deny policies.', km: 'Stateful inspection, zone-based rules, DMZ និងគោលនយោបាយ default-deny។' } },
        { id: 'acl', name: { en: 'Access Control Lists', km: 'Access Control Lists (ACL)' }, desc: { en: 'Standard, extended, and named ACL ordering, wildcard masks, and placement.', km: 'Standard, extended, named ACL, wildcard masks និងទីតាំងដាក់។' } },
        { id: 'nat-pat', name: { en: 'NAT and PAT', km: 'NAT និង PAT' }, desc: { en: 'Static NAT, dynamic pools, PAT overload, and inbound port forwarding.', km: 'Static NAT, dynamic pool, PAT overload និង port forwarding។' } },
        { id: 'vpn-ipsec', name: { en: 'VPN and IPsec', km: 'VPN និង IPsec' }, desc: { en: 'IKEv2 Phase 1/2 negotiation, ESP encryption, PFS, and site-to-site tunnels.', km: 'IKEv2 Phase 1/2, ESP encryption, PFS និង site-to-site tunnel។' } },
        { id: 'ids-ips', name: { en: 'IDS and IPS', km: 'IDS និង IPS' }, desc: { en: 'Suricata, Snort signatures, anomaly detection, and inline prevention modes.', km: 'Suricata, Snort signatures, anomaly detection និងរបៀប inline prevention។' } },
        { id: 'network-segmentation', name: { en: 'Network Segmentation', km: 'ការបែងចែកបណ្តាញ (Segmentation)' }, desc: { en: 'Zero-trust zones, micro-segmentation, management VLANs, and guest isolation.', km: 'Zero-trust zones, micro-segmentation, management VLAN និង guest isolation។' } },
        { id: 'wireless-security', name: { en: 'Wireless Security', km: 'សន្តិសុខ Wireless (Wi-Fi)' }, desc: { en: 'WPA3-SAE, 802.1X RADIUS enterprise auth, rogue AP checks, and tuning.', km: 'WPA3-SAE, 802.1X RADIUS, ការរក rogue AP និងការការពារ Wi-Fi។' } },
        { id: 'network-monitoring', name: { en: 'Network Monitoring', km: 'ការតាមដានបណ្តាញ' }, desc: { en: 'SNMPv3, NetFlow/sFlow, syslog centralization, and uptime telemetry.', km: 'SNMPv3, NetFlow/sFlow, syslog កណ្តាល និង uptime telemetry។' } },
        { id: 'network-hardening', name: { en: 'Network Hardening', km: 'ការពង្រឹងសន្តិសុខបណ្តាញ (Hardening)' }, desc: { en: 'Disable legacy services, SSHv2, DHCP snooping, DAI, and port security.', km: 'បិទសេវាចាស់ៗ, SSHv2, DHCP snooping, DAI និង port security។' } }
      ]
    },
    {
      id: 'general-security',
      icon: 'lock',
      image: 'assets/images/cover-crypto.svg',
      name: { en: 'General Security', km: 'សន្តិសុខទូទៅ (General Security)' },
      desc: {
        en: 'Foundational cybersecurity principles, identity & access control, cryptography, risk frameworks, and human defense.',
        km: 'គោលការណ៍សន្តិសុខសាយប័រ, ការផ្ទៀងផ្ទាត់អត្តសញ្ញាណ, គ្រីបតូក្រាហ្វី, ការគ្រប់គ្រងហានិភ័យ និងការយល់ដឹង។'
      },
      subcategories: [
        { id: 'cybersecurity-fundamentals', name: { en: 'Cybersecurity Fundamentals', km: 'មូលដ្ឋានគ្រឹះសន្តិសុខសាយប័រ' }, desc: { en: 'Attack lifecycle, threat actors, defense in depth, and security controls.', km: 'វដ្តវាយប្រហារ, threat actors, defense in depth និង security controls។' } },
        { id: 'information-security', name: { en: 'Information Security', km: 'សន្តិសុខព័ត៌មាន' }, desc: { en: 'Policies, data classification, governance, and compliance basics.', km: 'គោលនយោបាយ, ការចាត់ថ្នាក់ទិន្នន័យ, អភិបាលកិច្ច និង compliance។' } },
        { id: 'cia-triad', name: { en: 'CIA Triad', km: 'ត្រីកោណ CIA Triad' }, desc: { en: 'Confidentiality, integrity, availability, and practical real-world controls.', km: 'ភាពសម្ងាត់, ភាពត្រឹមត្រូវ, ភាពអាចប្រើប្រាស់បាន និងវិធានការការពារ។' } },
        { id: 'authn-authz', name: { en: 'Authentication and Authorization', km: 'Authentication និង Authorization' }, desc: { en: 'MFA/FIDO2, RBAC, least privilege, OAuth2, OIDC, and Kerberos basics.', km: 'MFA/FIDO2, RBAC, least privilege, OAuth2, OIDC និង Kerberos។' } },
        { id: 'encryption-cryptography', name: { en: 'Encryption and Cryptography', km: 'Encryption និង Cryptography' }, desc: { en: 'AES vs RSA/ECC, hashing (SHA-256), digital signatures, and TLS/PKI.', km: 'AES និង RSA/ECC, hashing (SHA-256), ហត្ថលេខាឌីជីថល និង TLS/PKI។' } },
        { id: 'password-security', name: { en: 'Password Security', km: 'សន្តិសុខពាក្យសម្ងាត់' }, desc: { en: 'Passphrases, Argon2/bcrypt salting, managers, and credential hygiene.', km: 'Passphrases, Argon2/bcrypt, password managers និងការការពារគណនី។' } },
        { id: 'vulnerability-management', name: { en: 'Vulnerability Management', km: 'ការគ្រប់គ្រងភាពងាយរងគ្រោះ' }, desc: { en: 'CVEs, CVSS scoring, patch cycles, scanning, and remediation tracking.', km: 'CVEs, ពិន្ទុ CVSS, ការធ្វើបច្ចុប្បន្នភាព patch និងការស្កេន។' } },
        { id: 'risk-management', name: { en: 'Risk Management', km: 'ការគ្រប់គ្រងហានិភ័យ' }, desc: { en: 'Likelihood vs impact matrices, mitigation, transfer, and acceptance.', km: 'ម៉ាទ្រីសហានិភ័យ, ការកាត់បន្ថយ, ការផ្ទេរ និងការទទួលយកហានិភ័យ។' } },
        { id: 'security-awareness', name: { en: 'Security Awareness', km: 'ការយល់ដឹងពីសន្តិសុខ' }, desc: { en: 'Phishing recognition, social engineering defense, and safe daily habits.', km: 'ការសម្គាល់ phishing, social engineering និងទម្លាប់សុវត្ថិភាពប្រចាំថ្ងៃ។' } }
      ]
    },
    {
      id: 'security-operations',
      icon: 'radar',
      image: 'assets/images/cover-soc.jpg',
      name: { en: 'Security Operations', km: 'ប្រតិបត្តិការសន្តិសុខ (SOC)' },
      desc: {
        en: 'Monitoring, SIEM engineering, Wazuh detection rules, log correlation, threat intelligence, and incident response.',
        km: 'ការតាមដាន, វិស្វកម្ម SIEM, វិធាន Wazuh, ការវិភាគ log, threat intel និងការឆ្លើយតបឧបទ្ទវហេតុ។'
      },
      subcategories: [
        { id: 'soc-fundamentals', name: { en: 'SOC Fundamentals', km: 'មូលដ្ឋានគ្រឹះ SOC' }, desc: { en: 'Tier 1–3 workflows, triage playbooks, alert fatigue, and KPI metrics.', km: 'លំហូរការងារ Tier 1–3, triage playbooks និងសូចនាករ KPI។' } },
        { id: 'siem', name: { en: 'SIEM', km: 'ប្រព័ន្ធ SIEM' }, desc: { en: 'Log ingestion, normalization, correlation rules, retention, and dashboards.', km: 'ការប្រមូល log, normalization, correlation rules និង dashboards។' } },
        { id: 'wazuh', name: { en: 'Wazuh', km: 'វេទិកា Wazuh' }, desc: { en: 'Agents, decoders, custom XML rules, FIM, SCA, and active response.', km: 'Agents, decoders, XML rules, FIM, SCA និង active response។' } },
        { id: 'log-analysis', name: { en: 'Log Analysis', km: 'ការវិភាគ Log' }, desc: { en: 'Windows Event IDs, Linux auth.log, Sysmon telemetry, and firewall logs.', km: 'Windows Event IDs, Linux auth.log, Sysmon និង firewall logs។' } },
        { id: 'incident-response', name: { en: 'Incident Response', km: 'ការឆ្លើយតបឧបទ្ទវហេតុ (IR)' }, desc: { en: 'NIST 800-61 phases: preparation, detection, containment, recovery, review.', km: 'ដំណាក់កាល NIST 800-61៖ រៀបចំ, រកឃើញ, ទប់ស្កាត់, ស្តារឡើងវិញ។' } },
        { id: 'threat-intelligence', name: { en: 'Threat Intelligence', km: 'Threat Intelligence' }, desc: { en: 'IOCs, TTPs, MITRE ATT&CK mapping, feeds, and proactive hunting.', km: 'IOCs, TTPs, ការផ្គូផ្គង MITRE ATT&CK និង threat hunting។' } },
        { id: 'sec-monitoring', name: { en: 'Security Monitoring', km: 'ការតាមដានសន្តិសុខ' }, desc: { en: 'Continuous visibility, baseline drift detection, and alerting pipelines.', km: 'ភាពមើលឃើញជាបន្តបន្ទាប់, baseline drift និងការជូនដំណឹង។' } }
      ]
    },
    {
      id: 'practical-labs',
      icon: 'terminal',
      image: 'assets/images/cover-labs.svg',
      name: { en: 'Practical Labs', km: 'មន្ទីរពិសោធន៍អនុវត្ត (Labs)' },
      desc: {
        en: 'Hands-on topology blueprints, step-by-step configurations, troubleshooting scenarios, and home-lab guides.',
        km: 'ប្លង់ Topology អនុវត្តជាក់ស្តែង, ការកំណត់មួយជំហានម្តងៗ, ដោះស្រាយបញ្ហា និង home-lab។'
      },
      subcategories: [
        { id: 'packet-tracer', name: { en: 'Cisco Packet Tracer', km: 'Cisco Packet Tracer' }, desc: { en: 'Campus LANs, VLANs, OSPF, DHCP, and ACL simulation topologies.', km: 'ការក្លែងធ្វើ Campus LAN, VLAN, OSPF, DHCP និង ACL។' } },
        { id: 'gns3', name: { en: 'GNS3', km: 'GNS3' }, desc: { en: 'Multi-vendor lab emulations combining routers, Linux VMs, and firewalls.', km: 'មន្ទីរពិសោធន៍ចម្រុះ router, Linux VMs និង firewalls។' } },
        { id: 'eve-ng', name: { en: 'EVE-NG', km: 'EVE-NG' }, desc: { en: 'Browser-based enterprise topology labs with MikroTik CHR and Cisco images.', km: 'មន្ទីរពិសោធន៍លើ browser ជាមួយ MikroTik CHR និង Cisco។' } },
        { id: 'linux-security', name: { en: 'Linux Security', km: 'សន្តិសុខ Linux' }, desc: { en: 'SSH hardening, UFW/nftables, fail2ban, auditd, and permissions.', km: 'SSH hardening, UFW/nftables, fail2ban, auditd និង permissions។' } },
        { id: 'firewall-labs', name: { en: 'Firewall Labs', km: 'មន្ទីរពិសោធន៍ Firewall' }, desc: { en: 'DMZ segmentation, pfSense/OPNsense rules, NAT, and traffic verification.', km: 'ការបែងចែក DMZ, pfSense/OPNsense, NAT និងការផ្ទៀងផ្ទាត់ចរាចរណ៍។' } },
        { id: 'network-troubleshooting', name: { en: 'Network Troubleshooting', km: 'ការដោះស្រាយបញ្ហាបណ្តាញ' }, desc: { en: 'Systematic OSI debugging with ping, traceroute, tcpdump, and show CLI.', km: 'ការរកបញ្ហាតាម OSI ដោយ ping, traceroute, tcpdump និង show CLI។' } },
        { id: 'wazuh-home-lab', name: { en: 'Wazuh Home Lab', km: 'Wazuh Home Lab' }, desc: { en: 'Deploy SIEM manager, enroll Linux/Windows agents, and simulate alerts.', km: 'ដំឡើង Wazuh manager, ភ្ជាប់ agents និងសាកល្បង alerts។' } }
      ]
    },
    {
      id: 'tools-resources',
      icon: 'wrench',
      image: 'assets/images/cover-tools.svg',
      name: { en: 'Tools and Resources', km: 'ឧបករណ៍ និងធនធាន' },
      desc: {
        en: 'Command cheat sheets, reusable configuration templates, subnet calculator, and vetted study references.',
        km: 'សន្លឹកកំណត់ត្រា command, គំរូ config, កម្មវិធីគណនា subnet និងធនធានសិក្សា។'
      },
      subcategories: [
        { id: 'linux-commands', name: { en: 'Linux Commands', km: 'ពាក្យបញ្ជា Linux' }, desc: { en: 'Daily sysadmin & incident triage commands with practical flags.', km: 'ពាក្យបញ្ជាគ្រប់គ្រង និងវិភាគបញ្ហាប្រចាំថ្ងៃ។' } },
        { id: 'networking-commands', name: { en: 'Networking Commands', km: 'ពាក្យបញ្ជាបណ្តាញ' }, desc: { en: 'Cisco IOS, MikroTik RouterOS, and OS diagnostic CLI snippets.', km: 'ពាក្យបញ្ជា Cisco IOS, MikroTik និងឧបករណ៍វិភាគបណ្តាញ។' } },
        { id: 'security-tools', name: { en: 'Security Tools', km: 'ឧបករណ៍សន្តិសុខ' }, desc: { en: 'Wireshark, Nmap, Suricata, Wazuh, Zeek, and OpenSSL overview.', km: 'ការណែនាំ Wireshark, Nmap, Suricata, Wazuh, Zeek និង OpenSSL។' } },
        { id: 'cheat-sheets', name: { en: 'Cheat Sheets', km: 'សន្លឹកសង្ខេប (Cheat Sheets)' }, desc: { en: 'CIDR tables, TCP/UDP port numbers, OSI layers, and quick references.', km: 'តារាង CIDR, លេខ port TCP/UDP, ស្រទាប់ OSI និងសង្ខេបរហ័ស។' } },
        { id: 'config-examples', name: { en: 'Configuration Examples', km: 'គំរូការកំណត់ (Configs)' }, desc: { en: 'Copy-ready baseline configs for routers, switches, firewalls, and SSH.', km: 'គំរូការកំណត់រួចរាល់សម្រាប់ router, switch, firewall និង SSH។' } },
        { id: 'learning-resources', name: { en: 'Learning Resources', km: 'ធនធានសិក្សា' }, desc: { en: 'Official docs, RFC standards, free courses, and certification roadmaps.', km: 'ឯកសារផ្លូវការ, RFC, វគ្គសិក្សាឥតគិតថ្លៃ និងផែនទីវិញ្ញាបនបត្រ។' } }
      ]
    }
  ];

  /* Home Page Quick CLI Snippets */
  const QUICK_CLI_SNIPPETS = [
    {
      id: 'cisco',
      label: 'Cisco IOS',
      lang: 'cisco-ios',
      code: `! Verify VLANs, Trunks, OSPF neighbors & NAT translations
Switch# show vlan brief
Switch# show interfaces trunk
Switch# show spanning-tree summary
Router# show ip ospf neighbor
Router# show ip route ospf
Router# show ip nat translations
Router# show access-lists`
    },
    {
      id: 'mikrotik',
      label: 'MikroTik',
      lang: 'mikrotik',
      code: `# Inspect interfaces, routes, NAT & drop invalid firewall traffic
/interface print brief
/ip address print
/ip route print
/ip firewall filter add chain=input connection-state=established,related action=accept
/ip firewall filter add chain=input connection-state=invalid action=drop
/ip firewall nat add chain=srcnat out-interface=ether1 action=masquerade`
    },
    {
      id: 'linux',
      label: 'Linux CLI',
      lang: 'bash',
      code: `# Fast network & socket triage on Ubuntu / Debian
ip -br addr show
ip route show
ss -tulpn
sudo tcpdump -i eth0 -n 'tcp port 443 or udp port 53' -c 25
sudo journalctl -u ssh -n 30 --no-pager
sudo ufw status verbose`
    },
    {
      id: 'wazuh',
      label: 'Wazuh / SOC',
      lang: 'bash',
      code: `# Verify Wazuh Manager & Agent health + tail live security alerts
sudo systemctl status wazuh-manager wazuh-indexer wazuh-dashboard
sudo /var/ossec/bin/agent_control -l
sudo /var/ossec/bin/wazuh-logtest
sudo tail -n 20 /var/ossec/logs/alerts/alerts.json`
    }
  ];

  /* Practical Labs Catalog */
  const LABS_DATA = [
    {
      id: 'lab-wazuh-soc',
      platform: 'wazuh-home-lab',
      platformLabel: 'Wazuh Home Lab',
      difficulty: 'intermediate',
      duration: { en: '60 min', km: '៦០ នាទី' },
      image: 'assets/images/diagrams/wazuh-soc-lab.svg',
      title: {
        en: 'Wazuh SIEM Home Lab Deployment',
        km: 'ការដំឡើង Wazuh SIEM Home Lab'
      },
      desc: {
        en: 'Build a centralized SOC lab: deploy Wazuh all-in-one, enroll Linux & Windows endpoints, configure FIM, and verify SSH brute-force alerts.',
        km: 'បង្កើតមន្ទីរពិសោធន៍ SOC កណ្តាល៖ ដំឡើង Wazuh, ភ្ជាប់ Linux/Windows agents, កំណត់ FIM និងសាកល្បង alert។'
      },
      objectives: {
        en: ['Deploy Wazuh Manager, Indexer & Dashboard', 'Enroll Ubuntu & Windows endpoint agents', 'Enable File Integrity Monitoring (FIM)', 'Trigger & inspect real authentication alerts'],
        km: ['ដំឡើង Wazuh Manager, Indexer និង Dashboard', 'ភ្ជាប់ Ubuntu និង Windows agents', 'បើក File Integrity Monitoring (FIM)', 'សាកល្បង និងពិនិត្យមើល alerts ពិត']
      },
      articleSlug: 'wazuh-siem-home-lab-deployment'
    },
    {
      id: 'lab-packet-tracer-campus',
      platform: 'packet-tracer',
      platformLabel: 'Cisco Packet Tracer',
      difficulty: 'beginner',
      duration: { en: '45 min', km: '៤៥ នាទី' },
      image: 'assets/images/diagrams/vlan-intervlan.svg',
      title: {
        en: 'Campus LAN: VLAN, Trunk & Inter-VLAN Lab',
        km: 'មន្ទីរពិសោធន៍ Campus LAN: VLAN, Trunk និង Inter-VLAN'
      },
      desc: {
        en: 'Segment Users, Servers, and Management into isolated VLANs with 802.1Q trunking, DHCP helper addresses, and Router-on-a-Stick.',
        km: 'បែងចែក Users, Servers និង Management ជា VLAN ដាច់ដោយឡែក ជាមួយ 802.1Q trunk, DHCP និង Router-on-a-Stick។'
      },
      objectives: {
        en: ['Create VLANs 10, 20, 30 & 99 (Mgmt)', 'Configure secure 802.1Q trunks', 'Build Router-on-a-Stick subinterfaces', 'Verify isolation & end-to-end ping'],
        km: ['បង្កើត VLAN 10, 20, 30 និង 99 (Mgmt)', 'កំណត់ 802.1Q trunks ឱ្យមានសុវត្ថិភាព', 'កំណត់ Router-on-a-Stick subinterfaces', 'ផ្ទៀងផ្ទាត់ការភ្ជាប់ និង isolation']
      },
      articleSlug: 'cisco-packet-tracer-campus-network-lab'
    },
    {
      id: 'lab-ospf-eve',
      platform: 'eve-ng',
      platformLabel: 'EVE-NG / GNS3',
      difficulty: 'intermediate',
      duration: { en: '50 min', km: '៥០ នាទី' },
      image: 'assets/images/diagrams/ospf-multi-area.svg',
      title: {
        en: 'Multi-Area OSPF Backbone & Redundancy Lab',
        km: 'មន្ទីរពិសោធន៍ Multi-Area OSPF Backbone'
      },
      desc: {
        en: 'Configure Area 0 backbone with Area 1 and Area 2 branch routers, custom router IDs, passive interfaces, and route failover testing.',
        km: 'កំណត់ Area 0 backbone ជាមួយ Area 1 និង Area 2, router ID, passive interface និងតេស្ត failover។'
      },
      objectives: {
        en: ['Design hierarchical Area 0 / 1 / 2 map', 'Tune reference bandwidth for Gigabit links', 'Secure OSPF adjacencies with MD5/SHA', 'Validate LSDB and inter-area routes'],
        km: ['រចនាប្លង់ Area 0 / 1 / 2', 'កែតម្រូវ reference bandwidth', 'ការពារ OSPF adjacency', 'ផ្ទៀងផ្ទាត់ LSDB និង inter-area routes']
      },
      articleSlug: 'ospf-single-multi-area-configuration'
    },
    {
      id: 'lab-firewall-dmz',
      platform: 'firewall-labs',
      platformLabel: 'Firewall Lab',
      difficulty: 'intermediate',
      duration: { en: '55 min', km: '៥៥ នាទី' },
      image: 'assets/images/diagrams/firewall-dmz-nat.svg',
      title: {
        en: 'Perimeter Firewall, ACL, DMZ & NAT/PAT Lab',
        km: 'មន្ទីរពិសោធន៍ Firewall, ACL, DMZ និង NAT/PAT'
      },
      desc: {
        en: 'Enforce strict default-deny policies between Untrusted WAN, DMZ web servers, and Internal LAN with outbound PAT overload.',
        km: 'អនុវត្តគោលនយោបាយ default-deny រវាង WAN, DMZ និង Internal LAN ជាមួយ outbound PAT overload។'
      },
      objectives: {
        en: ['Isolate public web tier inside DMZ', 'Write top-down extended ACL rules', 'Configure outbound PAT overload', 'Audit hit counters & drop logs'],
        km: ['ញែក web server ដាក់ក្នុង DMZ', 'សរសេរ extended ACL តាមលំដាប់', 'កំណត់ outbound PAT overload', 'ត្រួតពិនិត្យ hit counters និង logs']
      },
      articleSlug: 'firewall-acl-nat-pat-fundamentals'
    },
    {
      id: 'lab-ipsec-gns3',
      platform: 'gns3',
      platformLabel: 'GNS3 / MikroTik',
      difficulty: 'advanced',
      duration: { en: '65 min', km: '៦៥ នាទី' },
      image: 'assets/images/diagrams/ipsec-vpn-tunnel.svg',
      title: {
        en: 'Site-to-Site IPsec VPN Tunnel Lab',
        km: 'មន្ទីរពិសោធន៍ Site-to-Site IPsec VPN Tunnel'
      },
      desc: {
        en: 'Interconnect HQ and Branch LANs safely over an untrusted WAN using IKEv2, AES-256-GCM, SHA-256, and NAT exemption rules.',
        km: 'ភ្ជាប់បណ្តាញ HQ និង Branch ដោយសុវត្ថិភាពឆ្លងកាត់ WAN ដោយប្រើ IKEv2, AES-256 និង NAT exemption។'
      },
      objectives: {
        en: ['Configure IKEv2 Phase 1 proposal & PSK', 'Define IPsec Phase 2 ESP transform set', 'Apply NAT exemption for VPN subnets', 'Inspect active SAs and encrypted packets'],
        km: ['កំណត់ IKEv2 Phase 1 និង PSK', 'កំណត់ IPsec Phase 2 ESP', 'អនុវត្ត NAT exemption', 'ផ្ទៀងផ្ទាត់ SAs និង packet ដែលបានអ៊ីនគ្រីប']
      },
      articleSlug: 'ipsec-site-to-site-vpn-guide'
    },
    {
      id: 'lab-linux-hardening',
      platform: 'linux-security',
      platformLabel: 'Linux Security',
      difficulty: 'beginner',
      duration: { en: '40 min', km: '៤០ នាទី' },
      image: 'assets/images/cover-tools.svg',
      title: {
        en: 'Ubuntu Server Hardening & SSH Defense Lab',
        km: 'មន្ទីរពិសោធន៍ពង្រឹងសន្តិសុខ Ubuntu Server'
      },
      desc: {
        en: 'Lock down a fresh Linux server: SSH key-only login, UFW least-privilege rules, fail2ban jails, automatic security updates, and audit logs.',
        km: 'ការពារ Linux server ថ្មី៖ SSH key-only, UFW, fail2ban, automatic updates និង audit logs។'
      },
      objectives: {
        en: ['Harden sshd_config (no root/password)', 'Enforce default-deny inbound UFW rules', 'Configure fail2ban sshd protection', 'Verify open ports with ss and Nmap'],
        km: ['ពង្រឹង sshd_config', 'កំណត់ UFW default-deny inbound', 'ដំឡើង fail2ban សម្រាប់ sshd', 'ផ្ទៀងផ្ទាត់ ports ដោយ ss និង Nmap']
      },
      articleSlug: 'linux-server-hardening-essentials'
    }
  ];

  /* Tools & Resources Data */
  const CHEAT_SHEETS = {
    linux: [
      { title: 'Show IP addresses (compact)', cmd: 'ip -br addr show', note: 'Lists all interfaces, state, and assigned IPv4/IPv6.' },
      { title: 'Inspect routing table', cmd: 'ip route show', note: 'Shows default gateway, connected subnets, and metrics.' },
      { title: 'List listening TCP/UDP ports', cmd: 'ss -tulpn', note: 'Modern replacement for netstat showing owning PIDs.' },
      { title: 'Capture HTTP/DNS packets', cmd: 'sudo tcpdump -i eth0 -n "port 53 or port 80"', note: 'Quick live packet capture without DNS reverse delay.' },
      { title: 'Check SSH login failures', cmd: 'sudo grep "Failed password" /var/log/auth.log | tail -n 20', note: 'Spots brute-force attempts on Debian/Ubuntu systems.' },
      { title: 'Find world-writable files', cmd: 'find /var -xdev -type f -perm -0002 2>/dev/null', note: 'Useful during Linux privilege escalation hardening audits.' },
      { title: 'Inspect systemd unit logs', cmd: 'sudo journalctl -u ssh -n 50 --no-pager', note: 'Shows recent service events and authentication errors.' },
      { title: 'Verify SHA-256 checksum', cmd: 'sha256sum filename.iso', note: 'Confirm integrity of downloaded OS images or binaries.' }
    ],
    networking: [
      { title: 'Cisco: Brief interface IP/status', cmd: 'show ip interface brief', note: 'Fastest check for up/down and protocol state.' },
      { title: 'Cisco: VLAN assignment table', cmd: 'show vlan brief', note: 'Displays VLAN IDs, names, and access port memberships.' },
      { title: 'Cisco: Active 802.1Q trunks', cmd: 'show interfaces trunk', note: 'Confirms native VLAN, allowed VLANs, and forwarding state.' },
      { title: 'Cisco: OSPF neighbor states', cmd: 'show ip ospf neighbor', note: 'Verify FULL adjacency, DR/BDR role, and dead timer.' },
      { title: 'Cisco: Inspect NAT translations', cmd: 'show ip nat translations', note: 'Validates inside local/global PAT mappings.' },
      { title: 'MikroTik: Print firewall filters', cmd: '/ip firewall filter print stats', note: 'Shows packet and byte hit counters per firewall rule.' },
      { title: 'MikroTik: Export clean config', cmd: '/export hide-sensitive file=backup', note: 'Creates readable config export without secrets.' },
      { title: 'Cross-OS: Trace path MTU/hops', cmd: 'traceroute -n 8.8.8.8', note: 'Use tracert -d 8.8.8.8 on Windows CMD.' }
    ],
    security: [
      { title: 'Nmap: Fast service version scan (lab)', cmd: 'nmap -sV -T4 --top-ports 100 10.10.20.0/24', note: 'Run only on authorized networks and lab subnets.' },
      { title: 'OpenSSL: Inspect TLS certificate', cmd: 'openssl s_client -connect example.com:443 -servername example.com </dev/null', note: 'Checks certificate chain, issuer, and expiry dates.' },
      { title: 'Wireshark display filter (TLS)', cmd: 'tls.handshake.type == 1', note: 'Isolates TLS ClientHello packets during traffic analysis.' },
      { title: 'Wireshark display filter (Errors)', cmd: 'tcp.analysis.retransmission || dns.flags.rcode == 3', note: 'Highlights packet loss and DNS NXDOMAIN responses.' },
      { title: 'Suricata: Test rule syntax', cmd: 'sudo suricata -T -c /etc/suricata/suricata.yaml', note: 'Validates IDS/IPS configuration before reloading.' },
      { title: 'Wazuh: List active agents', cmd: 'sudo /var/ossec/bin/agent_control -l', note: 'Displays agent ID, name, IP, and connection status.' },
      { title: 'UFW: Allow SSH from Mgmt only', cmd: 'sudo ufw allow from 10.10.99.0/24 to any port 22 proto tcp', note: 'Restricts administrative access to trusted subnet.' },
      { title: 'Fail2ban: Inspect SSH jail', cmd: 'sudo fail2ban-client status sshd', note: 'Shows failed attempts count and currently banned IPs.' }
    ]
  };

  const CONFIG_EXAMPLES = [
    {
      title: { en: 'Cisco Switch Baseline Security & Port-Security', km: 'គំរូសន្តិសុខមូលដ្ឋាន Cisco Switch' },
      lang: 'cisco-ios',
      code: `hostname SW-ACCESS-01
no ip domain-lookup
service password-encryption
ip domain-name netsec.lab
username admin privilege 15 secret Str0ngLabPass!
crypto key generate rsa modulus 2048
ip ssh version 2
line vty 0 4
 transport input ssh
 login local
 exec-timeout 5 0
exit
interface range GigabitEthernet0/1 - 24
 switchport mode access
 switchport port-security
 switchport port-security maximum 2
 switchport port-security violation restrict
 switchport port-security mac-address sticky
 spanning-tree portfast
 spanning-tree bpduguard enable
exit`
    },
    {
      title: { en: 'MikroTik RouterOS Starter Stateful Firewall', km: 'គំរូ Firewall មូលដ្ឋាន MikroTik RouterOS' },
      lang: 'mikrotik',
      code: `/ip firewall address-list
add list=MGMT_NET address=10.10.99.0/24 comment="Management VLAN"

/ip firewall filter
add chain=input connection-state=established,related,untracked action=accept
add chain=input connection-state=invalid action=drop
add chain=input in-interface-list=LAN src-address-list=MGMT_NET dst-port=22,8291 protocol=tcp action=accept
add chain=input protocol=icmp limit=5,5:packet action=accept
add chain=input action=drop comment="Drop all other input"
add chain=forward connection-state=established,related,untracked action=accept
add chain=forward connection-state=invalid action=drop
add chain=forward connection-state=new connection-nat-state=!dstnat in-interface-list=WAN action=drop`
    },
    {
      title: { en: 'Linux SSH Hardening Drop-in (/etc/ssh/sshd_config.d/99-hardening.conf)', km: 'គំរូពង្រឹង SSH លើ Linux' },
      lang: 'ini',
      code: `PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes
PermitEmptyPasswords no
MaxAuthTries 3
LoginGraceTime 30
X11Forwarding no
AllowAgentForwarding no
ClientAliveInterval 300
ClientAliveCountMax 2
AllowUsers netadmin`
    }
  ];

  const LEARNING_RESOURCES = [
    { category: 'Networking', name: 'Cisco Networking Academy (Skills for All)', url: 'https://skillsforall.com/', desc: { en: 'Free introductory networking, Packet Tracer, and cybersecurity tracks.', km: 'វគ្គសិក្សាបណ្តាញ, Packet Tracer និងសន្តិសុខសាយប័រឥតគិតថ្លៃ។' } },
    { category: 'Networking', name: 'MikroTik Official Documentation', url: 'https://help.mikrotik.com/docs/', desc: { en: 'Complete RouterOS v7 manual, VLAN bridge filtering, firewall, and WireGuard guides.', km: 'ឯកសារ RouterOS v7, VLAN bridge, firewall និង WireGuard ផ្លូវការ។' } },
    { category: 'Security Operations', name: 'Wazuh Documentation', url: 'https://documentation.wazuh.com/', desc: { en: 'Deployment architecture, custom decoder/rule syntax, FIM, and API reference.', km: 'ស្ថាបត្យកម្មដំឡើង, decoder/rules, FIM និង API របស់ Wazuh។' } },
    { category: 'Security Frameworks', name: 'MITRE ATT&CK Matrix', url: 'https://attack.mitre.org/', desc: { en: 'Global knowledge base of adversary tactics, techniques, and detection strategies.', km: 'មូលដ្ឋានចំណេះដឹង TTPs និងយុទ្ធសាស្ត្ររកឃើញការវាយប្រហារ។' } },
    { category: 'General Security', name: 'NIST Cybersecurity Framework (CSF 2.0)', url: 'https://www.nist.gov/cyberframework', desc: { en: 'Govern, Identify, Protect, Detect, Respond, and Recover standard guidance.', km: 'ស្តង់ដារ Govern, Identify, Protect, Detect, Respond និង Recover។' } },
    { category: 'Application & Web', name: 'OWASP Foundation & Cheat Sheet Series', url: 'https://cheatsheetseries.owasp.org/', desc: { en: 'Concise defensive security guidance for authentication, TLS, headers, and APIs.', km: 'គន្លឹះសន្តិសុខការពារសម្រាប់ authentication, TLS, headers និង APIs។' } },
    { category: 'Packet Analysis', name: 'Wireshark Display Filter Reference', url: 'https://www.wireshark.org/docs/dfref/', desc: { en: 'Searchable protocol fields reference for fast packet investigation.', km: 'ឯកសារស្វែងរក protocol filters សម្រាប់វិភាគ packet។' } },
    { category: 'Practical Labs', name: 'EVE-NG Community Documentation', url: 'https://www.eve-ng.net/index.php/documentation/', desc: { en: 'How to install and build multi-vendor virtual topologies safely at home.', km: 'របៀបដំឡើង និងបង្កើត virtual topologies នៅផ្ទះ។' } }
  ];

  const COMMON_PORTS = [
    { port: '22', proto: 'TCP', service: 'SSH / SFTP', note: 'Encrypted remote CLI' },
    { port: '23', proto: 'TCP', service: 'Telnet', note: 'Legacy plaintext (avoid!)' },
    { port: '53', proto: 'UDP/TCP', service: 'DNS', note: 'Domain name resolution' },
    { port: '67 / 68', proto: 'UDP', service: 'DHCP', note: 'Dynamic IP allocation' },
    { port: '80 / 443', proto: 'TCP', service: 'HTTP / HTTPS', note: 'Web traffic (TLS on 443)' },
    { port: '123', proto: 'UDP', service: 'NTP', note: 'Time sync for logs & Kerberos' },
    { port: '161 / 162', proto: 'UDP', service: 'SNMP', note: 'Network monitoring & traps' },
    { port: '389 / 636', proto: 'TCP', service: 'LDAP / LDAPS', note: 'Directory authentication' },
    { port: '445', proto: 'TCP', service: 'SMB', note: 'Windows file sharing' },
    { port: '500 / 4500', proto: 'UDP', service: 'IKE / NAT-T', note: 'IPsec VPN negotiation' },
    { port: '514', proto: 'UDP/TCP', service: 'Syslog', note: 'Centralized log forwarding' },
    { port: '1514 / 1515', proto: 'TCP', service: 'Wazuh Agent', note: 'Events & agent enrollment' }
  ];

  window.NETSEC = {
    SITE_CONFIG,
    CATEGORIES,
    QUICK_CLI_SNIPPETS,
    LABS_DATA,
    CHEAT_SHEETS,
    CONFIG_EXAMPLES,
    LEARNING_RESOURCES,
    COMMON_PORTS,
    getRoot,
    resolvePath,
    getArticleUrl
  };
})();
