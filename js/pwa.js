// AgriAI Pro — PWA Service Worker Registration & Install Prompt
// Runs in the browser (not in the SW). Handles registration, online/offline
// banner, and the beforeinstallprompt install flow.
(function () {
  'use strict';

  // ── Service Worker Registration ───────────────────────────────────────────
  if ('serviceWorker' in navigator) {
    // SW only registers on HTTPS or localhost; on plain HTTP LAN it is blocked
    // by browsers — this is intentional and expected.
    const hadController = Boolean(navigator.serviceWorker.controller);
    let refreshingOnUpdate = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (hadController && !refreshingOnUpdate) {
        refreshingOnUpdate = true;
        window.location.reload();
      }
    });

    navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' })
      .then(reg => {
        console.log('[PWA] Service worker registered. Scope:', reg.scope);
        reg.update().catch(() => {});

        // Listen for the SW telling us it has just activated
        navigator.serviceWorker.addEventListener('message', evt => {
          if (evt.data && evt.data.type === 'SW_ACTIVATED') {
            updateOnlineStatus();
          }
        });
      })
      .catch(err => {
        // On plain HTTP LAN this will log a warning — that is expected.
        console.warn('[PWA] SW registration failed (expected on plain HTTP):', err.message || err);
      });
  }

  // ── Online / Offline Banner ───────────────────────────────────────────────
  const banner = document.getElementById('pwa-offline-banner');

  function updateOnlineStatus() {
    if (!banner) return;
    if (navigator.onLine) {
      banner.classList.add('hidden');
    } else {
      banner.classList.remove('hidden');
    }
  }

  window.addEventListener('online',  updateOnlineStatus);
  window.addEventListener('offline', updateOnlineStatus);
  // Run once on page load
  updateOnlineStatus();

  // ── Install Prompt (Android Chrome / Edge / Samsung Internet) ─────────────
  let deferredPrompt = null;
  const installBtn = document.getElementById('pwa-install-btn');

  window.addEventListener('beforeinstallprompt', (e) => {
    // Prevent the mini-info bar from appearing on mobile
    e.preventDefault();
    deferredPrompt = e;
    if (installBtn) {
      installBtn.classList.remove('hidden');
      installBtn.setAttribute('aria-hidden', 'false');
    }
    console.log('[PWA] Install prompt deferred — ready to show.');
  });

  if (installBtn) {
    installBtn.addEventListener('click', async () => {
      if (!deferredPrompt) return;
      installBtn.disabled = true;
      try {
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        console.log('[PWA] Install outcome:', outcome);
        if (outcome === 'accepted') {
          installBtn.classList.add('hidden');
        }
      } catch (err) {
        console.warn('[PWA] Install prompt error:', err);
      } finally {
        deferredPrompt = null;
        installBtn.disabled = false;
      }
    });
  }

  window.addEventListener('appinstalled', () => {
    console.log('[PWA] App installed successfully.');
    if (installBtn) installBtn.classList.add('hidden');
    deferredPrompt = null;
    if (typeof window.showToast === 'function') {
      window.showToast('✅ AgriAI Pro installed as an app!', 'success');
    }
  });
})();
