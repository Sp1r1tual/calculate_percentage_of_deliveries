import { $, root, media } from '../../lib/dom.js';
import { storage } from '../../lib/storage.js';

export const THEME_KEY = 'glovo-theme';

const THEME_COLORS = { light: '#efefef', dark: '#0e0e0e' };

export function initThemeToggle() {
  const button = $('themeBtn');
  const themeColor = $('themeColor');
  const systemDark = media('(prefers-color-scheme: dark)');
  const reduceMotion = media('(prefers-reduced-motion: reduce)')?.matches;

  const syncButton = () => {
    const label = root.dataset.theme === 'dark' ? 'Світла тема' : 'Темна тема';
    button.title = label;
    button.setAttribute('aria-label', `Увімкнути: ${label.toLowerCase()}`);
  };

  const setTheme = (theme, animate) => {
    const apply = () => {
      root.classList.add('no-tr');
      root.dataset.theme = theme;
      themeColor.setAttribute('content', THEME_COLORS[theme]);
      syncButton();
      void root.offsetWidth;
      requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('no-tr')));
    };
    if (animate && document.startViewTransition && !reduceMotion) {
      try { document.startViewTransition(apply); return; } catch {}
    }
    apply();
  };

  button.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    storage.set(THEME_KEY, next);
    setTheme(next, true);
  });

  systemDark?.addEventListener?.('change', (e) => {
    if (!storage.get(THEME_KEY)) setTheme(e.matches ? 'dark' : 'light', true);
  });

  syncButton();
}
