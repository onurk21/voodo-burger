(function () {
  'use strict';

  const battleImages = {
    voodo: 'assets/box/stills/voodo.webp', mexico: 'assets/box/stills/mexico.webp', chicken: 'assets/box/stills/chicken.webp',
    'b0-2': 'assets/box/stills/b0-2.webp', 'b0-3': 'assets/box/stills/b0-3.webp', 'b0-4': 'assets/box/stills/b0-4.webp',
    'b0-5': 'assets/box/stills/b0-5.webp', 'b0-6': 'assets/box/stills/b0-6.webp', 'b0-7': 'assets/box/stills/b0-7.webp',
    'b0-8': 'assets/box/stills/b0-8.webp', 'b0-9': 'assets/box/stills/b0-9.webp', 'b0-10': 'assets/box/stills/b0-10.webp',
    'b0-11': 'assets/box/stills/b0-11.webp', 'b1-1': 'assets/box/stills/b1-1.webp', 'b1-2': 'assets/box/stills/b1-2.webp',
    'b1-3': 'assets/box/stills/b1-3.webp', 'b1-4': 'assets/box/stills/b1-4.webp', 'b1-5': 'assets/box/stills/b1-5.webp',
    'b1-6': 'assets/box/stills/b1-6.webp', 'b1-7': 'assets/box/stills/b1-7.webp', 'b2-0': 'assets/box/stills/b2-0.webp',
    'b2-1': 'assets/box/stills/b2-1.webp', 'b2-2': 'assets/box/stills/b2-2.webp', 'b2-3': 'assets/box/stills/b2-3.webp'
  };

  const stories = [
    { title: 'Izgaradan', photo: 'assets/ig/izgara.webp', spot: '50% 55%', alt: 'Izgarada kızarmış köfte, burgerin üzerine yerleştiriliyor.', copy: 'Bizim mutfakta en sevdiğimiz ses ızgaradan geliyor.' },
    { title: 'Kibrit patates', photo: 'assets/ig/kibrit.webp', spot: '50% 57%', alt: 'Üst ekmeği kaldırılmış burgerde ince kızarmış patatesler.', copy: 'Kibrit patatesi sevenler burada mı?' },
    { title: 'Sos sırası', photo: 'assets/ig/sos.webp', spot: '71% 50%', alt: 'Kırmızı fonda burgerin yanında bir şişeden sos dökülüyor.', copy: 'Sosu içine mi, yanına mı?' },
    { title: 'Çıtır tavuk', photo: 'assets/ig/tavuk.webp', spot: '50% 65%', alt: 'Susamlı ekmekte çıtır tavuk burger ve arkasında patates.', copy: 'Bugün biz çıtır tavuktan yanayız.' },
    { title: 'Tarsus’ta Voodo', photo: 'assets/ig/tarsus.jpg', spot: '50% 48%', alt: 'Voodo Burger’in Tarsus’taki tabelası ve dışarıdaki masaları.', copy: 'Kırklarsırtı’nda soframız hazır.' }
  ];

  const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';
  const closeMark = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
  const bolt = '<svg class="vx-bolt" viewBox="0 0 48 56" aria-hidden="true"><path d="M27 2 5 31h15l-4 23 27-31H27z" stroke-linejoin="round"/></svg>';
  const pauseMark = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5v14m6-14v14"/></svg>';
  const playMark = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 11 7-11 7Z"/></svg>';
  const currency = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 });

  function element(tag, classes, value) {
    const node = document.createElement(tag);
    if (classes) node.className = classes;
    if (value) node.textContent = value;
    return node;
  }

  function photo(src, alt, eager = false) {
    const image = element('img');
    image.alt = alt;
    image.decoding = 'async';
    if (!eager) image.loading = 'lazy';
    if (src) image.src = src;
    return image;
  }

  function priceText(dish) {
    const amounts = [...new Set((dish.prices || []).map(({ value }) => value).filter(Number.isFinite))].sort((a, b) => a - b);
    if (!amounts.length) return 'Fiyat için menüye bak';
    const first = currency.format(amounts[0]);
    return amounts.length === 1 ? `${first} TL` : `${first}–${currency.format(amounts.at(-1))} TL`;
  }

  function posterFor(kind) {
    const asset = battleImages[kind];
    return window.VoodoSelection?.poster?.(asset) ?? asset;
  }

  function burgerArt(kind, alt) {
    const image = photo(posterFor(kind), alt, true);
    image.width = 720;
    image.height = 576;
    const art = element('span', 'vx-burger-art');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 720 576');
    svg.setAttribute('aria-hidden', 'true');
    const brand = document.querySelector('.brand-logo');
    const logo = brand?.currentSrc || brand?.src || 'assets/ig/logo.jpg';
    // The static box art leaves these three positions clear for its active logo.
    const plate = [[548, 188, 77, 78, 4], [141, 430, 38, 63, -29], [448, 482, 60, 57, 18]];
    for (const [x, y, width, height, tilt] of plate) {
      const stamp = document.createElementNS(svg.namespaceURI, 'foreignObject');
      stamp.setAttribute('x', x - width / 2);
      stamp.setAttribute('y', y - height / 2);
      stamp.setAttribute('width', width);
      stamp.setAttribute('height', height);
      stamp.setAttribute('transform', `rotate(${tilt} ${x} ${y})`);
      stamp.append(photo(logo, '', true));
      svg.append(stamp);
    }
    art.append(image, svg);
    return art;
  }

  function shuffle(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const pick = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[pick]] = [copy[pick], copy[i]];
    }
    return copy;
  }

  function mountBattle(entry) {
    const invitation = element('button', 'vx-battle-entry');
    invitation.type = 'button';
    invitation.setAttribute('aria-haspopup', 'dialog');
    invitation.setAttribute('aria-label', 'Burger Kapışması');
    invitation.innerHTML = `<span class="vx-entry-seal" aria-hidden="true">${bolt}</span>
      <span><strong>Burger Kapışması</strong><small>İki burger, bir seçim.</small></span><span class="vx-entry-arrow">${arrow}</span>`;
    const feedback = element('p', 'vx-battle-feedback');
    feedback.setAttribute('role', 'status');
    feedback.hidden = true;
    entry.replaceChildren(invitation, feedback);

    const dialog = element('dialog', 'vx-battle-dialog');
    dialog.id = 'vx-battle';
    dialog.setAttribute('aria-labelledby', 'vx-battle-title');
    invitation.setAttribute('aria-controls', dialog.id);
    dialog.innerHTML = `<div class="vx-battle-header">
      <div><h2 id="vx-battle-title">Burger Kapışması</h2><p data-battle-tip>Her turda bir favori seç.</p></div>
      <button type="button" class="vx-round-button vx-close" aria-label="Kapışmayı kapat">${closeMark}</button>
    </div><div class="vx-battle-score"><p tabindex="-1" data-battle-round></p><div aria-hidden="true" data-battle-meter></div></div>
    <div class="vx-battle-stage" data-battle-stage></div><p class="vx-battle-feedback" data-battle-status role="status" hidden></p>`;
    document.body.append(dialog);

    const stage = dialog.querySelector('[data-battle-stage]');
    const roundText = dialog.querySelector('[data-battle-round]');
    const meter = dialog.querySelector('[data-battle-meter]');
    const tip = dialog.querySelector('[data-battle-tip]');
    const status = dialog.querySelector('[data-battle-status]');
    const close = dialog.querySelector('.vx-close');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const grillPhotos = {
      beef: 'assets/grill/ocak.webp',
      chicken: 'assets/grill/ekmek.webp',
      steak: 'assets/grill/antrikot.webp'
    };
    const grillSource = document.querySelector('script[data-grill-src]')?.dataset.grillSrc;
    let deck = [];
    let game;
    let lockedUntil = 0;
    let pendingWinner;
    let grillScript;
    const grillPreparations = new Map();
    let preparedGrill;
    let preparedPhoto;
    let preparationVersion = 0;
    let grillRun;
    let grillWait;

    function prepareGrill(src) {
      if (reduced.matches || preparedPhoto === src || grillPreparations.has(src)) return;
      const version = ++preparationVersion;
      preparedGrill = preparedPhoto = undefined;
      const imagePreload = document.createElement('link');
      imagePreload.rel = 'preload';
      imagePreload.as = 'image';
      imagePreload.href = src;
      document.head.append(imagePreload);
      grillScript ??= window.VoodoGrill ? Promise.resolve(window.VoodoGrill) : new Promise((resolve) => {
        if (!grillSource) return resolve(null);
        const script = document.createElement('script');
        script.src = grillSource;
        script.async = true;
        script.fetchPriority = 'low';
        script.addEventListener('load', () => resolve(window.VoodoGrill), { once: true });
        script.addEventListener('error', () => resolve(null), { once: true });
        document.head.append(script);
      });
      const preparation = grillScript.then(async (grill) => {
        if (grill && version === preparationVersion && !reduced.matches
          && await grill.preload(src) && version === preparationVersion) {
          preparedGrill = grill;
          preparedPhoto = src;
        }
      }).catch(() => {}).finally(() => {
        imagePreload.remove();
        grillPreparations.delete(src);
      });
      grillPreparations.set(src, preparation);
    }

    function options() {
      const choices = window.VoodoSelection?.options || [];
      return new Map(choices.filter((option) => Object.hasOwn(battleImages, option.kind) && option.dish?.name)
        .map((option) => [option.kind, option]));
    }

    function productCopy(option) {
      const details = element('span', 'vx-fighter-copy');
      details.append(element('strong', 'vx-fighter-name', option.dish.name),
        element('span', 'vx-fighter-details', option.dish.description), element('span', 'vx-fighter-price', priceText(option.dish)));
      return details;
    }

    function fighter(option) {
      const card = element('button', 'vx-fighter');
      card.type = 'button';
      card.setAttribute('aria-label', `${option.dish.name} seç. ${priceText(option.dish)}`);
      const visual = element('span', 'vx-fighter-visual');
      visual.append(burgerArt(option.kind, ''));
      const pick = element('span', 'vx-fighter-pick');
      pick.innerHTML = `Seç ${arrow}`;
      card.append(visual, productCopy(option), pick);
      card.addEventListener('click', () => {
        if (performance.now() < lockedUntil || game.over) return;
        lockedUntil = performance.now() + 310;
        game.winner = option;
        game.index++;
        game.over = game.index === game.lineup.length;
        render();
        (game.over ? stage.querySelector('h3') : roundText).focus({ preventScroll: true });
      });
      return card;
    }

    function showWinner() {
      const winner = game.winner;
      const recipe = winner.kind.startsWith('b2-') ? 'steak'
        : winner.kind === 'chicken' || winner.kind.startsWith('b1-') ? 'chicken' : 'beef';
      const grillPhoto = grillPhotos[recipe];
      prepareGrill(grillPhoto);
      const result = element('article', 'vx-battle-winner');
      const visual = element('div', 'vx-winner-visual');
      visual.append(burgerArt(winner.kind, `${winner.dish.name} sunumu`));
      const copy = element('div', 'vx-winner-copy');
      const title = element('h3', '', winner.dish.name);
      title.tabIndex = -1;
      const actions = element('div', 'vx-winner-actions');
      const openBox = element('button', 'vx-action vx-action-primary', 'Kazananı kutuda gör');
      const again = element('button', 'vx-action', 'Yeniden oyna');
      openBox.type = again.type = 'button';
      openBox.addEventListener('click', (event) => {
        if (pendingWinner || grillRun || event.detail > 1) return;
        const openWinner = () => {
          pendingWinner = winner.kind;
          dialog.close();
        };
        const preparation = grillPreparations.get(grillPhoto);
        const isPrepared = preparedPhoto === grillPhoto;
        if ((!isPrepared && !preparation) || reduced.matches) {
          openWinner();
          return;
        }
        const done = () => {
          if (grillRun !== done || !dialog.open) return;
          clearTimeout(grillWait);
          grillWait = undefined;
          grillRun = undefined;
          openWinner();
        };
        grillRun = done;
        openBox.disabled = again.disabled = true;
        const play = () => {
          if (grillRun !== done || !dialog.open) return;
          clearTimeout(grillWait);
          grillWait = undefined;
          const grill = preparedPhoto === grillPhoto ? preparedGrill : undefined;
          if (!grill || reduced.matches) return done();
          try {
            if (grill.play({ dialog, winner, src: grillPhoto, done }) === false) done();
          } catch {
            done();
          }
        };
        if (isPrepared) play();
        else {
          grillWait = setTimeout(play, 350);
          preparation.then(() => { if (grillWait !== undefined) play(); });
        }
      });
      again.addEventListener('click', (event) => {
        if (event.detail < 2 && start()) roundText.focus({ preventScroll: true });
      });
      actions.append(openBox, again);
      copy.append(title, element('p', '', winner.dish.description), element('p', 'vx-fighter-price', priceText(winner.dish)), actions);
      result.append(visual, copy);
      stage.replaceChildren(result);
    }

    function render() {
      const count = game.lineup.length - 1;
      roundText.textContent = game.over ? 'Kapışmanın kazananı' : `Tur ${game.index} / ${count}`;
      tip.hidden = game.over;
      status.hidden = true;
      meter.replaceChildren(...Array.from({ length: count }, (_, index) => {
        const step = element('span');
        if (game.over || index + 1 < game.index) step.dataset.step = 'past';
        else if (index + 1 === game.index) step.dataset.step = 'now';
        return step;
      }));
      if (game.over) {
        showWinner();
        return;
      }
      const pair = element('div', 'vx-battle-pair');
      const versus = element('span', 'vx-versus');
      versus.setAttribute('aria-hidden', 'true');
      versus.innerHTML = `${bolt}<b>VS</b>`;
      pair.append(fighter(game.winner), versus, fighter(game.lineup[game.index]));
      stage.replaceChildren(pair);
    }

    function start() {
      const available = options();
      if (available.size < 4 || typeof window.VoodoSelection?.show !== 'function') return false;
      deck = deck.filter((kind) => available.has(kind));
      if (deck.length < 4) deck.push(...shuffle([...available.keys()].filter((kind) => !deck.includes(kind))));
      const lineup = deck.splice(0, 4).map((kind) => available.get(kind));
      game = { lineup, winner: lineup[0], index: 1, over: false };
      lockedUntil = 0;
      render();
      return true;
    }

    invitation.addEventListener('click', () => {
      if (dialog.open) return;
      feedback.hidden = start();
      if (!feedback.hidden) {
        feedback.textContent = 'Kapışma şu anda açılmadı. Birazdan yeniden deneyebilirsin.';
        return;
      }
      dialog.showModal();
      close.focus();
    });
    dialog.addEventListener('close', () => {
      if (dialog.open) return;
      if (grillRun) {
        clearTimeout(grillWait);
        grillWait = undefined;
        grillRun = undefined;
        window.VoodoGrill?.cancel();
      }
      if (pendingWinner) {
        const selected = pendingWinner;
        pendingWinner = undefined;
        if (window.VoodoSelection?.show?.(selected, { celebrate: true })) {
          stage.replaceChildren();
          return;
        }
        dialog.showModal();
        status.textContent = 'Kutu açılamadı. Yeniden deneyebilirsin.';
        status.hidden = false;
        stage.querySelectorAll('.vx-winner-actions button').forEach((button) => { button.disabled = false; });
        stage.querySelector('.vx-action-primary').focus();
        return;
      }
      stage.replaceChildren();
      invitation.focus({ preventScroll: true });
    });
    dialog.addEventListener('keydown', (event) => {
      if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault();
    });
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
  }

  function mountStories(entry) {
    const track = element('div', 'vx-story-track');
    track.setAttribute('aria-label', 'Voodo mutfak hikâyeleri');
    track.setAttribute('role', 'group');
    const heading = element('h3', 'vx-stories-title', 'Mutfak Hikâyeleri');
    const thumbs = stories.map((story, index) => {
      const button = element('button', 'vx-story-tile');
      button.type = 'button';
      button.setAttribute('aria-haspopup', 'dialog');
      button.setAttribute('aria-controls', 'vx-story-dialog');
      const ring = element('span', 'vx-story-ring');
      const image = photo(null, '');
      image.width = 112;
      image.height = 112;
      image.style.objectPosition = story.spot;
      ring.append(image);
      button.append(ring, element('span', 'vx-story-label', story.title));
      button.addEventListener('click', () => open(index, button));
      track.append(button);
      return { button, image };
    });
    entry.replaceChildren(heading, track);

    if ('IntersectionObserver' in window) {
      const nearTrack = new IntersectionObserver(([visibility]) => {
        if (!visibility.isIntersecting) return;
        nearTrack.disconnect();
        const moving = new IntersectionObserver((changes) => {
          for (const match of changes) {
            if (!match.isIntersecting) continue;
            const index = thumbs.findIndex(({ button }) => button === match.target);
            thumbs[index].image.src = stories[index].photo;
            moving.unobserve(match.target);
          }
        }, { root: track, rootMargin: '0px 48px' });
        thumbs.forEach(({ button }) => moving.observe(button));
      });
      nearTrack.observe(track);
    } else thumbs.forEach(({ image }, index) => { image.src = stories[index].photo; });

    const dialog = element('dialog', 'vx-story-dialog');
    dialog.id = 'vx-story-dialog';
    dialog.setAttribute('aria-labelledby', 'vx-story-heading');
    dialog.innerHTML = `<div class="vx-story-view">
      <div class="vx-story-bar" aria-hidden="true"></div>
      <header class="vx-story-controls">
        <p>Voodo mutfağı <span data-story-count aria-live="polite"></span></p>
        <button type="button" class="vx-round-button" data-story-toggle aria-label="Duraklat">${pauseMark}</button>
        <button type="button" class="vx-round-button" data-story-close aria-label="Hikâyeleri kapat">${closeMark}</button>
      </header>
      <div class="vx-story-stage" data-story-stage>
        <div class="vx-story-photo" data-story-photo></div>
        <button type="button" class="vx-round-button vx-story-prev" data-story-prev aria-label="Önceki hikâye">${arrow}</button>
        <button type="button" class="vx-round-button vx-story-next" data-story-next aria-label="Sonraki hikâye">${arrow}</button>
        <div class="vx-story-caption"><h2 id="vx-story-heading"></h2><p data-story-copy></p></div>
      </div>
    </div>`;
    document.body.append(dialog);
    const stage = dialog.querySelector('[data-story-stage]');
    const holder = dialog.querySelector('[data-story-photo]');
    const title = dialog.querySelector('#vx-story-heading');
    const copy = dialog.querySelector('[data-story-copy]');
    const count = dialog.querySelector('[data-story-count]');
    const close = dialog.querySelector('[data-story-close]');
    const toggle = dialog.querySelector('[data-story-toggle]');
    const previous = dialog.querySelector('[data-story-prev]');
    const next = dialog.querySelector('[data-story-next]');
    const bars = stories.map(() => element('span'));
    dialog.querySelector('.vx-story-bar').append(...bars);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const duration = 6200;
    let index = 0;
    let elapsed = 0;
    let startedAt = null;
    let frame = 0;
    let paused = true;
    let ready = false;
    let invoker;
    let gesture;

    function progress(time) {
      bars[index].style.setProperty('--vx-progress', `${Math.min(100, time * 100 / duration)}%`);
    }

    function stopClock() {
      if (startedAt !== null) elapsed = Math.min(duration, elapsed + performance.now() - startedAt);
      startedAt = null;
      cancelAnimationFrame(frame);
      frame = 0;
      progress(elapsed);
    }

    function syncButton() {
      toggle.innerHTML = paused ? playMark : pauseMark;
      toggle.setAttribute('aria-label', paused ? 'Oynat' : 'Duraklat');
    }

    function tick(time) {
      frame = 0;
      if (!dialog.open || startedAt === null || paused || document.hidden) return;
      const played = elapsed + time - startedAt;
      progress(played);
      if (played < duration) {
        frame = requestAnimationFrame(tick);
      } else if (index < stories.length - 1) {
        show(index + 1);
      } else {
        stopClock();
        elapsed = duration;
        progress(elapsed);
        paused = true;
        syncButton();
      }
    }

    function startClock() {
      if (dialog.open && ready && !paused && !document.hidden && startedAt === null) {
        startedAt = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }

    function show(choice) {
      if (choice < 0 || choice >= stories.length) return;
      stopClock();
      index = choice;
      elapsed = 0;
      ready = false;
      const story = stories[index];
      holder.dataset.storyLocation = String(index === stories.length - 1);
      const image = photo(null, story.alt, true);
      image.style.objectPosition = story.spot;
      function shown() {
        if (!dialog.open || image.parentNode !== holder) return;
        ready = true;
        startClock();
      }
      image.addEventListener('load', shown, { once: true });
      image.addEventListener('error', shown, { once: true });
      holder.replaceChildren(image);
      title.textContent = story.title;
      copy.textContent = story.copy;
      count.textContent = `${index + 1} / ${stories.length}`;
      bars.forEach((bar, step) => bar.style.setProperty('--vx-progress', step < index ? '100%' : '0%'));
      previous.setAttribute('aria-disabled', String(index === 0));
      next.setAttribute('aria-disabled', String(index === stories.length - 1));
      image.src = story.photo;
      if (image.complete) shown();
    }

    function open(choice, button) {
      if (dialog.open) return;
      invoker = button;
      paused = reduced.matches;
      syncButton();
      dialog.showModal();
      show(choice);
      close.focus();
    }

    function togglePlayback() {
      if (paused) {
        if (elapsed >= duration) elapsed = 0;
        paused = false;
        startClock();
      } else {
        stopClock();
        paused = true;
      }
      syncButton();
    }

    close.addEventListener('click', () => dialog.close());
    toggle.addEventListener('click', togglePlayback);
    previous.addEventListener('click', () => show(index - 1));
    next.addEventListener('click', () => show(index + 1));
    dialog.addEventListener('close', () => {
      if (dialog.open) return;
      stopClock();
      gesture = null;
      holder.replaceChildren();
      invoker?.focus({ preventScroll: true });
    });
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        if (!event.repeat) show(index + (event.key === 'ArrowLeft' ? -1 : 1));
      } else if (event.key === ' ' && !event.target.closest('button')) {
        event.preventDefault();
        if (!event.repeat) togglePlayback();
      }
    });
    stage.addEventListener('pointerdown', (event) => {
      if (!event.isPrimary || event.button !== 0 || event.target.closest('button')) return;
      gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
      stage.setPointerCapture?.(event.pointerId);
    });
    stage.addEventListener('pointerup', (event) => {
      if (!gesture || event.pointerId !== gesture.id) return;
      const dx = event.clientX - gesture.x;
      const dy = event.clientY - gesture.y;
      gesture = null;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.25) show(index + (dx < 0 ? 1 : -1));
      else if (Math.hypot(dx, dy) < 9) {
        const bounds = stage.getBoundingClientRect();
        show(index + (event.clientX - bounds.left < bounds.width / 2 ? -1 : 1));
      }
    });
    stage.addEventListener('pointercancel', () => { gesture = null; });
    document.addEventListener('visibilitychange', () => {
      if (!dialog.open) return;
      if (document.hidden) stopClock();
      else startClock();
    });
    reduced.addEventListener('change', ({ matches }) => {
      if (!matches || !dialog.open) return;
      stopClock();
      paused = true;
      syncButton();
    });
  }

  const battle = document.getElementById('battle-entry');
  const kitchen = document.getElementById('kitchen-stories');
  if (battle) mountBattle(battle);
  if (kitchen) mountStories(kitchen);
}());
