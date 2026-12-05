const $ = selector => document.querySelector(selector);
const categories = {game:'Games', engine:'Engines & graphics', xr:'XR', web:'Web', database:'Database'};
const summaries = {
  'Every Second Count':'A text-based home exploration game and my first five-person development project.',
  'Computer Graphic Modeling and Animation':'A character built from procedural meshes and animated with a C++ state machine.',
  'Ever-first OpenGL Game':'A custom 2D engine for enemies, projectiles and collision detection.',
  'Robot Animation Engine':'A robot rig animated through parent-child transforms in a 3D OpenGL scene.',
  'Orbit Escape':'A platformer where gravity and momentum carry the astronaut between planets.',
  'Interactive Quiz Platform with Cloud/Local MySQL Database':'A C++ quiz system backed by local and cloud MySQL leaderboards.',
  '3D Interactive Horror Environment':'A puzzle environment lit by custom GLSL shaders and event-driven lighting.',
  'Angry Block':'A 2D rigid-body engine with collision detection and impulse resolution.',
  'Horror Carnival':'A four-person carnival game. I built the shared physics system and a mini-game.',
  'Ever First Portfolio':'My first responsive portfolio, built with HTML and CSS.',
  'GASI Website':'An astronomy learning site with JavaScript quizzes, audio and mini-games.',
  'Race Up':'An endless Unity driving game with procedurally spawned obstacles.',
  '2D Action Platformer':'A Unity platformer built around player movement and enemy state machines.',
  '2D Action Game':'An OpenGL action game with modular combat, AI and inventory systems.',
  'Megero':'A native Android game built with Java and XML.',
  '3D Custom Shader Scene':'A real-time Unity scene built to explore ShaderLab and HLSL.',
  'Post Processing 3D Action Game':'An action game exploring custom shaders and post-processing in Unity.',
  'Around Us':'A networked social deduction game with synchronized movement, tasks and voting.',
  'AR Science Explorer':'An Android learning app that places interactive science models into the room.',
  'Dark Forest Roguevania':'A pixel-art combat system with five weapon types and a multi-phase boss.',
  'Developer Portfolio':'A framework-free portfolio that brings my technical work into one place.'
};
const selectedTitles = ['Dark Forest Roguevania','Horror Carnival','Around Us'];
const routes = {home:'Home', projects:'Projects', about:'About me', education:'Education', contact:'Contact', settings:'Settings'};
let activePage;
let transition;
let routeVersion = 0;
let openChatOnArrival=false;

function focusChat() {
  $('.chat-panel').scrollIntoView({block:'center',behavior:displayPreferences.reduced?'instant':'smooth'});
  $('#question').focus({preventScroll:true});
}
document.querySelectorAll('[data-open-chat]').forEach(control=>control.addEventListener('click',()=>{
  if (activePage==='about') focusChat();
  else openChatOnArrival=true;
}));

function setMenu(open) {
  const nav=$('#navigation');
  nav.classList.toggle('open',open);
  nav.inert=!open && $('#menu-toggle').getClientRects().length>0;
  $('#menu-toggle').setAttribute('aria-expanded',String(open));
}
$('#menu-toggle').addEventListener('click',()=>setMenu(!$('#navigation').classList.contains('open')));
document.addEventListener('pointerdown',e=>{
  if ($('#navigation').classList.contains('open') && !e.target.closest('#navigation,#menu-toggle')) setMenu(false);
});
new ResizeObserver(([entry])=>{
  setMenu(Boolean(entry.contentRect.width && $('#navigation').classList.contains('open')));
}).observe($('#menu-toggle'));
document.addEventListener('keydown',e=>{
  if (e.key==='Escape' && $('#navigation').classList.contains('open')) {
    setMenu(false);
    $('#menu-toggle').focus();
  }
});
function route(initial=false) {
  const key = location.hash.slice(1);
  if (key==='main' && activePage) return;
  const page = Object.hasOwn(routes,key) ? key : 'home';
  setMenu(false);
  const version = ++routeVersion;
  transition?.skipTransition();
  if (activePage===page) return;
  const apply = () => {
    if (version!==routeVersion) return;
    document.querySelectorAll('dialog[open]').forEach(d=>d.close());
    document.querySelectorAll('.page').forEach(p=>{ p.hidden = p.id!==page; });
    document.querySelectorAll('#navigation a').forEach(a=>{
      if (a.hash==='#'+page) a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    });
    activePage = page;
    document.title = (page==='home'?'Game developer':routes[page])+' — Minh Quan';
    if (!initial) $('#main').focus({preventScroll:true});
    window.scrollTo({top:0,behavior:'instant'});
    if (page==='contact') loadCaptcha();
    document.dispatchEvent(new Event('portfolio:navigate'));
    if (page==='about' && openChatOnArrival) focusChat();
    openChatOnArrival=false;
  };
  if (!initial && !displayPreferences.reduced && document.startViewTransition) {
    transition = document.startViewTransition(apply);
  } else {
    apply();
    if (!initial && !displayPreferences.reduced) {
      const section = document.getElementById(page);
      section.classList.add('entering');
      section.addEventListener('animationend',()=>section.classList.remove('entering'),{once:true});
    }
  }
}
window.addEventListener('hashchange',()=>route());
document.addEventListener('click',e=>{
  const link=e.target.closest('a[href^="#"]');
  if (link && link.hash==='#'+activePage) {setMenu(false);window.scrollTo({top:0});}
});
$('#top').addEventListener('click',()=>window.scrollTo({top:0,behavior:displayPreferences.reduced?'instant':'smooth'}));

function element(tag,cls,text) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text) el.textContent = text;
  return el;
}
function makeCard(project) {
  const card = element('button','card');
  card.type = 'button';
  card.setAttribute('aria-label','Open '+project.title);
  const picture = element('span','card-image');
  const img = element('img');
  img.src = 'images/projects/'+project.images[0];
  img.alt = '';
  img.loading = 'lazy';
  picture.append(img);
  const copy = element('span','card-copy');
  copy.append(element('span','card-kicker',project.year+'  /  '+categories[project.category]),
    element('span','card-title',project.title),element('span','card-summary',summaries[project.title]));
  const bottom = element('span','card-bottom',project.tech.slice(0,2).join('  /  '));
  bottom.append(element('span','card-arrow','↗'));
  card.append(picture,copy,bottom);
  card.addEventListener('click',()=>openProject(project));
  return card;
}
const featuredOrder = [...selectedTitles.map(title=>PROJECTS_DATA.find(p=>p.title===title)),
  ...PROJECTS_DATA.filter(p=>!selectedTitles.includes(p.title)).reverse()];
featuredOrder.forEach(p=>$('#selected').append(makeCard(p)));
function renderArchive(filter) {
  const projects = PROJECTS_DATA.filter(p=>filter==='all'||p.category===filter).reverse();
  replaceWithFade($('#archive'),()=>{
    $('#archive').replaceChildren(...projects.map(makeCard));
    $('#project-count').textContent = projects.length+(projects.length===1?' project':' projects');
  });
  document.querySelectorAll('#filters button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));
}
for (const [key,name] of Object.entries({all:'All projects',...categories})) {
  const btn = element('button','',name);
  btn.dataset.filter = key;
  btn.addEventListener('click',()=>{if (btn.getAttribute('aria-pressed')!=='true') renderArchive(key);});
  $('#filters').append(btn);
}
renderArchive('all');

function openProject(p) {
  const detail = $('#project-detail');
  const title = element('h2','',p.title);
  title.id = 'project-title';
  const team = p.creator===1?'Solo project':'Team of '+p.creator;
  const status = p.status==='completed'?'Completed':'In progress';
  detail.replaceChildren(element('p','meta',[p.year,categories[p.category],team,status].join('  /  ')),title,
    element('p','',summaries[p.title]));
  const tags = element('div','tags');
  tags.append(...p.tech.map(t=>element('span','tag',t)));
  detail.append(tags,element('h3','','Inside the project'),element('p','',p.desc),
    element('h3','','What I learned'),element('p','',p.reason),element('h3','','Gallery'));
  const gallery = element('div','gallery');
  p.images.forEach((file,i)=>{
    const btn = element('button');
    const img = element('img');
    img.src = 'images/projects/'+file;
    img.alt = p.title+' screenshot '+(i+1);
    btn.setAttribute('aria-label','Enlarge '+img.alt);
    btn.append(img);
    btn.addEventListener('click',()=>openMedia(img.src,img.alt));
    gallery.append(btn);
  });
  detail.append(gallery);
  if (p.video) {
    const src = 'videos/projects/'+p.video;
    const video = element('video');
    video.src = src;
    video.controls = true;
    video.preload = 'none';
    video.playsInline = true;
    video.poster = 'images/projects/'+p.images[0];
    const link = element('a','media-link','Open original video ↗');
    link.href = src;
    link.target = '_blank';
    link.rel = 'noopener';
    detail.append(element('h3','','Project footage'),buildVideoPlayer(video),link);
  }
  showPanel($('#project-dialog'));
  $('#project-dialog').scrollTop = 0;
}
document.querySelectorAll('dialog').forEach(dialog=>{
  dialog.querySelector('.close').addEventListener('click',()=>dismissPanel(dialog));
  dialog.addEventListener('cancel',e=>{e.preventDefault();dismissPanel(dialog);});
  dialog.addEventListener('click',e=>{
    const r = dialog.getBoundingClientRect();
    if (e.target===dialog && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)) dismissPanel(dialog);
  });
});
$('#project-dialog').addEventListener('close',()=>{
  if (!$('#project-dialog').open) $('#project-detail').replaceChildren();
});

const chapterNames = ['First experiments','Learning to build','Programming worlds'];
EDUCATION_DATA.forEach((s,index)=>{
  const section = element('article','school');
  const body = element('div');
  const list = element('ul');
  list.append(...s.achievements.map(a=>element('li','',a)));
  const more = element('details');
  more.append(element('summary','','Skills and milestones'),list);
  body.append(element('h2','',s.institution),element('h3','',s.degree),element('p','',s.desc),more);
  const chapter = element('header','chapter-cover');
  chapter.append(element('span','micro','Chapter 0'+(index+1)),element('strong','',chapterNames[index]),element('span','meta',s.period));
  const tags = element('div','tags chapter-tags');
  tags.append(...s.tags.slice(0,4).map(tag=>element('span','tag',tag)));
  body.prepend(tags);
  section.append(chapter,body);
  $('#timeline').append(section);
});
[...ACHIEVEMENTS_DATA.certificates].reverse().forEach(a=>{
  const item = element('details','award');
  const summary = element('summary');
  summary.append(element('span','',a.year),a.title.trim());
  const show = element('button','','View certificate ↗');
  show.addEventListener('click',()=>openMedia(a.src,a.title));
  item.append(summary,element('p','',a.issuer),element('p','',a.desc),show);
  $('#awards').append(item);
});

// The guide uses the portfolio itself as its source and runs entirely in the browser.
const topics = [
  {match:/contact|email|reach|hire|hiring|internship|available|availability|opportunit/i, answer:'For roles, internships and collaborations, email Quan at ngminhquan.2004@gmail.com. You can also send the project brief through the contact page.',url:'#contact',label:'Get in touch'},
  {match:/team|collaborat|contribut|responsibilit|role on/i, answer:'On Horror Carnival, a four-person project, Quan built the shared physics subsystem, developed a mini-game and scripted event-triggered horror sequences.',project:'Horror Carnival'},
  {match:/skill|tool|stack|language|engine|good at|speciali|strength/i,answer:'Quan focuses on gameplay and engine programming. He uses C++ and OpenGL for physics and rendering, and C# and Unity for combat, multiplayer and XR. He has also worked with Unreal Engine, Blender and GLSL.',url:'#projects',label:'Explore the projects'},
  {match:/educat|study|studies|school|diploma|qualif|polytechnic|studying|award/i,answer:'Quan studies Game Development & Technology at Nanyang Polytechnic in Singapore. His coursework spans engine programming, graphics, XR and console development. His achievements include three Director’s List entries.',url:'#education',label:'See the learning path'},
  {match:/hobb|music|outside|free time|interest/i,answer:'Away from the editor, Quan plays the flute, cooks, sings and watches films. He also plays games and studies how they are designed.'},
  {match:/goal|dream|future|next role|aspir/i,answer:'Quan wants to work on gameplay systems that players can feel. His longer-term goal is to build a small game studio.',url:'#contact',label:'Discuss a role'},
  {match:/background|journey|start|yourself|who|where|singapore|story|experience|introduc/i,answer:'Nguyen Minh Quan was born in Vietnam and grew up in Singapore. A 2D Scratch game in 2021 got him into game development. In 2024 he began studying at Nanyang Polytechnic, where he moved into custom renderers, physics and multiplayer systems.',url:'#education',label:'Explore his education'},
  {match:/project|work|example|built|recommend|portfolio/i,answer:'Start with Dark Forest Roguevania for combat programming, Horror Carnival for a shared physics engine, or Around Us for networking. You can also ask me about any project by name.',url:'#projects',label:'Browse the archive'}
];
const prompts = ['How did Quan get started?','What are his skills?','Show me a team project','How can I hire Quan?'];
const welcome = 'Hi, I’m Quan’s portfolio guide. Ask me what he built, how he got started, or which project to look at first.';
const commandHistory = [];
let historyIndex = 0;
let finishPrinting = () => {};
function say(who,content) {
  finishPrinting();
  const message = element('div','message '+who);
  const bubble = element('p');
  const words = element('span','',content.answer);
  bubble.append(words);
  if (content.url || content.project) {
    const link = element('a','',content.label||'Open project file');
    if (content.project) {
      link.href = '#projects';
      link.addEventListener('click',e=>{e.preventDefault();openProject(PROJECTS_DATA.find(p=>p.title===content.project));});
    } else link.href = content.url;
    bubble.append(element('br'),link);
  }
  message.append(element('span','speaker',who==='user'?'guest:~$':'quan@portfolio ›'),bubble);
  const log = $('#messages');
  settleContent(log);
  log.append(message);
  log.scrollTop = log.scrollHeight;
  if (who==='guide' && activePage==='about' && !displayPreferences.reduced) {
    const accessible = element('span','sr-only',content.answer);
    words.before(accessible);
    words.setAttribute('aria-hidden','true');
    words.textContent='';
    let count=0;
    const timer=setInterval(()=>{
      const follow=log.scrollHeight-log.scrollTop-log.clientHeight<28;
      count+=12;
      words.textContent=content.answer.slice(0,count);
      if (follow) log.scrollTop=log.scrollHeight;
      if (count>=content.answer.length) finishPrinting();
    },24);
    finishPrinting=()=>{
      clearInterval(timer);
      words.textContent=content.answer;
      finishPrinting=()=>{};
    };
  }
}
document.addEventListener('displaychange',()=>finishPrinting());
document.addEventListener('portfolio:navigate',()=>finishPrinting());
const commandTopics = {'whoami':'background','cat background.txt':'background','cat passion.txt':'interests',
  'cat dream.txt':'goals','cat skills.config':'skills','cat projects.json':'projects','cat contact.sh':'contact'};
function reply(raw) {
  const question = raw.trim();
  if (!question) return;
  commandHistory.push(question);
  historyIndex=commandHistory.length;
  const command=question.toLowerCase();
  $('#question').value='';
  if (command==='clear') {
    finishPrinting();
    replaceWithFade($('#messages'),()=>$('#messages').replaceChildren());
    return;
  }
  say('user',{answer:question});
  if (command==='help' || command==='ls') {
    say('guide',{answer:command==='help'?'Try whoami, ls, cat <file> or clear. Use ↑ and ↓ to recall earlier questions. You can also ask in plain language.':'background.txt  ·  passion.txt  ·  dream.txt  ·  skills.config  ·  projects.json  ·  contact.sh'});
    return;
  }
  if (command==='cat passion.txt') {
    say('guide',{answer:'Quan loves making worlds that respond to a player. He is especially interested in the movement, combat and feedback that make a game feel alive.',url:'#projects',label:'Explore his games'});
    return;
  }
  const text = Object.hasOwn(commandTopics,command)?commandTopics[command]:command;
  const named = PROJECTS_DATA.find(p=>text.includes(p.title.toLowerCase()));
  const topic = topics.find(t=>t.match.test(text));
  let answer;
  if (named) answer = {answer:summaries[named.title]+' '+(named.creator===1?'This was a solo project.':'Team size: '+named.creator+'.')+' It uses '+named.tech.join(', ')+'.',project:named.title};
  else if (topic) answer = topic;
  else {
    const skill = PROJECTS_DATA.find(p=>p.tech.some(t=>text===t.toLowerCase()||(' '+text+' ').includes(' '+t.toLowerCase()+' ')));
    answer = skill ? {answer:summaries[skill.title],project:skill.title} : {answer:'I can answer from Quan’s portfolio. Try asking about team contributions, education, skills or a project such as Horror Carnival.'};
  }
  say('guide',answer);
  $('#question').value = '';
}
function resetChat() {
  finishPrinting();
  commandHistory.length=0;
  historyIndex=0;
  $('#question').value = '';
  replaceWithFade($('#messages'),()=>{
    $('#messages').replaceChildren();
    say('guide',{answer:welcome});
  });
}
prompts.forEach(q=>{
  const button = element('button','',q);
  button.addEventListener('click',()=>reply(q));
  $('#suggestions').append(button);
});
$('#chat-form').addEventListener('submit',e=>{e.preventDefault();reply($('#question').value);});
$('#reset-chat').addEventListener('click',resetChat);
$('#question').addEventListener('keydown',e=>{
  if (!['ArrowUp','ArrowDown'].includes(e.key) || !commandHistory.length) return;
  e.preventDefault();
  historyIndex=Math.max(0,Math.min(commandHistory.length,historyIndex+(e.key==='ArrowUp'?-1:1)));
  e.target.value=commandHistory[historyIndex]||'';
});
resetChat();

let captchaWidget;
function loadCaptcha() {
  if ($('#captcha-script')) return;
  if (location.protocol==='file:') {
    $('#contact-form button[type="submit"]').textContent='Open email draft ↗';
    showStatus($('#form-status'),'This local preview opens the message in your email app.');
    return;
  }
  const script = document.createElement('script');
  script.id = 'captcha-script';
  window.onPortfolioCaptchaReady = () => {
    captchaWidget = grecaptcha.render('captcha',{sitekey:'6LcmVB8tAAAAADEcAdj2VbdDB-bESqcxXCGHhU_o',theme:'dark',size:'compact'});
  };
  script.src='https://www.google.com/recaptcha/api.js?onload=onPortfolioCaptchaReady&render=explicit';
  script.onerror=()=>{showStatus($('#form-status'),'Verification could not load. You can contact Quan using the email link.');script.remove();};
  document.head.append(script);
}
$('#contact-form').addEventListener('submit',async e=>{
  e.preventDefault();
  const form=e.currentTarget, status=$('#form-status'), button=form.querySelector('button[type=submit]');
  if (location.protocol==='file:') {
    const data=new FormData(form);
    const body=data.get('message')+'\n\n'+data.get('name')+'\n'+data.get('email');
    location.href='mailto:ngminhquan.2004@gmail.com?subject='+encodeURIComponent(data.get('_subject'))+'&body='+encodeURIComponent(body);
    return;
  }
  if (captchaWidget===undefined || !grecaptcha.getResponse(captchaWidget)) {
    showStatus(status,'Please complete the verification, or use the email link.');
    return;
  }
  button.disabled=true;
  button.setAttribute('aria-busy','true');
  showStatus(status,'Sending…');
  try {
    const res=await fetch(form.action,{method:'POST',body:new FormData(form),headers:{Accept:'application/json'}});
    if (!res.ok) throw new Error('Submission failed');
    form.reset();
    showStatus(status,'Message sent. Thank you for getting in touch.');
  } catch {
    showStatus(status,'Your message could not be sent. Try again or use the email link.');
  } finally {
    grecaptcha.reset(captchaWidget);
    button.disabled=false;
    button.removeAttribute('aria-busy');
  }
});
const observer = new IntersectionObserver(entries=>{
  entries.filter(e=>e.isIntersecting).forEach(e=>{
    e.target.classList.add('in-view');
    observer.unobserve(e.target);
  });
},{threshold:.08});
document.querySelectorAll('.home-story,.section-heading,.player-grid,.preferences-panel,#awards').forEach(el=>observer.observe(el));
enhanceSubjectSelect();
animateDisclosures();
route(true);
