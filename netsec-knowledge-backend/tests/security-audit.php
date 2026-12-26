<?php
/**
 * NetSec Knowledge — Automated Security Verification Suite (Stage 9)
 * CLI-only script: php tests/security-audit.php
 */

declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit('CLI only.');
}

define('NETSEC_APP', true);

require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/csrf.php';
require_once __DIR__ . '/../includes/sanitizer.php';
require_once __DIR__ . '/../includes/uploader.php';

$passed = 0;
$failed = 0;

function assertTest(string $name, bool $condition, string $detail = ''): void
{
    global $passed, $failed;
    if ($condition) {
        $passed++;
        echo "[PASS] {$name}\n";
    } else {
        $failed++;
        echo "[FAIL] {$name}" . ($detail !== '' ? " — {$detail}" : '') . "\n";
    }
}

// 1. Error display must be OFF
assertTest('PHP display_errors disabled', ini_get('display_errors') === '0');

// 2. Password hashing
$hash = password_hash('SuperSecretNetSec#2026', PASSWORD_DEFAULT);
assertTest('password_hash & password_verify', password_verify('SuperSecretNetSec#2026', $hash) && !password_verify('wrong', $hash));

// 3. XSS Sanitizer Stress Tests
$xssVectors = [
    '<script>alert(1)</script><p>Safe</p>',
    '<svg onload="alert(1)"></svg><p>Safe</p>',
    '<img src="x" onerror="alert(1)"><p>Safe</p>',
    '<iframe src="https://evil.example"></iframe><p>Safe</p>',
    '<a href="javascript:alert(1)">Click</a>',
    '<a href="data:text/html,<script>alert(1)</script>">Click</a>',
    '<p onclick="evil()" onmouseover="evil()" style="color:red">សន្តិសុខសាយប័រ</p>',
];

$xssAllBlocked = true;
foreach ($xssVectors as $vec) {
    $clean = sanitizeLessonHtml($vec);
    if (preg_match('/<script|<svg|<iframe|onerror|onload|onclick|onmouseover|javascript:|data:text|style=/i', $clean)) {
        $xssAllBlocked = false;
        break;
    }
}
assertTest('HTML Sanitizer strips all 7 XSS vectors', $xssAllBlocked);

$khmerCode = sanitizeLessonHtml('<h2>មូលដ្ឋានគ្រឹះ Firewall</h2><pre><code class="language-bash">sudo ufw enable</code></pre>');
assertTest(
    'HTML Sanitizer preserves Khmer UTF-8 & code blocks',
    str_contains($khmerCode, 'មូលដ្ឋានគ្រឹះ Firewall') && str_contains($khmerCode, 'language-bash')
);

// 4. Direct-access guard check on all internal PHP files
$internalFiles = array_merge(
    glob(__DIR__ . '/../config/*.php') ?: [],
    glob(__DIR__ . '/../includes/*.php') ?: []
);
$allGuarded = true;
foreach ($internalFiles as $file) {
    $src = (string) file_get_contents($file);
    if (!str_contains($src, "defined('NETSEC_APP')")) {
        $allGuarded = false;
        break;
    }
}
assertTest('All config/ and includes/ PHP files block direct access', $allGuarded);

// 5. .htaccess protection files exist for InfinityFree
$requiredHtaccess = [
    '../config/.htaccess',
    '../includes/.htaccess',
    '../database/.htaccess',
    '../logs/.htaccess',
    '../public/.htaccess',
    '../public/uploads/lessons/.htaccess',
];
$allHtaccess = true;
foreach ($requiredHtaccess as $rel) {
    if (!is_file(__DIR__ . '/' . $rel)) {
        $allHtaccess = false;
        break;
    }
}
assertTest('All 6 .htaccess protection files present (InfinityFree)', $allHtaccess);

// 6. Static SQL injection scan (no $_GET/$_POST directly inside SQL calls)
$phpFiles = array_merge(
    glob(__DIR__ . '/../includes/*.php') ?: [],
    glob(__DIR__ . '/../public/*.php') ?: [],
    glob(__DIR__ . '/../public/admin/*.php') ?: [],
    glob(__DIR__ . '/../public/api/*.php') ?: [],
    glob(__DIR__ . '/../public/api/admin/*.php') ?: []
);
$noRawSqlInput = true;
foreach ($phpFiles as $file) {
    $src = (string) file_get_contents($file);
    if (preg_match('/->(query|exec)\s*\([^)]*\$_(GET|POST|REQUEST|COOKIE)/i', $src)) {
        $noRawSqlInput = false;
        break;
    }
}
assertTest('Zero raw $_GET/$_POST in PDO query/exec calls', $noRawSqlInput);

// 7. Upload validator rejects fake PHP disguised as JPG & oversized files
$fakePhp = tempnam(sys_get_temp_dir(), 'fakeimg_');
file_put_contents($fakePhp, '<?php echo "pwned"; ?>');
$resFake = handleLessonImageUpload([
    'name'     => 'shell.jpg',
    'type'     => 'image/jpeg',
    'tmp_name' => $fakePhp,
    'error'    => UPLOAD_ERR_OK,
    'size'     => filesize($fakePhp),
]);
@unlink($fakePhp);
assertTest('Upload validator rejects fake PHP file', $resFake['ok'] === false);

// 8. Slug sanitization blocks path traversal & SQL chars
$badSlug = slugify("../../etc/passwd' OR 1=1 --");
assertTest('slugify() produces strict safe ASCII slug', (bool) preg_match('/^[a-z0-9-]+$/', $badSlug));

echo "\nSummary: {$passed} passed, {$failed} failed.\n";
exit($failed > 0 ? 1 : 0);
