import { $ } from '../../lib/dom.js';

export function initHeader() {
  const nav = $('nav');
  const tabs = $('tabs');
  const indicator = $('tabsInd');
  const spacer = $('spacer');
  const links = [...tabs.querySelectorAll('a')];
  const tabsShown = () => tabs.offsetParent !== null;
  let lastY = window.scrollY;
  let ticking = false;
  let scrollLock = false;
  let lockTimer;

  const moveIndicator = () => {
    const active = tabs.querySelector('a.is-active');
    if (!active) return;
    indicator.style.width = `${active.offsetWidth}px`;
    indicator.style.transform = `translateX(${active.offsetLeft}px)`;
  };

  const setActive = (link) => {
    links.forEach((l) => l.classList.toggle('is-active', l === link));
    moveIndicator();
  };

  const fitSpacer = () => {
    spacer.style.height = '0px';
    if (!tabsShown()) return;
    const forecastTop = $('forecast').getBoundingClientRect().top + window.scrollY;
    const below = document.documentElement.scrollHeight - forecastTop;
    spacer.style.height = `${Math.max(0, window.innerHeight - below - nav.offsetHeight - 16)}px`;
  };

  const onScroll = () => {
    ticking = false;
    const y = window.scrollY;
    nav.classList.toggle('is-scrolled', y > 4);

    if (scrollLock) { lastY = y; return; }

    if (!tabsShown() || y <= 0 || y < lastY - 6) nav.classList.remove('is-hidden');
    else if (y > lastY + 6 && y > 90) nav.classList.add('is-hidden');
    lastY = y;

    let current = links[0];
    links.forEach((l) => {
      const section = document.querySelector(l.getAttribute('href'));
      if (section && section.getBoundingClientRect().top < 160) current = l;
    });
    if (window.innerHeight + y >= document.documentElement.scrollHeight - 4) current = links[links.length - 1];
    setActive(current);
  };

  links.forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const section = document.querySelector(link.getAttribute('href'));
      if (!section) return;
      setActive(link);
      fitSpacer();
      nav.classList.remove('is-hidden');
      scrollLock = true;
      clearTimeout(lockTimer);
      section.style.scrollMarginTop = `${nav.offsetHeight + 16}px`;
      try { section.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch { section.scrollIntoView(true); }
      lockTimer = setTimeout(() => { scrollLock = false; lastY = window.scrollY; }, 900);
    });
  });

  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener('resize', () => { moveIndicator(); fitSpacer(); });
  moveIndicator();
  fitSpacer();
}
