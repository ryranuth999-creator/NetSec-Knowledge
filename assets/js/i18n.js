/* ==========================================================================
   NetSec Knowledge — Bilingual Dictionary (English & Khmer)
   Zero-dependency localization engine
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'netsec_lang';

  const DICT = {
    en: {
      // Navigation
      'nav.home': 'Home',
      'nav.categories': 'Categories',
      'nav.articles': 'Articles',
      'nav.labs': 'Practical Labs',
      'nav.tools': 'Tools & Resources',
      'nav.about': 'About Me',
      'nav.contact': 'Contact',
      'nav.search': 'Search',
      'nav.browse': 'Browse',
      'nav.skip': 'Skip to main content',

      // Common
      'common.readMore': 'Read Article',
      'common.viewAll': 'View All',
      'common.explore': 'Explore',
      'common.copy': 'Copy',
      'common.copied': 'Copied!',
      'common.copyLink': 'Copy URL',
      'common.print': 'Print / PDF',
      'common.clearFilters': 'Reset Filters',
      'common.allCategories': 'All Categories',
      'common.allLevels': 'All Levels',
      'common.beginner': 'Beginner',
      'common.intermediate': 'Intermediate',
      'common.advanced': 'Advanced',
      'common.minRead': 'min read',
      'common.articlesCount': 'articles',
      'common.articleSingular': 'article',
      'common.planned': 'Coming Soon',
      'common.openResource': 'Visit Resource',
      'common.viewDiagram': 'Zoom Topology',
      'common.openLab': 'Open Lab Guide',
      'common.backToTop': 'Back to top',
      'common.close': 'Close',
      'common.noResultsTitle': 'No matching articles found',
      'common.noResultsDesc': 'Try adjusting your search keywords, category, or difficulty filter.',
      'common.toastCopied': 'Copied to clipboard!',
      'common.toastLinkCopied': 'Article link copied!',
      'common.langFallbackNotice': 'Note: Displaying the English version while the Khmer translation for this article is being prepared.',

      // Home
      'home.eyebrow': 'Open Technical Knowledge Base · EN & ខ្មែរ',
      'home.heroTitleA': 'Master ',
      'home.heroTitleB': 'Networking & Cybersecurity',
      'home.heroDesc': 'Clear, hands-on guides covering enterprise routing, firewalls, VPNs, SOC operations, Wazuh SIEM labs, and everyday CLI workflows — written for learners and practitioners.',
      'home.searchPlaceholder': 'Search VLAN, OSPF, IPsec, Wazuh, subnetting...',
      'home.searchBtn': 'Search',
      'home.ctaArticles': 'Explore Articles',
      'home.ctaLabs': 'Practical Labs',
      'home.visualLabel': 'topology://core-firewall-soc.lab',
      'home.visualStatus': 'STATIC · ZERO BACKEND',
      'home.statArticles': 'Technical Guides',
      'home.statTopics': 'Curriculum Topics',
      'home.statLabs': 'Topology Labs',
      'home.statLangs': 'Languages (EN / KM)',

      'home.domainsEyebrow': 'Knowledge Domains',
      'home.domainsTitle': 'Structured Learning Paths',
      'home.domainsDesc': 'Six core domains organized from networking fundamentals through real-world security operations and hands-on lab environments.',
      'home.featuredEyebrow': 'Featured & Latest',
      'home.featuredTitle': 'Technical Articles',
      'home.featuredDesc': 'Practical, Markdown-authored tutorials with topology diagrams, syntax-highlighted configs, and verification steps.',
      'home.latestEyebrow': 'Just Published',
      'home.latestTitle': 'Latest Articles',
      'home.latestDesc': 'The newest guides added to the library, in publication order.',
      'home.labsEyebrow': 'Hands-On Practice',
      'home.labsTitle': 'Practical Lab Blueprints',
      'home.labsDesc': 'Build skills safely using Cisco Packet Tracer, GNS3, EVE-NG, Linux VMs, and Wazuh home labs.',
      'home.cliEyebrow': 'Quick Reference',
      'home.cliTitle': 'Everyday CLI Commands',
      'home.cliDesc': 'Switch tabs and copy essential diagnostic commands for Cisco IOS, MikroTik RouterOS, Linux, and Wazuh.',
      'home.ctaBannerTitle': 'Want to build your own subnet plan fast?',
      'home.ctaBannerDesc': 'Try our built-in zero-backend IPv4 Subnet Calculator, command cheat sheets, and baseline security configs in Tools & Resources.',
      'home.ctaBannerBtn': 'Open Tools & Resources',

      // Categories
      'categories.eyebrow': 'Complete Curriculum',
      'categories.title': 'Knowledge Categories',
      'categories.desc': 'Browse all 6 core domains and 48 specialized topics across networking, defense, security operations, labs, and tools.',
      'categories.searchPlaceholder': 'Filter topics (e.g., OSPF, NAT, Wazuh, CIA)...',
      'categories.browseCategory': 'View Category Articles',
      'categories.subTopics': 'topics',

      // Articles
      'articles.eyebrow': 'Knowledge Library',
      'articles.title': 'Technical Articles',
      'articles.desc': 'Search, filter, and study complete Markdown guides covering computer networking, cybersecurity, SOC workflows, and hands-on labs.',
      'articles.searchPlaceholder': 'Search title, description, tags, or topic...',
      'articles.sortNewest': 'Newest First',
      'articles.sortOldest': 'Oldest First',
      'articles.sortTitle': 'Title (A–Z)',
      'articles.sortShort': 'Shortest Read',
      'articles.showing': 'Showing',
      'articles.of': 'of',

      // Article Detail
      'article.tocTitle': 'Table of Contents',
      'article.tocToggle': 'Toggle',
      'article.authorLabel': 'Author',
      'article.publishedLabel': 'Published',
      'article.previous': 'Previous Article',
      'article.next': 'Next Article',
      'article.relatedEyebrow': 'Keep Learning',
      'article.relatedTitle': 'Related Articles',
      'article.tagsLabel': 'Tags:',
      'article.notFoundTitle': 'Article not found',
      'article.notFoundDesc': 'The requested Markdown article could not be loaded. If opening locally, please serve this folder over HTTP (e.g., python3 -m http.server 8000).',
      'article.backToArticles': 'Back to Articles',

      // Labs
      'labs.eyebrow': 'Lab Environments',
      'labs.title': 'Practical Networking & Security Labs',
      'labs.desc': 'Interactive topology blueprints with clear objectives covering Cisco Packet Tracer, GNS3, EVE-NG, Linux hardening, firewalls, and Wazuh SIEM.',
      'labs.allPlatforms': 'All Labs',
      'labs.objectives': 'Lab Objectives',

      // Tools
      'tools.eyebrow': 'Field Kit',
      'tools.title': 'Tools & Technical Resources',
      'tools.desc': 'Copy-ready Linux, Cisco, MikroTik, and security cheat sheets, a live IPv4 Subnet & VLSM Calculator, baseline configs, and curated study links.',
      'tools.tabCheat': 'Command Cheat Sheets',
      'tools.tabCalc': 'IPv4 Subnet Calculator',
      'tools.tabConfigs': 'Config Examples',
      'tools.tabResources': 'Learning Resources',
      'tools.searchCmds': 'Filter commands (e.g., tcpdump, ospf, ufw)...',
      'tools.portsTitle': 'Essential TCP / UDP Ports Reference',
      'tools.calcTitle': 'IPv4 CIDR & Subnet Calculator',
      'tools.calcDesc': 'Compute network/broadcast addresses, wildcard masks, usable host ranges, and binary network/host bits completely offline in your browser.',
      'tools.calcIp': 'IPv4 Address',
      'tools.calcPrefix': 'CIDR Prefix (/)',
      'tools.calcBtn': 'Calculate',
      'tools.calcInvalid': 'Please enter a valid IPv4 address (e.g., 192.168.10.25) and CIDR prefix (0–32).',
      'tools.calcNetwork': 'Network Address',
      'tools.calcBroadcast': 'Broadcast Address',
      'tools.calcMask': 'Subnet Mask',
      'tools.calcWildcard': 'Wildcard Mask',
      'tools.calcRange': 'Usable Host Range',
      'tools.calcHosts': 'Usable / Total IPs',
      'tools.calcClass': 'Class / Type',
      'tools.calcBinary': '32-Bit Binary Mask Breakdown (Cyan = Network Bits · Slate = Host Bits)',
      'tools.vlsmTitle': 'Quick VLSM Subnet Allocator',
      'tools.vlsmDesc': 'Enter a base CIDR block and comma-separated host requirements (e.g., 50, 25, 10, 2) to generate optimal variable-length subnets.',
      'tools.vlsmBase': 'Base Network (CIDR)',
      'tools.vlsmHosts': 'Host Counts (comma-separated)',
      'tools.vlsmBtn': 'Allocate VLSM',

      // About
      'about.eyebrow': 'About the Project',
      'about.title': 'About NetSec Knowledge',
      'about.desc': 'An independent, open-format technical knowledge base focused on practical networking, defensive security, and clear bilingual explanations.',
      'about.missionTitle': 'Our Mission',
      'about.missionBody': 'Networking and cybersecurity concepts click fastest when diagrams, real CLI outputs, and clear explanations sit side by side. NetSec Knowledge turns lab notes into well-structured, bilingual (English & Khmer) Markdown guides hosted as a fast, distraction-free static site.',
      'about.skillsTitle': 'Core Focus Areas',
      'about.stackTitle': 'Homelab & Testing Stack',
      'about.publishTitle': 'How New Articles Are Published',
      'about.publishDesc': 'Because this site uses pure HTML, CSS, Vanilla JS, and Markdown, adding new technical knowledge takes just three simple steps — zero build pipelines required.',
      'about.step1Title': 'Write Markdown',
      'about.step1Desc': 'Create a new .md file inside content/en/articles/ (and optionally content/km/articles/) with YAML frontmatter.',
      'about.step2Title': 'Register Metadata',
      'about.step2Desc': 'Add one short JSON entry to content/articles.json so search, filters, categories, and related articles pick it up.',
      'about.step3Title': 'Push & Deploy',
      'about.step3Desc': 'Push directly to GitHub Pages or Cloudflare Pages. Your article renders immediately with TOC and syntax highlighting.',

      // Contact
      'contact.eyebrow': 'Get in Touch',
      'contact.title': 'Contact & Collaboration',
      'contact.desc': 'Have a topic request, found a typo in a CLI command, or want to share a lab topology? Reach out using any channel below.',
      'contact.directTitle': 'Direct Channels',
      'contact.directNote': 'Update these placeholder URLs in assets/js/config.js before publishing your live site.',
      'contact.formTitle': 'Compose a Message',
      'contact.formNote': 'This site is 100% static (no backend server). Validate your message here, then open it in your email app or copy it to clipboard.',
      'contact.name': 'Your Name',
      'contact.email': 'Email Address',
      'contact.topic': 'Topic',
      'contact.topicGeneral': 'General Question',
      'contact.topicArticle': 'Article / Topic Request',
      'contact.topicCorrection': 'Technical Correction / Errata',
      'contact.topicCollab': 'Lab Collaboration',
      'contact.message': 'Message',
      'contact.sendMailto': 'Open in Email App',
      'contact.copyMessage': 'Copy Message',
      'contact.faqTitle': 'Frequently Asked Questions',

      // Search Modal
      'searchModal.placeholder': 'Search articles, labs, categories, tags...',
      'searchModal.hint': 'Type to search across all English & Khmer metadata. Press Esc to close.',
      'searchModal.empty': 'No matching entries found.',

      // Footer
      'footer.desc': 'A fast, static, bilingual technical knowledge base built with pure HTML5, CSS3, Vanilla JavaScript, and Markdown.',
      'footer.explore': 'Explore',
      'footer.domains': 'Core Domains',
      'footer.resources': 'Site & SEO',
      'footer.rights': '© 2026 NetSec Knowledge. Built for learning & sharing.',
      'footer.staticNote': 'Static Site · GitHub Pages & Cloudflare Pages Ready'
    },

    km: {
      // Navigation
      'nav.home': 'ទំព័រដើម',
      'nav.categories': 'ប្រភេទ',
      'nav.articles': 'អត្ថបទ',
      'nav.labs': 'មន្ទីរពិសោធន៍',
      'nav.tools': 'ឧបករណ៍ និងធនធាន',
      'nav.about': 'អំពីខ្ញុំ',
      'nav.contact': 'ទំនាក់ទំនង',
      'nav.search': 'ស្វែងរក',
      'nav.browse': 'រកមើល',
      'nav.skip': 'រំលងទៅខ្លឹមសារសំខាន់',

      // Common
      'common.readMore': 'អានអត្ថបទ',
      'common.viewAll': 'មើលទាំងអស់',
      'common.explore': 'ស្វែងយល់',
      'common.copy': 'ចម្លង',
      'common.copied': 'បានចម្លង!',
      'common.copyLink': 'ចម្លងតំណ',
      'common.print': 'បោះពុម្ព / PDF',
      'common.clearFilters': 'កំណត់តម្រងឡើងវិញ',
      'common.allCategories': 'ប្រភេទទាំងអស់',
      'common.allLevels': 'កម្រិតទាំងអស់',
      'common.beginner': 'កម្រិតដំបូង',
      'common.intermediate': 'កម្រិតមធ្យម',
      'common.advanced': 'កម្រិតខ្ពស់',
      'common.minRead': 'នាទីអាន',
      'common.articlesCount': 'អត្ថបទ',
      'common.articleSingular': 'អត្ថបទ',
      'common.planned': 'នឹងមកដល់ឆាប់ៗ',
      'common.openResource': 'បើកធនធាន',
      'common.viewDiagram': 'ពង្រីកប្លង់ Topology',
      'common.openLab': 'បើកមេរៀន Lab',
      'common.backToTop': 'ត្រឡប់ទៅលើ',
      'common.close': 'បិទ',
      'common.noResultsTitle': 'រកមិនឃើញអត្ថបទដែលត្រូវគ្នាទេ',
      'common.noResultsDesc': 'សូមសាកល្បងផ្លាស់ប្តូរពាក្យគន្លឹះ ប្រភេទ ឬកម្រិតស្វែងរក។',
      'common.toastCopied': 'បានចម្លងទៅ clipboard!',
      'common.toastLinkCopied': 'បានចម្លងតំណអត្ថបទ!',
      'common.langFallbackNotice': 'ចំណាំ៖ កំពុងបង្ហាញជាភាសាអង់គ្លេស ខណៈការបកប្រែជាភាសាខ្មែរកំពុងត្រូវបានរៀបចំ។',

      // Home
      'home.eyebrow': 'ឃ្លាំងចំណេះដឹងបច្ចេកទេស · EN & ខ្មែរ',
      'home.heroTitleA': 'រៀនស្ទាត់ ',
      'home.heroTitleB': 'បណ្តាញកុំព្យូទ័រ និងសន្តិសុខសាយប័រ',
      'home.heroDesc': 'មេរៀនអនុវត្តច្បាស់លាស់អំពី Routing, Firewall, VPN, SOC, Wazuh SIEM home lab និងពាក្យបញ្ជា CLI ប្រចាំថ្ងៃ — រៀបចំឡើងសម្រាប់អ្នកសិក្សា និងអ្នកអនុវត្ត។',
      'home.searchPlaceholder': 'ស្វែងរក VLAN, OSPF, IPsec, Wazuh, subnetting...',
      'home.searchBtn': 'ស្វែងរក',
      'home.ctaArticles': 'ស្វែងរកអត្ថបទ',
      'home.ctaLabs': 'មន្ទីរពិសោធន៍អនុវត្ត',
      'home.visualLabel': 'topology://core-firewall-soc.lab',
      'home.visualStatus': 'STATIC · គ្មាន BACKEND',
      'home.statArticles': 'អត្ថបទបច្ចេកទេស',
      'home.statTopics': 'ប្រធានបទមេរៀន',
      'home.statLabs': 'ប្លង់ Lab អនុវត្ត',
      'home.statLangs': 'ភាសា (EN / ខ្មែរ)',

      'home.domainsEyebrow': 'ផ្នែកចំណេះដឹងស្នូល',
      'home.domainsTitle': 'ផ្លូវសិក្សាដែលមានរចនាសម្ព័ន្ធ',
      'home.domainsDesc': 'ចែកចេញជា ៦ ផ្នែកសំខាន់ៗ ចាប់ពីមូលដ្ឋានគ្រឹះបណ្តាញ រហូតដល់ប្រតិបត្តិការសន្តិសុខ SOC និងមន្ទីរពិសោធន៍ជាក់ស្តែង។',
      'home.featuredEyebrow': 'អត្ថបទពិសេស និងថ្មីៗ',
      'home.featuredTitle': 'អត្ថបទបច្ចេកទេស',
      'home.featuredDesc': 'មេរៀនសរសេរដោយ Markdown ភ្ជាប់មកជាមួយប្លង់ Topology, កូដមានពណ៌ និងជំហានផ្ទៀងផ្ទាត់។',
      'home.latestEyebrow': 'ទើបបោះពុម្ពថ្មី',
      'home.latestTitle': 'អត្ថបទចុងក្រោយ',
      'home.latestDesc': 'មេរៀនថ្មីបំផុតដែលបានបន្ថែមទៅបណ្ណាល័យ តាមលំដាប់កាលបរិច្ឆេទ។',
      'home.labsEyebrow': 'ការអនុវត្តជាក់ស្តែង',
      'home.labsTitle': 'ប្លង់មន្ទីរពិសោធន៍អនុវត្ត',
      'home.labsDesc': 'បង្កើនជំនាញដោយសុវត្ថិភាពជាមួយ Cisco Packet Tracer, GNS3, EVE-NG, Linux VMs និង Wazuh home labs។',
      'home.cliEyebrow': 'ឯកសារយោងរហ័ស',
      'home.cliTitle': 'ពាក្យបញ្ជា CLI ប្រចាំថ្ងៃ',
      'home.cliDesc': 'ប្តូរ tab និងចម្លងពាក្យបញ្ជាសំខាន់ៗសម្រាប់ Cisco IOS, MikroTik RouterOS, Linux និង Wazuh។',
      'home.ctaBannerTitle': 'ត្រូវការគណនា IPv4 Subnet និង VLSM ឱ្យបានលឿន?',
      'home.ctaBannerDesc': 'សាកល្បងកម្មវិធីគណនា IPv4 Subnet, សន្លឹកពាក្យបញ្ជា CLI និងគំរូការកំណត់សន្តិសុខនៅក្នុងទំព័រឧបករណ៍ និងធនធាន។',
      'home.ctaBannerBtn': 'បើកឧបករណ៍ និងធនធាន',

      // Categories
      'categories.eyebrow': 'កម្មវិធីសិក្សាពេញលេញ',
      'categories.title': 'ប្រភេទចំណេះដឹងទាំងអស់',
      'categories.desc': 'ស្វែងយល់ពី ៦ ផ្នែកស្នូល និង ៤៨ ប្រធានបទរង គ្របដណ្តប់បណ្តាញកុំព្យូទ័រ សន្តិសុខ SOC មន្ទីរពិសោធន៍ និងឧបករណ៍។',
      'categories.searchPlaceholder': 'ស្វែងរកប្រធានបទ (ឧ. OSPF, NAT, Wazuh, CIA)...',
      'categories.browseCategory': 'មើលអត្ថបទក្នុងប្រភេទនេះ',
      'categories.subTopics': 'ប្រធានបទ',

      // Articles
      'articles.eyebrow': 'បណ្ណាល័យចំណេះដឹង',
      'articles.title': 'អត្ថបទបច្ចេកទេស',
      'articles.desc': 'ស្វែងរក ច្រោះ និងសិក្សាមេរៀន Markdown ពេញលេញអំពីបណ្តាញកុំព្យូទ័រ សន្តិសុខសាយប័រ SOC និងមន្ទីរពិសោធន៍។',
      'articles.searchPlaceholder': 'ស្វែងរកចំណងជើង សេចក្តីពណ៌នា tags ឬប្រធានបទ...',
      'articles.sortNewest': 'ថ្មីបំផុតមុន',
      'articles.sortOldest': 'ចាស់បំផុតមុន',
      'articles.sortTitle': 'ចំណងជើង (A–Z)',
      'articles.sortShort': 'ពេលអានខ្លីបំផុត',
      'articles.showing': 'កំពុងបង្ហាញ',
      'articles.of': 'នៃ',

      // Article Detail
      'article.tocTitle': 'មាតិកាអត្ថបទ',
      'article.tocToggle': 'បិទ/បើក',
      'article.authorLabel': 'អ្នកនិពន្ធ',
      'article.publishedLabel': 'កាលបរិច្ឆេទ',
      'article.previous': 'អត្ថបទមុន',
      'article.next': 'អត្ថបទបន្ទាប់',
      'article.relatedEyebrow': 'បន្តការសិក្សា',
      'article.relatedTitle': 'អត្ថបទដែលពាក់ព័ន្ធ',
      'article.tagsLabel': 'ស្លាក (Tags):',
      'article.notFoundTitle': 'រកមិនឃើញអត្ថបទទេ',
      'article.notFoundDesc': 'មិនអាចផ្ទុកឯកសារ Markdown បានទេ។ ប្រសិនបើបើកលើម៉ាស៊ីនផ្ទាល់ខ្លួន សូមដំណើរការ HTTP server (ឧ. python3 -m http.server 8000)។',
      'article.backToArticles': 'ត្រឡប់ទៅអត្ថបទ',

      // Labs
      'labs.eyebrow': 'បរិយាកាសអនុវត្ត',
      'labs.title': 'មន្ទីរពិសោធន៍បណ្តាញ និងសន្តិសុខ',
      'labs.desc': 'ប្លង់ Topology អនុវត្តជាក់ស្តែងសម្រាប់ Cisco Packet Tracer, GNS3, EVE-NG, Linux hardening, Firewall និង Wazuh SIEM។',
      'labs.allPlatforms': 'Labs ទាំងអស់',
      'labs.objectives': 'គោលបំណងនៃ Lab',

      // Tools
      'tools.eyebrow': 'ឧបករណ៍បច្ចេកទេស',
      'tools.title': 'ឧបករណ៍ និងធនធានបច្ចេកទេស',
      'tools.desc': 'សន្លឹកពាក្យបញ្ជា Linux, Cisco, MikroTik និងសន្តិសុខ, កម្មវិធីគណនា IPv4 Subnet & VLSM, គំរូ config និងតំណសិក្សា។',
      'tools.tabCheat': 'សន្លឹកពាក្យបញ្ជា',
      'tools.tabCalc': 'គណនា IPv4 Subnet',
      'tools.tabConfigs': 'គំរូការកំណត់',
      'tools.tabResources': 'ធនធានសិក្សា',
      'tools.searchCmds': 'ច្រោះពាក្យបញ្ជា (ឧ. tcpdump, ospf, ufw)...',
      'tools.portsTitle': 'តារាងលេខ Port TCP / UDP សំខាន់ៗ',
      'tools.calcTitle': 'កម្មវិធីគណនា IPv4 CIDR និង Subnet',
      'tools.calcDesc': 'គណនាអាសយដ្ឋាន Network/Broadcast, Wildcard mask, ជួរ IP ប្រើប្រាស់បាន និងទម្រង់ Binary ដោយផ្ទាល់លើ browser របស់អ្នក។',
      'tools.calcIp': 'អាសយដ្ឋាន IPv4',
      'tools.calcPrefix': 'CIDR Prefix (/)',
      'tools.calcBtn': 'គណនា',
      'tools.calcInvalid': 'សូមបញ្ចូលអាសយដ្ឋាន IPv4 ត្រឹមត្រូវ (ឧ. 192.168.10.25) និង CIDR prefix (0–32)។',
      'tools.calcNetwork': 'អាសយដ្ឋាន Network',
      'tools.calcBroadcast': 'អាសយដ្ឋាន Broadcast',
      'tools.calcMask': 'Subnet Mask',
      'tools.calcWildcard': 'Wildcard Mask',
      'tools.calcRange': 'ជួរ Host ដែលប្រើបាន',
      'tools.calcHosts': 'Host ប្រើបាន / សរុប',
      'tools.calcClass': 'Class / ប្រភេទ',
      'tools.calcBinary': 'ទម្រង់ Binary 32-Bit (Cyan = Network Bits · Slate = Host Bits)',
      'tools.vlsmTitle': 'កម្មវិធីបែងចែក VLSM រហ័ស',
      'tools.vlsmDesc': 'បញ្ចូលបណ្តាញគោល (CIDR) និងចំនួន host ដែលត្រូវការបំបែកដោយក្បៀស (ឧ. 50, 25, 10, 2) ដើម្បីគណនា VLSM។',
      'tools.vlsmBase': 'បណ្តាញគោល (CIDR)',
      'tools.vlsmHosts': 'ចំនួន Host (បំបែកដោយក្បៀស)',
      'tools.vlsmBtn': 'បែងចែក VLSM',

      // About
      'about.eyebrow': 'អំពីគម្រោង',
      'about.title': 'អំពី NetSec Knowledge',
      'about.desc': 'ឃ្លាំងចំណេះដឹងបច្ចេកទេសបើកចំហ ផ្តោតលើបណ្តាញកុំព្យូទ័រ សន្តិសុខការពារ និងការពន្យល់ពីរភាសាយ៉ាងច្បាស់លាស់។',
      'about.missionTitle': 'បេសកកម្មរបស់យើង',
      'about.missionBody': 'គំនិតបណ្តាញកុំព្យូទ័រ និងសន្តិសុខសាយប័រងាយយល់បំផុត នៅពេលមានប្លង់ Topology, លទ្ធផល CLI ពិតប្រាកដ និងការពន្យល់ច្បាស់លាស់។ NetSec Knowledge ប្រមូលកំណត់ត្រា Lab ទៅជាមេរៀន Markdown ពីរភាសា (អង់គ្លេស និងខ្មែរ) នៅលើគេហទំព័រ static ដ៏លឿន។',
      'about.skillsTitle': 'ផ្នែកជំនាញស្នូល',
      'about.stackTitle': 'ឧបករណ៍ Homelab និងតេស្ត',
      'about.publishTitle': 'របៀបបោះពុម្ពអត្ថបទថ្មី',
      'about.publishDesc': 'ដោយសារគេហទំព័រនេះប្រើ HTML, CSS, Vanilla JS និង Markdown សុទ្ធ ការបន្ថែមអត្ថបទថ្មីត្រូវការត្រឹមតែ ៣ ជំហានងាយៗប៉ុណ្ណោះ។',
      'about.step1Title': 'សរសេរ Markdown',
      'about.step1Desc': 'បង្កើតឯកសារ .md ថ្មីក្នុង content/en/articles/ (និង content/km/articles/ សម្រាប់ភាសាខ្មែរ)។',
      'about.step2Title': 'បញ្ចូលក្នុង Metadata',
      'about.step2Desc': 'បន្ថែមព័ត៌មានសង្ខេបទៅក្នុង content/articles.json ដើម្បីឱ្យប្រព័ន្ធស្វែងរក និងតម្រងស្គាល់។',
      'about.step3Title': 'Push & Deploy',
      'about.step3Desc': 'Push ទៅ GitHub Pages ឬ Cloudflare Pages។ អត្ថបទរបស់អ្នកនឹងដំណើរការភ្លាមៗជាមួយ TOC និងពណ៌កូដ។',

      // Contact
      'contact.eyebrow': 'ទាក់ទងមកយើង',
      'contact.title': 'ទំនាក់ទំនង និងកិច្ចសហការ',
      'contact.desc': 'មានសំណើប្រធានបទ ឃើញកំហុសពាក្យបញ្ជា CLI ឬចង់ចែករំលែកប្លង់ Lab? សូមទាក់ទងតាមបណ្តាញខាងក្រោម។',
      'contact.directTitle': 'បណ្តាញទំនាក់ទំនងផ្ទាល់',
      'contact.directNote': 'សូមប្តូរតំណគំរូទាំងនេះនៅក្នុង assets/js/config.js មុនពេលដាក់ផ្សាយជាសាធារណៈ។',
      'contact.formTitle': 'សរសេរសារ',
      'contact.formNote': 'គេហទំព័រនេះជា static 100% (គ្មាន backend)។ សូមផ្ទៀងផ្ទាត់សារនៅទីនេះ រួចបើកក្នុងកម្មវិធីអ៊ីមែល ឬចម្លងទៅ clipboard។',
      'contact.name': 'ឈ្មោះរបស់អ្នក',
      'contact.email': 'អាសយដ្ឋានអ៊ីមែល',
      'contact.topic': 'ប្រធានបទ',
      'contact.topicGeneral': 'សំណួរទូទៅ',
      'contact.topicArticle': 'ស្នើសុំអត្ថបទ / មេរៀនថ្មី',
      'contact.topicCorrection': 'កែតម្រូវបច្ចេកទេស',
      'contact.topicCollab': 'សហការបង្កើត Lab',
      'contact.message': 'ខ្លឹមសារសារ',
      'contact.sendMailto': 'បើកក្នុងកម្មវិធីអ៊ីមែល',
      'contact.copyMessage': 'ចម្លងសារ',
      'contact.faqTitle': 'សំណួរដែលសួរញឹកញាប់',

      // Search Modal
      'searchModal.placeholder': 'ស្វែងរកអត្ថបទ, labs, ប្រភេទ, tags...',
      'searchModal.hint': 'វាយពាក្យដើម្បីស្វែងរកទាំងអង់គ្លេស និងខ្មែរ។ ចុច Esc ដើម្បីបិទ។',
      'searchModal.empty': 'រកមិនឃើញលទ្ធផលដែលត្រូវគ្នាទេ។',

      // Footer
      'footer.desc': 'គេហទំព័រចែករំលែកចំណេះដឹងបច្ចេកទេស static ពីរភាសា បង្កើតដោយ HTML5, CSS3, Vanilla JavaScript និង Markdown។',
      'footer.explore': 'ទំព័រនានា',
      'footer.domains': 'ផ្នែកស្នូល',
      'footer.resources': 'គេហទំព័រ និង SEO',
      'footer.rights': '© 2026 NetSec Knowledge. រចនាឡើងសម្រាប់ការរៀន និងចែករំលែក។',
      'footer.staticNote': 'Static Site · គាំទ្រ GitHub Pages និង Cloudflare Pages'
    }
  };

  let currentLang = detectInitialLang();

  function detectInitialLang() {
    try {
      const params = new URLSearchParams(window.location.search);
      const qLang = params.get('lang');
      if (qLang === 'en' || qLang === 'km') {
        localStorage.setItem(STORAGE_KEY, qLang);
        return qLang;
      }
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'km') return saved;
    } catch (_) {
      /* ignore storage errors */
    }
    return 'en';
  }

  function getLang() {
    return currentLang;
  }

  function t(key, fallback) {
    const langDict = DICT[currentLang] || DICT.en;
    if (Object.prototype.hasOwnProperty.call(langDict, key)) return langDict[key];
    if (Object.prototype.hasOwnProperty.call(DICT.en, key)) return DICT.en[key];
    return fallback !== undefined ? fallback : key;
  }

  function getLocalized(obj) {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[currentLang] || obj.en || obj.km || '';
  }

  function applyStaticTranslations(rootEl) {
    const scope = rootEl || document;
    scope.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      el.textContent = t(key);
    });
    scope.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      el.setAttribute('placeholder', t(key));
    });
    scope.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      const key = el.getAttribute('data-i18n-aria');
      el.setAttribute('aria-label', t(key));
    });
  }

  function setLang(lang, emitEvent = true) {
    if (lang !== 'en' && lang !== 'km') return;
    currentLang = lang;
    document.documentElement.setAttribute('lang', lang);
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (_) {
      /* ignore */
    }
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      const active = btn.getAttribute('data-lang') === lang;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    applyStaticTranslations(document);
    if (emitEvent) {
      document.dispatchEvent(new CustomEvent('netsec:langchange', { detail: { lang } }));
    }
  }

  document.documentElement.setAttribute('lang', currentLang);

  window.NETSEC_I18N = {
    getLang,
    setLang,
    t,
    getLocalized,
    applyStaticTranslations
  };
})();
