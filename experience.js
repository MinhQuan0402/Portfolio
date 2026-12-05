// One extra label covers the trailing edge as the track shifts by one label.
function initHomeStripe(rail) {
  const track = element('div','rail-track');
  const label = element('span','','HOME  /');
  track.append(label);
  rail.append(track);
  function fitRibbon() {
    const labelWidth = label.getBoundingClientRect().width;
    if (!labelWidth || !rail.clientWidth) return;
    const needed = Math.ceil(rail.getBoundingClientRect().width / labelWidth) + 1;
    track.style.setProperty('--rail-shift', -labelWidth + 'px');
    while (track.childElementCount > needed) track.lastElementChild.remove();
    while (track.childElementCount < needed) track.append(label.cloneNode(true));
  }
  const observer = new ResizeObserver(fitRibbon);
  observer.observe(rail);
  observer.observe(label);
  fitRibbon();
}

function initGreeting() {
  const text='Hello, I’m Minh Quan!';
  const output=$('#typewriter');
  const scene=$('.hero-scene');
  let timer, visible=false;
  function reset() {
    clearTimeout(timer);
    output.textContent=text;
    if (!visible || activePage!=='home' || document.hidden || displayPreferences.reduced) return;
    let count=0, direction=1;
    function tick() {
      count+=direction;
      output.textContent=text.slice(0,count);
      let delay=direction===1?75:32;
      if (count===text.length) {direction=-1;delay=3600;}
      if (!count) {direction=1;delay=350;}
      timer=setTimeout(tick,delay);
    }
    tick();
  }
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;reset();}).observe(scene);
  ['portfolio:navigate','displaychange','visibilitychange'].forEach(event=>document.addEventListener(event,reset));
}

function initHomeChapters() {
  const home = $('#home');
  const intro = $('#home-intro'), stage = intro.querySelector('.hero-scene');
  const spine = $('.home-chapters'), workshop = $('#home-workshop');
  const buttons = [...spine.querySelectorAll('button')];
  const chapters = buttons.map(button => document.getElementById(button.getAttribute('aria-controls')));
  const wide = matchMedia('(min-width:53em)');
  const clamp = value => Math.max(0,Math.min(1,value));
  let frame = 0, pinned = false;

  for (const [index,button] of buttons.entries()) {
    button.addEventListener('click', () => {
      const chapter = chapters[index];
      chapter.focus({preventScroll:true});
      chapter.scrollIntoView({block:'start',behavior:displayPreferences.reduced?'instant':'smooth'});
    });
  }
  function update() {
    frame = 0;
    if (activePage!=='home') return;
    const rect = home.getBoundingClientRect(), introRect = intro.getBoundingClientRect();
    const threshold = innerHeight * .46;
    let current = 0;
    for (const [index,chapter] of chapters.entries()) {
      if (chapter.getBoundingClientRect().top <= threshold) current = index;
    }
    if (rect.bottom <= innerHeight+1) current = chapters.length-1;
    buttons.forEach((button,index) => {
      if (index===current) button.setAttribute('aria-current','location');
      else button.removeAttribute('aria-current');
    });
    const progress = clamp(-rect.top / Math.max(1,rect.height-innerHeight));
    spine.style.setProperty('--home-progress',progress.toFixed(4));
    if (displayPreferences.reduced) {
      stage.style.removeProperty('--intro-travel');
      workshop.style.removeProperty('--workshop-entry');
      return;
    }
    const run = pinned ? introRect.height-stage.offsetHeight : introRect.height;
    stage.style.setProperty('--intro-travel',clamp(-introRect.top/Math.max(1,run)).toFixed(4));
    const entry = clamp((workshop.getBoundingClientRect().top/innerHeight-.18)/.8);
    workshop.style.setProperty('--workshop-entry',entry.toFixed(4));
  }
  function schedule() {
    if (!frame && activePage==='home') frame=requestAnimationFrame(update);
  }
  function layout() {
    if (activePage!=='home') return;
    const bar = wide.matches ? 0 : spine.offsetHeight;
    const chrome = $('.masthead').offsetHeight + home.querySelector('.home-rail').offsetHeight + bar;
    home.style.setProperty('--home-chrome',chrome+'px');
    home.style.setProperty('--chapter-bar',bar+'px');
    const height = stage.offsetHeight;
    pinned = wide.matches && !displayPreferences.reduced && document.documentElement.dataset.text!=='large' && height < innerHeight && innerHeight-chrome > innerHeight*.65;
    intro.style.setProperty('--scene-height',height+'px');
    intro.classList.toggle('pinned',pinned);
    schedule();
  }
  const observer = new ResizeObserver(layout);
  [stage,spine,$('.masthead'),home.querySelector('.home-rail')].forEach(el=>observer.observe(el));
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',layout);
  ['portfolio:navigate','displaychange'].forEach(event=>document.addEventListener(event,layout));
  document.fonts.ready.then(layout);
  layout();
}

function initShowcase() {
  const track=$('#selected'), container=$('#showcase'), play=$('#deck-play');
  const slides=[...track.children];
  let current=0, timer, paused=false, visible=false, explicitPlay=false;
  function measure() {return Math.max(1,track.clientWidth);}
  function go(index, animate=true) {
    const next=(index+slides.length)%slides.length;
    track.scrollTo({left:next*measure(),behavior:animate && !displayPreferences.reduced?'smooth':'instant'});
  }
  function update() {
    if (!track.clientWidth) return;
    current=Math.max(0,Math.min(slides.length-1,Math.round(track.scrollLeft/measure())));
    $('#deck-position').textContent=String(current+1).padStart(2,'0')+' / '+slides.length;
    slides.forEach((slide,i)=>slide.tabIndex=i===current?0:-1);
  }
  function autoplay() {
    clearInterval(timer);
    const reduced=displayPreferences.reduced;
    play.textContent=reduced?'Autoplay off':paused?'Play autoplay':'Pause autoplay';
    play.disabled=reduced;
    if (!visible || reduced || paused || document.hidden || activePage!=='home' ||
        (!explicitPlay && container.matches(':hover,:focus-within')) || document.querySelector('dialog[open]')) return;
    timer=setInterval(()=>{if (!document.querySelector('dialog[open]')) go(current+1);},5500);
  }
  $('#deck-next').addEventListener('click',()=>go(current+1));
  $('#deck-prev').addEventListener('click',()=>go(current-1));
  play.addEventListener('click',()=>{paused=!paused;explicitPlay=!paused;autoplay();});
  track.addEventListener('keydown',event=>{
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    track.focus({preventScroll:true});
    if (event.key==='Home') go(0);
    else if (event.key==='End') go(slides.length-1);
    else go(current+(event.key==='ArrowLeft'?-1:1));
  });
  track.addEventListener('scroll',update,{passive:true});
  new ResizeObserver(()=>{go(current,false);update();}).observe(track);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;autoplay();},{threshold:.15}).observe(container);
  ['mouseenter','mouseleave','focusin'].forEach(e=>container.addEventListener(e,()=>{explicitPlay=false;autoplay();}));
  container.addEventListener('focusout',()=>requestAnimationFrame(autoplay));
  ['portfolio:navigate','visibilitychange','displaychange'].forEach(e=>document.addEventListener(e,autoplay));
  update();
}

function initJourney() {
  const journey=$('#journey'), pin=$('.journey-pin'), track=$('#timeline');
  const chapters=[...track.children], nav=$('#chapter-nav');
  let distance=0, pinned=false, frame=0;
  function offset() {return journey.getBoundingClientRect().top+window.scrollY;}
  function jump(index, animate=true) {
    const behavior=animate && !displayPreferences.reduced?'smooth':'instant';
    if (pinned) window.scrollTo({top:offset()+index*track.clientWidth,behavior});
    else chapters[index].scrollIntoView({block:'start',behavior});
  }
  const buttons=chapters.map((chapter,index)=>{
    const button=element('button','',String(index+1).padStart(2,'0'));
    button.setAttribute('aria-label','Chapter '+(index+1)+', '+EDUCATION_DATA[index].institution);
    button.addEventListener('click',()=>jump(index));
    nav.append(button);
    chapter.addEventListener('focusin',()=>{if (pinned) jump(index);});
    return button;
  });
  function update() {
    frame=0;
    if (activePage!=='education') return;
    let index=0, progress=0;
    if (pinned) {
      const travelled=Math.max(0,Math.min(distance,window.scrollY-offset()));
      track.scrollLeft=travelled;
      progress=distance?travelled/distance:0;
      index=Math.round(progress*(chapters.length-1));
    } else {
      chapters.forEach((el,i)=>{if (el.getBoundingClientRect().top<=innerHeight*.5) index=i;});
      progress=index/(chapters.length-1);
    }
    journey.style.setProperty('--journey-progress',progress);
    buttons.forEach((b,i)=>b.setAttribute('aria-current',i===index?'step':'false'));
  }
  function layout() {
    if (activePage!=='education') return;
    const hasRoom=getComputedStyle(pin).getPropertyValue('--allow-horizontal').trim()==='1';
    const eligible=hasRoom && !displayPreferences.reduced && document.documentElement.dataset.text!=='large';
    journey.classList.toggle('horizontal',eligible);
    const inset=eligible?parseFloat(getComputedStyle(pin).top):0;
    pinned=eligible && pin.offsetHeight+inset*2<=innerHeight;
    journey.classList.toggle('horizontal',pinned);
    distance=pinned?track.scrollWidth-track.clientWidth:0;
    journey.style.height=pinned?(distance+pin.offsetHeight)+'px':'';
    if (!pinned) track.scrollLeft=0;
    update();
  }
  // An expanded milestone list can exceed the viewport. Keep that chapter readable.
  track.addEventListener('disclosurelayout',event=>{
    const chapter=event.target.closest('.school');
    if (!chapter) return;
    const wasPinned=pinned;
    layout();
    if (wasPinned!==pinned) jump(chapters.indexOf(chapter),false);
  });
  window.addEventListener('resize',layout);
  document.documentElement.addEventListener('transitionend',event=>{
    if (event.target===document.documentElement && event.propertyName==='font-size') layout();
  });
  document.fonts.ready.then(layout);
  ['portfolio:navigate','displaychange'].forEach(event=>document.addEventListener(event,layout));
  window.addEventListener('scroll',()=>{if (!frame && activePage==='education') frame=requestAnimationFrame(update);},{passive:true});
  layout();
}

document.querySelectorAll('.home-rail').forEach(initHomeStripe);
initGreeting();
initHomeChapters();
initShowcase();
initJourney();
