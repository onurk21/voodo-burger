(function () {
  "use strict";

  const byId = (id) => document.getElementById(id);
  // The audio context is unlocked by a real user gesture and never plays on load.
  const sound = (() => {
    let enabled = true, context, buffer, generation = 0;
    try { enabled = localStorage.getItem('voodo-sound') !== 'off'; } catch (_) {}
    const playing = new Set();
    function stop() {
      generation++;
      for (const source of playing) { try { source.stop(); } catch (_) {} }
      playing.clear();
    }
    function prime() {
      if (!enabled || document.hidden) return;
      try {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return;
        context ||= new Audio();
        if (context.state === 'suspended' || context.state === 'interrupted') {
          const pending = context.resume();
          if (pending && typeof pending.catch === 'function') pending.catch(() => {});
        }
      } catch (_) {}
    }
    function noise() {
      if (buffer) return buffer;
      buffer = context.createBuffer(1, Math.ceil(context.sampleRate * 2.05), context.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
      return buffer;
    }
    function segment(at, length, volume, frequency, filterType = 'bandpass') {
      const source = context.createBufferSource();
      const filter = context.createBiquadFilter();
      const gain = context.createGain();
      source.buffer = noise();
      filter.type = filterType; filter.frequency.value = frequency;
      gain.gain.setValueAtTime(.0001, at);
      const attack = Math.min(.035, length / 3);
      gain.gain.exponentialRampToValueAtTime(volume, at + attack);
      gain.gain.setValueAtTime(volume, at + Math.max(attack, length * .72));
      gain.gain.exponentialRampToValueAtTime(.0001, at + length);
      source.connect(filter); filter.connect(gain); gain.connect(context.destination);
      playing.add(source);
      source.onended = () => { playing.delete(source); source.disconnect(); filter.disconnect(); gain.disconnect(); };
      source.start(at, 0, length); source.stop(at + length + .01);
    }
    function play(kind) {
      if (!enabled || document.hidden) return;
      prime();
      if (!context) return;
      const version = generation;
      const run = () => {
        if (version !== generation || !enabled || document.hidden || context.state !== 'running') return;
        try {
          const now = context.currentTime + .01;
          if (kind === 'box') {
            segment(now, .22, .024, 520);
            segment(now + .06, .13, .012, 1900, 'highpass');
          } else {
            segment(now, 1.92, .016, 1700, 'highpass');
            [.12, .34, .61, .87, 1.13, 1.39, 1.65, 1.78].forEach((time, index) => {
              segment(now + time, .045 + (index % 3) * .012, .014, 480 + (index % 3) * 210);
            });
          }
        } catch (_) { stop(); }
      };
      if (context.state === 'running') run();
      else if (context.state === 'suspended' || context.state === 'interrupted') {
        try {
          const pending = context.resume();
          if (pending && typeof pending.then === 'function') pending.then(run).catch(() => {});
        } catch (_) {}
      }
    }
    const actions = document.querySelector('.surprise-main-actions');
    const soundHeading = byId('surprise-title');
    let toggle;
    function update() {
      if (!toggle) return;
      toggle.setAttribute('aria-pressed', String(enabled));
      toggle.setAttribute('aria-label', enabled ? 'Ses efektleri açık, kapat' : 'Ses efektleri kapalı, aç');
      toggle.title = enabled ? 'Ses efektleri açık · Kapat' : 'Ses efektleri kapalı · Aç';
      toggle.innerHTML = enabled
        ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4Zm12-1a5 5 0 0 1 0 8m2-11a9 9 0 0 1 0 14"/></svg>'
        : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4Zm12 0 5 6m0-6-5 6"/></svg>';
    }
    if (actions) {
      toggle = document.createElement('button'); toggle.type = 'button'; toggle.className = 'voodo-sound-toggle';
      actions.append(toggle); update();
      if (soundHeading && window.matchMedia) {
        const mobile = window.matchMedia('(max-width: 740px)');
        const placeToggle = () => { if (mobile.matches) soundHeading.after(toggle); else actions.append(toggle); };
        placeToggle();
        mobile.addEventListener?.('change', placeToggle);
      }
      toggle.addEventListener('click', () => {
        enabled = !enabled;
        try { localStorage.setItem('voodo-sound', enabled ? 'on' : 'off'); } catch (_) {}
        if (enabled) prime(); else stop();
        update();
      });
    }
    function primeGesture(event) {
      if (event.type === 'keydown' && event.key !== 'Enter' && event.key !== ' ') return;
      if (event.target instanceof Element && event.target.closest('#surpriz, .vx-battle-dialog')) prime();
    }
    document.addEventListener('pointerdown', primeGesture, true);
    document.addEventListener('click', primeGesture, true);
    document.addEventListener('keydown', primeGesture, true);
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
    return Object.freeze({ boxOpen: () => play('box'), grillStart: () => play('grill'), stop });
  })();
  window.VoodoSound = sound;
  const graphic = (id) => {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    svg.setAttribute("class", "icon");
    svg.setAttribute("aria-hidden", "true");
    use.setAttribute("href", "#" + id);
    svg.append(use);
    return svg;
  };

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const menu = window.VoodoMenu || [];
  const dishes = menu.flatMap((category) => category.items.map((dish) => ({
    key: category.label + "|" + dish.name,
    category,
    dish
  })));
  const dishByKey = new Map(dishes.map((entry) => [entry.key, entry]));
  const entryByDish = new Map(dishes.map((entry) => [entry.dish, entry]));
  let box;
  const burgers = [
    {
      kind: "voodo",
      title: "VOODO",
      name: "Voodo Burger",
      description: "Dana köfte, cheddar ve çıtır kibrit patates. Hardal, BBQ ve sweet chili sosla.",
      note: "Kibrit patatesli!",
      photo: "assets/food/voodo-natural.webp",
      alt: "Kibrit patatesli, peynirli Voodo Burger sunumu",
      layers: ["Üst ekmek", "Kibrit patates", "Peynir ve soslu dana köfte", "Alt ekmek"],
      category: 0,
      item: 0
    },
    {
      kind: "mexico",
      title: "MEXICO",
      name: "Mexico Burger",
      description: "Dana köfte, jalapeño, mozzarella ve cheddar sos. Acı sosuyla servis edilir.",
      note: "Bol jalapeñolu!",
      photo: "assets/food/mexico-natural.webp",
      alt: "Jalapeño dilimli, peynirli Mexico Burger sunumu",
      layers: ["Üst ekmek", "Yeşillik, turşu ve jalapeño", "Peynir ve soslu dana köfte", "Alt ekmek"],
      category: 0,
      item: 1
    },
    {
      kind: "chicken",
      title: "CHICKEN",
      name: "Chicken Burger",
      description: "Çıtır tavuk, cheddar, domates, turşu ve Voodo’nun özel sosu.",
      note: "Tam çıtır!",
      photo: "assets/food/chicken-natural.webp",
      alt: "Çıtır tavuk ve taze yeşilliklerle Chicken Burger sunumu",
      layers: ["Üst ekmek", "Çıtır tavuk ve cheddar", "Domates, turşu ve marul", "Soslu alt ekmek"],
      category: 1,
      item: 0
    }
  ];
  const burgerOptions = menu.slice(0, 3).flatMap((category, categoryIndex) => (
    category.items.map((dish, itemIndex) => {
      const featured = burgers.find((burger) => burger.category === categoryIndex && burger.item === itemIndex);
      return {
        kind: featured?.kind || "b" + categoryIndex + "-" + itemIndex,
        dish,
        category: categoryIndex,
        item: itemIndex,
        layers: featured?.layers || []
      };
    })
  ));
  const optionByDish = new Map(burgerOptions.map((option) => [option.dish, option]));
  const stillPath = ["assets", "box", "stills", ""].join("/");
  const stillSource = document.querySelector('meta[name="voodo-stills"]')?.content || stillPath;
  const stillRevision = document.querySelector('meta[name="voodo-poster-revision"]')?.content || "";
  const stillQuery = /^[a-f0-9]{12}$/.test(stillRevision) ? "?v=" + stillRevision : "";

  function burgerPoster(value) {
    if (value.startsWith("data:")) return value;
    const file = value.startsWith(stillPath) ? value.slice(stillPath.length) : value + ".webp";
    if (!/^[a-z0-9-]+\.webp$/.test(file)) return "";
    return window.__voodoAssets?.[stillPath + file] || stillSource + file + stillQuery;
  }

  const originalLogo = "assets/ig/logo.jpg";
  const logos = new Map([
    ["orijinal", originalLogo],
    ["goz", "assets/logos/goz.webp"],
    ["kibrit", "assets/logos/kibrit.webp"],
    ["imza", "assets/logos/imza.webp"],
    ["monogram", "assets/logos/monogram.webp"],
    ["muhur", "assets/logos/muhur.webp"]
  ]);
  const configuredLogo = document.querySelector('meta[name="voodo-logo"]')?.content.trim() || "orijinal";
  const queryLogo = new URLSearchParams(location.search).get("logo");
  const customLogo = /^assets\/logos\/[a-z0-9][a-z0-9_.-]*\.(?:png|webp|jpe?g)$/i.test(configuredLogo)
    && !configuredLogo.includes("..") ? configuredLogo : "";
  let activeLogo = logos.get(queryLogo) || logos.get(configuredLogo)
    || (customLogo && (window.__voodoAssets?.[customLogo] || customLogo)) || originalLogo;
  const brandElements = document.querySelectorAll(".brand");
  const receiptLogo = byId("receipt-logo");

  function restoreOriginalLogo() {
    if (activeLogo === originalLogo) return;
    activeLogo = originalLogo;
    for (const brand of brandElements) {
      brand.classList.remove("brand-alternate");
      brand.querySelector("img").src = originalLogo;
    }
    receiptLogo.src = originalLogo;
    box?.setLogo?.(originalLogo);
  }

  if (activeLogo !== originalLogo) {
    for (const brand of brandElements) {
      const image = brand.querySelector("img");
      brand.classList.add("brand-alternate");
      image.addEventListener("error", restoreOriginalLogo, { once: true });
      image.src = activeLogo;
    }
    receiptLogo.addEventListener("error", restoreOriginalLogo, { once: true });
    receiptLogo.src = activeLogo;
  }

  const navigation = byId("site-navigation");
  const navToggle = document.querySelector(".nav-toggle");
  const navItems = Array.from(navigation.querySelectorAll("a"));

  function setMenuOpen(open, restoreFocus = false) {
    navigation.toggleAttribute("data-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Gezinme menüsünü kapat" : "Gezinme menüsünü aç");
    navToggle.querySelector("use").setAttribute("href", open ? "#i-close" : "#i-menu");
    if (restoreFocus) navToggle.focus();
  }

  function updateNavigation() {
    const target = location.hash || "#baslangic";
    for (const link of navItems) {
      if (link.hash === target) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  }

  navToggle.addEventListener("click", () => setMenuOpen(!navigation.hasAttribute("data-open")));
  navItems.forEach((link) => link.addEventListener("click", () => setMenuOpen(false)));
  window.addEventListener("hashchange", updateNavigation);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navigation.hasAttribute("data-open")) setMenuOpen(false, true);
  });
  document.addEventListener("pointerdown", (event) => {
    if (!event.target.closest(".site-header") && navigation.hasAttribute("data-open")) setMenuOpen(false);
  });
  updateNavigation();

  const hero = document.querySelector(".hero");
  const art = byId("hero-art");
  const heroImage = byId("hero-photo");
  const heroName = byId("hero-name");
  let burgerIndex = 0;
  let heroAnimation;
  let heroRequest = 0;
  const heroDecoded = new Map();

  // iOS Safari, çözülmemiş görsele geçerken bir kare boş çizebiliyor; görsel hazır olunca değiştir.
  function decodeHero(src) {
    if (!heroDecoded.has(src)) {
      const image = new Image();
      image.decoding = "async";
      image.src = src;
      heroDecoded.set(src, (image.decode ? image.decode() : Promise.resolve()).catch(() => {}));
    }
    return heroDecoded.get(src);
  }

  function preloadHeroes() {
    burgers.forEach((burger) => decodeHero(burger.photo));
  }
  if (document.readyState === "complete") setTimeout(preloadHeroes, 600);
  else window.addEventListener("load", () => setTimeout(preloadHeroes, 600), { once: true });

  function showBurger(index) {
    burgerIndex = (index + burgers.length) % burgers.length;
    const burger = burgers[burgerIndex];
    byId("hero-heading").dataset.kind = burger.kind;
    art.dataset.kind = burger.kind;
    heroName.textContent = burger.title;
    byId("hero-description").textContent = burger.description;
    byId("hero-note").textContent = burger.note;
    byId("hero-current").textContent = String(burgerIndex + 1).padStart(2, "0");
    byId("hero-progress").style.transform = "scaleX(" + (burgerIndex + 1) / burgers.length + ")";
    byId("hero-status").textContent = burger.name + ", " + (burgerIndex + 1) + " / " + burgers.length;
    const request = ++heroRequest;
    decodeHero(burger.photo).then(() => {
      if (request !== heroRequest) return;
      heroImage.src = burger.photo;
      heroImage.alt = burger.alt;
      if (reduceMotion.matches || !heroImage.animate) return;
      heroAnimation?.cancel();
      heroAnimation = heroImage.animate(
        [{ opacity: .43, transform: "scale(.93)" }, { opacity: 1, transform: "scale(1)" }],
        { duration: 480, easing: "cubic-bezier(.2,.8,.24,1)" }
      );
    });
  }

  byId("hero-prev").addEventListener("click", () => showBurger(burgerIndex - 1));
  byId("hero-next").addEventListener("click", () => showBurger(burgerIndex + 1));
  hero.addEventListener("keydown", (event) => {
    if (!event.target.closest(".hero-controls")) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    showBurger(burgerIndex + (event.key === "ArrowRight" ? 1 : -1));
  });

  let swipe;
  art.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" || !event.isPrimary) return;
    art.setPointerCapture(event.pointerId);
    swipe = { id: event.pointerId, x: event.clientX, y: event.clientY };
  });
  art.addEventListener("pointerup", (event) => {
    if (!swipe || swipe.id !== event.pointerId) return;
    const dx = event.clientX - swipe.x;
    const dy = event.clientY - swipe.y;
    swipe = undefined;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      showBurger(burgerIndex + (dx < 0 ? 1 : -1));
    }
  });
  art.addEventListener("pointercancel", () => { swipe = undefined; });
  hero.addEventListener("pointermove", (event) => {
    if (reduceMotion.matches || event.pointerType !== "mouse") return;
    const rect = hero.getBoundingClientRect();
    art.style.setProperty("--mx", (event.clientX / rect.width - .5) * 19 + "px");
    art.style.setProperty("--my", ((event.clientY - rect.top) / rect.height - .5) * 13 + "px");
  });
  hero.addEventListener("pointerleave", () => {
    art.style.removeProperty("--mx");
    art.style.removeProperty("--my");
  });

  function closeOnBackdrop(dialog) {
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right
        || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    });
  }

  document.querySelectorAll("dialog").forEach((dialog) => {
    dialog.querySelector(".dialog-close")?.addEventListener("click", () => dialog.close());
    closeOnBackdrop(dialog);
  });

  const orderDialog = byId("order-dialog");
  document.querySelectorAll("[data-order]").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (!orderDialog.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      orderDialog.showModal();
    });
  });

  const tabList = byId("menu-tabs");
  const menuBand = byId("menu-band");
  const menuItems = byId("menu-items");
  const menuCategories = byId("menu-categories");
  const menuSearch = byId("menu-search");
  const menuSearchClear = byId("menu-search-clear");
  const menuSearchStatus = byId("menu-search-status");
  const menuEmpty = byId("menu-empty");
  const itemPhoto = byId("item-dialog-photo");
  const itemDialog = byId("item-dialog");
  const itemFavorite = byId("item-dialog-favorite");
  const tabs = [];
  let itemBoxOption;
  const currency = new Intl.NumberFormat("tr-TR");
  const favoritesKey = "voodo-favorites";
  const favoritesDialog = byId("favorites-dialog");
  const openFavorites = byId("menu-favorites");
  const favoritesList = byId("favorites-list");
  const favorites = new Set();

  try {
    const saved = JSON.parse(localStorage.getItem(favoritesKey));
    if (Array.isArray(saved)) saved.filter((key) => dishByKey.has(key)).forEach((key) => favorites.add(key));
  } catch {}

  function syncFavorite(button) {
    const entry = dishByKey.get(button.dataset.favorite);
    if (!entry) return;
    const saved = favorites.has(entry.key);
    button.setAttribute("aria-pressed", String(saved));
    button.setAttribute("aria-label", entry.dish.name + " favorisi");
    button.title = saved ? "Favorilerden kaldır" : "Favorilerime ekle";
    if (button === itemFavorite) button.querySelector("span").textContent = button.title;
  }

  function favoriteButton(entry, className) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.dataset.favorite = entry.key;
    button.append(graphic("i-heart"));
    syncFavorite(button);
    return button;
  }

  function renderFavorites() {
    byId("favorites-count").textContent = favorites.size;
    byId("favorites-empty").hidden = favorites.size > 0;
    favoritesList.replaceChildren(...Array.from(favorites, (key) => {
      const entry = dishByKey.get(key);
      const row = document.createElement("li");
      const details = document.createElement("button");
      const group = document.createElement("small");
      details.type = "button";
      details.className = "favorite-product";
      details.setAttribute("aria-haspopup", "dialog");
      details.append(document.createTextNode(entry.dish.name));
      group.textContent = entry.category.label;
      details.append(group);
      details.addEventListener("click", () => {
        favoritesDialog.close();
        openItem(entry.category, entry.dish);
      });
      row.append(details, favoriteButton(entry, "favorite-toggle"));
      return row;
    }));
  }

  function sendHeart(button) {
    if (reduceMotion.matches || !button.animate) return;
    const from = button.getBoundingClientRect();
    const to = openFavorites.getBoundingClientRect();
    const distance = (a, size, limit) => Math.min(limit - 15, Math.max(15, a + size / 2));
    const startX = distance(from.left, from.width, innerWidth);
    const startY = distance(from.top, from.height, innerHeight);
    const endX = distance(to.left, to.width, innerWidth);
    const endY = distance(to.top, to.height, innerHeight);
    const icon = graphic("i-heart");
    icon.classList.add("favorite-flight");
    icon.style.left = startX + "px";
    icon.style.top = startY + "px";
    (button.closest("dialog[open]") || document.body).append(icon);
    icon.animate([
      { transform: "translate(-50%, -50%) scale(.8)", opacity: 1 },
      { transform: "translate(calc(-50% + " + (endX - startX) + "px), calc(-50% + " + (endY - startY) + "px)) scale(.45)", opacity: .1 }
    ], { duration: 440, easing: "cubic-bezier(.27,.76,.46,1)" }).finished.then(() => icon.remove(), () => icon.remove());
    openFavorites.animate([{ scale: 1 }, { scale: 1.05 }, { scale: 1 }], { delay: 275, duration: 260 });
  }

  function toggleFavorite(button) {
    const entry = dishByKey.get(button.dataset.favorite);
    if (!entry) return;
    const adding = !favorites.has(entry.key);
    if (adding) {
      favorites.add(entry.key);
      sendHeart(button);
    } else {
      favorites.delete(entry.key);
    }
    try { localStorage.setItem(favoritesKey, JSON.stringify([...favorites])); } catch {}
    const position = Array.from(favoritesList.children).indexOf(button.closest("li"));
    renderFavorites();
    document.querySelectorAll("button[data-favorite]").forEach(syncFavorite);
    if (position >= 0) {
      const nearest = favoritesList.children[Math.min(position, favoritesList.children.length - 1)];
      (nearest?.querySelector(".favorite-toggle") || favoritesDialog.querySelector(".dialog-close")).focus();
    }
    byId("favorites-status").textContent = entry.dish.name + (adding ? " favorilerine eklendi." : " favorilerinden kaldırıldı.");
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-favorite]");
    if (button) toggleFavorite(button);
  });
  openFavorites.addEventListener("click", () => favoritesDialog.showModal());
  renderFavorites();

  const builderDialog = byId("builder-dialog");
  const builderForm = byId("builder-form");
  const builderBurger = byId("builder-burger");
  const builderDrink = byId("builder-drink");
  const builderUndo = byId("builder-undo");
  const builderReset = byId("builder-reset");
  const builderReceipt = byId("builder-receipt");
  const receiptPreview = byId("receipt-preview");
  const receiptPoster = receiptPreview.querySelector("img");
  const itemBuilder = byId("item-dialog-build");
  const builderSides = [
    ["fries", dishes.find((entry) => entry.dish.name === "Patates Kızartması" && entry.dish.prices[0]?.amount === "250 g")],
    ["ketchup", dishes.find((entry) => entry.dish.name === "Ketçap")],
    ["mayonnaise", dishes.find((entry) => entry.dish.name === "Mayonez")]
  ].filter(([, entry]) => entry);
  const sideKeys = new Set(builderSides.map(([name, entry]) => entry.key));
  const drinks = dishes.filter((entry) => entry.category.label === "İçecek ve Sos" && !sideKeys.has(entry.key));
  const blankBuilder = { burger: "", drink: "", fries: false, ketchup: false, mayonnaise: false };
  let builderState = { ...blankBuilder };
  const builderHistory = [];

  function appendOptions(select, entries) {
    for (const entry of entries) {
      const option = document.createElement("option");
      option.value = entry.key;
      option.textContent = entry.dish.name + " · " + currency.format(entry.dish.prices[0].value) + " TL";
      select.append(option);
    }
  }

  for (const category of menu.slice(0, 3)) {
    const group = document.createElement("optgroup");
    group.label = category.label;
    appendOptions(group, category.items.map((dish) => entryByDish.get(dish)));
    builderBurger.append(group);
  }
  appendOptions(builderDrink, drinks);
  for (const [name, { dish }] of builderSides) {
    const price = dish.prices[0];
    const label = document.createElement("label");
    const input = document.createElement("input");
    const title = document.createElement("span");
    const amount = document.createElement("strong");
    input.type = "checkbox";
    input.name = name;
    title.textContent = dish.name + (price.amount ? " · " + price.amount : "");
    amount.textContent = currency.format(price.value) + " TL";
    label.className = "builder-addon";
    label.append(input, title, amount);
    byId("builder-extra-options").append(label);
  }

  function receiptRows() {
    const burger = dishByKey.get(builderState.burger);
    if (!burger) return [];
    const entries = [burger, ...builderSides.filter(([name]) => builderState[name]).map(([, entry]) => entry)];
    const drink = dishByKey.get(builderState.drink);
    if (drink) entries.push(drink);
    return entries.map(({ dish: { name, prices: [price] } }) => ({
      name, portion: price.amount || "1 adet", quantity: 1, unitPrice: price.value
    }));
  }

  function updateBuilder() {
    builderBurger.value = builderState.burger;
    builderDrink.value = builderState.drink;
    for (const [name] of builderSides) builderForm.elements[name].checked = builderState[name];
    builderUndo.disabled = !builderHistory.length;
    builderReset.disabled = !Object.values(builderState).some(Boolean);
    const rows = receiptRows();
    builderReceipt.hidden = !rows.length;
    const chosen = dishByKey.get(builderState.burger);
    const kind = chosen && optionByDish.get(chosen.dish)?.kind;
    if (kind && builderDialog.open) {
      const src = burgerPoster(kind);
      if (receiptPoster.getAttribute("src") !== src) {
        const stamps = posterStamps(kind);
        receiptPreview.replaceChildren(receiptPoster, ...(stamps ? [stamps] : []));
        receiptPreview.hidden = false;
        receiptPoster.src = src;
      }
    } else {
      clearReceiptPreview();
    }
    byId("receipt-lines").replaceChildren(...rows.map((entry) => {
      const row = document.createElement("li");
      const item = document.createElement("span");
      const portion = document.createElement("small");
      const price = document.createElement("strong");
      item.textContent = entry.name;
      portion.textContent = entry.portion;
      price.textContent = currency.format(entry.unitPrice * entry.quantity) + " TL";
      item.append(portion);
      row.append(item, price);
      return row;
    }));
    const total = rows.reduce((sum, entry) => sum + entry.unitPrice * entry.quantity, 0);
    byId("receipt-total").textContent = currency.format(total) + " TL";
  }

  function changeBuilder(next) {
    if (Object.keys(builderState).every((key) => builderState[key] === next[key])) return;
    builderHistory.push(builderState);
    builderState = next;
    updateBuilder();
  }

  function openBuilder(option) {
    builderDialog.showModal();
    const burger = option && entryByDish.get(option.dish).key;
    if (burger && burger !== builderState.burger) changeBuilder({ ...builderState, burger });
    else updateBuilder();
  }

  byId("menu-build").addEventListener("click", () => openBuilder());
  itemBuilder.addEventListener("click", () => {
    if (!itemBoxOption) return;
    itemDialog.close();
    openBuilder(itemBoxOption);
  });
  builderForm.addEventListener("submit", (event) => event.preventDefault());
  builderForm.addEventListener("change", ({ target }) => {
    if (target instanceof HTMLSelectElement || target instanceof HTMLInputElement) {
      changeBuilder({ ...builderState, [target.name]: target.type === "checkbox" ? target.checked : target.value });
    }
  });
  builderUndo.addEventListener("click", () => {
    if (!builderHistory.length) return;
    builderState = builderHistory.pop();
    updateBuilder();
  });
  builderReset.addEventListener("click", () => changeBuilder({ ...blankBuilder }));
  function clearReceiptPreview() {
    receiptPreview.hidden = true;
    receiptPoster.removeAttribute("src");
    receiptPreview.replaceChildren(receiptPoster);
  }
  builderDialog.addEventListener("close", () => { if (!builderDialog.open) clearReceiptPreview(); });
  receiptPoster.addEventListener("error", () => { receiptPreview.hidden = true; });

  function priceEntries(prices) {
    return prices.map(({ amount, value }) => {
      const row = document.createElement("span");
      const price = document.createElement("strong");
      row.className = "menu-price";
      if (amount) {
        const portion = document.createElement("span");
        portion.className = "menu-price-amount";
        portion.textContent = amount;
        row.append(portion);
      }
      price.className = "menu-price-value";
      price.textContent = currency.format(value) + " TL";
      row.append(price);
      return row;
    });
  }

  function dishImage(dish, className, eager = false) {
    const image = document.createElement("img");
    image.className = className;
    image.alt = "";
    image.width = 480;
    image.height = 360;
    image.decoding = "async";
    if (!eager) image.loading = "lazy";
    image.src = dish.image;
    return image;
  }

  function openItem(category, dish) {
    itemFavorite.dataset.favorite = entryByDish.get(dish).key;
    syncFavorite(itemFavorite);
    itemPhoto.hidden = !dish.image;
    if (dish.image) {
      itemPhoto.src = dish.image;
      itemPhoto.alt = dish.name;
    } else {
      itemPhoto.removeAttribute("src");
      itemPhoto.alt = "";
    }
    byId("item-dialog-credit").textContent = dish.credit || "";
    byId("item-dialog-credit").hidden = !dish.credit;
    byId("item-dialog-title").textContent = dish.name;
    byId("item-dialog-category").textContent = category.label;
    byId("item-dialog-description").textContent = dish.details;
    byId("item-dialog-description").hidden = !dish.details;
    byId("item-dialog-prices").replaceChildren(...priceEntries(dish.prices));
    byId("item-dialog-source").hidden = !category.showSource;
    byId("item-dialog-phone").hidden = !category.showSource;
    byId("item-dialog-order").hidden = Boolean(category.showSource);
    itemBoxOption = optionByDish.get(dish);
    if (itemBoxOption) requestSurpriseBox();
    byId("item-dialog-box").hidden = !itemBoxOption;
    byId("item-dialog-sides").hidden = !itemBoxOption;
    itemBuilder.hidden = !itemBoxOption;
    itemDialog.showModal();
  }

  // Menü tek akışta listelenir: kategori kutucukları ve yapışkan çubuk ilgili bölüme götürür.
  const searchable = (text) => text.toLocaleLowerCase("tr").replace(/ı/g, "i")
    .normalize("NFD").replace(/[̀-ͯ]/g, "");
  // Müşterinin yazabileceği yaygın karşılıklar.
  const searchAliases = [
    [/cola|pepsi/, "kola"], [/fanta/, "gazoz portakal"], [/fuse tea/, "soguk cay ice tea"],
    [/burger/, "hamburger"], [/patates/, "cips"], [/makarna|penne/, "makarna penne"]
  ];
  const withAliases = (text) => searchAliases.reduce((all, [pattern, extra]) => pattern.test(text) ? all + " " + extra : all, text);
  const groups = [];
  const rows = [];

  function menuRow(category, dish, categoryIndex, itemIndex) {
    const row = document.createElement("div");
    const button = document.createElement("button");
    const media = document.createElement("span");
    const body = document.createElement("span");
    const name = document.createElement("span");
    const prices = document.createElement("span");
    row.className = "menu-row";
    row.dataset.category = categoryIndex;
    row.dataset.item = itemIndex;
    button.type = "button";
    button.className = "menu-item";
    button.setAttribute("aria-haspopup", "dialog");
    media.className = "menu-item-media";
    if (dish.image) media.append(dishImage(dish, "menu-item-photo"));
    else {
      media.classList.add("menu-item-media-empty");
      media.append(document.createTextNode(dish.name.replace(/^(Steak|Chicken)\s+/, "").charAt(0)));
    }
    media.setAttribute("aria-hidden", "true");
    body.className = "menu-item-body";
    name.className = "menu-item-name";
    name.textContent = dish.name;
    body.append(name);
    if (dish.description) {
      const description = document.createElement("span");
      description.className = "menu-item-description";
      description.textContent = dish.description;
      body.append(description);
    }
    prices.className = "menu-item-prices";
    prices.append(...priceEntries(dish.prices));
    body.append(prices);
    button.append(media, body);
    button.addEventListener("click", () => openItem(category, dish));
    row.append(button, favoriteButton(entryByDish.get(dish), "favorite-toggle"));
    rows.push({ row, text: withAliases(searchable([dish.name, dish.description, dish.details, category.label].join(" "))) });
    return row;
  }

  menu.forEach((category, index) => {
    const group = document.createElement("section");
    const head = document.createElement("header");
    const title = document.createElement("h3");
    const count = document.createElement("span");
    const list = document.createElement("div");
    group.className = "menu-group";
    group.id = "menu-kategori-" + (index + 1);
    title.id = group.id + "-baslik";
    title.textContent = category.label;
    group.setAttribute("aria-labelledby", title.id);
    count.className = "menu-group-count";
    count.textContent = category.items.length + " ürün";
    head.className = "menu-group-head";
    head.append(title, count);
    if (category.instagram) {
      const link = document.createElement("a");
      link.className = "text-link menu-group-instagram";
      link.href = category.instagram;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.setAttribute("aria-label", category.label + " fotoğraflarını Instagram’da gör");
      link.append(graphic("i-instagram"), document.createTextNode("Instagram"));
      head.append(link);
    }
    list.className = "menu-group-list";
    list.append(...category.items.map((dish, itemIndex) => menuRow(category, dish, index, itemIndex)));
    group.append(head, list);
    groups.push(group);

    const tab = document.createElement("button");
    tab.type = "button";
    tab.className = "menu-tab";
    tab.textContent = category.label;
    tab.setAttribute("aria-controls", group.id);
    tab.addEventListener("click", () => goToCategory(index));
    tabs.push(tab);

    const tile = document.createElement("button");
    const tileImage = document.createElement("img");
    const tileLabel = document.createElement("span");
    tile.type = "button";
    tile.className = "menu-category";
    tile.setAttribute("aria-controls", group.id);
    tileImage.src = category.tile || category.photo;
    tileImage.alt = "";
    tileImage.width = 480;
    tileImage.height = 360;
    tileImage.loading = "lazy";
    tileImage.decoding = "async";
    tileLabel.textContent = category.label;
    tile.append(tileImage, tileLabel);
    tile.addEventListener("click", () => goToCategory(index));
    menuCategories.append(tile);
  });
  tabList.append(...tabs);
  menuItems.append(...groups);

  let activeCategory = -1;
  let spyLock = 0;
  let spyFrame = 0;

  function bandOffset() {
    return menuBand.getBoundingClientRect().height + 10;
  }

  function markCategory(index) {
    if (index === activeCategory) return;
    activeCategory = index;
    tabs.forEach((tab, i) => {
      if (i === index) tab.setAttribute("aria-current", "true");
      else tab.removeAttribute("aria-current");
    });
    const tab = tabs[index];
    if (!tab) return;
    // Yalnız çubuğu yatay kaydır; scrollIntoView iOS'ta sayfayı da oynatır.
    const left = tab.offsetLeft - (tabList.clientWidth - tab.offsetWidth) / 2;
    tabList.scrollTo({ left: Math.max(0, left), behavior: reduceMotion.matches ? "auto" : "smooth" });
  }

  function goToCategory(index, { focus = false } = {}) {
    const group = groups[index];
    if (!group) return;
    if (menuSearch.value) clearSearch();
    markCategory(index);
    spyLock = Date.now() + 900;
    const top = window.scrollY + group.getBoundingClientRect().top - bandOffset();
    window.scrollTo({ top: Math.max(0, top), behavior: reduceMotion.matches ? "auto" : "smooth" });
    if (focus) group.querySelector(".menu-item")?.focus({ preventScroll: true });
  }

  function spyCategory() {
    spyFrame = 0;
    if (Date.now() < spyLock) return;
    const line = bandOffset() + Math.min(160, window.innerHeight * .22);
    let current = 0;
    groups.forEach((group, i) => {
      if (!group.hidden && group.getBoundingClientRect().top <= line) current = i;
    });
    // Sayfa sonunda son kısa kategoriler çizgiye ulaşamaz; görünür son kategoriyi seç.
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      groups.forEach((group, i) => {
        if (!group.hidden && group.getBoundingClientRect().top < window.innerHeight * .6) current = i;
      });
    }
    markCategory(current);
  }

  window.addEventListener("scroll", () => {
    if (!spyFrame) spyFrame = requestAnimationFrame(spyCategory);
  }, { passive: true });
  spyCategory();

  function applySearch() {
    const query = searchable(menuSearch.value.trim());
    let shown = 0;
    for (const { row, text } of rows) {
      const visible = !query || query.split(/\s+/).every((word) => text.includes(word));
      row.hidden = !visible;
      if (visible) shown += 1;
    }
    groups.forEach((group) => {
      group.hidden = !group.querySelector(".menu-row:not([hidden])");
    });
    menuSearchClear.hidden = !menuSearch.value;
    menuEmpty.hidden = shown > 0;
    menuItems.toggleAttribute("data-searching", Boolean(query));
    menuSearchStatus.textContent = query ? shown + " ürün bulundu" : "";
  }

  function clearSearch() {
    menuSearch.value = "";
    applySearch();
  }

  menuSearch.addEventListener("input", applySearch);
  menuSearch.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuSearch.value) {
      event.preventDefault();
      clearSearch();
    }
    if (event.key === "Enter") menuSearch.blur();
  });
  menuSearchClear.addEventListener("click", () => {
    clearSearch();
    menuSearch.focus();
  });

  const boxHost = byId("voodo-box");
  const surpriseResult = byId("surprise-result");
  const surpriseOpen = byId("surprise-open");
  const surpriseClose = byId("surprise-close");
  const surpriseLayers = byId("surprise-layers");
  const surpriseIngredients = byId("surprise-ingredients");
  const boxStatus = byId("surprise-load-status");
  const boxSource = document.querySelector("script[data-voodo-box]")?.dataset.boxSrc;
  let boxLoading = false;
  let suggestedBurger;
  let revealEffect;

  function recommendBurger() {
    // Ürün penceresindeki 3 boyutlu görünümde kutuya dokunmak başka burger önermez.
    if (byId("item-box-stage") && !byId("item-box-stage").hidden) return;
    const options = burgerOptions.filter((option) => option !== suggestedBurger);
    const choice = options[Math.floor(Math.random() * options.length)];
    if (choice) revealBurger(choice, { suggestion: true });
  }

  function revealBurger(option, effect) {
    if (surpriseResult.hidden) sound.boxOpen();
    suggestedBurger = option;
    revealEffect = effect;
    byId("surprise-choice").textContent = option.dish.name;
    byId("surprise-detail").textContent = option.dish.description;
    surpriseResult.hidden = false;
    surpriseClose.hidden = false;
    surpriseOpen.querySelector("span").textContent = "Başka Öneri";
    updateLayerControl(false);
    if (box) showInBox();
    else requestSurpriseBox();
  }

  function showInBox() {
    box.reveal(suggestedBurger.kind, revealEffect);
  }

  function updateLayerControl(exploded) {
    surpriseLayers.setAttribute("aria-expanded", String(exploded));
    surpriseLayers.querySelector("span").textContent = exploded ? "Birleştir" : "Katmanları ayır";
    surpriseIngredients.hidden = !exploded;
    if (!exploded) return;
    const layers = window.VoodoBox?.ingredients?.(suggestedBurger.kind) || suggestedBurger.layers;
    const ingredients = layers.map((ingredient) => {
      const row = document.createElement("li");
      row.textContent = ingredient;
      return row;
    });
    surpriseIngredients.replaceChildren(...ingredients);
  }

  surpriseOpen.addEventListener("click", recommendBurger);
  surpriseClose.addEventListener("click", () => {
    surpriseResult.hidden = true;
    surpriseClose.hidden = true;
    surpriseOpen.querySelector("span").textContent = "Kutuyu Aç";
    updateLayerControl(false);
    updateBoxStatus("");
    box?.reset();
    surpriseOpen.focus();
  });
  surpriseLayers.addEventListener("click", () => {
    if (!box?.setExploded || !suggestedBurger) return;
    const exploded = surpriseLayers.getAttribute("aria-expanded") !== "true";
    box.setExploded(exploded);
    updateLayerControl(exploded);
  });
  byId("surprise-menu").addEventListener("click", () => {
    const burger = suggestedBurger;
    if (!burger) return;
    if (menuSearch.value) clearSearch();
    history.replaceState(null, "", "#menu");
    updateNavigation();
    const row = menuItems.querySelector(`.menu-row[data-category="${burger.category}"][data-item="${burger.item}"]`);
    const item = row?.querySelector(".menu-item");
    markCategory(burger.category);
    spyLock = Date.now() + 400;
    if (row) window.scrollTo({ top: Math.max(0, window.scrollY + row.getBoundingClientRect().top - bandOffset()), behavior: "auto" });
    item?.focus({ preventScroll: true });
    item?.click();
  });
  // 3 boyutlu gör: kutu ürün penceresinin içinde, fotoğrafın yerinde açılır; Kapat aynı pencereye döner.
  const itemBoxStage = byId("item-box-stage");
  const itemBoxSlot = byId("item-box-slot");
  const itemBoxClose = byId("item-box-close");
  const itemBoxLayers = byId("item-box-layers");
  const itemBoxButton = byId("item-dialog-box");
  const surpriseScene = document.querySelector("#surpriz .surprise-visual");
  const scenePlaceholder = document.createElement("div");
  scenePlaceholder.className = "box-view-placeholder";
  scenePlaceholder.setAttribute("aria-hidden", "true");
  let itemPhotoWasHidden = true;

  function syncItemLayers() {
    itemBoxLayers.hidden = surpriseLayers.hidden;
    itemBoxLayers.textContent = surpriseLayers.querySelector("span")?.textContent || "Katmanları ayır";
    itemBoxLayers.setAttribute("aria-expanded", surpriseLayers.getAttribute("aria-expanded") || "false");
  }
  new MutationObserver(syncItemLayers).observe(surpriseLayers, { attributes: true, subtree: true, characterData: true, childList: true });

  function openItemBox(option) {
    if (!surpriseScene) return;
    revealBurger(option);
    if (itemBoxStage.hidden) {
      itemPhotoWasHidden = itemPhoto.hidden;
      surpriseScene.replaceWith(scenePlaceholder);
      itemBoxSlot.append(surpriseScene);
      itemBoxStage.hidden = false;
      itemPhoto.hidden = true;
      itemBoxButton.hidden = true;
    }
    itemDialog.classList.add("is-3d");
    itemDialog.scrollTop = 0;
    syncItemLayers();
    itemBoxClose.focus({ preventScroll: true });
  }

  function closeItemBox(focusBack) {
    if (itemBoxStage.hidden) return;
    scenePlaceholder.replaceWith(surpriseScene);
    itemBoxStage.hidden = true;
    itemDialog.classList.remove("is-3d");
    itemPhoto.hidden = itemPhotoWasHidden;
    itemBoxButton.hidden = !itemBoxOption;
    if (focusBack) itemBoxButton.focus({ preventScroll: true });
  }

  itemBoxButton.addEventListener("click", () => { if (itemBoxOption) openItemBox(itemBoxOption); });
  itemBoxClose.addEventListener("click", () => closeItemBox(true));
  itemBoxLayers.addEventListener("click", () => { surpriseLayers.click(); syncItemLayers(); });
  itemDialog.addEventListener("close", () => closeItemBox(false));

  function showSelection(kind, { celebrate = false } = {}) {
    const option = burgerOptions.find((burger) => burger.kind === kind);
    if (!option) return false;
    revealBurger(option, celebrate ? { celebrate: true } : undefined);
    location.hash = "surpriz";
    surpriseResult.focus({ preventScroll: true });
    byId("surpriz").scrollIntoView();
    return true;
  }

  function posterStamps(kind) {
    return window.VoodoPreview?.stamps(kind, activeLogo, originalLogo);
  }

  window.VoodoSelection = { options: burgerOptions, show: showSelection, poster: burgerPoster, stamps: posterStamps };

  function updateBoxStatus(message) {
    boxStatus.textContent = message;
    boxStatus.hidden = !message;
  }

  function mountSurpriseBox() {
    try {
      box = window.VoodoBox.mount(boxHost, { onActivate: recommendBurger, logo: activeLogo });
      if (box) {
        boxHost.parentElement.setAttribute("data-mounted", "");
        surpriseLayers.hidden = !box.setExploded;
        if (!surpriseResult.hidden) showInBox();
        updateBoxStatus("");
        return;
      }
    } catch {
      box = undefined;
      boxHost.replaceChildren();
    }
    updateBoxStatus("Kutu yüklenemedi. Yeniden denemek için bir burger seç.");
  }

  function requestSurpriseBox() {
    if (box) return;
    if (!surpriseResult.hidden) updateBoxStatus("Kutu yükleniyor…");
    if (window.VoodoBox?.mount) {
      mountSurpriseBox();
      return;
    }
    if (boxLoading || !boxSource) return;
    boxLoading = true;
    const script = document.createElement("script");
    script.src = boxSource;
    script.async = true;
    script.fetchPriority = "low";
    script.addEventListener("load", () => {
      boxLoading = false;
      mountSurpriseBox();
    }, { once: true });
    script.addEventListener("error", () => {
      boxLoading = false;
      script.remove();
      updateBoxStatus("Kutu yüklenemedi. Yeniden denemek için bir burger seç.");
    }, { once: true });
    document.head.append(script);
  }

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      requestSurpriseBox();
    }, { rootMargin: "220px" });
    observer.observe(boxHost);
  }

  // 3 boyutlu görünüm beklemesin: sayfa boşa çıkınca kutuyu arka planda hazırla (veri tasarrufu ve 2G hariç).
  const slowNetwork = Boolean(navigator.connection?.saveData) || /(^|-)2g$/.test(navigator.connection?.effectiveType || "");
  const whenIdle = (fn) => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 4000 }) : setTimeout(fn, 200));
  if (!slowNetwork) {
    const warm = () => setTimeout(() => whenIdle(requestSurpriseBox), 1200);
    if (document.readyState === "complete") warm();
    else window.addEventListener("load", warm, { once: true });
  }

  const galleryDialog = byId("gallery-dialog");
  const largePhoto = byId("gallery-large");
  const galleryPreviews = Array.from(document.querySelectorAll(".gallery-grid img"));
  const gallery = [
    ...galleryPreviews,
    { src: "assets/ig/kibrit.webp", alt: "Kibrit patatesli bir burgerin üst ekmeğini tutan siyah eldivenli el" },
    { src: "assets/ig/tavuk.webp", alt: "Voodo Burger’in mutfağından çıtır tavuklu burger" },
    { src: "assets/ig/izgara.webp", alt: "Voodo’nun mutfağından ızgara servisi" },
    { src: "assets/ig/makarna.webp", alt: "Voodo’nun mutfağından makarna servisi" },
    { src: "assets/ig/salata.webp", alt: "Voodo’nun mutfağından salata servisi" },
    { src: "assets/ig/atistirmalik.webp", alt: "Voodo’nun mutfağından atıştırmalık servisi" },
    { src: "assets/ig/sos.webp", alt: "Kırmızı fonda Voodo Burger çekimi" },
    { src: "assets/ig/hazirlik.webp", alt: "Voodo mutfağından hazırlık anı" }
  ];
  let galleryIndex = 0;

  function showPhoto(index) {
    galleryIndex = (index + gallery.length) % gallery.length;
    const photo = gallery[galleryIndex];
    largePhoto.src = photo.src;
    largePhoto.alt = photo.alt;
    byId("gallery-count").textContent = (galleryIndex + 1) + " / " + gallery.length;
  }

  galleryPreviews.forEach((photo, index) => {
    const preview = document.createElement("button");
    preview.type = "button";
    preview.setAttribute("aria-label", "Fotoğrafı büyüt: " + photo.alt);
    preview.setAttribute("aria-haspopup", "dialog");
    photo.replaceWith(preview);
    preview.append(photo);
    preview.addEventListener("click", () => {
      showPhoto(index);
      galleryDialog.showModal();
    });
  });
  byId("gallery-prev").addEventListener("click", () => showPhoto(galleryIndex - 1));
  byId("gallery-next").addEventListener("click", () => showPhoto(galleryIndex + 1));
  galleryDialog.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    showPhoto(galleryIndex + (event.key === "ArrowRight" ? 1 : -1));
  });
})();
