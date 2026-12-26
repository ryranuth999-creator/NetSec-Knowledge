# NetSec Knowledge — PHP Backend & Admin Dashboard

Production-ready, zero-framework **PHP 8.x + MySQL (PDO)** backend and **Admin Dashboard** for **NetSec Knowledge**, built specifically for **InfinityFree** shared hosting (no Composer, SSH, Node.js, or Docker required).

---

## Architecture Overview

```text
netsec-knowledge-backend/
├── .htaccess                  # InfinityFree htdocs router + internal directory block
├── .gitignore                 # Excludes env.local.php, logs, and local uploads
├── config/
│   ├── .htaccess              # Direct HTTP access denied
│   ├── config.php             # App constants, CORS, upload limits, safe error logging
│   ├── database.php           # Hardened PDO singleton (utf8mb4, native prepared statements)
│   └── env.example.php        # Template -> copy to config/env.local.php
├── includes/
│   ├── .htaccess
│   ├── auth.php               # Session hardening, password_verify, DB rate limiting
│   ├── csrf.php               # Per-session CSRF token + hash_equals()
│   ├── functions.php          # JSON responses, CORS, security headers, e(), slugify()
│   ├── sanitizer.php          # Zero-dependency DOMDocument XSS HTML sanitizer (UTF-8/Khmer)
│   ├── uploader.php           # MIME/finfo/getimagesize upload validator (JPG/PNG/WebP <= 2 MB)
│   └── admin_layout.php       # Responsive Bootstrap 5 Admin Dashboard shell
├── database/
│   ├── .htaccess
│   └── schema.sql             # InnoDB utf8mb4 schema + 6 initial bilingual categories
├── docs/
│   └── frontend-fetch-examples.js
├── tests/
│   ├── .htaccess
│   └── security-audit.php     # CLI security audit script (php tests/security-audit.php)
└── public/
    ├── .htaccess
    ├── index.php              # API status & DB health check (/?check=db)
    ├── api/
    │   ├── categories.php     # GET public categories
    │   ├── lessons.php        # GET published lessons (lang, category, search, pagination)
    │   ├── lesson.php         # GET single published lesson + related lessons
    │   └── admin/
    │       ├── lessons.php    # Protected Admin CRUD API
    │       └── categories.php # Protected Admin Categories API
    ├── admin/
    │   ├── setup.php          # One-time first admin creator (DELETE after setup!)
    │   ├── login.php          # Rate-limited CSRF-protected login
    │   ├── logout.php         # POST + CSRF logout
    │   ├── dashboard.php      # Statistics, recent lessons, category counts
    │   ├── categories.php     # Bilingual category management
    │   ├── lessons.php        # Search, filter, pagination, publish/unpublish, delete
    │   ├── lesson-create.php  # TinyMCE 6 rich text editor + thumbnail upload
    │   ├── lesson-edit.php    # Edit bilingual lesson + replace/remove thumbnail
    │   └── upload-image.php   # Protected inline editor image upload endpoint
    ├── assets/
    │   ├── css/admin.css
    │   └── js/
    │       ├── admin.js
    │       └── editor.js
    └── uploads/
        └── lessons/
            └── .htaccess      # Blocks PHP execution inside uploaded files
```

---

## Local Development Setup

1. Create local MySQL database `netsec_knowledge` (`utf8mb4_unicode_ci`) and import `database/schema.sql`.
2. Copy `config/env.example.php` to `config/env.local.php` and fill in your local DB credentials.
3. Start the PHP server:
   ```bash
   cd netsec-knowledge-backend
   php -S 127.0.0.1:8080 -t public
   ```
4. Verify:
   - DB Health Check: `http://127.0.0.1:8080/?check=db`
   - First Admin Setup: `http://127.0.0.1:8080/admin/setup.php`
   - Admin Login: `http://127.0.0.1:8080/admin/login.php`
   - Security Audit: `php tests/security-audit.php`

---

## Deploying to InfinityFree (Step-by-Step)

### Step 1: Create MySQL Database on InfinityFree
1. Open **InfinityFree Client Area** → select your hosting account → **Control Panel (VistaPanel)**.
2. Go to **MySQL Databases** → create a database (e.g., `netsec` → full name `if0_12345678_netsec`).
3. Note these 4 values from VistaPanel:
   - **MySQL Host Name:** e.g., `sql302.infinityfree.com`
   - **MySQL Database Name:** e.g., `if0_12345678_netsec`
   - **MySQL User Name:** e.g., `if0_12345678`
   - **MySQL Password:** your account vPanel password

### Step 2: Import `database/schema.sql`
1. In VistaPanel → **phpMyAdmin** → click **Connect Now** on your new database.
2. Select your database in the left sidebar → click **Import** → choose `database/schema.sql` → click **Import**.
3. Verify the 4 tables (`admins`, `categories`, `lessons`, `login_attempts`) and 6 seeded categories exist.

### Step 3: Configure `config/env.local.php` for Production
Edit `config/env.local.php` before uploading:
```php
<?php
declare(strict_types=1);
if (!defined('NETSEC_APP')) { http_response_code(403); exit('Direct access forbidden.'); }

return [
    'app_env' => 'production',
    'db_host' => 'sqlXXX.infinityfree.com',
    'db_port' => '3306',
    'db_name' => 'if0_xxxxxxxx_netsec',
    'db_user' => 'if0_xxxxxxxx',
    'db_pass' => 'YOUR_INFINITYFREE_MYSQL_PASSWORD',
    'cors_origins' => [
        'https://ryranuth999-creator.github.io',
        'https://your-custom-domain.com',
    ],
];
```

### Step 4: Upload via FileZilla (FTP) or InfinityFree File Manager
Upload the following folders/files into `/htdocs/`:
- `.htaccess` (from `netsec-knowledge-backend/.htaccess`)
- `config/` (including your production `env.local.php` and `.htaccess`)
- `includes/`
- `logs/` (ensure writable `755`)
- `public/` (ensure `public/uploads/lessons/` is writable `755`)

*(Do NOT upload `tests/`, `docs/`, or `database/schema.sql` to production.)*

### Step 5: Enable Free SSL & Verify Live Deployment
1. In InfinityFree Client Area → **Free SSL Certificates** → install an SSL certificate so your backend uses `https://` (required for secure session cookies and HTTPS frontend `fetch()` calls).
2. Visit `https://your-site.infinityfreeapp.com/?check=db` → confirm `"database": "connected"` and `"categories": 6`.
3. Visit `https://your-site.infinityfreeapp.com/admin/setup.php` → create your production admin account.
4. **IMPORTANT:** Delete `/htdocs/public/admin/setup.php` via File Manager/FTP after creating your admin account.
5. Verify protection: visiting `https://your-site.infinityfreeapp.com/config/env.local.php` MUST return **403 Forbidden**.

### Step 6: Connect Your Live Frontend
In your frontend's `assets/js/config.js`, update:
```js
apiBaseUrl: 'https://your-site.infinityfreeapp.com',
```
Then push your frontend update to GitHub Pages!

---

## Troubleshooting on InfinityFree
- **Mixed Content Blocked in Browser:** Your GitHub Pages frontend runs on `https://`, so your InfinityFree backend **must** also use `https://` (enable Free SSL on InfinityFree).
- **CORS Error:** Make sure your exact frontend origin (`https://ryranuth999-creator.github.io` — without trailing slash) is listed in `cors_origins` inside `config/env.local.php`.
- **InfinityFree Anti-Bot JS Challenge on Free Subdomains:** InfinityFree's free subdomains sometimes inject an AES anti-bot cookie challenge for cross-origin XHR/fetch requests from external domains. If you experience that on a free `.infinityfreeapp.com` subdomain, host **both** the frontend static files and backend together on the same InfinityFree domain (same-origin) or use a custom domain behind Cloudflare!
