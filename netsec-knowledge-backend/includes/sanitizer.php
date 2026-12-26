<?php
/**
 * NetSec Knowledge — Zero-Dependency HTML Sanitizer (Stage 5)
 * Uses PHP's built-in DOMDocument (InfinityFree compatible, no Composer needed)
 * to strip XSS payloads while preserving safe technical article markup & Khmer UTF-8.
 */

declare(strict_types=1);

if (!defined('NETSEC_APP')) {
    http_response_code(403);
    exit('Direct access forbidden.');
}

/**
 * Sanitize rich HTML lesson content against XSS.
 */
function sanitizeLessonHtml(string $dirtyHtml): string
{
    $dirtyHtml = trim($dirtyHtml);
    if ($dirtyHtml === '') {
        return '';
    }

    $allowedTags = [
        'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
        'p', 'br', 'hr',
        'strong', 'b', 'em', 'i', 'u', 's', 'del', 'mark', 'sub', 'sup',
        'blockquote', 'ul', 'ol', 'li',
        'a', 'img', 'figure', 'figcaption',
        'pre', 'code',
        'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td',
        'div', 'span',
    ];

    $dropWithContents = [
        'script', 'style', 'iframe', 'object', 'embed', 'applet',
        'form', 'input', 'button', 'textarea', 'select', 'option',
        'svg', 'math', 'link', 'meta', 'base', 'noscript',
    ];

    $allowedAttrs = [
        'a'     => ['href', 'title', 'target', 'rel'],
        'img'   => ['src', 'alt', 'title', 'width', 'height', 'loading'],
        'pre'   => ['class'],
        'code'  => ['class'],
        'table' => ['class'],
        'th'    => ['colspan', 'rowspan', 'scope'],
        'td'    => ['colspan', 'rowspan'],
        'div'   => ['class'],
        'span'  => ['class'],
    ];

    $dom = new DOMDocument('1.0', 'UTF-8');
    $prevErrors = libxml_use_internal_errors(true);

    // Preserve UTF-8 (including Khmer script) cleanly across PHP 8.x
    $wrapped = '<?xml encoding="UTF-8"><div id="__netsec_root__">' . $dirtyHtml . '</div>';
    $dom->loadHTML($wrapped, LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD);
    libxml_clear_errors();
    libxml_use_internal_errors($prevErrors);

    $root = $dom->getElementById('__netsec_root__');
    if (!$root) {
        return '';
    }

    sanitizeDomNode($root, $allowedTags, $dropWithContents, $allowedAttrs);

    $clean = '';
    foreach ($root->childNodes as $child) {
        $clean .= $dom->saveHTML($child);
    }

    return trim($clean);
}

/**
 * Recursively clean DOM nodes in place.
 */
function sanitizeDomNode(
    DOMNode $node,
    array $allowedTags,
    array $dropWithContents,
    array $allowedAttrs
): void {
    if (!$node->hasChildNodes()) {
        return;
    }

    // Iterate over a static snapshot because we may remove/unwrap nodes
    $children = [];
    foreach ($node->childNodes as $child) {
        $children[] = $child;
    }

    foreach ($children as $child) {
        if ($child instanceof DOMComment) {
            $node->removeChild($child);
            continue;
        }

        if (!($child instanceof DOMElement)) {
            continue;
        }

        $tag = strtolower($child->tagName);

        // Remove dangerous tags and all their inner text/children
        if (in_array($tag, $dropWithContents, true)) {
            $node->removeChild($child);
            continue;
        }

        // First sanitize descendants
        sanitizeDomNode($child, $allowedTags, $dropWithContents, $allowedAttrs);

        // Unwrap unknown non-dangerous tags (keep their sanitized text/children)
        if (!in_array($tag, $allowedTags, true)) {
            while ($child->firstChild) {
                $node->insertBefore($child->firstChild, $child);
            }
            $node->removeChild($child);
            continue;
        }

        // Clean attributes
        $permitted = $allowedAttrs[$tag] ?? [];
        $attrsToRemove = [];

        foreach ($child->attributes as $attr) {
            $attrName = strtolower($attr->name);
            $attrVal  = trim($attr->value);

            // Always block event handlers (on*) and disallowed attributes
            if (str_starts_with($attrName, 'on') || !in_array($attrName, $permitted, true)) {
                $attrsToRemove[] = $attr->name;
                continue;
            }

            if ($attrName === 'href' || $attrName === 'src') {
                if (!isSafeUrl($attrVal)) {
                    $attrsToRemove[] = $attr->name;
                    continue;
                }
            }

            if ($attrName === 'class') {
                // Allow only safe CSS class tokens (e.g. language-bash, table, etc.)
                $safeClass = preg_replace('/[^A-Za-z0-9_\-\s]/', '', $attrVal) ?? '';
                $child->setAttribute('class', trim($safeClass));
            }
        }

        foreach ($attrsToRemove as $rm) {
            $child->removeAttribute($rm);
        }

        // Enforce safe rel on external target="_blank" links
        if ($tag === 'a' && $child->getAttribute('target') === '_blank') {
            $child->setAttribute('rel', 'noopener noreferrer');
        }
    }
}

/**
 * Validate URLs for href/src — blocks javascript:, vbscript:, data:, etc.
 */
function isSafeUrl(string $url): bool
{
    if ($url === '') {
        return false;
    }

    // Strip whitespace/control chars before scheme check
    $normalized = preg_replace('/[\x00-\x20\x7f]+/', '', $url) ?? '';

    if (str_starts_with($normalized, '/') || str_starts_with($normalized, '#') || str_starts_with($normalized, 'uploads/')) {
        return !str_starts_with($normalized, '//');
    }

    $scheme = strtolower((string) parse_url($normalized, PHP_URL_SCHEME));
    return in_array($scheme, ['http', 'https', 'mailto'], true);
}
