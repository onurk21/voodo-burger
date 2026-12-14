(() => {
  'use strict';
  const scene = document.querySelector('#surpriz .surprise-visual');
  const heading = document.getElementById('surprise-title');
  const openSource = document.getElementById('surprise-open');
  const layersSource = document.getElementById('surprise-layers');
  const result = document.getElementById('surprise-result');
  if (!scene || !heading || !openSource || !layersSource || !result || typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;
  const trigger = document.createElement('button');
  trigger.type = 'button'; trigger.className = 'box-view-open'; trigger.setAttribute('aria-label', 'Kutuyu büyüterek incele');
  trigger.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5M10.5 7.5v6m-3-3h6"/></svg>';
  heading.after(trigger);
  const dialog = document.createElement('dialog');
  dialog.className = 'box-view-dialog'; dialog.setAttribute('aria-labelledby', 'box-view-title');
  dialog.innerHTML = '<header class="box-view-header"><h2 id="box-view-title">Kutuyu incele</h2><button type="button" class="box-view-button" data-box-view-close aria-label="İncelemeyi kapat">✕</button></header><div class="box-view-stage"></div><div class="box-view-controls"><div class="box-view-zoom-row"><button type="button" class="box-view-button" data-box-view-minus aria-label="Küçült">−</button><button type="button" class="box-view-button" data-box-view-fit>Sığdır</button><button type="button" class="box-view-button" data-box-view-plus aria-label="Büyüt">+</button></div><div class="box-view-action-row"><button type="button" class="box-view-button" data-box-view-open></button><button type="button" class="box-view-button" data-box-view-layers></button></div><div class="box-view-status" aria-live="polite"></div></div>';
  document.body.append(dialog);
  const stage = dialog.querySelector('.box-view-stage');
  const close = dialog.querySelector('[data-box-view-close]');
  const minus = dialog.querySelector('[data-box-view-minus]');
  const plus = dialog.querySelector('[data-box-view-plus]');
  const fit = dialog.querySelector('[data-box-view-fit]');
  const proxyOpen = dialog.querySelector('[data-box-view-open]');
  const proxyLayers = dialog.querySelector('[data-box-view-layers]');
  const status = dialog.querySelector('.box-view-status');
  const placeholder = document.createElement('div');
  placeholder.className = 'box-view-placeholder';
  placeholder.setAttribute('aria-hidden', 'true');
  let zoom = 1, x = 0, y = 0, drag = null;
  function clampPan() {
    const rect = stage.getBoundingClientRect();
    const w = scene.offsetWidth * zoom, h = scene.offsetHeight * zoom;
    const maxX = Math.max(0, (w - rect.width) / 2), maxY = Math.max(0, (h - rect.height) / 2);
    x = Math.max(-maxX, Math.min(maxX, x)); y = Math.max(-maxY, Math.min(maxY, y));
  }
  function updateZoom(announce = true) {
    clampPan(); stage.dataset.zoomed = String(zoom > 1);
    scene.style.setProperty('--zoom', zoom); scene.style.setProperty('--pan-x', `${x}px`); scene.style.setProperty('--pan-y', `${y}px`);
    minus.disabled = zoom <= 1; plus.disabled = zoom >= 2.5;
    if (announce) {
      const interactive = !!scene.querySelector('canvas') && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      status.textContent = zoom > 1 ? `Büyütme %${Math.round(zoom * 100)}. Görseli sürükleyerek incele.` : interactive ? 'Sığdırıldı · %100. Kutuyu sürükleyerek döndürebilirsin.' : 'Sığdırıldı · %100. Yakınlaştırarak inceleyebilirsin.';
    }
  }
  function fitScene() {
    zoom = 1; x = y = 0; updateZoom();
  }
  function syncControls() {
    proxyOpen.textContent = openSource.textContent.trim();
    proxyLayers.hidden = layersSource.hidden || result.hidden;
    proxyLayers.textContent = layersSource.textContent.trim();
    proxyLayers.setAttribute('aria-expanded', layersSource.getAttribute('aria-expanded') || 'false');
  }
  new MutationObserver(syncControls).observe(document.getElementById('surpriz'), {subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','aria-expanded']});
  function openView() {
    if (dialog.open) return true;
    trigger.hidden = true; scene.replaceWith(placeholder); stage.append(scene); syncControls();
    try { dialog.showModal(); fitScene(); close.focus(); return true; } catch (_) { placeholder.replaceWith(scene); trigger.hidden = false; return false; }
  }
  trigger.addEventListener('click', openView);
  // Menüdeki "Kutuda gör" sayfayı kaydırmadan kutuyu bu pencerede açar.
  window.VoodoBoxView = { open: openView };
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    placeholder.replaceWith(scene); trigger.hidden = false; scene.style.removeProperty('--zoom'); scene.style.removeProperty('--pan-x'); scene.style.removeProperty('--pan-y'); drag = null;
    (trigger.getClientRects().length ? trigger : openSource).focus({preventScroll:true});
  });
  proxyOpen.addEventListener('click', () => { openSource.click(); syncControls(); });
  proxyLayers.addEventListener('click', () => { layersSource.click(); syncControls(); });
  plus.addEventListener('click', () => { zoom = Math.min(2.5, zoom + .25); updateZoom(); });
  minus.addEventListener('click', () => { zoom = Math.max(1, zoom - .25); updateZoom(); });
  fit.addEventListener('click', fitScene);
  stage.addEventListener('pointerdown', event => {
    if (zoom <= 1 || !event.isPrimary || event.button !== 0) return;
    drag = {id:event.pointerId, x:event.clientX, y:event.clientY, panX:x, panY:y};
    stage.setPointerCapture(event.pointerId); event.preventDefault(); event.stopPropagation();
  }, true);
  stage.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.id) return;
    x = drag.panX + event.clientX - drag.x; y = drag.panY + event.clientY - drag.y; updateZoom(false); event.preventDefault(); event.stopPropagation();
  }, true);
  const endDrag = event => { if (drag && event.pointerId === drag.id) { drag = null; event.stopPropagation(); } };
  stage.addEventListener('pointerup', endDrag, true); stage.addEventListener('pointercancel', endDrag, true);
  window.addEventListener('resize', () => { if (dialog.open) updateZoom(); });
})();
