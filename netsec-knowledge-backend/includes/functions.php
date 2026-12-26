<?php
/**
 * NetSec Knowledge — Shared Helper Functions (Stage 2)
 * JSON responses, CORS, security headers, HTML escaping, and slug generation.
 */

declare(strict_types=1);

if (!defined('NETSEC_APP')) {
    http_response_code(403);
    exit('Direct access forbidden.');
}

/**
 * Send baseline HTTP security headers.
 */
function applySecurityHeaders(): void
{
    header('X-Content-Type-Options: nosniff');
    header('X-Frame-Options: SAMEORIGIN');
    header('Referrer-Policy: strict-origin-when-cross-origin');
    header('Permissions-Policy: geolocation=(), microphone=(), camera=()');
    header(
        "Content-Security-Policy: default-src 'self'; " .
        "script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; " .
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.jsdelivr.net; " .
        "font-src 'self' data: https://fonts.gstatic.com https://cdn.jsdelivr.net; " .
        "img-src 'self' data: blob: https:; " .
        "connect-src 'self' https://api.mymemory.translated.net; " .
        "frame-src 'self'; frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self'"
    );
    if ((!empty($_SERVER['HTTPS']) && strtolower((string) $_SERVER['HTTPS']) !== 'off') ||
        strtolower((string) ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '')) === 'https') {
        header('Strict-Transport-Security: max-age=31536000; includeSubDomains');
    }
}

/**
 * Send CORS headers for allowed frontend origins and handle OPTIONS preflight.
 */
function applyCorsHeaders(array $allowedMethods = ['GET', 'OPTIONS']): void
{
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $isLocalDevOrigin = APP_DEBUG && preg_match('#^https?://(localhost|127\.0\.0\.1)(:\d+)?$#i', $origin) === 1;

    if ($origin !== '' && ($isLocalDevOrigin || in_array($origin, CORS_ALLOWED_ORIGINS, true))) {
        header('Access-Control-Allow-Origin: ' . $origin);
        header('Vary: Origin');
        header('Access-Control-Allow-Methods: ' . implode(', ', $allowedMethods));
        header('Access-Control-Allow-Headers: Content-Type, X-CSRF-Token');
    }

    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}

/**
 * Send a structured JSON response and terminate execution.
 */
function jsonResponse(array $payload, int $statusCode = 200): never
{
    applySecurityHeaders();
    http_response_code($statusCode);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

/**
 * Send a standardized JSON error response without exposing internal details.
 */
function jsonError(string $message, int $statusCode = 400, array $errors = []): never
{
    $body = [
        'success' => false,
        'error'   => $message,
    ];
    if ($errors !== []) {
        $body['details'] = $errors;
    }
    jsonResponse($body, $statusCode);
}

/**
 * Escape string safely for HTML output.
 */
function e(?string $value): string
{
    return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/**
 * Generate a URL-safe lowercase ASCII slug.
 */
function slugify(string $text): string
{
    $slug = strtolower(trim($text));
    $slug = preg_replace('/[^a-z0-9]+/', '-', $slug) ?? '';
    $slug = trim($slug, '-');
    return $slug !== '' ? substr($slug, 0, 180) : 'item-' . bin2hex(random_bytes(4));
}

/**
 * Get the best-effort client IP address (InfinityFree / reverse proxy aware).
 */
function getClientIp(): string
{
    $remote = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
    return filter_var($remote, FILTER_VALIDATE_IP) ? $remote : '0.0.0.0';
}
