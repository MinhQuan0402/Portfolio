const openMedia = (() => {
  const dialog = document.getElementById('media-dialog');
  const viewport = dialog.querySelector('.lightbox');
  const image = document.getElementById('full-image');
  const status = dialog.querySelector('.photo-status');
  const level = document.getElementById('zoom-level');
  const zoomIn = document.getElementById('zoom-in');
  const zoomOut = document.getElementById('zoom-out');
  const fit = document.getElementById('zoom-fit');
  const minZoom = 1, maxZoom = 6;
  const home = {scale:1, x:0, y:0};
  const pointers = new Map();
  let view = {...home}, target = {...home};
  let frame = 0, ready = false, suppressClick = false;

  function clamp(value, low, high) { return Math.max(low, Math.min(high, value)); }
  function bounded(next) {
    const w = viewport.clientWidth, h = viewport.clientHeight;
    if (next.scale === minZoom || !w || !h || !image.naturalWidth) return {...home};
    const fitScale = Math.min(w / image.naturalWidth, h / image.naturalHeight);
    const limitX = Math.max(0, (image.naturalWidth * fitScale * next.scale - w) / 2);
    const limitY = Math.max(0, (image.naturalHeight * fitScale * next.scale - h) / 2);
    return {scale:next.scale, x:clamp(next.x, -limitX, limitX), y:clamp(next.y, -limitY, limitY)};
  }
  function paint(next) {
    view = next;
    image.style.transform = 'translate3d(' + view.x + 'px,' + view.y + 'px,0) scale(' + view.scale + ')';
  }
  function controls() {
    level.value = Math.round(target.scale * 100) + '%';
    zoomIn.setAttribute('aria-disabled', String(!ready || target.scale >= maxZoom));
    zoomOut.setAttribute('aria-disabled', String(!ready || target.scale <= minZoom));
    fit.setAttribute('aria-disabled', zoomOut.getAttribute('aria-disabled'));
    viewport.classList.toggle('can-pan', target.scale > minZoom);
  }
  function stopTween() {
    cancelAnimationFrame(frame);
    frame = 0;
  }
  function move(next, ease = false) {
    stopTween();
    const oldScale = target.scale;
    target = bounded(next);
    if (oldScale !== target.scale) controls();
    if (!ease || displayPreferences.reduced) { paint(target); return; }
    const from = view, start = performance.now();
    function step(now) {
      const t = clamp((now - start) / 145, 0, 1);
      const mix = 1 - (1 - t) ** 3;
      paint({scale:from.scale + (target.scale - from.scale) * mix,
        x:from.x + (target.x - from.x) * mix, y:from.y + (target.y - from.y) * mix});
      if (t < 1) frame = requestAnimationFrame(step);
      else frame = 0;
    }
    frame = requestAnimationFrame(step);
  }
  function local(x, y) {
    const rect = viewport.getBoundingClientRect();
    return {x:x - rect.left - rect.width / 2, y:y - rect.top - rect.height / 2};
  }
  // Keep the point beneath the pointer (or between the fingers) under that anchor.
  function zoom(scale, anchor = {x:0,y:0}, nextAnchor = anchor, ease = true) {
    if (!ready) return;
    scale = clamp(scale, minZoom, maxZoom);
    const ratio = scale / target.scale;
    move({scale, x:nextAnchor.x - (anchor.x - target.x) * ratio,
      y:nextAnchor.y - (anchor.y - target.y) * ratio}, ease);
  }
  zoomIn.addEventListener('click', () => zoom(target.scale * 1.25));
  zoomOut.addEventListener('click', () => zoom(target.scale / 1.25));
  fit.addEventListener('click', () => zoom(1));
  dialog.addEventListener('wheel', event => {
    if (!event.ctrlKey && !event.metaKey) return;
    event.preventDefault();
    const unit = event.deltaMode === 1 ? parseFloat(getComputedStyle(viewport).lineHeight)
      : event.deltaMode === 2 ? viewport.clientHeight : 1;
    const anchor = viewport.contains(event.target) ? local(event.clientX, event.clientY) : undefined;
    zoom(target.scale * Math.exp(-event.deltaY * unit * .003), anchor);
  }, {passive:false});

  function pair() {
    if (pointers.size < 2) return null;
    const [a,b] = pointers.values();
    return {center:local((a.x+b.x)/2, (a.y+b.y)/2), distance:Math.hypot(a.x-b.x, a.y-b.y)};
  }
  viewport.addEventListener('pointerdown', event => {
    if (!ready || event.button !== 0) return;
    if (!pointers.size) {
      suppressClick = false;
      move(view);
      viewport.focus({preventScroll:true});
    } else suppressClick = true;
    const x = event.clientX, y = event.clientY;
    pointers.set(event.pointerId, {x,y, startX:x, startY:y});
    viewport.setPointerCapture(event.pointerId);
    viewport.classList.add('tracking');
  });
  viewport.addEventListener('pointermove', event => {
    const point = pointers.get(event.pointerId);
    if (!point) return;
    const before = pair();
    const dx = event.clientX - point.x, dy = event.clientY - point.y;
    point.x = event.clientX;
    point.y = event.clientY;
    if (Math.hypot(point.x - point.startX, point.y - point.startY) > 4) suppressClick = true;
    if (before) {
      const after = pair();
      if (before.distance > 0 && after.distance > 0)
        zoom(target.scale * after.distance / before.distance, before.center, after.center, false);
    } else if (target.scale > 1) {
      move({scale:target.scale, x:target.x+dx, y:target.y+dy});
    }
  });
  function release(event) {
    if (!pointers.delete(event.pointerId)) return;
    if (event.type !== 'pointerup') suppressClick = true;
    if (!pointers.size) viewport.classList.remove('tracking');
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) viewport.addEventListener(type, release);
  viewport.addEventListener('click', event => {
    if (!suppressClick) zoom(target.scale > 1 ? 1 : 2, local(event.clientX, event.clientY));
  });
  viewport.addEventListener('keydown', event => {
    if (event.ctrlKey || event.altKey || event.metaKey || !ready) return;
    const stepX = viewport.clientWidth * .12, stepY = viewport.clientHeight * .12;
    switch (event.key) {
      case '+': case '=': zoom(target.scale * 1.25); break;
      case '-': zoom(target.scale / 1.25); break;
      case '0': case 'Home': zoom(1); break;
      case 'ArrowLeft': move({...target, x:target.x + stepX}, true); break;
      case 'ArrowRight': move({...target, x:target.x - stepX}, true); break;
      case 'ArrowUp': move({...target, y:target.y + stepY}, true); break;
      case 'ArrowDown': move({...target, y:target.y - stepY}, true); break;
      default: return;
    }
    event.preventDefault();
  });

  function loaded() {
    if (!dialog.open || !image.complete) return;
    ready = image.naturalWidth > 0;
    viewport.setAttribute('aria-busy','false');
    viewport.classList.toggle('loaded', ready);
    status.textContent = ready ? '' : 'This photo could not be loaded.';
    controls();
  }
  image.addEventListener('load', loaded);
  image.addEventListener('error', loaded);
  new ResizeObserver(() => { if (dialog.open) move(target); }).observe(viewport);
  document.addEventListener('displaychange', () => { if (frame && displayPreferences.reduced) move(target); });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    stopTween();
    pointers.clear();
    viewport.classList.remove('tracking','loaded');
    ready = false;
  });
  return (src, label) => {
    pointers.clear();
    ready = false;
    suppressClick = false;
    viewport.classList.remove('tracking','loaded');
    document.getElementById('media-title').textContent = label;
    status.textContent = 'Loading photo…';
    viewport.setAttribute('aria-busy','true');
    image.alt = label;
    image.src = src;
    move(home);
    controls();
    showPanel(dialog);
    loaded();
  };
})();
