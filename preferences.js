// Read the display preferences before the first paint, including plain file previews.
const displayPreferences = (() => {
  const key = 'mq-portfolio-display';
  const root = document.documentElement;
  const darkSystem = matchMedia('(prefers-color-scheme: dark)');
  const motionSystem = matchMedia('(prefers-reduced-motion: reduce)');
  const defaults = {theme:'dark', motion:false, large:false};
  let saved;
  try { saved = JSON.parse(localStorage.getItem(key)) || {}; } catch { saved = {}; }
  let state = {
    theme: ['light','dark','system'].includes(saved.theme) ? saved.theme : defaults.theme,
    motion: saved.motion === true,
    large: saved.large === true
  };
  function sync() {
    root.dataset.theme = state.theme === 'system' ? (darkSystem.matches?'dark':'light') : state.theme;
    root.dataset.motion = motionSystem.matches || state.motion ? 'reduced' : 'full';
    root.dataset.text = state.large ? 'large' : 'standard';
    document.querySelector('meta[name="theme-color"]').content = root.dataset.theme==='light'?'#f3f6ef':'#0c100e';
    document.dispatchEvent(new Event('displaychange'));
  }
  function save(changes) {
    state = {...state,...changes};
    let persisted = true;
    try { localStorage.setItem(key,JSON.stringify(state)); } catch { persisted = false; }
    sync();
    showStatus(document.getElementById('prefs-status'),persisted?'Saved on this device.':'Applied for this visit.');
  }
  darkSystem.addEventListener('change',sync);
  motionSystem.addEventListener('change',sync);
  sync();
  document.addEventListener('DOMContentLoaded',()=>{
    const choices = document.querySelectorAll('input[name=theme]');
    const motion = document.getElementById('motion-setting');
    const large = document.getElementById('text-setting');
    function updateForm() {
      choices.forEach(input=>input.checked=input.value===state.theme);
      motion.checked = motionSystem.matches || state.motion;
      motion.disabled = motionSystem.matches;
      motion.closest('label').querySelector('small').textContent = motionSystem.matches
        ? 'Enabled by your device’s reduced-motion preference.'
        : 'Pause idle effects and autoplay. Read the journey vertically.';
      large.checked=state.large;
    }
    choices.forEach(input=>input.addEventListener('change',()=>save({theme:input.value})));
    motion.addEventListener('change',()=>save({motion:motion.checked}));
    large.addEventListener('change',()=>save({large:large.checked}));
    document.getElementById('prefs-reset').addEventListener('click',()=>save(defaults));
    document.addEventListener('displaychange',updateForm);
    updateForm();
  });
  return {get reduced(){return root.dataset.motion==='reduced';}};
})();
