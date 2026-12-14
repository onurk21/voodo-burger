(function () {
  "use strict";

  const menu = window.VoodoMenu || [];
  const byId = (id) => document.getElementById(id);
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const currency = new Intl.NumberFormat("tr-TR");
  const money = (value) => currency.format(value) + " TL";
  const favoritesKey = "voodo-favorites";
  const listKey = "voodo-liste";

  const entries = menu.flatMap((category, categoryIndex) => category.items.map((dish, itemIndex) => ({
    key: category.label + "|" + dish.name, category, categoryIndex, itemIndex, dish
  })));
  const entryByKey = new Map(entries.map((entry) => [entry.key, entry]));

  function load(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  }

  const favorites = new Set((load(favoritesKey) || []).filter((key) => entryByKey.has(key)));
  let list = (load(listKey) || []).filter((line) => entryByKey.has(line.key)
    && entryByKey.get(line.key).dish.prices[line.option] && line.qty > 0);

  function graphic(name) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    svg.setAttribute("class", "icon");
    svg.setAttribute("aria-hidden", "true");
    use.setAttribute("href", "#" + name);
    svg.append(use);
    return svg;
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function badges(dish) {
    const out = [];
    if (dish.popular) out.push(element("span", "mp-badge mp-badge-popular", "Çok bakılan"));
    if (dish.spicy) out.push(element("span", "mp-badge mp-badge-spicy", "Acı"));
    return out;
  }

  function priceText(price) {
    return (price.amount ? price.amount + " · " : "") + money(price.value);
  }

  // ---- Arama ----
  const searchable = (text) => text.toLocaleLowerCase("tr").replace(/ı/g, "i")
    .normalize("NFD").replace(/[̀-ͯ]/g, "");
  const aliases = [
    [/cola|pepsi/, "kola"], [/fanta/, "gazoz portakal"], [/fuse tea/, "soguk cay ice tea"],
    [/burger/, "hamburger"], [/patates/, "cips"], [/makarna|penne/, "makarna penne"]
  ];
  const withAliases = (text) => aliases.reduce((all, [pattern, extra]) => pattern.test(text) ? all + " " + extra : all, text);

  // ---- Liste ----
  const tiles = byId("mp-tiles");
  const chips = byId("mp-chips");
  const band = byId("mp-band");
  const listHost = byId("mp-list");
  const search = byId("mp-search");
  const searchClear = byId("mp-search-clear");
  const status = byId("mp-status");
  const empty = byId("mp-empty");
  const filterButtons = [...document.querySelectorAll(".mp-filter")];
  const groups = [];
  const chipButtons = [];
  const rows = [];

  function quickAdd(entry, button) {
    if (entry.dish.prices.length > 1) {
      openItem(entry);
      return;
    }
    addToList(entry.key, 0, 1);
    if (!reduceMotion.matches && button.animate) {
      button.animate([{ transform: "scale(1)" }, { transform: "scale(1.25)" }, { transform: "scale(1)" }], { duration: 260 });
    }
  }

  function favoriteButton(entry) {
    const button = element("button", "mp-fav");
    button.type = "button";
    button.dataset.favorite = entry.key;
    button.append(graphic("i-heart"));
    syncFavorite(button);
    button.addEventListener("click", () => toggleFavorite(entry.key));
    return button;
  }

  function syncFavorite(button) {
    const entry = entryByKey.get(button.dataset.favorite);
    const saved = favorites.has(entry.key);
    button.setAttribute("aria-pressed", String(saved));
    const label = button.querySelector("span");
    if (label) label.textContent = saved ? "Favorilerimde" : "Favorilerime ekle";
    else button.setAttribute("aria-label", entry.dish.name + " favorisi");
  }

  function toggleFavorite(key) {
    if (favorites.has(key)) favorites.delete(key);
    else favorites.add(key);
    save(favoritesKey, [...favorites]);
    document.querySelectorAll("[data-favorite]").forEach(syncFavorite);
    if (activeFilters.has("favorite")) applyFilters();
  }

  function row(entry) {
    const { dish } = entry;
    const item = element("article", "mp-row");
    item.dataset.key = entry.key;
    const open = element("button", "mp-row-open");
    open.type = "button";
    open.setAttribute("aria-haspopup", "dialog");
    const media = element("span", "mp-media");
    media.setAttribute("aria-hidden", "true");
    if (dish.image) {
      const image = element("img");
      image.src = dish.image;
      image.alt = "";
      image.width = 480;
      image.height = 360;
      image.loading = "lazy";
      image.decoding = "async";
      media.append(image);
    } else {
      media.classList.add("mp-media-empty");
      media.textContent = dish.name.replace(/^(Steak|Chicken)\s+/, "").charAt(0);
    }
    const body = element("span", "mp-row-body");
    const name = element("span", "mp-row-name", dish.name);
    body.append(name);
    const tags = badges(dish);
    if (tags.length) {
      const tagRow = element("span", "mp-badges");
      tagRow.append(...tags);
      body.append(tagRow);
    }
    if (dish.description) body.append(element("span", "mp-row-desc", dish.description));
    const prices = element("span", "mp-row-prices");
    dish.prices.forEach((price) => {
      const line = element("span", "mp-price");
      if (price.amount) line.append(element("span", "mp-price-amount", price.amount));
      line.append(element("strong", "mp-price-value", money(price.value)));
      prices.append(line);
    });
    body.append(prices);
    open.append(media, body);
    open.addEventListener("click", () => openItem(entry));
    const side = element("span", "mp-row-side");
    const add = element("button", "mp-add-quick");
    add.type = "button";
    add.setAttribute("aria-label", dish.name + " listeme ekle");
    add.append(graphic("i-plus"));
    add.addEventListener("click", () => quickAdd(entry, add));
    side.append(favoriteButton(entry), add);
    item.append(open, side);
    rows.push({ item, entry, text: withAliases(searchable([dish.name, dish.description, dish.details, entry.category.label].join(" "))) });
    return item;
  }

  menu.forEach((category, index) => {
    const id = "kategori-" + (index + 1);
    const section = element("section", "mp-group");
    section.id = id;
    const head = element("header", "mp-group-head");
    const title = element("h2", "", category.label);
    title.id = id + "-baslik";
    section.setAttribute("aria-labelledby", title.id);
    head.append(title, element("span", "mp-group-count", category.items.length + " ürün"));
    const listNode = element("div", "mp-group-list");
    listNode.append(...entries.filter((entry) => entry.categoryIndex === index).map(row));
    section.append(head, listNode);
    groups.push(section);

    const chip = element("button", "mp-chip", category.label);
    chip.type = "button";
    chip.setAttribute("aria-controls", id);
    chip.addEventListener("click", () => goTo(index));
    chipButtons.push(chip);

    const tile = element("button", "mp-tile");
    tile.type = "button";
    tile.setAttribute("aria-controls", id);
    const image = element("img");
    image.src = category.tile || category.photo;
    image.alt = "";
    image.width = 480;
    image.height = 360;
    image.decoding = "async";
    if (index > 3) image.loading = "lazy";
    tile.append(image, element("span", "", category.label));
    tile.addEventListener("click", () => goTo(index));
    tiles.append(tile);
  });
  chips.append(...chipButtons);
  listHost.append(...groups);

  // ---- Kategori gezinmesi ----
  let active = -1;
  let spyLock = 0;
  let spyFrame = 0;
  const bandOffset = () => band.getBoundingClientRect().height + 8;

  function mark(index) {
    if (index === active) return;
    active = index;
    chipButtons.forEach((chip, i) => {
      if (i === index) chip.setAttribute("aria-current", "true");
      else chip.removeAttribute("aria-current");
    });
    const chip = chipButtons[index];
    if (chip) {
      const left = chip.offsetLeft - (chips.clientWidth - chip.offsetWidth) / 2;
      chips.scrollTo({ left: Math.max(0, left), behavior: reduceMotion.matches ? "auto" : "smooth" });
    }
  }

  function goTo(index, smooth = !reduceMotion.matches) {
    if (search.value || activeFilters.size) resetFilters();
    const group = groups[index];
    if (!group) return;
    mark(index);
    spyLock = Date.now() + 900;
    const top = window.scrollY + group.getBoundingClientRect().top - bandOffset();
    window.scrollTo({ top: Math.max(0, top), behavior: smooth ? "smooth" : "auto" });
    history.replaceState(null, "", "#" + group.id);
  }

  function spy() {
    spyFrame = 0;
    if (Date.now() < spyLock) return;
    const line = bandOffset() + Math.min(160, window.innerHeight * .22);
    let current = 0;
    groups.forEach((group, i) => {
      if (!group.hidden && group.getBoundingClientRect().top <= line) current = i;
    });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      groups.forEach((group, i) => {
        if (!group.hidden && group.getBoundingClientRect().top < window.innerHeight * .6) current = i;
      });
    }
    mark(current);
  }
  window.addEventListener("scroll", () => { if (!spyFrame) spyFrame = requestAnimationFrame(spy); }, { passive: true });

  // ---- Süzgeçler ----
  const activeFilters = new Set();

  function applyFilters() {
    const query = searchable(search.value.trim());
    const words = query ? query.split(/\s+/) : [];
    let shown = 0;
    for (const { item, entry, text } of rows) {
      const visible = words.every((word) => text.includes(word))
        && (!activeFilters.has("popular") || entry.dish.popular)
        && (!activeFilters.has("spicy") || entry.dish.spicy)
        && (!activeFilters.has("favorite") || favorites.has(entry.key));
      item.hidden = !visible;
      if (visible) shown += 1;
    }
    groups.forEach((group) => { group.hidden = !group.querySelector(".mp-row:not([hidden])"); });
    const filtering = Boolean(words.length || activeFilters.size);
    listHost.toggleAttribute("data-filtering", filtering);
    searchClear.hidden = !search.value;
    empty.hidden = shown > 0;
    status.textContent = filtering ? shown + " ürün gösteriliyor" : "";
    filterButtons.forEach((button) => button.setAttribute("aria-pressed", String(activeFilters.has(button.dataset.filter))));
  }

  function resetFilters() {
    search.value = "";
    activeFilters.clear();
    applyFilters();
  }

  filterButtons.forEach((button) => button.addEventListener("click", () => {
    const name = button.dataset.filter;
    if (activeFilters.has(name)) activeFilters.delete(name);
    else activeFilters.add(name);
    applyFilters();
    const top = window.scrollY + listHost.getBoundingClientRect().top - bandOffset();
    if (top < window.scrollY) window.scrollTo({ top: Math.max(0, top) });
  }));
  search.addEventListener("input", applyFilters);
  search.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && search.value) { event.preventDefault(); search.value = ""; applyFilters(); }
    if (event.key === "Enter") search.blur();
  });
  searchClear.addEventListener("click", () => { search.value = ""; applyFilters(); search.focus(); });
  byId("mp-reset").addEventListener("click", resetFilters);

  // ---- Ürün penceresi ----
  const itemDialog = byId("mp-item");
  const photo = byId("mp-item-photo");
  const options = byId("mp-item-options");
  const optionList = byId("mp-item-option-list");
  const qtyOutput = byId("mp-qty");
  const itemFav = byId("mp-item-fav");
  let current;
  let option = 0;
  let qty = 1;

  function updateSum() {
    qtyOutput.textContent = qty;
    byId("mp-qty-minus").disabled = qty <= 1;
    byId("mp-item-sum").textContent = money(current.dish.prices[option].value * qty);
  }

  function openItem(entry) {
    current = entry;
    option = 0;
    qty = 1;
    const { dish, category } = entry;
    photo.hidden = !dish.image;
    if (dish.image) { photo.src = dish.image; photo.alt = dish.name; }
    else { photo.removeAttribute("src"); photo.alt = ""; }
    byId("mp-item-category").textContent = category.label;
    byId("mp-item-title").textContent = dish.name;
    byId("mp-item-badges").replaceChildren(...badges(dish));
    byId("mp-item-badges").hidden = !dish.popular && !dish.spicy;
    byId("mp-item-details").textContent = dish.details || dish.description || "";
    byId("mp-item-details").hidden = !(dish.details || dish.description);
    byId("mp-item-note").hidden = !category.showSource;
    byId("mp-item-credit").textContent = dish.credit || "";
    byId("mp-item-credit").hidden = !dish.credit;
    options.hidden = dish.prices.length < 2 && !dish.prices[0].amount;
    optionList.replaceChildren(...dish.prices.map((price, i) => {
      const label = element("label", "mp-option");
      const input = element("input");
      input.type = "radio";
      input.name = "mp-option";
      input.checked = i === 0;
      input.addEventListener("change", () => { option = i; updateSum(); });
      label.append(input, element("span", "", price.amount || "Porsiyon"), element("strong", "", money(price.value)));
      return label;
    }));
    options.querySelector("legend").textContent = dish.prices.length > 1 ? "Porsiyon seç" : "Porsiyon";
    byId("mp-item-box").hidden = entry.categoryIndex > 2;
    if (entry.categoryIndex <= 2) warmBox();
    itemFav.dataset.favorite = entry.key;
    syncFavorite(itemFav);
    updateSum();
    itemDialog.showModal();
  }

  byId("mp-qty-minus").addEventListener("click", () => { qty = Math.max(1, qty - 1); updateSum(); });
  byId("mp-qty-plus").addEventListener("click", () => { qty = Math.min(20, qty + 1); updateSum(); });
  byId("mp-item-add").addEventListener("click", () => {
    addToList(current.key, option, qty);
    itemDialog.close();
  });
  itemFav.addEventListener("click", () => toggleFavorite(itemFav.dataset.favorite));

  // ---- Listem ----
  const cartBar = byId("mp-cart-bar");
  const cartDialog = byId("mp-cart");
  const cartList = byId("mp-cart-list");
  const cartStatus = byId("mp-cart-status");

  const lineTotal = (line) => entryByKey.get(line.key).dish.prices[line.option].value * line.qty;
  const total = () => list.reduce((sum, line) => sum + lineTotal(line), 0);
  const count = () => list.reduce((sum, line) => sum + line.qty, 0);
  const lineName = (line) => {
    const { dish } = entryByKey.get(line.key);
    const amount = dish.prices.length > 1 ? dish.prices[line.option].amount : "";
    return dish.name + (amount ? " (" + amount + ")" : "");
  };

  function addToList(key, optionIndex, amount) {
    const line = list.find((item) => item.key === key && item.option === optionIndex);
    if (line) line.qty = Math.min(20, line.qty + amount);
    else list.push({ key, option: optionIndex, qty: amount });
    status.textContent = lineName({ key, option: optionIndex }) + " listene eklendi";
    renderList();
    if (!reduceMotion.matches && cartBar.animate) {
      cartBar.animate([{ transform: "translateY(0)" }, { transform: "translateY(-6px)" }, { transform: "translateY(0)" }], { duration: 280 });
    }
  }

  function renderList() {
    list = list.filter((line) => line.qty > 0);
    save(listKey, list);
    cartBar.hidden = list.length === 0;
    document.body.toggleAttribute("data-cart", list.length > 0);
    byId("mp-cart-count").textContent = count();
    byId("mp-cart-total").textContent = money(total());
    byId("mp-cart-sum").textContent = money(total());
    cartList.replaceChildren(...list.map((line) => {
      const item = element("li", "mp-cart-line");
      const name = element("span", "mp-cart-name", lineName(line));
      const stepper = element("div", "mp-stepper mp-stepper-small");
      stepper.setAttribute("role", "group");
      stepper.setAttribute("aria-label", lineName(line) + " adedi");
      const minus = element("button");
      minus.type = "button";
      minus.setAttribute("aria-label", "Bir azalt");
      minus.append(graphic(line.qty === 1 ? "i-close" : "i-minus"));
      minus.addEventListener("click", () => { line.qty -= 1; renderList(); focusLine(line); });
      const plus = element("button");
      plus.type = "button";
      plus.setAttribute("aria-label", "Bir artır");
      plus.append(graphic("i-plus"));
      plus.addEventListener("click", () => { line.qty = Math.min(20, line.qty + 1); renderList(); focusLine(line); });
      stepper.append(minus, element("output", "", String(line.qty)), plus);
      item.dataset.key = line.key + "#" + line.option;
      item.append(name, stepper, element("strong", "mp-cart-price", money(lineTotal(line))));
      return item;
    }));
    if (!list.length && cartDialog.open) cartDialog.close();
  }

  function focusLine(line) {
    const node = cartList.querySelector(`[data-key="${CSS.escape(line.key + "#" + line.option)}"] button:last-child`);
    (node || byId("mp-cart-title")).focus?.();
  }

  function listText() {
    return "Voodo Burger siparişim:\n" + list.map((line) => line.qty + " × " + lineName(line) + " — " + money(lineTotal(line))).join("\n")
      + "\nToplam: " + money(total());
  }

  byId("mp-cart-open").addEventListener("click", () => { renderList(); cartDialog.showModal(); });
  byId("mp-cart-clear").addEventListener("click", () => {
    if (!confirm("Listendeki tüm ürünler silinsin mi?")) return;
    list = [];
    renderList();
  });
  byId("mp-cart-share").addEventListener("click", async () => {
    const text = listText();
    try {
      if (navigator.share) { await navigator.share({ text }); return; }
      await navigator.clipboard.writeText(text);
      cartStatus.textContent = "Liste panoya kopyalandı";
    } catch (error) {
      if (error?.name !== "AbortError") cartStatus.textContent = "Paylaşılamadı";
    }
  });
  byId("mp-cart-show").addEventListener("click", () => {
    byId("mp-waiter-list").replaceChildren(...list.map((line) => {
      const item = element("li");
      item.append(element("b", "", line.qty + " ×"), document.createTextNode(" " + lineName(line)));
      return item;
    }));
    byId("mp-waiter-sum").textContent = money(total());
    cartDialog.close();
    byId("mp-waiter").showModal();
  });

  // ---- 3B kutu: ana sayfadaki kutu betiği yalnız istenince yüklenir ----
  const boxStage = byId("mp-item-box-stage");
  const boxClose = byId("mp-box-close");
  const boxHost = byId("mp-box-host");
  const boxScene = byId("mp-box-scene");
  const boxStatus = byId("mp-box-status");
  const boxLayers = byId("mp-box-layers");
  const boxButton = byId("mp-item-box");
  const boxSource = document.querySelector("script[data-box-src]")?.dataset.boxSrc;
  const featuredKinds = { "0-0": "voodo", "0-1": "mexico", "1-0": "chicken" };
  let box;
  let boxLoad;

  function boxKind(entry) {
    if (entry.categoryIndex > 2) return "";
    return featuredKinds[entry.categoryIndex + "-" + entry.itemIndex] || "b" + entry.categoryIndex + "-" + entry.itemIndex;
  }

  function loadBox() {
    if (window.VoodoBox?.mount) return Promise.resolve();
    if (!boxLoad) {
      boxLoad = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = boxSource;
        script.async = true;
        script.addEventListener("load", resolve, { once: true });
        script.addEventListener("error", () => { script.remove(); boxLoad = undefined; reject(new Error("box")); }, { once: true });
        document.head.append(script);
      });
    }
    return boxLoad;
  }

  function setLayers(exploded) {
    boxLayers.setAttribute("aria-expanded", String(exploded));
    boxLayers.textContent = exploded ? "Birleştir" : "Katmanları ayır";
  }

  async function openBox(entry) {
    const kind = boxKind(entry);
    if (!kind) return;
    // Kutu ürün penceresinin içinde, fotoğrafın yerinde açılır.
    setLayers(false);
    photo.hidden = true;
    boxStage.hidden = false;
    boxButton.hidden = true;
    itemDialog.classList.add("is-3d");
    itemDialog.scrollTop = 0;
    boxClose.focus({ preventScroll: true });
    boxStatus.textContent = box ? "" : "Kutu yükleniyor…";
    try {
      await loadBox();
      if (!box) {
        box = window.VoodoBox.mount(boxHost, { logo: "assets/ig/logo.jpg", onActivate() {} });
        if (!box) throw new Error("mount");
        boxScene.setAttribute("data-mounted", "");
      }
      boxLayers.hidden = !box.setExploded;
      if (current !== entry || boxStage.hidden) return;
      box.reset?.();
      box.reveal(kind);
      boxStatus.textContent = "Sürükleyerek döndür";
    } catch {
      boxStatus.textContent = "Kutu yüklenemedi. İnternet bağlantını kontrol edip yeniden dene.";
    }
  }

  boxButton.addEventListener("click", () => { if (current) openBox(current); });
  boxLayers.addEventListener("click", () => {
    if (!box?.setExploded) return;
    const exploded = boxLayers.getAttribute("aria-expanded") !== "true";
    box.setExploded(exploded);
    setLayers(exploded);
  });
  function closeBox(focusBack) {
    if (boxStage.hidden) return;
    boxStage.hidden = true;
    itemDialog.classList.remove("is-3d");
    photo.hidden = !current?.dish.image;
    boxButton.hidden = !current || current.categoryIndex > 2;
    if (box?.setExploded && boxLayers.getAttribute("aria-expanded") === "true") box.setExploded(false);
    if (focusBack) boxButton.focus({ preventScroll: true });
  }
  boxClose.addEventListener("click", () => closeBox(true));
  itemDialog.addEventListener("close", () => closeBox(false));

  // ---- Pencere kapatma ----
  document.querySelectorAll("dialog").forEach((dialog) => {
    dialog.addEventListener("click", (event) => {
      if (event.target.closest("[data-close]")) { dialog.close(); return; }
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
  });

  // 3 boyutlu görünüm beklemesin: kutuyu boşta önceden yükle ve hazırla (veri tasarrufu ve 2G hariç).
  function warmBox() {
    loadBox().then(() => {
      if (box) return;
      box = window.VoodoBox.mount(boxHost, { logo: "assets/ig/logo.jpg", onActivate() {} });
      if (box) boxScene.setAttribute("data-mounted", "");
    }).catch(() => {});
  }
  const slowNetwork = Boolean(navigator.connection?.saveData) || /(^|-)2g$/.test(navigator.connection?.effectiveType || "");
  if (!slowNetwork) {
    const warm = () => setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(warmBox, { timeout: 4000 }) : warmBox()), 1500);
    if (document.readyState === "complete") warm();
    else window.addEventListener("load", warm, { once: true });
  }

  renderList();
  applyFilters();
  spy();
  const start = groups.findIndex((group) => "#" + group.id === location.hash);
  if (start >= 0) requestAnimationFrame(() => goTo(start, false));
})();
