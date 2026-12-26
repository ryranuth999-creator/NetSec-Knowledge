/* ==========================================================================
   NetSec Knowledge — Zero-Dependency Markdown Parser & Syntax Highlighter
   Supports YAML frontmatter, GFM tables, callouts, TOC extraction,
   task lists, images with captions, and single-pass safe syntax highlighting.
   ========================================================================== */

(function () {
  'use strict';

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function parseFrontmatter(raw) {
    const normalized = String(raw || '').replace(/\r\n/g, '\n');
    const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
    if (!match) {
      return { meta: {}, body: normalized };
    }
    const yaml = match[1];
    const body = match[2];
    const meta = {};

    yaml.split('\n').forEach((line) => {
      const idx = line.indexOf(':');
      if (idx === -1) return;
      const key = line.slice(0, idx).trim();
      let val = line.slice(idx + 1).trim();
      if (!key) return;

      // Strip surrounding quotes
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      } else if (val.startsWith('[') && val.endsWith(']')) {
        val = val
          .slice(1, -1)
          .split(',')
          .map((item) => item.trim().replace(/^["']|["']$/g, ''))
          .filter(Boolean);
      } else if (val === 'true') {
        val = true;
      } else if (val === 'false') {
        val = false;
      }
      meta[key] = val;
    });

    return { meta, body };
  }

  function encodeIdx(n) {
    return String(n).split('').map((ch) => String.fromCharCode(0xE100 + Number(ch))).join('');
  }

  function decodeIdx(s) {
    let digits = '';
    for (let i = 0; i < s.length; i++) {
      digits += String(s.charCodeAt(i) - 0xE100);
    }
    return Number(digits);
  }

  /* Safe single-pass token highlighter using Private-Use placeholder map */
  function highlightLine(rawLine, lang) {
    const l = (lang || 'text').toLowerCase();
    const tokens = [];
    const stash = (cls, text) => {
      const id = `\uE000${encodeIdx(tokens.length)}\uE001`;
      tokens.push(`<span class="${cls}">${escapeHtml(text)}</span>`);
      return id;
    };

    let line = rawLine;

    // Full-line comments
    if (l === 'cisco' || l === 'cisco-ios' || l === 'ios') {
      if (/^\s*!/.test(line)) return `<span class="tok-cmt">${escapeHtml(line)}</span>`;
      line = line.replace(/^([A-Za-z0-9_.-]+(?:\([a-z0-9-]+\))?[#>]\s*)/, (_, p) => stash('tok-prompt', p));
      line = line.replace(/\b(\d{1,3}(?:\.\d{1,3}){3}(?:\/\d{1,2})?)\b/g, (_, ip) => stash('tok-ip', ip));
      line = line.replace(/\b(hostname|interface|range|switchport|mode|access|trunk|vlan|native|allowed|add|ip|address|route|router|ospf|eigrp|network|area|passive-interface|default-information|originate|nat|inside|outside|source|list|overload|static|crypto|ikev2|proposal|policy|keyring|profile|ipsec|transform-set|match|permit|deny|extended|standard|remark|no|exit|end|show|brief|summary|neighbor|translations|spanning-tree|portfast|bpduguard|enable|service|password-encryption|username|secret|privilege|transport|input|ssh|login|local|exec-timeout|version|channel-group|encapsulation|dot1q|shutdown|helper-address|description|router-id|reference-bandwidth|auto-cost|authentication|key-chain)\b/gi, (_, kw) => stash('tok-kw', kw));
      line = line.replace(/\b(\d+)\b/g, (_, n) => stash('tok-num', n));
    } else if (l === 'mikrotik' || l === 'routeros') {
      line = line.replace(/(#.*)$/, (_, c) => stash('tok-cmt', c));
      line = line.replace(/("(?:\\.|[^"\\])*")/g, (_, s) => stash('tok-str', s));
      line = line.replace(/^\s*(\/[a-z0-9\-\/]+)/i, (_, p) => stash('tok-cmd', p));
      line = line.replace(/\b(\d{1,3}(?:\.\d{1,3}){3}(?:\/\d{1,2})?)\b/g, (_, ip) => stash('tok-ip', ip));
      line = line.replace(/\b(add|set|print|remove|enable|disable|export|stats|brief|chain|action|protocol|src-address|dst-address|src-address-list|dst-address-list|in-interface|out-interface|in-interface-list|out-interface-list|dst-port|src-port|connection-state|connection-nat-state|comment|address|list|limit|masquerade|accept|drop|reject|established|related|invalid|untracked|gateway|vlan-id|interface|name|disabled)\b/g, (_, kw) => stash('tok-kw', kw));
    } else if (l === 'bash' || l === 'sh' || l === 'shell' || l === 'zsh' || l === 'console') {
      if (/^\s*#/.test(line)) return `<span class="tok-cmt">${escapeHtml(line)}</span>`;
      line = line.replace(/(\s#.*)$/, (_, c) => stash('tok-cmt', c));
      line = line.replace(/^(\s*(?:[\w.-]+@[\w.-]+:[^$#]*[$#]|\$|#)\s+)/, (_, p) => stash('tok-prompt', p));
      line = line.replace(/("(?:\\.|[^"\\])*"|'[^']*')/g, (_, s) => stash('tok-str', s));
      line = line.replace(/\b(\d{1,3}(?:\.\d{1,3}){3}(?:\/\d{1,2})?)\b/g, (_, ip) => stash('tok-ip', ip));
      line = line.replace(/(\$[A-Za-z_][A-Za-z0-9_]*|\$\{[^}]+\})/g, (_, v) => stash('tok-var', v));
      line = line.replace(/(^|\s)(--?[A-Za-z0-9][A-Za-z0-9-]*)/g, (_, sp, fl) => sp + stash('tok-flag', fl));
      line = line.replace(/\b(sudo|ip|ss|ping|traceroute|tracert|dig|nslookup|curl|wget|tcpdump|nmap|ufw|nft|iptables|systemctl|journalctl|grep|awk|sed|cat|tail|head|less|chmod|chown|find|ls|cd|mkdir|cp|mv|rm|echo|tar|ssh|scp|openssl|sha256sum|fail2ban-client|suricata|wazuh-logtest|agent_control|apt|update|upgrade|install|enable|status|restart|reload|export|whoami|uname|df|free|ps)\b/g, (_, cmd) => stash('tok-kw', cmd));
    } else if (l === 'yaml' || l === 'yml' || l === 'ini' || l === 'conf') {
      if (/^\s*#/.test(line)) return `<span class="tok-cmt">${escapeHtml(line)}</span>`;
      line = line.replace(/("(?:\\.|[^"\\])*"|'[^']*')/g, (_, s) => stash('tok-str', s));
      line = line.replace(/\b(\d{1,3}(?:\.\d{1,3}){3}(?:\/\d{1,2})?)\b/g, (_, ip) => stash('tok-ip', ip));
      line = line.replace(/^(\s*[A-Za-z0-9_.-]+)(\s*[:=])/, (_, k, op) => stash('tok-attr', k) + stash('tok-op', op));
      line = line.replace(/\b(true|false|yes|no|null)\b/gi, (_, b) => stash('tok-num', b));
    } else if (l === 'xml' || l === 'html') {
      line = line.replace(/(<!--[\s\S]*?-->)/g, (_, c) => stash('tok-cmt', c));
      line = line.replace(/("(?:\\.|[^"\\])*")/g, (_, s) => stash('tok-str', s));
      line = line.replace(/(<\/?[A-Za-z0-9_:-]+|\/?>)/g, (_, tag) => stash('tok-tag', tag));
      line = line.replace(/\s([A-Za-z_:-]+)=/g, (_, attr) => ' ' + stash('tok-attr', attr) + '=');
    } else if (l === 'json') {
      line = line.replace(/("(?:\\.|[^"\\])*")(\s*:)/g, (_, k, col) => stash('tok-attr', k) + col);
      line = line.replace(/("(?:\\.|[^"\\])*")/g, (_, s) => stash('tok-str', s));
      line = line.replace(/\b(true|false|null)\b/g, (_, b) => stash('tok-kw', b));
      line = line.replace(/\b(-?\d+(?:\.\d+)?)\b/g, (_, n) => stash('tok-num', n));
    } else if (l === 'powershell' || l === 'ps1') {
      if (/^\s*#/.test(line)) return `<span class="tok-cmt">${escapeHtml(line)}</span>`;
      line = line.replace(/("(?:\\.|[^"\\])*"|'[^']*')/g, (_, s) => stash('tok-str', s));
      line = line.replace(/(\$[A-Za-z_][A-Za-z0-9_]*)/g, (_, v) => stash('tok-var', v));
      line = line.replace(/\b([A-Z][a-z]+-[A-Z][A-Za-z0-9]+)\b/g, (_, c) => stash('tok-kw', c));
      line = line.replace(/(^|\s)(-[A-Za-z][A-Za-z0-9]*)/g, (_, sp, fl) => sp + stash('tok-flag', fl));
    }

    // Escape remaining raw text then restore highlighted spans (nested-safe)
    let escaped = escapeHtml(line);
    let guard = 0;
    while (escaped.includes('\uE000') && guard++ < 6) {
      escaped = escaped.replace(/\uE000([\uE100-\uE109]+)\uE001/g, (_, idx) => tokens[decodeIdx(idx)] || '');
    }
    return escaped;
  }

  function syntaxHighlight(code, lang) {
    return String(code || '')
      .replace(/\r\n/g, '\n')
      .split('\n')
      .map((line) => highlightLine(line, lang))
      .join('\n');
  }

  function buildCodeBlockHtml(code, rawLang) {
    const lang = (rawLang || 'text').trim() || 'text';
    const labelMap = {
      'cisco-ios': 'Cisco IOS',
      ios: 'Cisco IOS',
      mikrotik: 'MikroTik',
      routeros: 'RouterOS',
      bash: 'Bash',
      sh: 'Shell',
      yaml: 'YAML',
      xml: 'XML',
      json: 'JSON',
      ini: 'Config',
      powershell: 'PowerShell',
      ps1: 'PowerShell',
      text: 'Text'
    };
    const label = labelMap[lang.toLowerCase()] || lang.toUpperCase();
    const highlighted = syntaxHighlight(code, lang);
    const encoded = escapeHtml(code);
    const copyLabel = window.NETSEC_I18N ? window.NETSEC_I18N.t('common.copy', 'Copy') : 'Copy';

    return `<div class="code-block" data-lang="${escapeHtml(lang)}">
      <div class="code-header">
        <div class="code-header-left">
          <span class="code-dots" aria-hidden="true"><span></span><span></span><span></span></span>
          <span class="code-lang">${escapeHtml(label)}</span>
        </div>
        <button type="button" class="copy-btn" data-copy="${encoded}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
          <span>${escapeHtml(copyLabel)}</span>
        </button>
      </div>
      <pre><code>${highlighted}</code></pre>
    </div>`;
  }

  function slugifyHeading(text, used) {
    const plain = String(text || '')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/[*_~]/g, '')
      .trim()
      .toLowerCase();
    let slug = plain
      .replace(/[^\p{L}\p{N}\s-]/gu, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
    if (!slug) slug = 'section';
    const base = slug;
    let count = 2;
    while (used.has(slug)) {
      slug = `${base}-${count++}`;
    }
    used.add(slug);
    return slug;
  }

  function parseInline(text, resolveAsset) {
    const stash = [];
    const hold = (html) => {
      const key = `\uE002${encodeIdx(stash.length)}\uE003`;
      stash.push(html);
      return key;
    };

    let s = String(text || '');

    // Inline code first
    s = s.replace(/`([^`]+)`/g, (_, code) => hold(`<code>${escapeHtml(code)}</code>`));

    // Images ![alt](url "title")
    s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g, (_, alt, url, title) => {
      const resolved = resolveAsset ? resolveAsset(url) : url;
      const cap = title ? ` title="${escapeHtml(title)}"` : '';
      return hold(`<img src="${escapeHtml(resolved)}" alt="${escapeHtml(alt)}" loading="lazy" data-lightbox="true"${cap}>`);
    });

    // Links [text](url)
    s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
      const trimmedUrl = url.trim();
      const safe = /^(https?:|mailto:|tel:|#|\.?\/|\.\.\/)/i.test(trimmedUrl) ? trimmedUrl : '#';
      const isExt = /^https?:/i.test(safe);
      const resolved = !isExt && resolveAsset && !safe.startsWith('#') ? resolveAsset(safe) : safe;
      const attrs = isExt ? ' target="_blank" rel="noopener noreferrer"' : '';
      return hold(`<a href="${escapeHtml(resolved)}"${attrs}>${escapeHtml(label)}</a>`);
    });

    s = escapeHtml(s);
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/__([^_]+)__/g, '<strong>$1</strong>');
    s = s.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    s = s.replace(/~~([^~]+)~~/g, '<del>$1</del>');

    s = s.replace(/\uE002([\uE100-\uE109]+)\uE003/g, (_, i) => stash[decodeIdx(i)] || '');
    return s;
  }

  function renderMarkdown(markdown, options) {
    const opts = options || {};
    const resolveAsset = opts.resolvePath || ((p) => p);
    const lines = String(markdown || '').replace(/\r\n/g, '\n').split('\n');
    const out = [];
    const toc = [];
    const usedIds = new Set();

    let i = 0;
    while (i < lines.length) {
      const line = lines[i];

      // Blank line
      if (/^\s*$/.test(line)) {
        i++;
        continue;
      }

      // Fenced code block
      const fenceMatch = line.match(/^```([\w-]*)\s*$/);
      if (fenceMatch) {
        const lang = fenceMatch[1] || 'text';
        const codeLines = [];
        i++;
        while (i < lines.length && !/^```\s*$/.test(lines[i])) {
          codeLines.push(lines[i]);
          i++;
        }
        i++; // skip closing fence
        out.push(buildCodeBlockHtml(codeLines.join('\n'), lang));
        continue;
      }

      // Headings
      const hMatch = line.match(/^(#{1,4})\s+(.*)$/);
      if (hMatch) {
        const depth = hMatch[1].length;
        const rawText = hMatch[2].trim();
        const id = slugifyHeading(rawText, usedIds);
        const cleanLabel = rawText.replace(/`([^`]+)`/g, '$1').replace(/[*_~]/g, '');
        if (depth === 2 || depth === 3) {
          toc.push({ depth, id, text: cleanLabel });
        }
        const anchor = depth <= 3 ? ` <a class="heading-anchor" href="#${id}" aria-label="Link to section">#</a>` : '';
        out.push(`<h${depth} id="${id}">${parseInline(rawText, resolveAsset)}${anchor}</h${depth}>`);
        i++;
        continue;
      }

      // Standalone image paragraph ![alt](url "caption")
      const imgMatch = line.trim().match(/^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)$/);
      if (imgMatch) {
        const alt = imgMatch[1];
        const src = resolveAsset(imgMatch[2]);
        const caption = imgMatch[3] || alt;
        out.push(`<figure><img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" loading="lazy" data-lightbox="true" data-caption="${escapeHtml(caption)}">${caption ? `<figcaption>${escapeHtml(caption)}</figcaption>` : ''}</figure>`);
        i++;
        continue;
      }

      // Horizontal rule
      if (/^(?:---|\*\*\*|___)\s*$/.test(line)) {
        out.push('<hr>');
        i++;
        continue;
      }

      // Blockquote or callout (> [!NOTE])
      if (/^\s*>\s?/.test(line)) {
        const qLines = [];
        while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
          qLines.push(lines[i].replace(/^\s*>\s?/, ''));
          i++;
        }
        const first = qLines[0] || '';
        const calloutMatch = first.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*(.*)$/i);
        if (calloutMatch) {
          const kind = calloutMatch[1].toLowerCase();
          const titleText = calloutMatch[2] || calloutMatch[1];
          const bodyLines = qLines.slice(1).join(' ').trim();
          out.push(`<div class="callout callout-${kind}"><div class="callout-title">${escapeHtml(titleText)}</div>${bodyLines ? `<p>${parseInline(bodyLines, resolveAsset)}</p>` : ''}</div>`);
        } else {
          out.push(`<blockquote><p>${qLines.map((ql) => parseInline(ql, resolveAsset)).join(' ')}</p></blockquote>`);
        }
        continue;
      }

      // GFM Table
      if (line.includes('|') && i + 1 < lines.length && /^[\s|:-]+$/.test(lines[i + 1]) && lines[i + 1].includes('-')) {
        const splitRow = (r) => r.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
        const headers = splitRow(line);
        i += 2;
        const rows = [];
        while (i < lines.length && lines[i].includes('|') && !/^\s*$/.test(lines[i])) {
          rows.push(splitRow(lines[i]));
          i++;
        }
        const thead = `<thead><tr>${headers.map((h) => `<th>${parseInline(h, resolveAsset)}</th>`).join('')}</tr></thead>`;
        const tbody = `<tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${parseInline(c, resolveAsset)}</td>`).join('')}</tr>`).join('')}</tbody>`;
        out.push(`<div class="table-scroll"><table>${thead}${tbody}</table></div>`);
        continue;
      }

      // Unordered / Task List
      if (/^\s*[-*+]\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
          const rawItem = lines[i].replace(/^\s*[-*+]\s+/, '');
          const task = rawItem.match(/^\[(x|X| )\]\s+(.*)$/);
          if (task) {
            const checked = task[1].toLowerCase() === 'x' ? ' checked' : '';
            items.push(`<li class="task-item"><input type="checkbox" disabled${checked}><span>${parseInline(task[2], resolveAsset)}</span></li>`);
          } else {
            items.push(`<li>${parseInline(rawItem, resolveAsset)}</li>`);
          }
          i++;
        }
        out.push(`<ul>${items.join('')}</ul>`);
        continue;
      }

      // Ordered List
      if (/^\s*\d+\.\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
          const rawItem = lines[i].replace(/^\s*\d+\.\s+/, '');
          items.push(`<li>${parseInline(rawItem, resolveAsset)}</li>`);
          i++;
        }
        out.push(`<ol>${items.join('')}</ol>`);
        continue;
      }

      // Paragraph
      const pLines = [];
      while (
        i < lines.length &&
        !/^\s*$/.test(lines[i]) &&
        !/^```/.test(lines[i]) &&
        !/^#{1,4}\s+/.test(lines[i]) &&
        !/^\s*>\s?/.test(lines[i]) &&
        !/^\s*[-*+]\s+/.test(lines[i]) &&
        !/^\s*\d+\.\s+/.test(lines[i]) &&
        !/^(?:---|\*\*\*|___)\s*$/.test(lines[i]) &&
        !(lines[i].includes('|') && i + 1 < lines.length && /^[\s|:-]+$/.test(lines[i + 1]) && lines[i + 1].includes('-'))
      ) {
        pLines.push(lines[i]);
        i++;
      }
      if (pLines.length) {
        out.push(`<p>${parseInline(pLines.join(' '), resolveAsset)}</p>`);
      }
    }

    return {
      html: out.join('\n'),
      toc
    };
  }

  function estimateReadingTime(text) {
    const words = String(text || '').trim().split(/\s+/).filter(Boolean).length;
    return Math.max(2, Math.round(words / 180));
  }

  window.NETSEC_MD = {
    escapeHtml,
    parseFrontmatter,
    syntaxHighlight,
    buildCodeBlockHtml,
    renderMarkdown,
    estimateReadingTime
  };
})();
