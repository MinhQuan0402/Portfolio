// Keep the form's real select as the value and validation source.
function enhanceSubjectSelect() {
  const select = document.getElementById('subject');
  const form = select.form;
  const wrapper = select.parentElement;
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'select-trigger';
  trigger.id = 'subject-trigger';
  trigger.setAttribute('role','combobox');
  trigger.setAttribute('aria-haspopup','listbox');
  trigger.setAttribute('aria-required','true');
  trigger.setAttribute('aria-expanded','false');
  trigger.setAttribute('aria-labelledby','subject-label subject-trigger');
  trigger.setAttribute('aria-controls','subject-options');
  const list = document.createElement('ul');
  list.id = 'subject-options';
  list.className = 'select-list';
  list.setAttribute('role','listbox');
  list.setAttribute('aria-labelledby','subject-label');
  list.inert = true;
  const options = [...select.options].slice(1).map((opt,index)=>{
    const li = document.createElement('li');
    li.id = 'topic-'+index;
    li.setAttribute('role','option');
    li.textContent = opt.text;
    li.addEventListener('click',()=>choose(index));
    list.append(li);
    return li;
  });
  let active = 0, prefix = '', lastType = 0;
  function sync() {
    trigger.textContent = select.selectedOptions[0].text;
    trigger.classList.toggle('placeholder',!select.value);
    options.forEach((o,i)=>o.setAttribute('aria-selected',String(i===select.selectedIndex-1)));
  }
  function highlight(i) {
    active = Math.max(0,Math.min(options.length-1,i));
    options.forEach((o,j)=>o.classList.toggle('highlight',active===j));
    trigger.setAttribute('aria-activedescendant',options[active].id);
    options[active].scrollIntoView({block:'nearest'});
  }
  function expand() {
    list.inert=false;
    trigger.setAttribute('aria-expanded','true');
    highlight(Math.max(0,select.selectedIndex-1));
  }
  function collapse() {
    list.inert=true;
    trigger.setAttribute('aria-expanded','false');
    trigger.removeAttribute('aria-activedescendant');
  }
  function choose(i) {
    select.selectedIndex=i+1;
    select.dispatchEvent(new Event('change',{bubbles:true}));
    collapse();
    trigger.focus({preventScroll:true});
  }
  trigger.addEventListener('click',()=>list.inert?expand():collapse());
  trigger.addEventListener('keydown',e=>{
    if (e.key==='Tab') { collapse(); return; }
    if (e.key==='Escape') { collapse(); e.preventDefault(); return; }
    if (['Enter',' '].includes(e.key)) {
      e.preventDefault();
      if (list.inert) expand(); else choose(active);
      return;
    }
    if (['ArrowDown','ArrowUp','Home','End'].includes(e.key)) {
      e.preventDefault();
      if (list.inert) expand();
      else if (e.key==='ArrowDown'||e.key==='ArrowUp') highlight(active+(e.key==='ArrowDown'?1:-1));
      if (e.key==='Home') highlight(0);
      if (e.key==='End') highlight(options.length-1);
      return;
    }
    if (e.key.length===1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      prefix = (performance.now()-lastType<600 ? prefix : '')+e.key.toLowerCase();
      lastType=performance.now();
      const index=options.findIndex(o=>o.textContent.toLowerCase().startsWith(prefix));
      if (index!==-1) { if (list.inert) expand(); highlight(index); }
    }
  });
  trigger.addEventListener('blur',()=>collapse());
  list.addEventListener('pointerdown',e=>e.preventDefault());
  document.addEventListener('pointerdown',e=>{if (!wrapper.contains(e.target)) collapse();});
  window.addEventListener('hashchange',collapse);
  select.addEventListener('change',sync);
  form.addEventListener('reset',()=>queueMicrotask(sync));
  document.getElementById('subject-label').htmlFor=trigger.id;
  wrapper.append(trigger,list);
  select.hidden=true;
  sync();

  // Inline, themed validation also lets the hidden select report errors at its trigger.
  form.noValidate=true;
  const fields=[...form.querySelectorAll('[required]')];
  function clearError(field) {
    const control=field===select?trigger:field;
    control.removeAttribute('aria-invalid');
    control.removeAttribute('aria-describedby');
    const box=document.getElementById('error-'+field.name)?.parentElement;
    if (!box || box.inert) return;
    box.inert=true;
    afterTransition(box,'grid-template-rows',()=>{if (box.inert) box.remove();});
  }
  fields.forEach(field=>{
    const check=()=>{if (field.validity.valid) clearError(field);};
    field.addEventListener('input',check);
    field.addEventListener('change',check);
  });
  form.addEventListener('submit',e=>{
    let first;
    for (const field of fields) {
      if (field.validity.valid) {clearError(field); continue;}
      const control=field===select?trigger:field;
      let error=document.getElementById('error-'+field.name);
      if (!error) {
        const box=document.createElement('span');
        box.className='feedback-fold';
        box.inert=true;
        error=document.createElement('span');
        error.className='field-error';
        error.id='error-'+field.name;
        box.append(error);
        control.insertAdjacentElement('afterend',box);
        getComputedStyle(box).gridTemplateRows;
      }
      error.textContent = field.validity.typeMismatch ? 'Enter a valid email address.' : field===select ? 'Choose a topic.' : 'This field is required.';
      error.parentElement.inert=false;
      control.setAttribute('aria-invalid','true');
      control.setAttribute('aria-describedby',error.id);
      first ??= control;
    }
    if (first) {
      e.preventDefault();
      e.stopImmediatePropagation();
      first.focus();
    }
  },true);
}

function buildVideoPlayer(video) {
  const player=document.createElement('div');
  player.className='player';
  const bar=document.createElement('div');
  bar.className='playback';
  bar.setAttribute('role','group');
  bar.setAttribute('aria-label','Playback controls');
  function action(label,handler) {
    const b=document.createElement('button');
    b.type='button';
    b.textContent=label;
    b.addEventListener('click',handler);
    return b;
  }
  function slider(label,max,value,step) {
    const s=document.createElement('input');
    s.type='range'; s.min=0; s.max=max; s.step=step; s.value=value;
    s.setAttribute('aria-label',label);
    return s;
  }
  const status=document.createElement('output');
  status.className='player-status';
  status.setAttribute('aria-live','polite');
  function togglePlay() {
    if (!video.paused) { video.pause(); return; }
    video.play().catch(()=>showStatus(status,'This file could not play here. Open the original video below.'));
  }
  const play=action('Play',togglePlay);
  const seek=slider('Seek video',1,0,.1);
  seek.disabled=true;
  const time=document.createElement('span');
  time.className='timecode';
  const mute=action('Mute',()=>{video.muted=!video.muted;});
  const volume=slider('Volume',1,1,.05);
  volume.className='volume';
  const screen=action('Full screen',async()=>{
    try {
      if (document.fullscreenElement===player) await document.exitFullscreen();
      else await player.requestFullscreen();
    } catch {showStatus(status,'Full screen is unavailable in this view.');}
  });
  screen.hidden=!player.requestFullscreen;
  function clock(seconds) {
    seconds=Number.isFinite(seconds)?Math.floor(seconds):0;
    return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
  }
  function fill(s) {s.style.setProperty('--fill',(Number(s.value)/Number(s.max)*100)+'%');}
  function timing() {
    if (Number.isFinite(video.duration) && video.duration>0) {
      seek.disabled=false;
      seek.max=video.duration;
    }
    seek.value=video.currentTime;
    time.textContent=clock(video.currentTime)+' / '+clock(video.duration);
    seek.setAttribute('aria-valuetext',time.textContent);
    fill(seek);
  }
  seek.addEventListener('input',()=>{if (Number.isFinite(video.duration)) video.currentTime=Number(seek.value);fill(seek);});
  volume.addEventListener('input',()=>{video.volume=Number(volume.value);video.muted=false;});
  video.addEventListener('volumechange',()=>{
    const silent=video.muted||video.volume===0;
    mute.textContent=silent?'Unmute':'Mute';
    if (silent && !video.muted) video.muted=true;
    volume.value=video.muted?0:video.volume;
    fill(volume);
  });
  mute.addEventListener('click',()=>{if (!video.muted && video.volume===0) video.volume=.5;});
  player.addEventListener('fullscreenchange',()=>{screen.textContent=document.fullscreenElement===player?'Exit full screen':'Full screen';});
  video.addEventListener('click',togglePlay);
  video.addEventListener('play',()=>{play.textContent='Pause';showStatus(status,'');});
  video.addEventListener('pause',()=>{play.textContent='Play';});
  video.addEventListener('error',()=>showStatus(status,'Playback unavailable. Open the original video below.'));
  ['loadedmetadata','timeupdate','durationchange','ended'].forEach(event=>video.addEventListener(event,timing));
  video.controls=false;
  video.preload='metadata';
  bar.append(play,seek,time,mute,volume,screen);
  player.append(video,bar,status);
  timing();fill(volume);
  return player;
}
