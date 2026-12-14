(function () {
  'use strict';

  const mobile = matchMedia('(max-width: 740px)');
  const copy = document.querySelector('.hero-copy');
  const location = copy?.querySelector('.hero-location');
  const actions = copy?.querySelector('.hero-actions');
  const hours = actions?.querySelector('.hero-hours');
  const menu = document.getElementById('menu');
  const tabs = document.getElementById('menu-tabs');
  const items = document.getElementById('menu-items');

  const heroMeta = document.createElement('div');
  heroMeta.className = 'phone-hero-meta';
  const shortcut = document.createElement('a');
  shortcut.className = 'pill phone-surprise-link';
  shortcut.href = '#surpriz';
  shortcut.innerHTML = `<svg viewBox="0 0 32 30" aria-hidden="true" focusable="false">
    <path d="m4 11 10-6 14 4 1 7-10 7-14-4z" fill="#f8c04e" stroke="#3d241a" stroke-width="1.55" stroke-linejoin="round"/>
    <path d="m4 11 14 4 10-6-14-4z" fill="#e8442c" stroke="#3d241a" stroke-width="1.55" stroke-linejoin="round"/>
    <path d="m18 15 1 8 10-7-1-7z" fill="#ec9f36" stroke="#3d241a" stroke-width="1.55" stroke-linejoin="round"/>
    <path d="m6.5 14.5 1.7.5.2 1.4 1.5.4-.2-1.4 1.8.5.2 1.4 1.6.5-.2-1.4 1.7.5.3 2.2-8.6-2.5z" fill="#d24a2c"/>
    <path d="m11 9 1.7.45m2.3-1.1 3.2.85m2.2 2.04 1.5-1" fill="none" stroke="#fff4d8" stroke-width="1.15" stroke-linecap="round"/>
  </svg><span>Ne yesem?</span>`;

  const band = document.createElement('div');
  band.className = 'phone-menu-band';
  let enabled = false;
  let activity;
  let selection;
  let size;
  let frame = 0;
  let align = false;
  let jump = false;
  let stickyBeforeActivation = false;

  function refreshStrip() {
    frame = 0;
    if (!enabled) return;
    if (align) {
      align = false;
      const selected = tabs.querySelector('[aria-selected="true"]');
      if (selected) {
        const strip = tabs.getBoundingClientRect();
        const button = selected.getBoundingClientRect();
        const left = button.left - strip.left - 22;
        const right = button.right - strip.right + 22;
        if (left < 0 || right > 0) tabs.scrollLeft += left < 0 ? left : right;
      }
    }
    const remaining = Math.max(0, tabs.scrollWidth - tabs.clientWidth - tabs.scrollLeft);
    band.toggleAttribute('data-earlier', tabs.scrollLeft > 2);
    band.toggleAttribute('data-later', remaining > 2);
    if (jump) {
      jump = false;
      const top = window.scrollY + items.getBoundingClientRect().top - band.getBoundingClientRect().height - 8;
      window.scrollTo({ top: Math.max(0, top), behavior: 'instant' });
    }
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(refreshStrip);
  }

  function activatesTab(event) {
    return event.target.closest('.menu-tab') && (event.type === 'click'
      || ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key));
  }

  function beforeTab(event) {
    if (activatesTab(event)) stickyBeforeActivation = band.getBoundingClientRect().top <= 1;
  }

  function afterTab(event) {
    if (!activatesTab(event)) return;
    align = true;
    jump ||= stickyBeforeActivation;
    stickyBeforeActivation = false;
    schedule();
  }

  function enableMenu() {
    if (!menu || !tabs || !items) return;
    tabs.before(band);
    band.append(tabs);
    activity = new AbortController();
    const { signal } = activity;
    tabs.addEventListener('scroll', schedule, { passive: true, signal });
    for (const type of ['click', 'keydown']) {
      tabs.addEventListener(type, beforeTab, { capture: true, signal });
      tabs.addEventListener(type, afterTab, { signal });
    }
    selection = new MutationObserver(() => { align = true; schedule(); });
    selection.observe(tabs, { subtree: true, attributes: true, attributeFilter: ['aria-selected'] });
    size = new ResizeObserver(schedule);
    size.observe(tabs);
    align = true;
    schedule();
  }

  function updateMode() {
    if (mobile.matches === enabled) return;
    enabled = mobile.matches;
    if (enabled) {
      if (copy && location && actions && hours) {
        location.before(heroMeta);
        heroMeta.append(location, hours);
        actions.append(shortcut);
      }
      enableMenu();
      return;
    }
    if (heroMeta.isConnected) {
      heroMeta.before(location);
      actions.append(hours);
      shortcut.remove();
      heroMeta.remove();
    }
    activity?.abort();
    selection?.disconnect();
    size?.disconnect();
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    align = jump = stickyBeforeActivation = false;
    if (band.isConnected) {
      band.before(tabs);
      band.remove();
    }
  }

  mobile.addEventListener('change', updateMode);
  updateMode();
}());
