(function () {
  "use strict";

  const form = document.getElementById("qr-form");
  const field = document.getElementById("qr-address");
  const status = document.getElementById("qr-status");
  const card = document.getElementById("qr-card");
  const graphic = document.getElementById("qr-graphic");
  const destination = document.getElementById("qr-destination");
  const preview = document.getElementById("qr-preview-link");
  const print = document.getElementById("qr-print");
  const localSuffixes = new Set(["localhost", "local", "internal", "lan", "home", "test", "invalid", "example"]);
  const svgNamespace = "http://www.w3.org/2000/svg";
  const quietZone = 4;

  function publicHost(hostname) {
    const labels = hostname.replace(/\.$/, "").toLowerCase().split(".");
    if (labels.length < 2 || labels.some(label => label.length > 63 || !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(label))) return false;
    if (localSuffixes.has(labels.at(-1)) || labels.slice(-2).join(".") === "home.arpa") return false;
    if (!labels.every(label => /^\d+$/.test(label))) return true;
    const [first, second, third] = labels.map(Number);
    return labels.length === 4 && first > 0 && first < 224 && !(
      first === 10 || first === 127 || (first === 100 && second >= 64 && second <= 127)
      || (first === 169 && second === 254) || (first === 172 && second >= 16 && second <= 31)
      || (first === 192 && (second === 168 || (second === 0 && (third === 0 || third === 2))))
      || (first === 198 && (second === 18 || second === 19 || (second === 51 && third === 100)))
      || (first === 203 && second === 0 && third === 113)
    );
  }

  function menuAddress(raw) {
    let address;
    try { address = new URL(raw.trim()); }
    catch { return null; }
    if (address.protocol !== "https:" || address.username || address.password || !publicHost(address.hostname)) return null;
    if (/(?:^|\/)(?:qr|index)\.html$/i.test(address.pathname)) {
      address.pathname = address.pathname.replace(/(?:qr|index)\.html$/i, "");
    }
    if (!address.pathname.endsWith("/")) {
      address.pathname = /\.[a-z0-9]+$/i.test(address.pathname) ? address.pathname.replace(/[^/]*$/, "") : address.pathname + "/";
    }
    address.pathname += "menu.html";
    address.search = "";
    address.hash = "";
    if (address.href.length > 340) return null;
    return address;
  }

  function drawCode(value) {
    const code = window.qrcode(0, "M");
    code.addData(value, "Byte");
    code.make();
    const modules = code.getModuleCount();
    const viewSize = modules + 2 * quietZone;
    const drawing = document.createElementNS(svgNamespace, "svg");
    drawing.setAttribute("viewBox", "0 0 " + viewSize + " " + viewSize);
    drawing.setAttribute("width", String(viewSize));
    drawing.setAttribute("height", String(viewSize));
    drawing.setAttribute("shape-rendering", "crispEdges");
    drawing.setAttribute("role", "img");
    drawing.setAttribute("aria-label", "Voodo Burger menü karekodu");
    const background = document.createElementNS(svgNamespace, "rect");
    background.setAttribute("width", String(viewSize));
    background.setAttribute("height", String(viewSize));
    background.setAttribute("fill", "#fff");
    const marks = document.createElementNS(svgNamespace, "path");
    let path = "";
    for (let row = 0; row < modules; row++) {
      for (let column = 0; column < modules; column++) {
        if (code.isDark(row, column)) {
          path += "M" + (column + quietZone) + " " + (row + quietZone) + "h1v1h-1z";
        }
      }
    }
    marks.setAttribute("d", path);
    marks.setAttribute("fill", "#000");
    drawing.append(background, marks);
    return drawing;
  }

  function hideCard() {
    preview.removeAttribute("href");
    graphic.replaceChildren();
    card.hidden = destination.hidden = print.hidden = true;
  }

  function render(raw) {
    const url = menuAddress(raw);
    if (!url || !window.qrcode) {
      hideCard();
      field.setAttribute("aria-invalid", "true");
      status.dataset.error = "";
      status.textContent = url
        ? "Karekod aracı yüklenemedi. Sayfayı yeniden aç."
        : "Yayındaki sitenin herkese açık HTTPS adresini gir.";
      return;
    }
    graphic.replaceChildren(drawCode(url.href));
    preview.href = url.href;
    preview.textContent = url.href;
    card.hidden = destination.hidden = print.hidden = false;
    field.removeAttribute("aria-invalid");
    delete status.dataset.error;
    status.textContent = "Masa kartı hazır.";
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    render(field.value);
  });
  field.addEventListener("input", () => {
    hideCard();
    field.removeAttribute("aria-invalid");
    delete status.dataset.error;
    status.textContent = "Yeni adres için karekodu tekrar oluştur.";
  });
  print.addEventListener("click", () => window.print());

  if (location.protocol === "https:" && publicHost(location.hostname)) {
    field.value = new URL("./", location.href).href;
    render(field.value);
  } else {
    status.textContent = "Yayın adresini girdiğinde karekod oluşur.";
  }
})();
