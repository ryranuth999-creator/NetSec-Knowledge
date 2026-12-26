<?php
/**
 * NetSec Knowledge — Local / InfinityFree Environment Credentials Template
 *
 * Copy this file to: config/env.local.php
 * Then fill in your Local MySQL or InfinityFree MySQL details.
 * Never commit config/env.local.php to Git!
 */

declare(strict_types=1);

if (!defined('NETSEC_APP')) {
    http_response_code(403);
    exit('Direct access forbidden.');
}

return [
    // Environment: 'development' (local) or 'production' (InfinityFree)
    'app_env' => 'development',

    // Local MariaDB/MySQL defaults (replace with InfinityFree VistaPanel values in production)
    // InfinityFree example host: 'sqlXXX.infinityfree.com'
    'db_host' => '127.0.0.1',
    'db_port' => '3306',
    'db_name' => 'netsec_knowledge',
    'db_user' => 'root',
    'db_pass' => '',

    // Allowed frontend origins for CORS (add your live GitHub Pages / custom domain)
    'cors_origins' => [
        'http://localhost:8000',
        'http://127.0.0.1:8000',
        'https://ryranuth999-creator.github.io',
    ],
];
