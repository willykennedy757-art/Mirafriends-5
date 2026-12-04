/* MiraFriends Revolution 4.5.0 — shared UI preferences (no API calls, no account data). */
(() => {
  'use strict';
  const THEME_KEY = 'mirafriends_theme_v1';
  const root = document.documentElement;
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const toggles = [...document.querySelectorAll('[data-theme-toggle]')];

  function getSavedTheme() {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      return saved === 'light' || saved === 'dark' ? saved : 'dark';
    } catch {
      return 'dark';
    }
  }

  function applyTheme(theme, persist = false) {
    const next = theme === 'light' ? 'light' : 'dark';
    root.dataset.theme = next;
    root.style.colorScheme = next;
    if (themeMeta) themeMeta.setAttribute('content', next === 'light' ? '#f5f4f8' : '#171018');
    toggles.forEach((button) => {
      const nextLabel = next === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro';
      const visibleLabel = next === 'dark' ? 'Modo claro' : 'Modo escuro';
      const glyph = button.querySelector('.mf-theme-glyph');
      const label = button.querySelector('.mf-theme-label');
      button.setAttribute('aria-label', nextLabel);
      button.setAttribute('aria-pressed', String(next === 'light'));
      button.setAttribute('title', nextLabel);
      if (glyph) glyph.textContent = next === 'dark' ? '☼' : '☾';
      if (label) label.textContent = visibleLabel;
    });
    if (persist) {
      try { localStorage.setItem(THEME_KEY, next); } catch { /* Preference remains active for this page session. */ }
    }
  }

  applyTheme(getSavedTheme());
  toggles.forEach((button) => {
    button.addEventListener('click', () => {
      applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true);
    });
  });

  // A splash never blocks the app indefinitely, even if the browser delays the load event.
  const splash = document.getElementById('mf-splash');
  if (splash) {
    let hidden = false;
    const dismiss = () => {
      if (hidden) return;
      hidden = true;
      splash.classList.add('is-hidden');
      window.setTimeout(() => splash.remove(), 650);
    };
    const start = Date.now();
    const onReady = () => window.setTimeout(dismiss, Math.max(850 - (Date.now() - start), 0));
    if (document.readyState === 'complete') onReady();
    else window.addEventListener('load', onReady, { once: true });
    window.setTimeout(dismiss, 3200);
  }
})();
