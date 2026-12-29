"use strict";
const storageKey='dragonRun.v1';
const names=[
  ['Роланд','Тристан','Ланс','Гектор','Айвен','Ричард','Борис','Людвиг'],
  ['Эйра','Веста','Эрика','Ива','Луна','Фрея','Астра','Алиса'],
  ['Мерлин','Теодор','Арчи','Зорин','Геральд','Феликс','Морган','Мартин'],
  ['Прошка','Фома','Кузьма','Емеля','Егор','Федот','Тихон','Лука'],
  ['Ингрид','Хельга','Астрид','Сигрид','Ида','Эльза','Хильда','Руна'],
  ['Мира','Селена','Амира','Ева','Лейла','Адель','Лилит','Зара'],
  ['Ника','Кира','Виола','Лиса','Сильва','Марго'],
  ['Злата','Аврора','Лада','Рада','Агата','Лея'],
  ['Люсьен','Арно','Тео','Финн','Томас','Мило'],
  ['Ивена','Ольха','Рябина','Вилья','Элла','Зоря'],
  ['Рэн','Тэн','Вэй','Кай','Юн','Жэнь'],
  ['Морвен','Корвин','Эш','Грим','Ноэль','Северин'],
  ['Бран','Бруно','Гранит','Олаф','Рудольф','Борин']
];
let user=migrate();
try{user=migrate(JSON.parse(localStorage.getItem(storageKey)))}catch{}
function save(){try{localStorage.setItem(storageKey,JSON.stringify(user))}catch{}}
let state='home', modal='', focusBefore, draft, game, animAt=0, audioCtx, lastSpark=0, pointer=null;
const look=()=>user.looks[user.id];
const action=(id)=>document.querySelector('[data-act="'+id+'"]');
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse=matchMedia('(pointer:coarse)').matches;
const theme=$('theme');
let musicUnlocked=false;
function music(){
  if(!musicUnlocked||!user.music||document.hidden||state==='paused'){
    theme.pause();return;
  }
  theme.volume=state==='running'?.54:.32;
  if(theme.paused)theme.play().catch(()=>{});
}
function enableAudio(){
  musicUnlocked=true;music();
  if(!user.audio)return;
  try{
    if(!audioCtx) audioCtx=new (window.AudioContext||window.webkitAudioContext)();
    if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});
  }catch{}
}
// Very short synthesized effects. No audio runs before a user gesture.
function sfx(key){
  if(!user.audio || !audioCtx)return;
  const settings={
    sword:[470,66,.19,'sawtooth',.047],bow:[1200,155,.12,'triangle',.11],bolt:[960,164,.29,'sine',.118],
    defeat:[780,105,.24,'square',.045],smash:[131,29,.26,'sawtooth',.11],power:[173,1120,.4,'triangle',.16],
    switch:[360,540,.07,'square',.025],coin:[1120,1880,.123,'sine',.085],jump:[260,820,.2,'triangle',.11],
    slide:[460,80,.16,'triangle',.09],hit:[155,35,.38,'sawtooth',.108],end:[240,34,.72,'triangle',.21],
    play:[320,980,.19,'triangle',.15],fire:[91,42,.66,'sawtooth',.052],warn:[415,185,.31,'square',.028]
  }[key];
  if(!settings)return;
  const [a,b,time,type,vol]=settings,ctx=audioCtx,now=ctx.currentTime;
  const o=ctx.createOscillator(),v=ctx.createGain();
  o.type=type;o.frequency.value=a;o.frequency.exponentialRampToValueAtTime(b,now+time);
  v.gain.setValueAtTime(.0001,now);v.gain.exponentialRampToValueAtTime(vol,now+.012);
  v.gain.exponentialRampToValueAtTime(.0001,now+time);
  o.connect(v);v.connect(ctx.destination);o.start();o.stop(now+time+.015);
}
function showSound(){
  for(const el of document.querySelectorAll('[data-act=music]')){
    el.firstElementChild.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5L22 1V16H19V18H14V13H19V7L10 9V20H8V22H2V17H7Z"/>'+(user.music?'':'<path d="M2 2L22 22" stroke="#fd714d" stroke-width="3"/>')+'</svg>';
    el.title=user.music?'Выключить музыку':'Включить музыку';
    el.setAttribute('aria-label',el.title);
  }
  for(const el of document.querySelectorAll('[data-act=sound]')){
    el.firstElementChild.innerHTML=svg(user.audio?'sound':'mute');
    el.title=user.audio?'Выключить звук':'Включить звук';
    el.setAttribute('aria-label',el.title);
  }
}
function selectHero(id,animate=true){
  user.id=id;
  $('name').value=look().name;
  $('role').textContent=roles[user.id];
  $('position').textContent=(roster.indexOf(id)+1)+' / '+roster.length;
  $('classBanner').title=traits[id][0]+' · '+traits[id][1];
  if($('portraits').naturalWidth) portrait($('hero'),user.id,look());
  if(animate){
    $('hero').classList.remove('pop');void $('hero').offsetWidth;$('hero').classList.add('pop');
  }
  showTitle();
  save();
}
function updateName(){
  look().name=$('name').value.trim().slice(0,16)||names[user.id][0];
  $('name').value=look().name;showTitle();
  save();
}
$('name').addEventListener('change',updateName);
$('name').addEventListener('focus',()=>{$('name').select()});
function hideDialog(){
  $('veil').hidden=true;modal='';
  for(const id of ['home','tools','hud'])$(id).inert=false;
  if(focusBefore?.isConnected && focusBefore.offsetParent)focusBefore.focus({preventScroll:true});
  focusBefore=null;
}
function dialog(type,title,content,options){
  if(!modal)focusBefore=document.activeElement;
  modal=type;$('dialog').dataset.view=type;$('heading').textContent=title;
  $('contents').innerHTML=content;
  $('close').hidden=type==='finish';
  $('buttons').innerHTML=options.map(([a,b],i)=>'<button class="'+(i?'frame':'go')+'" data-act="'+a+'">'+b+'</button>').join('');
  $('veil').hidden=false;
  for(const id of ['home','tools','hud'])$(id).inert=true;
  $('veil').scrollTop=0;
  $('buttons').firstElementChild.focus({preventScroll:true});
}
let candidate;
function classPicker(){
  const cards=roster.map(id=>'<button data-act="pick" data-id="'+id+'">'+
    '<canvas width="164" height="164"></canvas><span>'+roles[id]+'</span></button>').join('');
  dialog('classes','Выбор класса',
    '<div class="party">'+cards+'<button data-act="roll"><i>'+svg('d20')+'</i><span>Случайный</span></button></div>'+
    '<div class="dossier" aria-live="polite"><canvas width="176" height="176" id="classPreview"></canvas>'+
    '<div><small>Особенность</small><b id="trait"></b><p id="traitText"></p></div>'+
    '<div><small>Ульта за 10 побед</small><b id="ability"></b><p id="abilityText"></p></div></div>',
    [['choose','Выбрать']]);
  for(const btn of document.querySelectorAll('.party [data-id]')){
    const id=+btn.dataset.id;
    portrait(btn.querySelector('canvas'),id,user.looks[id]);
  }
  inspectClass(user.id);
}
function inspectClass(id){
  candidate=id;
  for(const btn of document.querySelectorAll('.party [data-id]')){
    btn.setAttribute('aria-pressed',String(+btn.dataset.id===id));
  }
  portrait($('classPreview'),id,user.looks[id]);
  $('trait').textContent=traits[id][0];$('traitText').textContent=traits[id][1];
  $('ability').textContent=skills[id].name;$('abilityText').textContent=skills[id].hint;
  action('choose').textContent='Выбрать · '+roles[id];
}
function gearHint(part,i,id){
  const hint=kits[part][i].hint;
  if(part!=='weapon')return hint;
  if(id===1)return hint.replace(/(\d+) м/,(_,d)=>(+d+4)+' м');
  if(id===12&&i!==1)return hint+' Разбивает ящики.';
  return hint;
}
function styleHero(){
  draft={...look()};
  const group=(title,key,list,labels)=>{
    const source=key==='aura'?'metres':'money';
    const extra=key==='cloth'?0:tier(user[source]);
    const options=list.slice(0,labels.length+extra);
    return '<div class="option">'+title+'<div class="swatches">'+options.map((color,i)=>{
      const label=labels[i]||ranks[i-labels.length];
      return '<button data-act="dye" data-part="'+key+'" data-idx="'+i+'" style="--fill:'+color+'" aria-label="'+title+' — '+label+'" title="'+label+'"></button>';
    }).join('')+'</div></div>';
  };
  const sets=Object.keys(kits).map((part,k)=>'<div class="kit"><strong>'+['Шлем','Доспехи','Оружие'][k]+'</strong><div class="choices">'+
    kits[part].map((item,i)=>'<button data-act="dye" data-part="'+part+'" data-idx="'+i+'" title="'+gearHint(part,i,user.id)+'"><canvas width="56" height="56"></canvas>'+gearName(part,i,user.id)+'</button>').join('')+
    '</div><div class="perk" id="perk-'+part+'"></div></div>').join('');
  const swatches=group(user.id===3?'Шарф':'Плащ','cloth',colors,['Алый','Оранжевый','Изумрудный','Бирюзовый','Синий','Фиолетовый','Розовый'])+
    group('Отделка','metal',trim,['Золото','Серебро','Медь','Мята','Сирень'])+
    group('Магический след','aura',auras,['Без следа','Солнечный','Лесной','Ледяной','Лунный','Огненный']);
  const crests='<div class="kit"><strong>Герб</strong><div class="choices">'+
    ['Звезда','Сердце','Корона','Снежинка'].map((name,i)=>'<button data-act="dye" data-part="crest" data-idx="'+i+'"><canvas width="56" height="56"></canvas>'+name+'</button>').join('')+'</div></div>';
  dialog('style','Арсенал',
    '<div class="closet"><div class="model"><canvas class="preview" width="360" height="360" id="preview"></canvas>'+
    '<div class="talent"><b>'+skills[user.id].name+'</b><p>'+skills[user.id].hint+'</p></div></div>'+
    '<div class="inventory"><div class="tabs"><button data-act="tab" data-key="gear">Снаряжение</button><button data-act="tab" data-key="dyes">Цвета и герб</button></div>'+
    '<div id="gear">'+sets+'</div><div id="dyes">'+swatches+crests+'<p>Новые цвета отделки и следы можно открыть в наградах.</p></div></div></div>',[['apply','Применить']]);
  for(const btn of document.querySelectorAll('.choices button'))itemIcon(btn.querySelector('canvas'),btn.dataset.part,+btn.dataset.idx,user.id);
  wardrobeTab('gear');preview();
}
function wardrobeTab(key){
  $('dyes').hidden=key!=='dyes';$('gear').hidden=key!=='gear';
  for(const b of document.querySelectorAll('.tabs button'))b.setAttribute('aria-pressed',String(b.dataset.key===key));
}
function preview(){
  const p=$('preview');
  portrait(p,user.id,draft);
  p.style.filter='drop-shadow(0 3px 1px #110923)'+(draft.aura?' drop-shadow(0 0 11px '+auras[draft.aura]+')':'');
  for(const btn of document.querySelectorAll('[data-act="dye"]')){
    const picked=+btn.dataset.idx===draft[btn.dataset.part];
    btn.setAttribute('aria-pressed',String(picked));
    if(btn.parentNode.classList.contains('swatches')){
      btn.textContent=btn.dataset.part==='aura'&&btn.dataset.idx==='0'?'×':picked?'✓':'';
    }else if(picked&&btn.dataset.part!=='crest')$('perk-'+btn.dataset.part).textContent=btn.title;
  }
}
function help(){
  const lines=[
    ['goblin','Бей врага под золотой меткой. Скелетов нужно ударить дважды.','F или клик','Касание'],
    ['crate','Меняй полосу, чтобы обойти ящики.','← →','Свайп влево или вправо'],
    ['fence','Перепрыгивай барьеры.','↑ или пробел','Свайп вверх'],
    ['arch','Проскальзывай под балкой.','↓','Свайп вниз']
  ];
  dialog('help','Как играть',lines.map(([id,text,key,touch])=>
    '<div class="helpLine"><canvas width="70" height="62" id="guide-'+id+'"></canvas><div><b>'+(coarse?touch:key)+'</b><br>'+text+'</div></div>').join('')+
    '<p><b>'+roles[user.id]+' · '+traits[user.id][0]+'</b><br>'+traits[user.id][1]+'</p>'+
    '<p><b>'+(coarse?'Умение':'E')+' · '+skills[user.id].name+'</b><br>Победи 10 врагов за забег, чтобы зарядить умение. '+skills[user.id].hint+'</p>'+
    '<p>Под стрелой делай подкат, огненный шар перепрыгивай. Оба снаряда можно сбить оружием. С красной полосы уходи до удара дракона. За каждые 50 монет получишь щит.</p>'+
    '<p>'+(coarse?'Управляй свайпами в любой части экрана.':'Также работают WASD. Пауза — Esc.')+'</p>',[['close','Понятно']]);
  for(const [id] of lines)if(id==='goblin')$('guide-goblin').getContext('2d').drawImage(goblins.raider[0],5,0,60,62);else guideIcon(id,$('guide-'+id));
}
function updateMenu(){
  const winter=action('festive');
  winter.title=(user.festive?'Выключить':'Включить')+' рождественское оформление';
  winter.setAttribute('aria-pressed',String(user.festive));
  $('winter').hidden=state!=='home'||!user.festive;
  $('valley').hidden=state!=='home'||user.festive;
  for(const btn of document.querySelectorAll('[data-level]')){
    const i=+btn.dataset.level,mode=difficulties[i];
    btn.setAttribute('aria-pressed',String(user.difficulty===i));
    btn.title=mode.name+' · '+String(mode.start).replace('.',',')+'–'+mode.cap+' м/с';
  }
  showTitle();
}
function setMode(mode){
  state=mode;music();
  const home=mode==='home';
  for(const id of ['home','record','tools'])$(id).hidden=!home;
  updateMenu();
  for(const id of ['world','hud'])$(id).hidden=home;
  pointer=null;
}
function start(){
  updateName();hideDialog();enableAudio();
  if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
  game=new Race(user.id,look(),user.bests[user.difficulty],user.difficulty,user.festive);
  $('runnerName').textContent=look().name;
  if(look().title){
    const t=document.createElement('span');t.textContent=titleOf(look(),user.id);
    $('runnerName').appendChild(t);
  }
  prepareHUD(game);
  $('notice').hidden=$('toast').hidden=true;
  setMode('running');animAt=performance.now();
  game.hud();renderRace(game);sfx('play');
}
function pause(){
  if(state!=='running')return;
  state='paused';pointer=null;music();
  dialog('pause','Пауза','<p>'+game.mode.name+' · <b>'+Math.floor(game.m)+' м</b></p>',[['resume','Продолжить'],['retry','Начать заново'],['home','К героям']]);
}
function resume(){
  hideDialog();enableAudio();
  animAt=performance.now();state='running';music();
  if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
}
function remember(){
  if(game){checkpoint();save()}
}
function finish(){
  remember();state='finish';music();
  const record=Math.floor(game.m)>game.oldBest;
  dialog('finish','Дракон догнал!','<div class="resultName"></div>'+
    (game.awards.length?'<p><b>Открыто · '+game.awards.join(', ')+'</b></p>':'')+
    (record?'<p><b>Новый рекорд!</b></p>':'')+
    '<div class="scores"><div>Дистанция <b>'+Math.floor(game.m)+' м</b></div>'+
    '<div><span><i>'+svg('coin')+'</i>Монеты</span><b>'+game.coins+'</b></div>'+
    (game.festive?'<div>Подарки <b>+'+game.presents+'</b></div>':'')+
    '<div>Побеждено врагов <b>'+game.kills+'</b></div>'+
    '<div><span><i>'+svg('cup')+'</i>Рекорд · '+game.mode.name+'</span><b>'+user.bests[game.difficulty]+' м</b></div></div>',[['retry','Ещё забег'],['home','К героям']]);
  document.querySelector('.resultName').textContent=fullName();
}
function goHome(){
  remember();hideDialog();setMode('home');selectHero(user.id,false);
  game=null;
}
function closeDialog(){
  if(modal==='pause')resume();
  else if(modal==='finish')goHome();
  else hideDialog();
}
function handle(button){
  const key=button.dataset.act;
  enableAudio();
  if(!['play','retry','sound','music','strike','skill'].includes(key))sfx('switch');
  switch(key){
    case 'classes':return classPicker();
    case 'pick':return inspectClass(+button.dataset.id);
    case 'roll':return inspectClass(roster[(roster.indexOf(candidate)+1+Math.floor(Math.random()*(roster.length-1)))%roster.length]);
    case 'choose':hideDialog();return selectHero(candidate);
    case 'prev':return selectHero(roster[(roster.indexOf(user.id)+roster.length-1)%roster.length]);
    case 'next':return selectHero(roster[(roster.indexOf(user.id)+1)%roster.length]);
    case 'track':trackKey=button.dataset.key;return rewardScreen();
    case 'title':look().title=look().title===button.dataset.key?'':button.dataset.key;save();showTitle();return rewardScreen();
    case 'rewards':return rewardScreen();
    case 'level':user.difficulty=+button.dataset.level;updateMenu();save();return;
    case 'festive':user.festive=!user.festive;updateMenu();save();return;
    case 'music':user.music=!user.music;music();showSound();save();return;
    case 'strike':case 'skill':if(state==='running')game.input(key);return;
    case 'tab':return wardrobeTab(button.dataset.key);
    case 'dice':{
      const list=names[user.id].filter(n=>n!==$('name').value);
      $('name').value=list[Math.floor(Math.random()*list.length)];updateName();break;
    }
    case 'play':case 'retry':return start();
    case 'help':return help();
    case 'style':return styleHero();
    case 'dye':draft[button.dataset.part]=+button.dataset.idx;return preview();
    case 'apply':Object.assign(look(),draft);selectHero(user.id);hideDialog();break;
    case 'sound':user.audio=!user.audio;enableAudio();showSound();save();sfx('switch');break;
    case 'pause':remember();return pause();
    case 'resume':return resume();
    case 'home':return goHome();
    case 'close':return closeDialog();
  }
}
document.addEventListener('click',ev=>{
  const b=ev.target.closest('button');
  if(b && (!modal||$('dialog').contains(b)))handle(b);
});
window.addEventListener('keydown',ev=>{
  if(ev.ctrlKey||ev.altKey||ev.metaKey||ev.isComposing)return;
  const k=ev.code;
  if(ev.target===$('name')){
    if(k==='Enter'||k==='Escape'){ev.preventDefault();$('name').blur()}
    return;
  }
  if(modal){
    if(modal==='classes'&&['ArrowLeft','ArrowRight'].includes(k)){
      ev.preventDefault();inspectClass(roster[(roster.indexOf(candidate)+(k==='ArrowLeft'?-1:1)+roster.length)%roster.length]);return;
    }
    if(k==='Escape'||(k==='KeyP'&&modal==='pause')){
      ev.preventDefault();if(!ev.repeat)closeDialog();
    }
    if(k==='Tab'){
      const buttons=[...$('dialog').querySelectorAll('button:not(:disabled)')].filter(el=>el.offsetParent);
      const index=buttons.indexOf(document.activeElement);
      ev.preventDefault();buttons[(index+(ev.shiftKey?-1:1)+buttons.length)%buttons.length].focus();
    }
    return;
  }
  const input={KeyF:'strike',KeyE:'skill',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'jump',KeyW:'jump',Space:'jump',ArrowDown:'slide',KeyS:'slide'}[k];
  if(state==='home'){
    if(input==='left'||input==='right'){
      ev.preventDefault();if(!ev.repeat)handle(action(input==='left'?'prev':'next'));
    }else if((k==='Enter'||k==='Space') && !ev.target.closest('button')&&!ev.repeat){
      ev.preventDefault();start();
    }
  }else if(state==='running'){
    if(k==='Escape'||k==='KeyP'){ev.preventDefault();if(!ev.repeat){remember();pause()}}
    else if(input){ev.preventDefault();if(!ev.repeat)game.input(input)}
  }
});
$('world').addEventListener('pointerdown',e=>{
  if(state!=='running'||!e.isPrimary)return;
  pointer={x:e.clientX,y:e.clientY,id:e.pointerId};
  $('world').setPointerCapture(e.pointerId);
});
function swipe(e){
  if(!pointer||pointer.id!==e.pointerId||state!=='running')return;
  const x=e.clientX-pointer.x,y=e.clientY-pointer.y;
  if(Math.max(Math.abs(x),Math.abs(y))>Math.max(14,Math.min(innerWidth,innerHeight)*.037)){
    game.input(Math.abs(x)>Math.abs(y)?(x>0?'right':'left'):(y<0?'jump':'slide'));pointer=null;
  }
}
$('world').addEventListener('pointermove',swipe);
$('world').addEventListener('pointerup',e=>{swipe(e);if(pointer&&pointer.id===e.pointerId&&state==='running')game.input('strike');pointer=null});
$('world').addEventListener('pointercancel',()=>pointer=null);
window.addEventListener('pagehide',remember);
document.addEventListener('visibilitychange',()=>{if(document.hidden){remember();pause()}music()});
window.addEventListener('blur',()=>{remember();pause()});
function resize(){
  const box=$('stage').getBoundingClientRect();
  $('sparks').width=box.width;$('sparks').height=box.height;
  resizeRoad(box.width,box.height);
  if(game)renderRace(game);
}
window.addEventListener('resize',resize);
function frame(t){
  const dt=clamp((t-animAt)*.001,0,.08);animAt=t;
  if(state==='home'){
    if(!reduceMotion && !modal && t-lastSpark>32){sparkle(t/1000,look());lastSpark=t}
  }else if(state==='running'||state==='caught'){
    game.step(dt);renderRace(game);
    if(game.caught>1)finish();
  }
  requestAnimationFrame(frame);
}
async function boot(){
  await Promise.all(['portraits','company','guild','order','citadel','city','garden','square',user.festive?'winter':'valley'].map(id=>{
    const img=$(id);
    if(img.complete)return;
    return new Promise(resolve=>img.onload=img.onerror=resolve);
  }));
  resize();showSound();updateMenu();selectHero(user.id,false);
  $('loading').hidden=true;requestAnimationFrame(frame);
}
boot();
