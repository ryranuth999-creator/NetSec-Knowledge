<?php
/**
 * NetSec Knowledge — Privacy-Friendly Unique Visitor Counter API
 *
 * POST /api/visitors.php -> Records a unique browser visit ONCE (no raw IP stored)
 * GET  /api/visitors.php -> Returns total unique visitors & top countries
 */

declare(strict_types=1);

define('NETSEC_APP', true);

require_once __DIR__ . '/../../config/config.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/functions.php';

applyCorsHeaders(['GET', 'POST', 'OPTIONS']);

$method = strtoupper((string) ($_SERVER['REQUEST_METHOD'] ?? 'GET'));
if (!in_array($method, ['GET', 'POST'], true)) {
    jsonError('Method not allowed. Use GET or POST.', 405);
}

/**
 * Resolve visitor country server-side from IP without persisting the IP address.
 *
 * @return array{code: string, name: string}
 */
function resolveVisitorCountry(string $ip): array
{
    // 1. Cloudflare / proxy header if available (instant, zero external call)
    $cfCode = strtoupper(trim((string) ($_SERVER['HTTP_CF_IPCOUNTRY'] ?? '')));
    if (preg_match('/^[A-Z]{2}$/', $cfCode) === 1 && $cfCode !== 'XX' && $cfCode !== 'T1') {
        $name = class_exists('Locale') ? (Locale::getDisplayRegion('-' . $cfCode, 'en') ?: $cfCode) : $cfCode;
        return ['code' => $cfCode, 'name' => substr($name, 0, 80)];
    }

    // 2. Localhost / private RFC1918 IP during local development
    $isPublic = filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE) !== false;
    if (!$isPublic) {
        return ['code' => 'LO', 'name' => 'Localhost'];
    }

    // 3. Lightweight server-side geolocation (2-second timeout, InfinityFree compatible)
    $url = 'http://ip-api.com/json/' . rawurlencode($ip) . '?fields=status,country,countryCode';
    $raw = '';

    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        if ($ch !== false) {
            curl_setopt_array($ch, [
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_CONNECTTIMEOUT => 2,
                CURLOPT_TIMEOUT        => 2,
                CURLOPT_USERAGENT      => 'NetSecKnowledge/1.0',
            ]);
            $res = curl_exec($ch);
            if (is_string($res)) {
                $raw = $res;
            }
            curl_close($ch);
        }
    } elseif (ini_get('allow_url_fopen')) {
        $ctx = stream_context_create(['http' => ['timeout' => 2]]);
        $res = @file_get_contents($url, false, $ctx);
        if (is_string($res)) {
            $raw = $res;
        }
    }

    if ($raw !== '') {
        $geo = json_decode($raw, true);
        if (is_array($geo) && ($geo['status'] ?? '') === 'success') {
            $code = strtoupper(trim((string) ($geo['countryCode'] ?? 'UN')));
            $name = trim((string) ($geo['country'] ?? 'Unknown'));
            if (preg_match('/^[A-Z]{2}$/', $code) === 1 && $name !== '') {
                return ['code' => $code, 'name' => substr($name, 0, 80)];
            }
        }
    }

    return ['code' => 'UN', 'name' => 'Unknown'];
}

/**
 * Fetch aggregated total & country visitor statistics.
 */
function fetchVisitorStats(PDO $pdo): array
{
    $total = (int) $pdo->query('SELECT COUNT(*) FROM site_visitors')->fetchColumn();

    $stmt = $pdo->query(
        'SELECT country_code, country_name, COUNT(*) AS visitors
         FROM site_visitors
         GROUP BY country_code, country_name
         ORDER BY visitors DESC, country_name ASC
         LIMIT 8'
    );
    $countries = array_map(static function (array $row): array {
        return [
            'country_code' => (string) $row['country_code'],
            'country_name' => (string) $row['country_name'],
            'visitors'     => (int) $row['visitors'],
        ];
    }, $stmt->fetchAll());

    return [
        'total_visitors' => $total,
        'countries'      => $countries,
    ];
}

$clientToken = '';
if ($method === 'POST') {
    $rawBody = file_get_contents('php://input');
    $payload = is_string($rawBody) && $rawBody !== '' ? json_decode($rawBody, true) : [];
    $clientToken = is_array($payload) ? trim((string) ($payload['visitor_id'] ?? '')) : '';

    if ($clientToken === '' || strlen($clientToken) < 12 || strlen($clientToken) > 100) {
        jsonError('Valid visitor_id is required.', 400);
    }
}

try {
    $pdo = getDBConnection();

    if ($method === 'POST') {
        // One-way SHA-256 hash — raw IP address is NEVER stored in the database
        $ip = getClientIp();
        $salt = hash('sha256', DB_NAME . '|netsec-visitor-salt-v1');
        $visitorHash = hash('sha256', $clientToken . '|' . $salt);

        // Check existence first to avoid unnecessary geolocation calls on repeat hits
        $existsStmt = $pdo->prepare('SELECT 1 FROM site_visitors WHERE visitor_hash = :hash LIMIT 1');
        $existsStmt->execute([':hash' => $visitorHash]);

        if ($existsStmt->fetchColumn() === false) {
            $geo = resolveVisitorCountry($ip);
            $ins = $pdo->prepare(
                'INSERT IGNORE INTO site_visitors (visitor_hash, country_code, country_name)
                 VALUES (:hash, :code, :name)'
            );
            $ins->execute([
                ':hash' => $visitorHash,
                ':code' => $geo['code'],
                ':name' => $geo['name'],
            ]);
        }
    }

    $stats = fetchVisitorStats($pdo);
    jsonResponse([
        'success'        => true,
        'total_visitors' => $stats['total_visitors'],
        'countries'      => $stats['countries'],
    ], 200);
} catch (Throwable $e) {
    error_log('[API visitors.php] ' . $e->getMessage());
    jsonError('Visitor statistics unavailable.', 500);
}
