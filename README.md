# NetSec Knowledge

> **"Learn Networking. Understand Security. Share Knowledge."**

A clean, responsive, bilingual (**English & Khmer**) static technical knowledge-sharing website built with **HTML5, CSS3, Vanilla JavaScript, and Markdown** — with zero frameworks, zero build step, and zero backend dependencies.

Ready to deploy directly to **GitHub Pages** or **Cloudflare Pages**.

---

## Features

- **8 Complete Pages:** Home, Categories (6 domains & 48 subcategories), Articles, Article Details, Practical Labs, Tools & Resources, About Me, and Contact.
- **Markdown Publishing Engine (`assets/js/markdown.js`):** Zero-dependency parser supporting YAML frontmatter, auto-generated Table of Contents with scroll-spy, GFM tables, callouts (`> [!NOTE]`, `> [!TIP]`, `> [!WARNING]`, `> [!IMPORTANT]`, `> [!CAUTION]`), task lists, captions, and lightbox zoom.
- **Syntax Highlighting & Copy Buttons:** Highlighting for `cisco-ios`, `mikrotik`, `bash`, `yaml`, `xml`, `json`, `ini`, and `powershell` with one-click copy buttons.
- **Bilingual Support (EN / ខ្មែរ):** Instant UI and Markdown article switching persisted in `localStorage` (with automatic English fallback notice if a Khmer translation is not yet added).
- **Built-in Field Tools (`/tools/`):**
  - Searchable Linux, Cisco IOS, MikroTik, and Security cheat sheets + TCP/UDP ports table
  - Offline **IPv4 CIDR & Subnet Calculator** (with 32-bit binary network/host bit breakdown)
  - Offline **VLSM Subnet Allocator**
  - Starter configuration templates & vetted learning resources
- **Custom Visual Assets:** Dark-navy editorial covers (`cover-security.jpg`, `cover-soc.jpg`, SVG banners) plus 8 labeled, zoomable SVG network topology diagrams (`assets/images/diagrams/`).
- **SEO & Accessibility:** Clean directory URLs, unique meta descriptions, Open Graph tags, Twitter Cards, canonical URLs, `sitemap.xml`, `robots.txt`, skip-to-content link, keyboard search (`/` or `Ctrl+K`), and print stylesheet.

---

## Local Setup

Because browsers restrict `fetch()` requests for `.md` and `.json` files on `file://` URLs, serve the folder using any lightweight static HTTP server:

```bash
# Option 1: Python 3 (built into Linux/macOS)
python3 -m http.server 8000

# Option 2: VS Code Live Server extension
# Right-click index.html -> "Open with Live Server"
```

Then open **http://localhost:8000/** in your browser.

---

## Publishing a New Markdown Article

1. Create a Markdown file in `content/en/articles/<your-slug>.md`:

   ```markdown
   ---
   title: "Your Article Title"
   category: "networking"
   subcategory: "ospf-eigrp"
   description: "Short SEO-friendly summary."
   author: "Your Name"
   date: "2026-12-26"
   readingTime: 7
   difficulty: "intermediate"
   image: "assets/images/diagrams/ospf-multi-area.svg"
   tags: ["ospf", "routing", "cisco"]
   ---

   Write your guide with standard Markdown, tables, callouts, images, and code blocks...
   ```

2. Optionally add the Khmer translation at `content/km/articles/<your-slug>.md`.
3. Add a metadata entry inside `content/articles.json`:
   - Set `"hasStaticPage": false` to load immediately through `/article/?slug=<your-slug>` (zero HTML creation required!).
   - Or add `/articles/<your-slug>/index.html` and set `"hasStaticPage": true` (and add the URL to `sitemap.xml`) for dedicated static crawler SEO tags.

---

## Customization Before Going Live

1. **Author & Contact Links:** Edit `SITE_CONFIG` in `assets/js/config.js` to replace the placeholder email, GitHub, LinkedIn, Telegram, and `siteUrl`.
2. **SEO Domain URLs:** Search and replace `https://netsecknowledge.github.io` in `sitemap.xml`, `robots.txt`, and the HTML `<meta>` / `<link rel="canonical">` tags with your live domain.
3. **Optional Form Backend:** The Contact page validates locally and provides `mailto:` + clipboard copy. If you want server-side email delivery later without managing a backend, point `<form id="contact-form">` at Formspree, Web3Forms, or a Cloudflare Worker endpoint.

---

## Deployment

### GitHub Pages
1. Push this folder to a GitHub repository (e.g., `netsec-knowledge`).
2. Go to **Settings → Pages**.
3. Under **Source**, choose **Deploy from a branch**, select `main` and `/ (root)`, then click **Save**.
4. Your site works automatically on both user domains (`https://username.github.io/`) and project subpaths (`https://username.github.io/netsec-knowledge/`) thanks to relative `data-root` path resolution.

### Cloudflare Pages
1. Connect your GitHub repository in **Cloudflare Dashboard → Workers & Pages → Create → Pages**.
2. Set **Framework preset** to `None`, **Build command** empty, and **Build output directory** to `/`.
3. Click **Save and Deploy**.

---

## Directory Structure

```text
├── index.html                  # Home
├── 404.html                    # Custom 404
├── robots.txt                  # Crawler directives
├── sitemap.xml                 # XML Sitemap (19 URLs)
├── README.md                   # This guide
├── categories/index.html       # 6 categories & 48 topics
├── articles/
│   ├── index.html              # Search & filter library
│   └── <slug>/index.html       # 12 SEO-friendly static article pages
├── article/index.html          # Dynamic ?slug= Markdown loader
├── labs/index.html             # Practical Labs catalog
├── tools/index.html            # Cheat Sheets, IPv4/VLSM Calc, Configs & Resources
├── about/index.html            # About Me & homelab stack
├── contact/index.html          # Contact channels, form & FAQ
├── content/
│   ├── articles.json           # Article index metadata
│   ├── en/articles/*.md        # 12 English Markdown articles
│   └── km/articles/*.md        # 12 Khmer Markdown articles
└── assets/
    ├── css/                    # variables.css, base.css, components.css, pages.css
    ├── js/                     # config, i18n, markdown, calculator, app, article, pages
    └── images/                 # Cover art + diagrams/*.svg
```
