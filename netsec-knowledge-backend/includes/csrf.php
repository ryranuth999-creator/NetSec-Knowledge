<?php
/**
 * NetSec Knowledge — CSRF Protection Helper (Stage 3)
 * Generates per-session cryptographic tokens and verifies with hash_equals().
 */

declare(strict_types=1);

if (!defined('NETSEC_APP')) {
    http_response_code(403);
    exit('Direct access forbidden.');
}

/**
 * Return the current session's CSRF token, creating one if absent.
 */
function csrfToken(): string
{
    if (session_status() !== PHP_SESSION_ACTIVE) {
        throw new RuntimeException('Session must be started before generating CSRF token.');
    }

    if (empty($_SESSION['_csrf_token']) || !is_string($_SESSION['_csrf_token'])) {
        $_SESSION['_csrf_token'] = bin2hex(random_bytes(32));
    }

    return $_SESSION['_csrf_token'];
}

/**
 * Render a hidden HTML input field containing the CSRF token.
 */
function csrfField(): string
{
    return '<input type="hidden" name="csrf_token" value="' . e(csrfToken()) . '">';
}

/**
 * Validate a submitted CSRF token (form POST field or X-CSRF-Token header).
 */
function verifyCsrfToken(?string $token = null): bool
{
    if (session_status() !== PHP_SESSION_ACTIVE) {
        return false;
    }

    $expected = $_SESSION['_csrf_token'] ?? '';
    if (!is_string($expected) || $expected === '') {
        return false;
    }

    $provided = $token
        ?? ($_POST['csrf_token'] ?? null)
        ?? ($_SERVER['HTTP_X_CSRF_TOKEN'] ?? '');

    if (!is_string($provided) || $provided === '') {
        return false;
    }

    return hash_equals($expected, $provided);
}
