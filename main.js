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

initEducation();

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
const terminalCommands = [
  {name:'/about', description:'How Quan got started', query:'background'},
  {name:'/projects', description:'Find a project to explore', query:'projects'},
  {name:'/skills', description:'Languages, engines and tools', query:'skills'},
  {name:'/team', description:'Quan’s role on a team', query:'team'},
  {name:'/education', description:'Studies and awards', query:'education'},
  {name:'/contact', description:'Discuss a role', query:'contact'},
  {name:'/help', description:'Using this terminal', query:'help'},
  {name:'/clear', description:'Clear the transcript', query:'clear'}
];
const prompts = [
  ['Background','How did Quan get started?'], ['Skills','What are his skills?'],
  ['Team project','Show me a team project'], ['Hiring','How can I hire Quan?']
];
const welcome = 'Hi, I’m Quan’s portfolio guide. Ask me about his work, or type / to explore.';
const chatPanel = $('.chat-panel');
const terminalScreen = $('#terminal-screen');
const chatLog = $('#messages');
const questionInput = $('#question');
const commandMenu = $('#command-menu');
const commandList = $('#command-options');
const commandToggle = $('#command-toggle');
const commandHistory = [];
let historyIndex = 0;
let historyDraft = '';
let visibleCommands = [];
let selectedCommand = 0;
let finishPrinting;

function say(who,content) {
  settleContent(chatLog);
  finishPrinting?.();
  const message = element('div','message '+who);
  const bubble = element('p');
  const words = element('span','',content.answer);
  const animate = who==='guide' && activePage==='about' && !displayPreferences.reduced;
  if (animate) {
    bubble.append(element('span','sr-only',content.answer));
    words.setAttribute('aria-hidden','true');
    words.className='printing';
    words.textContent='';
  }
  bubble.append(words);
  let link;
  if (content.url || content.project) {
    link = element('a','',content.label||'Open project file');
    if (content.project) {
      link.href = '#projects';
      link.addEventListener('click',e=>{e.preventDefault();openProject(PROJECTS_DATA.find(p=>p.title===content.project));});
    } else link.href = content.url;
    link.inert=animate;
    bubble.append(element('br'),link);
  }
  message.append(element('span','speaker',who==='user'?'guest ❯':'quan.cli'),bubble);
  const firstMessage=!chatLog.childElementCount;
  chatLog.append(message);
  terminalScreen.scrollTop = firstMessage ? 0 : terminalScreen.scrollHeight;
  if (!animate) return;
  chatPanel.setAttribute('data-printing','');
  $('#cli-state').textContent='Writing…';
  let count=0;
  const timer=setInterval(()=>{
    const follow=terminalScreen.scrollHeight-terminalScreen.scrollTop-terminalScreen.clientHeight<28;
    count+=8;
    words.textContent=content.answer.slice(0,count);
    if (count>=content.answer.length) finishPrinting();
    if (follow && !firstMessage) terminalScreen.scrollTop=terminalScreen.scrollHeight;
  },24);
  finishPrinting=()=>{
    clearInterval(timer);
    words.textContent=content.answer;
    words.classList.remove('printing');
    if (link) link.inert=false;
    chatPanel.removeAttribute('data-printing');
    $('#cli-state').textContent='Ready';
    finishPrinting=undefined;
  };
}
document.addEventListener('displaychange',()=>finishPrinting?.());
document.addEventListener('portfolio:navigate',()=>{
  finishPrinting?.();
  closeCommands();
});
const commandTopics = {'whoami':'background','cat background.txt':'background','cat passion.txt':'interests',
  'cat dream.txt':'goals','cat skills.config':'skills','cat projects.json':'projects','cat contact.sh':'contact'};
function reply(raw) {
  const question = raw.trim();
  if (!question) return;
  commandHistory.push(question);
  historyIndex=commandHistory.length;
  historyDraft='';
  const typed=question.toLowerCase();
  const command=terminalCommands.find(item=>item.name===typed)?.query || typed;
  closeCommands();
  questionInput.value='';
  if (command==='clear') {
    finishPrinting?.();
    replaceWithFade(chatLog,()=>{
      chatLog.replaceChildren();
      terminalScreen.scrollTop=0;
    });
    return;
  }
  say('user',{answer:question});
  if (command==='help' || command==='ls') {
    say('guide',{answer:command==='help'?'Type / to browse commands. Use ↑ and ↓ to choose one, Enter to run it, or Esc to close the menu. At the prompt, ↑ and ↓ recall your questions. You can also try whoami, ls, or cat followed by a file name.':'background.txt  ·  passion.txt  ·  dream.txt  ·  skills.config  ·  projects.json  ·  contact.sh'});
    return;
  }
  if (command.startsWith('/')) {
    say('guide',{answer:'Unknown command. Type / to see the available commands, or ask a question in plain language.'});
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
}
function resetChat() {
  finishPrinting?.();
  closeCommands();
  commandHistory.length=0;
  historyIndex=0;
  historyDraft='';
  questionInput.value='';
  replaceWithFade(chatLog,()=>{
    chatLog.replaceChildren();
    say('guide',{answer:welcome});
  });
}

prompts.forEach(([label,question])=>{
  const button = element('button','',label+' ');
  button.type='button';
  button.title=question;
  const arrow=element('span','','↗');
  arrow.setAttribute('aria-hidden','true');
  button.append(arrow);
  button.addEventListener('click',()=>reply(question));
  $('#suggestions').append(button);
});

function closeCommands() {
  commandMenu.inert=true;
  questionInput.setAttribute('aria-expanded','false');
  commandToggle.setAttribute('aria-expanded','false');
  questionInput.removeAttribute('aria-activedescendant');
}
function selectCommand(index) {
  selectedCommand=index;
  const options=commandList.children;
  for (let i=0;i<options.length;i++) options[i].setAttribute('aria-selected',String(i===index));
  const current=options[index];
  questionInput.setAttribute('aria-activedescendant',current.id);
  const item=current.getBoundingClientRect(), list=commandList.getBoundingClientRect();
  if (item.bottom>list.bottom) commandList.scrollTop+=item.bottom-list.bottom;
  else if (item.top<list.top) commandList.scrollTop+=item.top-list.top;
}
function openCommands(prefix) {
  visibleCommands=terminalCommands.filter(command=>command.name.startsWith(prefix.toLowerCase()));
  if (!visibleCommands.length) { closeCommands(); return; }
  commandList.replaceChildren(...visibleCommands.map(command=>{
    const option=element('li');
    option.id='cli-option-'+command.name.slice(1);
    option.setAttribute('role','option');
    option.append(element('strong','',command.name),element('span','',command.description));
    option.addEventListener('click',()=>{
      reply(command.name);
      questionInput.focus({preventScroll:true});
    });
    return option;
  }));
  commandMenu.inert=false;
  questionInput.setAttribute('aria-expanded','true');
  commandToggle.setAttribute('aria-expanded','true');
  selectCommand(0);
}
commandToggle.addEventListener('click',()=>{
  if (commandMenu.inert) openCommands('/');
  else closeCommands();
  questionInput.focus({preventScroll:true});
});
for (const eventName of ['pointerdown','focusin']) {
  document.addEventListener(eventName,event=>{
    if (!commandMenu.inert && !event.target.closest('.cli-input-area,#command-toggle')) closeCommands();
  });
}
commandList.addEventListener('mousedown',event=>{
  if (event.target.closest('[role="option"]')) event.preventDefault();
});
questionInput.addEventListener('input',()=>{
  historyIndex=commandHistory.length;
  if (/^\/[a-z]*$/i.test(questionInput.value)) openCommands(questionInput.value);
  else closeCommands();
});
$('#chat-form').addEventListener('submit',event=>{
  event.preventDefault();
  const value=questionInput.value;
  const useSelection=!commandMenu.inert && (!value || visibleCommands[selectedCommand].name.startsWith(value.toLowerCase()));
  reply(useSelection ? visibleCommands[selectedCommand].name : value);
});
$('#reset-chat').addEventListener('click',resetChat);
questionInput.addEventListener('keydown',event=>{
  if (event.isComposing) return;
  const key=event.key;
  const direction=key==='ArrowUp'?-1:key==='ArrowDown'?1:0;
  if (!commandMenu.inert) {
    if (key==='Tab') { closeCommands(); return; }
    if (key==='Escape') { event.preventDefault(); closeCommands(); return; }
    if (key==='Enter') { event.preventDefault(); reply(visibleCommands[selectedCommand].name); return; }
    if (direction) {
      event.preventDefault();
      selectCommand((selectedCommand+direction+visibleCommands.length)%visibleCommands.length);
    }
    return;
  }
  if (!direction || !commandHistory.length) return;
  event.preventDefault();
  if (historyIndex===commandHistory.length) historyDraft=questionInput.value;
  historyIndex=Math.max(0,Math.min(commandHistory.length,historyIndex+direction));
  questionInput.value=commandHistory[historyIndex]??historyDraft;
  questionInput.setSelectionRange(questionInput.value.length,questionInput.value.length);
});
resetChat();

let captchaWidget;
const captcha = $('#captcha');
function clearCaptchaGlow() {
  captcha.classList.remove('is-verified');
}
function loadCaptcha() {
  if ($('#captcha-script')) return;
  if (location.protocol==='file:') {
    captcha.hidden=true;
    $('#contact-form button[type="submit"]').textContent='Open email draft ↗';
    showStatus($('#form-status'),'This local preview opens the message in your email app.');
    return;
  }
  const script = document.createElement('script');
  script.id = 'captcha-script';
  window.onPortfolioCaptchaReady = () => {
    // Focus inside Google's iframe does not always match :focus-within in the host page.
    function syncCaptchaFocus() {
      requestAnimationFrame(()=>{
        captcha.classList.toggle('has-focus',document.hasFocus() && captcha.contains(document.activeElement));
      });
    }
    window.addEventListener('focus',syncCaptchaFocus,true);
    window.addEventListener('blur',syncCaptchaFocus,true);
    // Google fixes the size at render time. Keep the same checkbox when the form resizes.
    new ResizeObserver(([entry])=>{
      const width=entry.contentRect.width;
      if (!width) return;
      if (captchaWidget===undefined) {
        captchaWidget=grecaptcha.render(captcha,{
          sitekey:'6LcmVB8tAAAAADEcAdj2VbdDB-bESqcxXCGHhU_o',
          theme:document.documentElement.dataset.theme,
          size:width>=304?'normal':'compact',
          callback:()=>captcha.classList.add('is-verified'),
          'expired-callback':clearCaptchaGlow
        });
      }
      const widgetWidth=captcha.firstElementChild?.offsetWidth;
      if (widgetWidth) captcha.style.zoom=String(Math.min(1,width/widgetWidth));
    }).observe(captcha.parentElement);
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
    clearCaptchaGlow();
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
    clearCaptchaGlow();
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
