<?php
/**
 * NetSec Knowledge — Backend Entry Point & Health Check (Stage 2)
 *
 * GET /          -> API status info
 * GET /?check=db -> Verifies PDO database connection safely
 */

declare(strict_types=1);

define('NETSEC_APP', true);

require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/functions.php';

applyCorsHeaders(['GET', 'OPTIONS']);

$check = $_GET['check'] ?? '';

if ($check === 'db') {
    try {
        $pdo = getDBConnection();
        $stmt = $pdo->query('SELECT COUNT(*) AS category_count FROM categories');
        $row = $stmt->fetch();

        jsonResponse([
            'success'        => true,
            'service'        => APP_NAME . ' Backend API',
            'database'       => 'connected',
            'categories'     => (int) ($row['category_count'] ?? 0),
            'php_version'    => PHP_MAJOR_VERSION . '.' . PHP_MINOR_VERSION,
        ], 200);
    } catch (Throwable $e) {
        error_log('[Health Check] ' . $e->getMessage());
        jsonError('Unable to connect to the database. Please check config/env.local.php.', 503);
    }
}

jsonResponse([
    'success'   => true,
    'service'   => APP_NAME . ' Backend API',
    'status'    => 'online',
    'endpoints' => [
        'health_db'  => '/?check=db',
        'categories' => '/api/categories.php',
        'lessons'    => '/api/lessons.php',
        'lesson'     => '/api/lesson.php?slug=example',
        'admin'      => '/admin/login.php',
    ],
], 200);
