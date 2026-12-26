<?php
/**
 * NetSec Knowledge — Admin Session Authentication & Rate Limiting (Stage 3)
 * Compatible with PHP 8.x on Localhost & InfinityFree Shared Hosting.
 */

declare(strict_types=1);

if (!defined('NETSEC_APP')) {
    http_response_code(403);
    exit('Direct access forbidden.');
}

/**
 * Detect whether the current request is over HTTPS (supports InfinityFree proxies).
 */
function isHttpsRequest(): bool
{
    if (!empty($_SERVER['HTTPS']) && strtolower((string) $_SERVER['HTTPS']) !== 'off') {
        return true;
    }
    if (($_SERVER['SERVER_PORT'] ?? null) == 443) {
        return true;
    }
    $proto = strtolower((string) ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? ''));
    return $proto === 'https';
}

/**
 * Start a hardened PHP session with secure cookie parameters.
 */
function startSecureSession(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }

    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    ini_set('session.cookie_httponly', '1');

    session_name('NETSEC_ADMINSESS');
    session_set_cookie_params([
        'lifetime' => 0,
        'path'     => '/',
        'domain'   => '',
        'secure'   => isHttpsRequest(),
        'httponly' => true,
        'samesite' => 'Lax',
    ]);

    session_start();
}

/**
 * Check if an administrator is currently logged in.
 */
function isAdminLoggedIn(): bool
{
    startSecureSession();
    return !empty($_SESSION['admin_id']) && is_int($_SESSION['admin_id']);
}

/**
 * Return current authenticated admin info from session (or null).
 */
function currentAdmin(): ?array
{
    if (!isAdminLoggedIn()) {
        return null;
    }

    return [
        'id'       => (int) $_SESSION['admin_id'],
        'username' => (string) ($_SESSION['admin_username'] ?? ''),
        'email'    => (string) ($_SESSION['admin_email'] ?? ''),
    ];
}

/**
 * Protect HTML admin pages — redirects unauthenticated users to login.php.
 */
function requireAdmin(): array
{
    startSecureSession();
    applySecurityHeaders();

    $admin = currentAdmin();
    if ($admin === null) {
        header('Location: login.php');
        exit;
    }

    return $admin;
}

/**
 * Protect JSON admin API endpoints — returns 401 JSON if unauthenticated.
 */
function requireAdminApi(): array
{
    startSecureSession();
    $admin = currentAdmin();
    if ($admin === null) {
        jsonError('Authentication required.', 401);
    }

    return $admin;
}

/**
 * Count recent failed login attempts for the current IP within the rate-limit window.
 */
function getRecentLoginFailures(PDO $pdo, string $ip): int
{
    $sql = 'SELECT COUNT(*) AS cnt
            FROM login_attempts
            WHERE ip_address = :ip
              AND attempted_at >= (NOW() - INTERVAL :minutes MINUTE)';
    $stmt = $pdo->prepare($sql);
    $stmt->bindValue(':ip', $ip, PDO::PARAM_STR);
    $stmt->bindValue(':minutes', LOGIN_WINDOW_MINUTES, PDO::PARAM_INT);
    $stmt->execute();
    $row = $stmt->fetch();

    return (int) ($row['cnt'] ?? 0);
}

/**
 * Record a failed login attempt for brute-force protection.
 */
function recordLoginFailure(PDO $pdo, string $ip, string $username): void
{
    $stmt = $pdo->prepare(
        'INSERT INTO login_attempts (ip_address, username, attempted_at) VALUES (:ip, :username, NOW())'
    );
    $stmt->execute([
        ':ip'       => $ip,
        ':username' => substr($username, 0, 100),
    ]);

    // Prune stale attempts older than 24 hours to keep table small on shared hosting
    $pdo->exec('DELETE FROM login_attempts WHERE attempted_at < (NOW() - INTERVAL 1 DAY)');
}

/**
 * Clear failed login attempts for this IP after a successful login.
 */
function clearLoginFailures(PDO $pdo, string $ip): void
{
    $stmt = $pdo->prepare('DELETE FROM login_attempts WHERE ip_address = :ip');
    $stmt->execute([':ip' => $ip]);
}

/**
 * Attempt admin login with rate limiting, password_verify(), and session regeneration.
 *
 * @return array{ok: bool, error?: string}
 */
function attemptAdminLogin(PDO $pdo, string $identifier, string $password): array
{
    startSecureSession();
    $ip = getClientIp();

    if (getRecentLoginFailures($pdo, $ip) >= LOGIN_MAX_ATTEMPTS) {
        return [
            'ok'    => false,
            'error' => 'Too many failed login attempts. Please wait ' . LOGIN_WINDOW_MINUTES . ' minutes and try again.',
        ];
    }

    $stmt = $pdo->prepare(
        'SELECT id, username, email, password FROM admins WHERE username = :u OR email = :e LIMIT 1'
    );
    $stmt->execute([
        ':u' => $identifier,
        ':e' => $identifier,
    ]);
    $admin = $stmt->fetch();

    if (!$admin || !password_verify($password, (string) $admin['password'])) {
        recordLoginFailure($pdo, $ip, $identifier);
        return [
            'ok'    => false,
            'error' => 'Invalid username/email or password.',
        ];
    }

    // Rehash transparently if PHP's default cost/algorithm improved
    if (password_needs_rehash((string) $admin['password'], PASSWORD_DEFAULT)) {
        $newHash = password_hash($password, PASSWORD_DEFAULT);
        $upd = $pdo->prepare('UPDATE admins SET password = :hash WHERE id = :id');
        $upd->execute([':hash' => $newHash, ':id' => (int) $admin['id']]);
    }

    clearLoginFailures($pdo, $ip);

    // Prevent Session Fixation attacks
    session_regenerate_id(true);
    $_SESSION['admin_id']       = (int) $admin['id'];
    $_SESSION['admin_username'] = (string) $admin['username'];
    $_SESSION['admin_email']    = (string) $admin['email'];
    $_SESSION['logged_in_at']   = time();
    $_SESSION['_csrf_token']    = bin2hex(random_bytes(32));

    return ['ok' => true];
}

/**
 * Destroy the current admin session and clear the session cookie.
 */
function logoutAdmin(): void
{
    startSecureSession();
    $_SESSION = [];

    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(
            session_name(),
            '',
            time() - 42000,
            $params['path'],
            $params['domain'],
            (bool) $params['secure'],
            (bool) $params['httponly']
        );
    }

    session_destroy();
}
