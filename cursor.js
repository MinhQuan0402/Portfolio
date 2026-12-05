(() => {
  if (!('showPopover' in HTMLElement.prototype)) return;
  const root = document.documentElement;
  const highContrast = matchMedia('(forced-colors: active)');
  const cursor = document.createElement('div');
  cursor.className = 'portfolio-cursor';
  cursor.popover = 'manual';
  cursor.inert = true;
  cursor.setAttribute('aria-hidden','true');

  // The origin is always the real click point. Tools change around that point.
  const lens = '<circle r="7.5"/><path class="line" d="m5.4 5.4 6 6"/>';
  const toggle = '<rect x="-11" y="-6" width="22" height="12" rx="5"/>';
  const drawings = {
    arrow: '<path d="M0 0 15 7.8 8.3 9.4 5 16Z"/><path class="lit" d="m3.6 4.3 5.2 3-3 1Z"/>',
    link: '<path d="m-18 14 10-10h-5V0H0v13h-4V8l-10 10Z"/>',
    action: '<path transform="translate(1.5 12) scale(.9)" d="M-3 8-8 1q-1.5-3 1-4l4 3v-10q0-4 3-3l1 1v8-2q2-2 4 0 2-1 3 1 4-1 4 3v6l-3 7h-9Z"/>',
    press: '<path d="m0-7 7 7-7 7-7-7Z"/><path class="lit" d="m0-3 3 3-3 3-3-3Z"/><path class="line" d="M-11-6v-4h4M11 6v4H7"/>',
    inspect: '<path class="line" d="M-10-4v-6h6M4-10h6v6M10 4v6H4M-4 10h-6V4"/><path d="m0-4 4 4-4 4-4-4Z"/>',
    text: '<path class="line" d="M-5-10h3l2 2 2-2h3M0-8V8M-5 10h3l2-2 2 2h3"/><path class="lit" d="M-1.5-1.5h3v3h-3Z"/>',
    select: '<path class="line" d="M-4-10h8M0-10v20M-4 10h8M-9-4v8M9-4v8"/><path class="lit" d="M-3-1h6v2h-6Z"/>',
    expand: '<path d="m-9-4 9 6 9-6v5l-9 6-9-6Z"/>',
    collapse: '<path d="m-9 4 9-6 9 6v-5l-9-6-9 6Z"/>',
    'toggle-off': toggle+'<circle cx="-4.5" cy="0" r="3"/>',
    'toggle-on': toggle+'<path class="lit" d="m4-4 4 4-4 4-4-4Z"/>',
    previous: '<path d="m-10 0 8-7v4h10v6H-2v4Z"/>',
    next: '<path d="m10 0-8-7v4H-8v6H2v4Z"/>',
    slide: '<path class="line" d="m-7-4-4 4 4 4M7-4l4 4-4 4M-9 0H9"/><rect x="-2" y="-6" width="4" height="12" rx="1"/>',
    sliding: '<path class="line" d="m-9-3-3 3 3 3M9-3l3 3-3 3"/><path d="m0-6 5 6-5 6-5-6Z"/>',
    resize: '<path class="line" d="M0-10v20M-4-6l4-4 4 4M-4 6l4 4 4-4"/>',
    grab: '<path d="M-9 1q-2-3 1-4l4 3-2-9q0-3 3-2l2 7-1-9q1-3 3-1l1 9 1-7q1-3 3-1v9l2-5q2-2 3 0l-1 13-4 7h-9Z"/>',
    grabbing: '<path d="m-9-2 3-3 3 1 1-4h3l1 3 2-2 3 1 1 3 3 1-1 8-4 5H-4l-5-7Z"/><path class="line" d="m-5 1 4 2 4-1"/>',
    'zoom-in': lens+'<path class="line" d="M-3.5 0h7M0-3.5v7"/>',
    'zoom-out': lens+'<path class="line" d="M-3.5 0h7"/>',
    fit: '<path class="line" d="M-10-3v-6h6M4-9h6v6M10 3v6H4M-4 9h-6V3"/><rect x="-5" y="-3.5" width="10" height="7" rx="1"/>',
    close: '<path d="m-7-9 7 7 7-7 2 2-7 7 7 7-2 2-7-7-7 7-2-2 7-7-7-7Z"/>',
    play: '<path d="M-6-9 9 0-6 9Z"/>',
    pause: '<rect x="-7" y="-8" width="4.5" height="16" rx="1"/><rect x="2.5" y="-8" width="4.5" height="16" rx="1"/>',
    disabled: '<path d="m-4-9 8 0 5 5v8l-5 5h-8l-5-5v-8Z"/><path class="line" d="m-5 5 10-10"/>',
    busy: '<image class="busy-wheel" href="images/cursor-busy.svg" x="-16" y="-16" width="32" height="32"/>'
  };
  cursor.innerHTML = '<svg viewBox="-20 -20 40 40" focusable="false">' +
    '<defs><filter id="mouse-outline" x="-50%" y="-50%" width="200%" height="200%">' +
    '<feMorphology in="SourceAlpha" operator="dilate" radius="1" result="edge"/>' +
    '<feFlood class="edge-color"/><feComposite in2="edge" operator="in"/>' +
    '<feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g class="rim">' +
    Object.entries(drawings).map(([name,shape])=>'<g class="glyph" data-tool="'+name+'">'+shape+'</g>').join('') +
    '</g></svg>';
  document.body.append(cursor);
  const glyphs = new Map([...cursor.querySelectorAll('.glyph')].map(glyph=>[glyph.dataset.tool,glyph]));

  let point, held, current, wheelTool, wheelTimer, frame = 0, raise = false;
  function hide() {
    point = held = wheelTool = null;
    clearTimeout(wheelTimer);
    cancelAnimationFrame(frame);
    frame = 0;
    root.classList.remove('mouse-visible');
    if (cursor.matches(':popover-open')) cursor.hidePopover();
  }
  function toolAt(target) {
    if (target.closest('[aria-busy="true"]')) return 'busy';
    if (target.closest(':disabled,[aria-disabled="true"]') || target.closest('label')?.control?.disabled) return 'disabled';
    if (target.closest('.lightbox:not(.loaded)')) return 'disabled';
    if (target.matches('dialog,textarea')) {
      const rect = target.getBoundingClientRect();
      if (target.matches('dialog') && (point.x < rect.left || point.x >= rect.right || point.y < rect.top || point.y >= rect.bottom)) return 'close';
      if (target.matches('textarea')) {
        const handle = parseFloat(getComputedStyle(target).fontSize);
        if (point.x > rect.right-handle && point.y > rect.bottom-handle) return 'resize';
      }
    }
    if (wheelTool && target.closest('.lightbox.loaded')) return wheelTool;
    const tool = getComputedStyle(target).getPropertyValue('--mouse-tool').trim();
    if (tool==='playback') return target.closest('.player').querySelector('video').paused ? 'play' : 'pause';
    return tool || 'arrow';
  }
  function paint() {
    frame = 0;
    if (!point) return;
    const target = document.elementFromPoint(point.x,point.y);
    if (!target || target.closest('iframe,embed,object')) { hide(); return; }
    const tool = held || toolAt(target);
    const glyph = glyphs.get(tool) || glyphs.get('arrow');
    if (current !== glyph) {
      current?.classList.remove('current');
      glyph.classList.add('current');
      current = glyph;
    }
    cursor.style.transform = 'translate3d('+point.x+'px,'+point.y+'px,0) translate(-50%,-50%)';
    if (raise && cursor.matches(':popover-open')) cursor.hidePopover();
    raise = false;
    if (!cursor.matches(':popover-open')) cursor.showPopover();
    if (!root.classList.contains('mouse-visible')) root.classList.add('mouse-visible');
  }
  function refresh() {
    if (point && !frame) frame = requestAnimationFrame(paint);
  }
  function track(event) {
    if (event.pointerType !== 'mouse' || highContrast.matches) { hide(); return; }
    if (event.type !== 'pointermove' && event.button !== 0) return;
    point = {x:event.clientX,y:event.clientY};
    if (event.type === 'pointerdown') {
      wheelTool = null;
      const tool = toolAt(event.target);
      const press = {grab:'grabbing', slide:'sliding', text:'select', resize:'resize', busy:'busy', disabled:'disabled'};
      held = press[tool] || 'press';
    }
    if (!(event.buttons & 1)) held = null;
    refresh();
  }
  for (const type of ['pointermove','pointerdown','pointerup']) document.addEventListener(type,track,{capture:true,passive:true});
  document.addEventListener('wheel',event=>{
    if (!point || !(event.ctrlKey || event.metaKey) || !event.deltaY || !event.target.closest('.lightbox.loaded')) return;
    wheelTool=event.deltaY<0?'zoom-in':'zoom-out';
    clearTimeout(wheelTimer);
    wheelTimer=setTimeout(()=>{wheelTool=null;refresh();},165);
    refresh();
  },{passive:true});
  document.addEventListener('pointerout',event=>{
    if (!event.relatedTarget || event.relatedTarget instanceof HTMLIFrameElement) hide();
  });
  document.addEventListener('lostpointercapture',()=>{ held=null; refresh(); });
  document.addEventListener('pointercancel',hide);
  document.addEventListener('keydown',event=>{ if (!['Control','Shift','Alt','Meta'].includes(event.key)) hide(); });
  for (const type of ['dragstart','contextmenu','visibilitychange']) document.addEventListener(type,hide);
  window.addEventListener('blur',hide);
  highContrast.addEventListener('change',event=>{ if (event.matches) hide(); });
  for (const type of ['scroll','change','play','pause','pointerover','transitionend','animationend','portfolio:navigate']) document.addEventListener(type,refresh,true);
  window.addEventListener('resize',refresh);
  document.addEventListener('fullscreenchange',()=>{ raise=true; refresh(); });

  // Re-evaluate a stationary mouse when controls change beneath it. A newly
  // opened native dialog must sit below the pointer in the browser's top layer.
  new MutationObserver(records=>{
    if (!point) return;
    for (const record of records) {
      if (cursor.contains(record.target)) continue;
      if (record.attributeName==='open' && record.target.matches('dialog[open]')) raise=true;
      if (record.type==='attributes' || [...record.addedNodes,...record.removedNodes].some(node=>node.nodeType===1)) refresh();
    }
  }).observe(document.body,{subtree:true,childList:true,attributes:true,
    attributeFilter:['open','class','hidden','inert','disabled','aria-disabled','aria-busy','aria-expanded']});
})();
