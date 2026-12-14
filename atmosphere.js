(() => {
  "use strict";
  const root = document.documentElement;
  const button = document.getElementById("theme-toggle");
  const moon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 15.4A8.6 8.6 0 0 1 8.6 4 8.7 8.7 0 1 0 20 15.4Z"/><path d="M17.3 3.2v2.6M16 4.5h2.6"/></svg>';
  const sun = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>';
  function updateButton() {
    if (!button) return;
    const night = root.dataset.theme === "night";
    button.innerHTML = night ? sun : moon;
    button.setAttribute("aria-pressed", String(night));
    button.setAttribute("aria-label", night ? "Gündüz moduna geç" : "Gece moduna geç");
    button.title = night ? "Gündüz modu" : "Gece modu";
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.content = night ? "#191512" : "#fff3dd";
  }
  if (button) button.addEventListener("click", () => {
    const theme = root.dataset.theme === "night" ? "day" : "night";
    root.dataset.theme = theme;
    try { localStorage.setItem("voodo-theme", theme); } catch (_) {}
    updateButton();
    setActive();
  });
  updateButton();
  let heroVisible = false;
  const hero = document.querySelector(".hero");
  const art = document.querySelector(".hero-art");
  // Her duman ve kıvılcım ayrı bir katmandır; içerikleri sabit kalır, yalnız transform/opacity oynar.
  // Böylece tarayıcı kareleri yeniden çizmez, ekran kartı birleştirir (iOS Safari'deki titremenin çözümü).
  const steams = [
    ["steam-one", "M230 286 C208 255 260 236 239 204 C219 175 253 157 242 126 C232 103 243 84 251 66", 3],
    ["steam-two", "M315 285 C333 255 292 236 313 209 C337 179 295 157 309 132 C320 109 316 88 300 68", 2],
    ["steam-three", "M381 289 C364 259 400 239 383 214 C366 190 395 172 389 150 C386 135 391 118 400 105", 2.4]
  ];
  const sparks = [["a", 98, 210, 2.5], ["b", 170, 137, 1.8], ["c", 470, 183, 2.6], ["d", 520, 110, 1.7],
    ["e", 414, 78, 2], ["f", 135, 67, 1.7], ["g", 493, 256, 2], ["h", 71, 265, 1.9]];
  function sceneMarkup() {
    const steamHtml = steams.map(([name, path, width], i) => {
      const numbers = path.match(/[\d.]+/g).map(Number);
      const xs = numbers.filter((_, j) => j % 2 === 0), ys = numbers.filter((_, j) => j % 2 === 1);
      const pad = 4, x = Math.min(...xs) - pad, y = Math.min(...ys) - pad;
      const w = Math.max(...xs) + pad - x, h = Math.max(...ys) + pad - y;
      const id = "steam-fade-" + (i + 1);
      return `<div class="steam ${name}" style="left:${x / 6}%;top:${y / 3}%;width:${w / 6}%;height:${h / 3}%"><svg viewBox="${x} ${y} ${w} ${h}" preserveAspectRatio="none" focusable="false"><defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${y + h}" x2="0" y2="${y}"><stop stop-color="#ffe1bd" stop-opacity=".64"/><stop offset=".56" stop-color="#ffd0a3" stop-opacity=".28"/><stop offset="1" stop-color="#ffd0a3" stop-opacity="0"/></linearGradient></defs><path d="${path}" stroke="url(#${id})" stroke-width="${width}"/></svg></div>`;
    }).join("");
    const sparkHtml = sparks.map(([name, cx, cy, r]) =>
      `<span class="spark spark-${name}" style="left:${(cx - r) / 6}%;top:${(cy - r) / 3}%;width:${(2 * r) / 6}%"></span>`).join("");
    return `<div class="ember-scene" aria-hidden="true">${steamHtml}${sparkHtml}</div>`;
  }
  if (art) art.insertAdjacentHTML("afterbegin", sceneMarkup());
  function setActive() { root.classList.toggle("atmosphere-active", root.dataset.theme === "night" && heroVisible && !document.hidden); }
  if (hero && "IntersectionObserver" in window) {
    new IntersectionObserver(entries => { heroVisible = entries[0].isIntersecting; setActive(); }).observe(hero);
  }
  const hourNodes = [...document.querySelectorAll("[data-hours]")];
  let timer;
  let formatter;
  try { formatter = new Intl.DateTimeFormat("en-GB", {timeZone:"Europe/Istanbul",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}); } catch (_) {}
  function updateHours() {
    clearTimeout(timer);
    if (document.hidden || !formatter || !hourNodes.length) return;
    const parts = formatter.formatToParts(new Date());
    const hour = Number(parts.find(p => p.type === "hour").value);
    const minutes = Number(parts.find(p => p.type === "minute").value);
    const open = hour * 60 + minutes >= 11 * 60 && hour * 60 + minutes < 23 * 60;
    for (const node of hourNodes) {
      node.dataset.open = String(open);
      const primary = open ? "Şu an açığız" : "Şu an kapalıyız";
      const detail = open ? "23.00’e kadar" : "11.00’de açıyoruz";
      const rule = node.closest(".contact") ? '<small class="hours-rule">Her gün 11.00–23.00</small>' : '';
      node.innerHTML = `<span class="hours-copy"><span>${primary}</span><span class="hours-detail">${detail}</span>${rule}</span>`;
      node.title = "Her gün 11.00–23.00 · Türkiye saati";
    }
    timer = setTimeout(updateHours, 60000 - (Date.now() % 60000) + 50);
  }
  document.addEventListener("visibilitychange", () => { setActive(); updateHours(); });
  updateHours();
})();
