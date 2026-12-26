<?php
/**
 * NetSec Knowledge — Secure PDO Database Connection (Stage 2)
 * Uses singleton PDO instance with prepared statements and utf8mb4.
 */

declare(strict_types=1);

if (!defined('NETSEC_APP')) {
    http_response_code(403);
    exit('Direct access forbidden.');
}

/**
 * Returns a shared, hardened PDO connection to MySQL/MariaDB.
 *
 * @throws RuntimeException when database connection cannot be established.
 */
function getDBConnection(): PDO
{
    static $pdo = null;

    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $dsn = sprintf(
        'mysql:host=%s;port=%s;dbname=%s;charset=%s',
        DB_HOST,
        DB_PORT,
        DB_NAME,
        DB_CHARSET
    );

    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ];

    try {
        $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
        $pdo->exec("SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci");
        return $pdo;
    } catch (PDOException $e) {
        // Log detailed error privately; never expose DB credentials or SQL details publicly
        error_log('[NetSec DB Error] ' . $e->getMessage());
        throw new RuntimeException('Database connection failed.');
    }
}
