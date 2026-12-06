import { $, media } from '../../lib/dom.js';
import { storage } from '../../lib/storage.js';

const KEY = 'glovo-bookmark';
const DELAY = 30 * 1000;
const REMIND_AFTER = 7 * 24 * 60 * 60 * 1000;

function howToBookmark() {
  const ua = navigator.userAgent;
  const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (isIOS) {
    return 'Натисніть <b>«Поділитися»</b> <svg class="i" aria-hidden="true"><use href="#i-share"/></svg> на панелі браузера, а потім <b>«Додати закладку»</b> або <b>«На початковий екран»</b>.';
  }
  if (/Android/i.test(ua)) {
    return 'Відкрийте меню браузера <b>⋮</b> і натисніть <b>☆</b> або <b>«Додати на головний екран»</b>.';
  }
  const mod = /Mac/i.test(navigator.platform) ? '⌘' : 'Ctrl';
  return `Натисніть <kbd>${mod}</kbd> + <kbd>D</kbd>, і сторінка збережеться в закладках.`;
}

function startVisibleTimer(ms, callback) {
  let left = ms;
  let startedAt = 0;
  let timer = 0;

  const resume = () => {
    if (document.hidden || timer) return;
    startedAt = Date.now();
    timer = setTimeout(() => {
      document.removeEventListener('visibilitychange', onVisibility);
      callback();
    }, left);
  };
  const pause = () => {
    if (!timer) return;
    clearTimeout(timer);
    timer = 0;
    left -= Date.now() - startedAt;
  };
  const onVisibility = () => (document.hidden ? pause() : resume());

  document.addEventListener('visibilitychange', onVisibility);
  resume();
}

export function initBookmarkModal() {
  const dialog = $('bookmark');
  const installButton = $('bmInstall');
  let installEvent = null;

  const isDue = () => {
    if (typeof dialog.showModal !== 'function') return false;
    if (media('(display-mode: standalone)')?.matches || navigator.standalone) return false;
    const state = storage.get(KEY);
    if (state === 'done') return false;
    return !(Number(state) > Date.now());
  };

  const show = () => {
    if (dialog.open || !isDue()) return;
    const active = document.activeElement;
    if (active && active.matches('input')) {
      active.addEventListener('blur', () => setTimeout(show, 600), { once: true });
      return;
    }
    $('bmHow').innerHTML = howToBookmark();
    dialog.returnValue = '';
    dialog.showModal();
  };

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    installEvent = e;
    installButton.hidden = false;
  });

  installButton.addEventListener('click', async () => {
    if (!installEvent) return;
    installEvent.prompt();
    const { outcome } = await installEvent.userChoice;
    installEvent = null;
    installButton.hidden = true;
    if (outcome === 'accepted') dialog.close('done');
  });

  dialog.addEventListener('close', () => {
    storage.set(KEY, dialog.returnValue === 'done' ? 'done' : String(Date.now() + REMIND_AFTER));
  });

  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close('later');
  });

  dialog.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') setTimeout(() => dialog.close('done'), 300);
  });

  if (isDue()) startVisibleTimer(DELAY, show);
}
