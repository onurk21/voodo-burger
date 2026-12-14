(function () {
  'use strict';

  const mobile = matchMedia('(max-width: 740px)');
  const copy = document.querySelector('.hero-copy');
  const location = copy?.querySelector('.hero-location');
  const actions = copy?.querySelector('.hero-actions');
  const hours = actions?.querySelector('.hero-hours');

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
  let enabled = false;

  function updateMode() {
    if (mobile.matches === enabled) return;
    enabled = mobile.matches;
    if (enabled) {
      if (copy && location && actions && hours) {
        location.before(heroMeta);
        heroMeta.append(location, hours);
        actions.append(shortcut);
      }
      return;
    }
    if (heroMeta.isConnected) {
      heroMeta.before(location);
      actions.append(hours);
      shortcut.remove();
      heroMeta.remove();
    }
  }

  mobile.addEventListener('change', updateMode);
  updateMode();
}());
