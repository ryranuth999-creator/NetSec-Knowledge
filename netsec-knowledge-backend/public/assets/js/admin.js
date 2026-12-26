/* ==========================================================================
   NetSec Knowledge — Admin Dashboard Interactive Helpers (Stage 4)
   ========================================================================== */

(function () {
  'use strict';

  // Mobile sidebar toggle
  const sidebar = document.getElementById('adminSidebar');
  const backdrop = document.getElementById('sidebarBackdrop');
  const openBtn = document.getElementById('sidebarToggleBtn');
  const closeBtn = document.getElementById('sidebarCloseBtn');

  function toggleSidebar(show) {
    if (!sidebar || !backdrop) return;
    sidebar.classList.toggle('open', show);
    backdrop.classList.toggle('open', show);
  }

  if (openBtn) openBtn.addEventListener('click', () => toggleSidebar(true));
  if (closeBtn) closeBtn.addEventListener('click', () => toggleSidebar(false));
  if (backdrop) backdrop.addEventListener('click', () => toggleSidebar(false));

  // Auto-generate URL slug from English title/name inputs
  document.querySelectorAll('[data-slug-source]').forEach((sourceInput) => {
    const targetId = sourceInput.getAttribute('data-slug-source');
    const slugInput = document.getElementById(targetId);
    if (!slugInput) return;

    let manual = slugInput.value.trim() !== '';
    slugInput.addEventListener('input', () => {
      manual = slugInput.value.trim() !== '';
    });

    sourceInput.addEventListener('input', () => {
      if (manual) return;
      const slug = sourceInput.value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 180);
      slugInput.value = slug;
    });
  });

  // Edit Lesson Popup Modal (opens lesson-edit.php?embed=1 without page navigation)
  const editModalEl = document.getElementById('editLessonModal');
  const editFrameEl = document.getElementById('editLessonFrame');

  if (editModalEl && editFrameEl) {
    document.querySelectorAll('[data-edit-lesson]').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const id = link.getAttribute('data-edit-lesson');
        if (!id) return;
        editFrameEl.src = 'lesson-edit.php?id=' + encodeURIComponent(id) + '&embed=1';
        if (window.bootstrap) {
          window.bootstrap.Modal.getOrCreateInstance(editModalEl).show();
        }
      });
    });

    editModalEl.addEventListener('hidden.bs.modal', () => {
      editFrameEl.src = 'about:blank';
    });

    window.addEventListener('message', (e) => {
      if (e.origin !== window.location.origin || !e.data) return;
      if (e.data.type === 'netsec:closeEditModal') {
        if (window.bootstrap) {
          window.bootstrap.Modal.getOrCreateInstance(editModalEl).hide();
        }
      } else if (e.data.type === 'netsec:lessonUpdated') {
        if (window.bootstrap) {
          window.bootstrap.Modal.getOrCreateInstance(editModalEl).hide();
        }
        const url = new URL(window.location.href);
        url.searchParams.set('msg', 'updated');
        window.location.href = url.toString();
      }
    });
  }

  // Custom Modal Confirmation for Delete Actions (no browser alert/confirm)
  const confirmModalEl = document.getElementById('deleteConfirmModal');
  const confirmDescEl = document.getElementById('deleteConfirmDesc');
  const confirmOkBtn = document.getElementById('deleteConfirmOkBtn');
  let pendingDeleteForm = null;

  if (confirmModalEl && confirmOkBtn) {
    confirmOkBtn.addEventListener('click', () => {
      if (!pendingDeleteForm) return;
      const formToSubmit = pendingDeleteForm;
      pendingDeleteForm = null;
      formToSubmit.dataset.confirmed = '1';
      formToSubmit.submit();
    });

    confirmModalEl.addEventListener('hidden.bs.modal', () => {
      pendingDeleteForm = null;
    });
  }

  document.querySelectorAll('form[data-confirm]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      if (form.dataset.confirmed === '1') return;
      e.preventDefault();
      const msg = form.getAttribute('data-confirm') || 'Are you sure you want to delete this item?';
      if (confirmModalEl && window.bootstrap) {
        pendingDeleteForm = form;
        if (confirmDescEl) confirmDescEl.textContent = msg;
        window.bootstrap.Modal.getOrCreateInstance(confirmModalEl).show();
      }
    });
  });

  // Live Status Toggle Switch (Published <-> Draft via protected PATCH API)
  const csrfMeta = document.querySelector('meta[name="csrf-token"]');
  const csrfToken = csrfMeta ? csrfMeta.getAttribute('content') : '';

  document.querySelectorAll('.status-toggle-input').forEach((toggle) => {
    toggle.addEventListener('change', async () => {
      const lessonId = toggle.getAttribute('data-lesson-id');
      const nextStatus = toggle.checked ? 'published' : 'draft';
      const wrap = toggle.closest('.status-toggle-wrap');
      const labelEl = wrap ? wrap.querySelector('.status-text') : null;

      toggle.disabled = true;
      try {
        const res = await fetch('../api/admin/lessons.php?id=' + encodeURIComponent(lessonId), {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'X-CSRF-Token': csrfToken,
          },
          credentials: 'same-origin',
          body: JSON.stringify({ status: nextStatus }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || 'Failed to update status');
        }
        const badgeEl = document.getElementById('status-badge-' + lessonId);
        if (badgeEl) {
          badgeEl.textContent = nextStatus === 'published' ? 'Published' : 'Draft';
          badgeEl.className = 'badge status-badge ' + (nextStatus === 'published' ? 'text-bg-info text-dark' : 'text-bg-secondary');
        }
        if (labelEl) {
          labelEl.textContent = nextStatus === 'published' ? 'Published' : 'Draft';
          labelEl.classList.toggle('is-published', nextStatus === 'published');
          labelEl.classList.toggle('is-draft', nextStatus !== 'published');
        }
      } catch (err) {
        toggle.checked = !toggle.checked;
        window.alert(err.message || 'Unable to update lesson status.');
      } finally {
        toggle.disabled = false;
      }
    });
  });

  // 1-Click Auto-Translate for Category English -> Khmer
  const catTransBtn = document.getElementById('catAutoTranslateBtn');
  if (catTransBtn) {
    catTransBtn.addEventListener('click', async () => {
      const enVal = (document.getElementById('name_en')?.value || '').trim();
      if (!enVal) {
        window.alert('Please enter the English category name first.');
        return;
      }
      const orig = catTransBtn.innerHTML;
      catTransBtn.disabled = true;
      catTransBtn.textContent = '...';
      try {
        const res = await fetch(
          'https://api.mymemory.translated.net/get?q=' + encodeURIComponent(enVal) + '&langpair=en|km'
        );
        const data = await res.json();
        const km = data?.responseData?.translatedText || enVal;
        const target = document.getElementById('name_km');
        if (target) target.value = km;
      } catch (_) {
        window.alert('Auto-translate failed. Please try again.');
      } finally {
        catTransBtn.disabled = false;
        catTransBtn.innerHTML = orig;
      }
    });
  }
})();
