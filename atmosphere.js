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
    const night = root.dataset.theme !== "night";
    if (night) root.dataset.theme = "night"; else delete root.dataset.theme;
    try { if (night) localStorage.setItem("voodo-theme", "night"); else localStorage.removeItem("voodo-theme"); } catch (_) {}
    updateButton();
    setActive();
  });
  updateButton();
  let heroVisible = false;
  const hero = document.querySelector(".hero");
  const art = document.querySelector(".hero-art");
  if (art) art.insertAdjacentHTML("afterbegin", `<svg class="ember-scene" viewBox="0 0 600 300" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs><linearGradient id="steam-fade" x1="0" y1="1" x2="0" y2="0"><stop stop-color="#ffe1bd" stop-opacity=".64"/><stop offset=".56" stop-color="#ffd0a3" stop-opacity=".28"/><stop offset="1" stop-color="#ffd0a3" stop-opacity="0"/></linearGradient></defs><g class="steam steam-one"><path d="M230 286 C208 255 260 236 239 204 C219 175 253 157 242 126 C232 103 243 84 251 66"/></g><g class="steam steam-two"><path d="M315 285 C333 255 292 236 313 209 C337 179 295 157 309 132 C320 109 316 88 300 68"/></g><g class="steam steam-three"><path d="M381 289 C364 259 400 239 383 214 C366 190 395 172 389 150 C386 135 391 118 400 105"/></g><g class="spark spark-a"><circle cx="98" cy="210" r="2.5"/></g><g class="spark spark-b"><circle cx="170" cy="137" r="1.8"/></g><g class="spark spark-c"><circle cx="470" cy="183" r="2.6"/></g><g class="spark spark-d"><circle cx="520" cy="110" r="1.7"/></g><g class="spark spark-e"><circle cx="414" cy="78" r="2"/></g><g class="spark spark-f"><circle cx="135" cy="67" r="1.7"/></g><g class="spark spark-g"><circle cx="493" cy="256" r="2"/></g><g class="spark spark-h"><circle cx="71" cy="265" r="1.9"/></g></svg>`);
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
