(function () {
  "use strict";

  const byId = (id) => document.getElementById(id);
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

  function restoreOriginalLogo() {
    if (activeLogo === originalLogo) return;
    activeLogo = originalLogo;
    for (const brand of brandElements) {
      brand.classList.remove("brand-alternate");
      brand.querySelector("img").src = originalLogo;
    }
    box?.setLogo?.(originalLogo);
  }

  if (activeLogo !== originalLogo) {
    for (const brand of brandElements) {
      const image = brand.querySelector("img");
      brand.classList.add("brand-alternate");
      image.addEventListener("error", restoreOriginalLogo, { once: true });
      image.src = activeLogo;
    }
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

  function showBurger(index) {
    burgerIndex = (index + burgers.length) % burgers.length;
    const burger = burgers[burgerIndex];
    byId("hero-heading").dataset.kind = burger.kind;
    art.dataset.kind = burger.kind;
    heroName.textContent = burger.title;
    byId("hero-description").textContent = burger.description;
    byId("hero-note").textContent = burger.note;
    heroImage.src = burger.photo;
    heroImage.alt = burger.alt;
    byId("hero-current").textContent = String(burgerIndex + 1).padStart(2, "0");
    byId("hero-progress").style.transform = "scaleX(" + (burgerIndex + 1) / burgers.length + ")";
    byId("hero-status").textContent = burger.name + ", " + (burgerIndex + 1) + " / " + burgers.length;
    if (reduceMotion.matches || !heroImage.animate) return;
    heroAnimation?.cancel();
    heroAnimation = heroImage.animate(
      [{ opacity: .43, scale: .93 }, { opacity: 1, scale: 1 }],
      { duration: 480, easing: "cubic-bezier(.2,.8,.24,1)" }
    );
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
  const menuPanel = byId("menu-panel");
  const menuItems = byId("menu-items");
  const feature = byId("menu-feature");
  const caption = byId("menu-feature-caption");
  const menuInstagram = byId("menu-instagram");
  const itemDialog = byId("item-dialog");
  const tabs = [];
  let itemBoxOption;
  const currency = new Intl.NumberFormat("tr-TR");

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

  function openItem(category, dish) {
    byId("item-dialog-title").textContent = dish.name;
    byId("item-dialog-category").textContent = category.label;
    byId("item-dialog-description").textContent = dish.details;
    byId("item-dialog-description").hidden = !dish.details;
    byId("item-dialog-prices").replaceChildren(...priceEntries(dish.prices));
    byId("item-dialog-source").hidden = !category.showSource;
    byId("item-dialog-phone").hidden = !category.showSource;
    byId("item-dialog-order").hidden = Boolean(category.showSource);
    itemBoxOption = optionByDish.get(dish);
    byId("item-dialog-box").hidden = !itemBoxOption;
    byId("item-dialog-sides").hidden = !itemBoxOption;
    itemDialog.showModal();
  }

  function showCategory(index, focusTab = false) {
    const category = menu[index];
    if (!category) return;

    tabs.forEach((tab, i) => {
      tab.setAttribute("aria-selected", String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
    });
    menuPanel.setAttribute("aria-labelledby", tabs[index].id);
    feature.src = category.photo;
    feature.alt = category.alt;
    caption.textContent = category.caption;
    menuInstagram.hidden = !category.instagram;
    if (category.instagram) {
      menuInstagram.href = category.instagram;
      menuInstagram.setAttribute("aria-label", category.label + " fotoğraflarını Instagram’da gör");
    } else {
      menuInstagram.removeAttribute("href");
    }

    const entries = category.items.map((dish) => {
      const button = document.createElement("button");
      const name = document.createElement("span");
      const description = document.createElement("span");
      const prices = document.createElement("span");
      button.type = "button";
      button.className = "menu-item";
      button.setAttribute("aria-haspopup", "dialog");
      name.className = "menu-item-name";
      name.textContent = dish.name;
      description.className = "menu-item-description";
      description.textContent = dish.description;
      prices.className = "menu-item-prices";
      prices.append(...priceEntries(dish.prices));
      button.append(name);
      if (dish.description) button.append(description);
      button.append(prices, graphic("i-external"));
      button.addEventListener("click", () => openItem(category, dish));
      return button;
    });
    menuItems.replaceChildren(...entries);
    if (focusTab) tabs[index].focus();
  }

  menu.forEach((category, index) => {
    const tab = document.createElement("button");
    tab.id = "menu-tab-" + index;
    tab.type = "button";
    tab.className = "menu-tab";
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", "menu-panel");
    tab.textContent = category.label;
    tab.addEventListener("click", () => showCategory(index));
    tabs.push(tab);
    tabList.append(tab);
  });
  showCategory(0);

  tabList.addEventListener("keydown", (event) => {
    const index = tabs.indexOf(event.target);
    if (index < 0) return;
    let next;
    switch (event.key) {
      case "ArrowLeft": next = (index + tabs.length - 1) % tabs.length; break;
      case "ArrowRight": next = (index + 1) % tabs.length; break;
      case "Home": next = 0; break;
      case "End": next = tabs.length - 1; break;
      default: return;
    }
    event.preventDefault();
    showCategory(next, true);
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
  let withSuggestionEffect = false;

  function recommendBurger() {
    const options = burgerOptions.filter((option) => option !== suggestedBurger);
    const choice = options[Math.floor(Math.random() * options.length)];
    if (choice) revealBurger(choice, true);
  }

  function revealBurger(option, suggestion = false) {
    suggestedBurger = option;
    withSuggestionEffect = suggestion;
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
    if (withSuggestionEffect) box.reveal(suggestedBurger.kind, { suggestion: true });
    else box.reveal(suggestedBurger.kind);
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
    showCategory(burger.category);
    location.hash = "menu";
    const item = menuItems.children[burger.item];
    item?.focus({ preventScroll: true });
    byId("menu").scrollIntoView();
    item?.click();
  });
  byId("item-dialog-box").addEventListener("click", () => {
    if (!itemBoxOption) return;
    itemDialog.close();
    revealBurger(itemBoxOption);
    location.hash = "surpriz";
    surpriseResult.focus({ preventScroll: true });
    byId("surpriz").scrollIntoView();
  });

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
