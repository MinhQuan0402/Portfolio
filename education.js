function initEducation() {
  const schools = EDUCATION_DATA;
  const timeline = $('#timeline');
  const nav = $('#chapter-nav');
  for (const [index, school] of schools.entries()) {
    const article = element('article','school');
    article.id = 'school-'+school.stage.toLowerCase();
    const body = element('div','school-story');
    const period = element('p','school-period',school.stage+' / '+school.period);
    const tags = element('div','tags chapter-tags');
    tags.append(...school.tags.slice(0,4).map(tag=>element('span','tag',tag)));
    const milestones = element('details');
    const list = element('ul');
    list.append(...school.achievements.map(item=>element('li','',item)));
    milestones.append(element('summary','','Skills and milestones'),list);
    body.append(period,element('h3','',school.institution),element('p','degree',school.degree),element('p','school-description',school.desc),tags,milestones);
    const figure = element('figure','chapter-media');
    if (school.stage==='Primary') {
      const canvas = element('canvas','scratch-scene');
      canvas.width=256;
      canvas.height=120;
      canvas.setAttribute('role','img');
      canvas.setAttribute('aria-label','Pixel character jumping across a forest clearing');
      figure.append(canvas,element('figcaption','','Scratch-inspired animation study'));
      initPixelScene(canvas);
    } else {
      const isCertificate = school.stage==='Secondary';
      const src = isCertificate?'images/cert/cyber_cert.jpg':'images/projects/iwp.png';
      const label = isCertificate?'Cybersecurity course certificate':'Dark Forest Roguevania';
      const button = element('button','chapter-image '+(isCertificate?'document-mount':'game-still'));
      button.type='button';
      button.setAttribute('aria-label','Enlarge '+label);
      const img = element('img');
      img.alt=label;
      img.loading='lazy';
      img.src=isCertificate?'images/education/cyber_cert-thumb.webp':src;
      button.append(img);
      button.addEventListener('click',()=>openMedia(src,label));
      figure.append(button,element('figcaption','',isCertificate?'Cybersecurity course · 2021':'Dark Forest Roguevania · Unity gameplay'));
    }
    article.append(figure,body);
    timeline.append(article);
    const tab = element('button','',school.stage);
    tab.type='button';
    tab.setAttribute('aria-controls',article.id);
    tab.setAttribute('aria-label','Chapter '+(index+1)+', '+school.institution);
    nav.append(tab);
  }
  for (const award of [...ACHIEVEMENTS_DATA.certificates].reverse()) {
    const item=element('details','award');
    const summary=element('summary');
    const thumb=element('img','award-thumb');
    thumb.src=award.src.replace('/cert/','/education/').replace('.jpg','-thumb.webp');
    thumb.loading='lazy';
    thumb.alt='';
    const label=element('span','award-label');
    label.append(element('small','',award.year),element('strong','',award.title.trim()));
    summary.append(thumb,label);
    const isPhoto=award.src.endsWith('/dl_y1_sem1.jpg');
    const show=element('button','',isPhoto?'View ceremony photo ↗':'View certificate ↗');
    show.type='button';
    show.addEventListener('click',()=>openMedia(award.src,award.title.trim()));
    item.append(summary,element('p','issuer',award.issuer),element('p','',award.desc),show);
    $('#awards').append(item);
  }
  initEducationReel();
  initSchoolNavigation(timeline,nav);
}

function initEducationReel() {
  const photos=[
    {file:'dl_y1_sem1',term:'Year 1 · Semester 1'},
    {file:'dl_y1_sem2',term:'Year 1 · Semester 2'},
    {file:'dl_y2_sem1',term:'Year 2 · Semester 1'}
  ];
  const reel=$('.education-reel'), screen=reel.querySelector('.reel-screen');
  const play=$('#reel-play'), frames=$('#reel-frames');
  let current=0, paused=false, visible=false, timer;
  for (const [index,photo] of photos.entries()) {
    const img=element('img','reel-photo');
    img.alt='';
    img.loading='lazy';
    img.src='images/education/'+photo.file+'.webp';
    screen.append(img);
    const button=element('button','reel-frame');
    button.type='button';
    button.setAttribute('aria-label','Show '+photo.term+' ceremony photo');
    button.addEventListener('click',()=>{paused=true; select(index);});
    frames.append(button);
  }
  const images=screen.querySelectorAll('img');
  function syncPlayback() {
    clearTimeout(timer);
    const enabled=!paused && !displayPreferences.reduced;
    const running=enabled && visible && activePage==='education' && !document.hidden && !$('#media-dialog').open;
    reel.classList.toggle('running',running);
    play.hidden=displayPreferences.reduced;
    play.textContent=enabled?'Ⅱ':'▶';
    play.setAttribute('aria-label',(enabled?'Pause':'Play')+' slideshow');
    play.title=play.getAttribute('aria-label');
    if (running) timer=setTimeout(()=>select((current+1)%photos.length),5000);
  }
  function select(index) {
    current=index;
    images.forEach((img,i)=>img.classList.toggle('current',i===index));
    [...frames.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    $('#reel-term').textContent=photos[index].term;
    screen.setAttribute('aria-label','Enlarge Director’s List ceremony photo, '+photos[index].term);
    syncPlayback();
  }
  screen.addEventListener('click',()=>{
    const photo=photos[current];
    openMedia('images/cert/'+photo.file+'.jpg','Director’s List · '+photo.term);
    syncPlayback();
  });
  play.addEventListener('click',()=>{paused=!paused; syncPlayback();});
  reel.addEventListener('focusin',event=>{
    if (!reel.contains(event.relatedTarget) && event.target.matches(':focus-visible')) {
      paused=true;
      syncPlayback();
    }
  });
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting; syncPlayback();}).observe(reel);
  $('#media-dialog').addEventListener('close',syncPlayback);
  for (const event of ['visibilitychange','portfolio:navigate','displaychange']) document.addEventListener(event,syncPlayback);
  select(0);
}

function initSchoolNavigation(track,nav) {
  const chapters=[...track.children], buttons=[...nav.children], journey=$('#journey');
  const bar=journey.querySelector('.journey-bar');
  let horizontal=false, current=0, frame=0, wheelFrame=0, target=0;
  function jump(index) {
    cancelAnimationFrame(wheelFrame);
    wheelFrame=0;
    const behavior=displayPreferences.reduced?'instant':'smooth';
    if (horizontal) track.scrollTo({left:index*track.clientWidth,behavior});
    else chapters[index].scrollIntoView({block:'start',behavior});
  }
  function update() {
    frame=0;
    if (activePage!=='education') return;
    let position=0;
    if (horizontal) position=track.scrollLeft/Math.max(1,track.clientWidth);
    else {
      const readingLine=bar.offsetHeight+Math.min(innerHeight*.15,chapters[0].offsetHeight*.4);
      chapters.forEach((chapter,i)=>{if (chapter.getBoundingClientRect().top<=readingLine) position=i;});
    }
    current=Math.max(0,Math.min(chapters.length-1,Math.round(position)));
    buttons.forEach((b,i)=>b.setAttribute('aria-current',i===current?'step':'false'));
    journey.style.setProperty('--journey-progress',(1+position)/chapters.length);
    if (horizontal) {
      const scrollbar=track.offsetHeight-track.clientHeight;
      track.style.setProperty('--chapter-height',(chapters[current].offsetHeight+scrollbar)+'px');
    }
  }
  function schedule() {
    if (activePage==='education' && !frame) frame=requestAnimationFrame(update);
  }
  function layout() {
    if (activePage!=='education') return;
    const previous=current;
    horizontal=getComputedStyle(track).getPropertyValue('--wide-track').trim()==='1' && !displayPreferences.reduced && document.documentElement.dataset.text!=='large';
    journey.classList.toggle('horizontal',horizontal);
    track.tabIndex=horizontal?0:-1;
    cancelAnimationFrame(wheelFrame);
    wheelFrame=0;
    track.scrollLeft=horizontal?previous*track.clientWidth:0;
    update();
  }
  buttons.forEach((b,i)=>b.addEventListener('click',()=>jump(i)));
  track.addEventListener('focusin',event=>{
    const chapter=event.target.closest('.school');
    if (horizontal && chapter && event.target.matches(':focus-visible')) jump(chapters.indexOf(chapter));
  });
  track.addEventListener('keydown',e=>{
    if (!horizontal || e.target!==track || e.altKey || e.ctrlKey || e.metaKey) return;
    const index={ArrowLeft:current-1,ArrowRight:current+1,Home:0,End:chapters.length-1}[e.key];
    if (index===undefined) return;
    e.preventDefault();
    jump(Math.max(0,Math.min(index,chapters.length-1)));
  });
  // Translate vertical wheel input only inside the chapter track. Its ends release the page.
  track.addEventListener('wheel',event=>{
    if (!horizontal || event.ctrlKey || event.shiftKey || Math.abs(event.deltaX)>=Math.abs(event.deltaY)) return;
    const from=wheelFrame?target:track.scrollLeft;
    const unit=event.deltaMode===1?parseFloat(getComputedStyle(track).lineHeight):event.deltaMode===2?track.clientWidth:1;
    const end=Math.max(0,Math.min(track.scrollWidth-track.clientWidth,from+event.deltaY*unit));
    if (Math.abs(end-from)<.5) return;
    event.preventDefault();
    target=end;
    if (wheelFrame) return;
    function glide() {
      const remaining=target-track.scrollLeft;
      if (Math.abs(remaining)<2) {track.scrollLeft=target; wheelFrame=0; return;}
      track.scrollLeft+=remaining*.26;
      wheelFrame=requestAnimationFrame(glide);
    }
    wheelFrame=requestAnimationFrame(glide);
  },{passive:false});
  track.addEventListener('pointerdown',()=>{cancelAnimationFrame(wheelFrame);wheelFrame=0;});
  track.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('scroll',()=>{if (!horizontal) schedule();},{passive:true});
  const observer=new ResizeObserver(schedule);
  chapters.forEach(chapter=>observer.observe(chapter));
  new ResizeObserver(()=>{
    journey.style.setProperty('--bar-height',bar.offsetHeight+'px');
    schedule();
  }).observe(bar);
  window.addEventListener('resize',layout);
  for (const event of ['portfolio:navigate','displaychange']) document.addEventListener(event,layout);
  document.fonts.ready.then(layout);
}

// A small original animation to illustrate the first chapter's Scratch loops.
function initPixelScene(canvas) {
  const ctx=canvas.getContext('2d');
  if (!ctx) return;
  const scenery=document.createElement('canvas');
  scenery.width=canvas.width;
  scenery.height=canvas.height;
  const bg=scenery.getContext('2d');
  const width=canvas.width, height=canvas.height, ground=93;
  function rect(context,color,x,y,w,h) {
    context.fillStyle=color;
    context.fillRect(Math.round(x),Math.round(y),w,h);
  }
  const sky=bg.createLinearGradient(0,0,0,ground);
  sky.addColorStop(0,'#c09a77');
  sky.addColorStop(.7,'#f5d69e');
  bg.fillStyle=sky;
  bg.fillRect(0,0,width,height);
  for (let y=-13;y<=13;y++) {
    const half=Math.floor(Math.sqrt(169-y*y));
    rect(bg,'#fff0ba',174-half,29+y,half*2+1,1);
  }
  function ridge(color,level,scale,phase) {
    for (let x=0;x<width;x+=2) {
      const line=Math.round(level+Math.sin(x/27+phase)*scale+Math.sin(x/11+phase)*scale*.38);
      rect(bg,color,x,line,2,height-line);
    }
  }
  ridge('#b1a884',51,8,1);
  ridge('#889780',62,10,3);
  ridge('#637e71',76,11,6);
  function pine(x,base,size,color) {
    for (let y=0;y<size;y+=2) {
      const half=Math.floor(y*.25)+(Math.floor(y/5)%2);
      rect(bg,color,x-half,base-size+y,half*2+1,2);
    }
    rect(bg,color,x-1,base-1,3,4);
  }
  for (let i=0;i<44;i++) pine(i*6,85+(i*7)%8,12+(i*13)%22,'#487467');
  for (const x of [4,17,25,116,123,232,247]) pine(x,97,22+(x*7)%30,'#28594e');
  rect(bg,'#86ae74',0,ground,width,3);
  rect(bg,'#37594b',0,ground+3,width,4);
  rect(bg,'#203e38',0,ground+7,width,height-ground-7);
  for (let i=0;i<68;i++) rect(bg,i%3?'#38574b':'#536a54',(i*41)%width,ground+8+(i*13)%18,2+i%3,1);
  const sprite=['  hhhh  ',' hhhhhf ','  affa  ','  ssff  ','r jjj   ','rrjjjs  ','  bbb   ','  b b   '];
  const palette={h:'#273f37',f:'#ffdcaa',a:'#342e2b',s:'#e99d71',j:'#4c7973',b:'#263c38',r:'#cb6959'};
  let frame=0, elapsed=0, last=0, visible=false;
  function draw(t) {
    ctx.drawImage(scenery,0,0);
    const phase=(t%6000)/6000;
    const x=Math.round(-16+phase*(width+32));
    const jump=Math.max(0,1-((x-159)/28)**2);
    const y=ground-17-Math.round(jump*21);
    if (phase<.61 || phase>.89) {
      const bob=Math.round(Math.sin(t/230)*1.5);
      rect(ctx,'#534e34',162,51+bob,3,8);
      rect(ctx,'#ffe98c',160,53+bob,5,4);
      rect(ctx,'#fffad1',162,51+bob,1,7);
    }
    sprite.forEach((row,iy)=>[...row].forEach((pixel,ix)=>{
      if (pixel!==' ') rect(ctx,palette[pixel],x+ix*2,y+iy*2,2,2);
    }));
    const stride=jump?1:Math.floor(t/130)%2;
    rect(ctx,'#202f2c',x+3-stride,y+15,4,2);
    rect(ctx,'#202f2c',x+8+stride,y+15,4,2);
  }
  function tick(now) {
    if (!last) last=now;
    if (now-last>=48) {
      elapsed+=Math.min(now-last,100);
      last=now;
      draw(elapsed);
    }
    frame=requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last=0;
    if (visible && activePage==='education' && !displayPreferences.reduced && !document.hidden) frame=requestAnimationFrame(tick);
  }
  elapsed=1600;
  draw(elapsed);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();}).observe(canvas);
  for (const event of ['displaychange','portfolio:navigate','visibilitychange']) document.addEventListener(event,sync);
}
