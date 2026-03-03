(function() {
  'use strict';

  // Find script tag to get API key and base URL
  const scripts = document.querySelectorAll('script[data-key]');
  const scriptEl = scripts[scripts.length - 1] as HTMLScriptElement;
  if (!scriptEl) return;

  const apiKey = scriptEl.getAttribute('data-key') || '';
  if (!apiKey.startsWith('rk_live_')) return;

  // Determine API base URL from script src
  let apiBase = 'https://rightskit.threestack.io';
  if ((window as Record<string, unknown>).RIGHTSKIT_API_URL) {
    apiBase = (window as Record<string, unknown>).RIGHTSKIT_API_URL as string;
  } else {
    const src = scriptEl.src;
    if (src) {
      try {
        const url = new URL(src);
        apiBase = url.origin;
      } catch { /* use default */ }
    }
  }

  // Inject CSS
  const css = `
    .rk-overlay{position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:99998;display:flex;align-items:center;justify-content:center}
    .rk-modal{background:#fff;border-radius:12px;padding:24px;width:100%;max-width:420px;box-shadow:0 20px 60px rgba(0,0,0,0.3);position:relative;z-index:99999}
    .rk-modal h3{margin:0 0 8px;font-size:18px;font-weight:700;color:#111}
    .rk-modal p{margin:0 0 16px;font-size:14px;color:#666}
    .rk-types{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:16px}
    .rk-type-btn{padding:10px;border:2px solid #e5e7eb;border-radius:8px;background:#fff;cursor:pointer;font-size:13px;font-weight:500;color:#374151;text-align:center;transition:all 0.15s}
    .rk-type-btn:hover,.rk-type-btn.active{border-color:#16a34a;background:#f0fdf4;color:#15803d}
    .rk-input{width:100%;box-sizing:border-box;padding:10px 12px;border:2px solid #e5e7eb;border-radius:8px;font-size:14px;outline:none;transition:border-color 0.15s}
    .rk-input:focus{border-color:#16a34a}
    .rk-submit{width:100%;padding:12px;background:#16a34a;color:#fff;border:none;border-radius:8px;font-size:15px;font-weight:600;cursor:pointer;margin-top:12px;transition:background 0.15s}
    .rk-submit:hover{background:#15803d}
    .rk-submit:disabled{background:#9ca3af;cursor:not-allowed}
    .rk-close{position:absolute;top:12px;right:12px;background:none;border:none;font-size:20px;cursor:pointer;color:#9ca3af;line-height:1;padding:4px}
    .rk-close:hover{color:#374151}
    .rk-success{text-align:center;padding:20px 0}
    .rk-success .rk-checkmark{font-size:48px;margin-bottom:12px}
    .rk-success h3{color:#16a34a}
    .rk-error{color:#dc2626;font-size:13px;margin-top:8px}
    .rk-btn{padding:10px 20px;background:#16a34a;color:#fff;border:none;border-radius:8px;font-size:14px;font-weight:600;cursor:pointer;transition:background 0.15s}
    .rk-btn:hover{background:#15803d}
    .rk-float{position:fixed;bottom:20px;right:20px;z-index:9999}
  `;
  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  function escapeHtml(str: string): string {
    return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#x27;');
  }

  let selectedType = '';
  let modalOpen = false;
  let overlayEl: HTMLElement | null = null;

  function handleEsc(e: KeyboardEvent) {
    if (e.key === 'Escape') closeModal();
  }

  function createModal() {
    const overlay = document.createElement('div');
    overlay.className = 'rk-overlay';
    overlay.innerHTML = `
      <div class="rk-modal" role="dialog" aria-modal="true">
        <button class="rk-close" aria-label="Close">&times;</button>
        <h3>Manage My Data</h3>
        <p>Select what you would like to do with your personal data:</p>
        <div class="rk-types">
          <button class="rk-type-btn" data-type="access">Access My Data</button>
          <button class="rk-type-btn" data-type="delete">Delete My Data</button>
          <button class="rk-type-btn" data-type="export">Export My Data</button>
          <button class="rk-type-btn" data-type="correct">Correct My Data</button>
        </div>
        <input class="rk-input" type="email" placeholder="Your email address" autocomplete="email" />
        <div class="rk-error" style="display:none"></div>
        <button class="rk-submit" disabled>Submit Request</button>
        <p style="font-size:11px;color:#9ca3af;text-align:center;margin:8px 0 0">Powered by RightsKit</p>
      </div>
    `;

    const emailInput = overlay.querySelector('.rk-input') as HTMLInputElement;

    function checkSubmit() {
      const submitBtn = overlay.querySelector('.rk-submit') as HTMLButtonElement;
      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value);
      submitBtn.disabled = !(selectedType && emailValid);
    }

    // Type selection
    overlay.querySelectorAll('.rk-type-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        overlay.querySelectorAll('.rk-type-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedType = (btn as HTMLElement).dataset.type || '';
        checkSubmit();
      });
    });

    emailInput.addEventListener('input', checkSubmit);

    // Submit
    overlay.querySelector('.rk-submit')!.addEventListener('click', async () => {
      const submitBtn = overlay.querySelector('.rk-submit') as HTMLButtonElement;
      const errorEl = overlay.querySelector('.rk-error') as HTMLElement;
      const email = emailInput.value;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Submitting...';
      errorEl.style.display = 'none';
      try {
        const res = await fetch(apiBase + '/api/widget/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ apiKey, email, type: selectedType }),
        });
        const data = await res.json();
        if (!res.ok) {
          errorEl.textContent = data.error || 'Something went wrong. Please try again.';
          errorEl.style.display = 'block';
          submitBtn.disabled = false;
          submitBtn.textContent = 'Submit Request';
          return;
        }
        // Show success
        const modal = overlay.querySelector('.rk-modal') as HTMLElement;
        modal.innerHTML = `
          <button class="rk-close" aria-label="Close">&times;</button>
          <div class="rk-success">
            <div class="rk-checkmark">&#9993;</div>
            <h3>Check Your Email</h3>
            <p>We sent a verification link to <strong>${escapeHtml(email)}</strong>.</p>
            <p style="font-size:13px;color:#666">Please verify your email to confirm your data request. You will receive a response within 30 days.</p>
          </div>
        `;
        modal.querySelector('.rk-close')!.addEventListener('click', closeModal);
      } catch {
        errorEl.textContent = 'Network error. Please try again.';
        errorEl.style.display = 'block';
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit Request';
      }
    });

    // Close handlers
    overlay.querySelector('.rk-close')!.addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal();
    });
    document.addEventListener('keydown', handleEsc);

    return overlay;
  }

  function openModal() {
    if (modalOpen) return;
    modalOpen = true;
    selectedType = '';
    overlayEl = createModal();
    document.body.appendChild(overlayEl);
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    if (!modalOpen || !overlayEl) return;
    modalOpen = false;
    document.body.removeChild(overlayEl);
    overlayEl = null;
    document.body.style.overflow = '';
    document.removeEventListener('keydown', handleEsc);
  }

  function init() {
    const trigger = document.querySelector('[data-rightskit]');
    if (trigger) {
      trigger.addEventListener('click', openModal);
    } else {
      const floatDiv = document.createElement('div');
      floatDiv.className = 'rk-float';
      const btn = document.createElement('button');
      btn.className = 'rk-btn';
      btn.textContent = 'Manage My Data';
      btn.addEventListener('click', openModal);
      floatDiv.appendChild(btn);
      document.body.appendChild(floatDiv);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
