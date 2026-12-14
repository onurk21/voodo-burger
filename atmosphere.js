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
  // Duman ve kıvılcımlar burgerin önünde, her biri ayrı bir katmandır. İçerikleri (bulanık SVG, parıltılı nokta)
  // bir kez çizilir; animasyon yalnız transform ve opacity değiştirir. iOS Safari kareleri yeniden çizmez.
  const steams = [[29, -8, 16, 32, 0, 4.6], [42, -12, 17, 36, -1.6, 5.4], [55, -7, 15, 30, -3.1, 4.9]];
  const sparks = [
    [8, 46, 7, -10, 3.1, 0, "a"], [14, 30, 5, 8, 3.8, -1.2, "b"], [5, 64, 6, -6, 2.9, -2.1, "c"],
    [86, 34, 7, 10, 3.4, -.6, "a"], [92, 52, 5, -8, 2.8, -1.8, "b"], [80, 18, 6, 12, 4.1, -2.7, "c"],
    [24, 14, 5, -12, 3.6, -.9, "b"], [70, 10, 6, 9, 3.2, -2.4, "a"], [48, 4, 5, -7, 4.4, -3.3, "c"],
    [36, 20, 4, 6, 3.0, -1.5, "a"], [62, 22, 5, -9, 3.7, -.3, "b"], [95, 72, 6, 7, 3.3, -2.9, "a"]
  ];
  const wisp = "M30 196 C10 168 46 150 30 120 C14 92 44 74 34 46 C28 30 32 16 38 4";
  function sceneMarkup() {
    const steamHtml = steams.map(([left, top, width, height, delay, duration], i) =>
      `<div class="steam" style="left:${left}%;top:${top}%;width:${width}%;height:${height}%;animation-delay:${delay}s;animation-duration:${duration}s"><svg viewBox="0 0 60 200" preserveAspectRatio="none" focusable="false"><defs><linearGradient id="steam-fade-${i}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="currentColor" stop-opacity="0"/><stop offset=".25" stop-color="currentColor" stop-opacity=".75"/><stop offset=".7" stop-color="currentColor" stop-opacity=".35"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient><filter id="steam-blur-${i}" x="-60%" y="-10%" width="220%" height="120%"><feGaussianBlur stdDeviation="3.2"/></filter></defs><path d="${wisp}" stroke="url(#steam-fade-${i})" stroke-width="15" filter="url(#steam-blur-${i})"/></svg></div>`).join("");
    const sparkHtml = sparks.map(([left, top, size, drift, duration, delay, tone]) =>
      `<span class="spark spark-${tone} spark-${drift < 0 ? "l" : "r"}" style="left:${left}%;top:${top}%;width:${size}px;height:${size}px;animation-duration:${duration}s;animation-delay:${delay}s"></span>`).join("");
    return `<div class="ember-scene" aria-hidden="true">${steamHtml}${sparkHtml}</div>`;
  }
  if (art) art.insertAdjacentHTML("beforeend", sceneMarkup());
  function setActive() { root.classList.toggle("atmosphere-active", heroVisible && !document.hidden); }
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
