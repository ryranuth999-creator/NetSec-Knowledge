/* ==========================================================================
   NetSec Knowledge — TinyMCE 6 Rich Text Editor & Thumbnail Preview (Stage 6)
   Supports headings, lists, links, tables, inline image upload, and code blocks.
   ========================================================================== */

(function () {
  'use strict';

  const csrfMeta = document.querySelector('meta[name="csrf-token"]');
  const csrfToken = csrfMeta ? csrfMeta.getAttribute('content') : '';

  // Live preview for Thumbnail Upload input
  const thumbInput = document.getElementById('thumbnail');
  const thumbPreview = document.getElementById('thumbPreview');
  if (thumbInput && thumbPreview) {
    thumbInput.addEventListener('change', () => {
      const file = thumbInput.files && thumbInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        thumbPreview.src = e.target.result;
        thumbPreview.classList.remove('d-none');
      };
      reader.readAsDataURL(file);
    });
  }

  // Initialize TinyMCE on all .rich-editor textareas
  if (typeof window.tinymce !== 'undefined') {
    window.tinymce.init({
      selector: 'textarea.rich-editor',
      height: 440,
      menubar: false,
      branding: false,
      promotion: false,
      plugins: 'lists link image table codesample code wordcount autoresize',
      toolbar:
        'undo redo | blocks | bold italic underline | bullist numlist blockquote | ' +
        'link image table codesample | removeformat code',
      block_formats: 'Paragraph=p; Heading 2=h2; Heading 3=h3; Heading 4=h4',
      codesample_languages: [
        { text: 'Bash / Linux', value: 'bash' },
        { text: 'Cisco IOS / CLI', value: 'clike' },
        { text: 'YAML / Config', value: 'yaml' },
        { text: 'XML / Wazuh', value: 'markup' },
        { text: 'JSON', value: 'json' },
        { text: 'SQL', value: 'sql' },
        { text: 'Python', value: 'python' },
        { text: 'JavaScript', value: 'javascript' },
      ],
      content_style:
        "body { font-family: 'Inter', 'Kantumruy Pro', system-ui, sans-serif; font-size: 15px; line-height: 1.75; color: #172033; padding: 8px 12px; } " +
        "pre { background: #0B172A; color: #E2E8F0; padding: 12px; border-radius: 8px; } " +
        "table { border-collapse: collapse; width: 100%; } th, td { border: 1px solid #CBD5E1; padding: 8px; }",
      automatic_uploads: true,
      images_upload_handler: (blobInfo) =>
        new Promise((resolve, reject) => {
          const formData = new FormData();
          formData.append('file', blobInfo.blob(), blobInfo.filename());

          fetch('upload-image.php', {
            method: 'POST',
            headers: { 'X-CSRF-Token': csrfToken },
            body: formData,
            credentials: 'same-origin',
          })
            .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
            .then(({ ok, data }) => {
              if (!ok || !data.location) {
                reject(data.error || 'Image upload failed.');
                return;
              }
              resolve(data.location);
            })
            .catch(() => reject('Network error while uploading image.'));
        }),
    });

    // Sync TinyMCE content back into textareas before submitting form
    const lessonForm = document.getElementById('lessonForm');
    if (lessonForm) {
      lessonForm.addEventListener('submit', () => {
        window.tinymce.triggerSave();
      });
    }
  }

  // ------------------------------------------------------------------------
  // 1-Click Auto-Translate EN -> Khmer (preserves HTML tags & <pre>/<code>)
  // ------------------------------------------------------------------------
  async function translateChunk(text) {
    const clean = String(text || '').trim();
    if (!clean) return text;

    const url =
      'https://api.mymemory.translated.net/get?q=' +
      encodeURIComponent(clean) +
      '&langpair=en|km';
    const res = await fetch(url);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    const translated =
      data && data.responseData && data.responseData.translatedText
        ? data.responseData.translatedText
        : clean;
    return translated;
  }

  async function translatePlainText(text) {
    const str = String(text || '').trim();
    if (!str) return '';
    if (str.length <= 450) return translateChunk(str);

    // Split long text cleanly by sentences/chunks under 450 chars
    const parts = str.match(/[^.!?\n]+[.!?\n]*/g) || [str];
    const chunks = [];
    let current = '';
    for (const part of parts) {
      if ((current + part).length > 420 && current) {
        chunks.push(current);
        current = part;
      } else {
        current += part;
      }
    }
    if (current) chunks.push(current);

    const out = [];
    for (const c of chunks) {
      out.push(await translateChunk(c));
    }
    return out.join(' ');
  }

  async function translateHtmlPreserveCode(html) {
    const container = document.createElement('div');
    container.innerHTML = String(html || '');

    const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    let node;
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (!parent) continue;
      if (parent.closest('pre, code, script, style')) continue;
      if (!node.nodeValue || !node.nodeValue.trim()) continue;
      textNodes.push(node);
    }

    for (const tn of textNodes) {
      const leading = tn.nodeValue.match(/^\s*/)[0];
      const trailing = tn.nodeValue.match(/\s*$/)[0];
      const translated = await translatePlainText(tn.nodeValue.trim());
      tn.nodeValue = leading + translated + trailing;
    }

    return container.innerHTML;
  }

  const translateBtn = document.getElementById('autoTranslateBtn');
  if (translateBtn) {
    translateBtn.addEventListener('click', async () => {
      if (typeof window.tinymce !== 'undefined') {
        window.tinymce.triggerSave();
      }

      const titleEn = (document.getElementById('title_en')?.value || '').trim();
      const excerptEn = (document.getElementById('excerpt_en')?.value || '').trim();
      const contentEn = (document.getElementById('content_en')?.value || '').trim();

      if (!titleEn && !excerptEn && !contentEn) {
        window.alert('Please enter English title, excerpt, or content first.');
        return;
      }

      const originalHtml = translateBtn.innerHTML;
      translateBtn.disabled = true;
      translateBtn.innerHTML =
        '<span class="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>Translating...';

      try {
        if (titleEn) {
          document.getElementById('title_km').value = await translatePlainText(titleEn);
        }
        if (excerptEn) {
          document.getElementById('excerpt_km').value = await translatePlainText(excerptEn);
        }
        if (contentEn) {
          const translatedHtml = await translateHtmlPreserveCode(contentEn);
          document.getElementById('content_km').value = translatedHtml;
          const kmEditor = typeof window.tinymce !== 'undefined' ? window.tinymce.get('content_km') : null;
          if (kmEditor) {
            kmEditor.setContent(translatedHtml);
          }
        }

        // Switch to Khmer tab so the admin can preview/edit immediately
        const kmTabBtn = document.querySelector('[data-bs-target="#tab-km"]');
        if (kmTabBtn && window.bootstrap) {
          window.bootstrap.Tab.getOrCreateInstance(kmTabBtn).show();
        }
      } catch (err) {
        window.alert('Auto-translation failed (network or API limit). You can still type Khmer manually or try again.');
      } finally {
        translateBtn.disabled = false;
        translateBtn.innerHTML = originalHtml;
      }
    });
  }
})();
