// Apply motion in both directions. Reduced motion settles each change immediately.
const pendingTransitions = new WeakMap();
function afterTransition(node, property, finish) {
  const transition = node.getAnimations().find(effect => effect.transitionProperty === property);
  pendingTransitions.set(node, transition);
  const settle = () => {
    if (pendingTransitions.get(node) !== transition) return;
    pendingTransitions.delete(node);
    finish();
  };
  if (transition) transition.finished.then(settle, settle);
  else settle();
}

function showPanel(dialog) {
  if (!dialog.open) {
    dialog.classList.add('leaving');
    dialog.showModal();
    getComputedStyle(dialog).opacity;
    getComputedStyle(dialog, '::backdrop').opacity;
  }
  dialog.classList.remove('leaving');
}

function dismissPanel(dialog) {
  if (!dialog.open || dialog.classList.contains('leaving')) return;
  dialog.classList.add('leaving');
  afterTransition(dialog, 'opacity', () => {
    if (dialog.open && dialog.classList.contains('leaving')) dialog.close();
  });
}

function animateDisclosures() {
  for (const details of document.querySelectorAll('details')) {
    const summary = details.querySelector('summary');
    const fold = document.createElement('div');
    const content = document.createElement('div');
    fold.className = 'disclosure-body';
    while (summary.nextSibling) content.append(summary.nextSibling);
    fold.append(content);
    details.append(fold);
    summary.addEventListener('click', event => {
      event.preventDefault();
      const opening = !details.open || details.classList.contains('folded');
      if (opening && !details.open) {
        details.classList.add('folded');
        details.open = true;
        getComputedStyle(fold).gridTemplateRows;
      }
      fold.inert = !opening;
      details.classList.toggle('folded', !opening);
      afterTransition(fold, 'grid-template-rows', () => {
        if (!opening && details.classList.contains('folded')) {
          details.open = false;
          details.classList.remove('folded');
          fold.inert = false;
        }
        details.dispatchEvent(new Event('disclosurelayout', {bubbles:true}));
      });
    });
  }
}

// A newer request takes precedence if the content is still fading out.
const contentChanges = new Map();
function settleContent(node) {
  const pending = contentChanges.get(node);
  if (!pending) return;
  contentChanges.delete(node);
  pending.animation.cancel();
  pending.render?.();
}
function replaceWithFade(node, render) {
  const previous = contentChanges.get(node);
  const opacity = Number(getComputedStyle(node).opacity);
  previous?.animation.cancel();
  contentChanges.delete(node);
  if (displayPreferences.reduced || !node.getClientRects().length) {
    render();
    return;
  }
  function fade(from, to, duration, change) {
    const animation = node.animate([{opacity:from}, {opacity:to}], {duration, easing:'ease-out', fill:'both'});
    const pending = {animation, render:change};
    contentChanges.set(node, pending);
    animation.onfinish = () => {
      if (contentChanges.get(node) !== pending) return;
      settleContent(node);
      if (change && !displayPreferences.reduced) fade(0, 1, 170);
    };
  }
  if (node.hasChildNodes()) fade(opacity, 0, 105, render);
  else { render(); fade(0, 1, 170); }
}
document.addEventListener('displaychange', () => {
  if (displayPreferences.reduced) [...contentChanges.keys()].forEach(settleContent);
});

function showStatus(node, message) {
  if (node.textContent !== message || contentChanges.has(node))
    replaceWithFade(node, () => { node.textContent = message; });
}
