<?php
/**
 * NetSec Knowledge — Core Application Configuration (Stage 2)
 * Compatible with PHP 8.x on Localhost & InfinityFree Shared Hosting.
 */

declare(strict_types=1);

if (!defined('NETSEC_APP')) {
    http_response_code(403);
    exit('Direct access forbidden.');
}

// Base paths (relative, works in both local /public and InfinityFree /htdocs)
define('BACKEND_ROOT', dirname(__DIR__));
define('CONFIG_PATH', BACKEND_ROOT . '/config');
define('INCLUDES_PATH', BACKEND_ROOT . '/includes');
define('LOGS_PATH', BACKEND_ROOT . '/logs');
define('PUBLIC_PATH', BACKEND_ROOT . '/public');
define('UPLOAD_LESSONS_DIR', PUBLIC_PATH . '/uploads/lessons');

// Load local/production environment overrides if present
$envFile = CONFIG_PATH . '/env.local.php';
$env = is_file($envFile) ? require $envFile : require CONFIG_PATH . '/env.example.php';

define('APP_NAME', 'NetSec Knowledge');
define('APP_ENV', (string) ($env['app_env'] ?? 'production'));
define('APP_DEBUG', APP_ENV === 'development');

// Database constants
define('DB_HOST', (string) ($env['db_host'] ?? '127.0.0.1'));
define('DB_PORT', (string) ($env['db_port'] ?? '3306'));
define('DB_NAME', (string) ($env['db_name'] ?? 'netsec_knowledge'));
define('DB_USER', (string) ($env['db_user'] ?? ''));
define('DB_PASS', (string) ($env['db_pass'] ?? ''));
define('DB_CHARSET', 'utf8mb4');

// CORS allowed origins
define('CORS_ALLOWED_ORIGINS', is_array($env['cors_origins'] ?? null) ? $env['cors_origins'] : []);

// Security & upload limits
define('UPLOAD_MAX_BYTES', 2 * 1024 * 1024); // 2 MB
define('UPLOAD_ALLOWED_MIME', [
    'image/jpeg' => 'jpg',
    'image/png'  => 'png',
    'image/webp' => 'webp',
]);

// Login rate-limit settings (used in Stage 3)
define('LOGIN_MAX_ATTEMPTS', 5);
define('LOGIN_WINDOW_MINUTES', 15);

// Timezone & safe error reporting (never display raw PHP errors to public users)
date_default_timezone_set('UTC');
ini_set('display_errors', '0');
ini_set('display_startup_errors', '0');
ini_set('log_errors', '1');
if (is_dir(LOGS_PATH) && is_writable(LOGS_PATH)) {
    ini_set('error_log', LOGS_PATH . '/php-errors.log');
}
error_reporting(E_ALL);
