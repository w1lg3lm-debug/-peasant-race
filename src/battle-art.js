"use strict";
// All three factions share the walking rhythm but have their own silhouettes.
function foeArt(kind,frame,zone){
  const bone=zone===2,bandit=zone===1;
  const el=canvas(56,58),c=el.getContext('2d');
  const green=bone?['#261d38','#636789','#afb5c1','#ffefc7','#ffffff']:
    bandit?['#422135','#83372b','#c16c3e','#ffad61','#ffd59d']:['#183537','#286244','#5c9e39','#97d947','#ddfa74'];
  const cap=kind==='shaman'?['#371958','#7940ad','#b273f7']:kind==='rogue'?['#761735','#dd3537','#ff8356']:['#553326','#a86329','#f6ad3b'];
  const bob=[0,-2,-1,-2][frame];
  const stride=[0,3,0,-3][frame];
  const scarf=kind==='raider'?['#680e30','#d42936','#ff7843']:cap;
  function rect(x,y,w,h,tint){box(c,x,y,w,h,tint)}
  for(const s of [-1,1]){
    const x=28+6*s, y=46+s*stride;
    tile(c,x-5,y-4,10,12,2,ink);rect(x-3,y-2,6,6,green[2]);
    tile(c,x-6,y+3,12,7,2,ink);rect(x-4,y+4,8,3,'#87422c');
  }
  c.translate(0,bob);
  tile(c,16,29,24,19,4,ink);tile(c,18,31,20,15,3,cap[1]);
  rect(18,39,20,5,cap[0]);rect(23,39,8,5,sun[2]);rect(25,40,4,3,ink);
  if(bone){
    rect(19,34,18,8,ink);rect(27,34,2,9,green[3]);
    for(let i=0;i<2;i++){
      rect(21,35+4*i,14,2,green[2]);rect(23,35+4*i,9,1,green[4]);
    }
    rect(25,43,6,3,sun[3]);
  }else if(bandit){
    shape(c,ink,18,34,24,33,36,43,30,44);
    shape(c,'#b4663f',19,34,22,34,33,42,30,42);
    rect(25,39,4,3,sun[3]);
  }
  for(const s of [-1,1]){
    const y=34+stride*s;
    tile(c,23+s*14,y-2,10,12,2,ink);tile(c,25+s*14,y,6,8,1,green[2]);
  }
  function armed(){
    c.save();c.translate(44,37+stride);c.rotate(.12+.08*bob);
    if(kind==='shaman'){
      rect(-2,-24,5,36,ink);rect(-1,-18,2,29,'#c26431');
      gem(c,0,-20,6,'#ff401d');
    }else if(kind==='rogue'){
      // Full recurve bow and nocked arrow, visible even at the horizon.
      for(const mirror of [-1,1]){
        c.save();c.scale(1,mirror);
        shape(c,ink,3,-2,7,-2,7,6,1,15,-5,18,-6,14,-2,12,3,5);
        shape(c,'#ffb341',4,-1,6,-1,6,6,0,14,-4,16,-4,15,-1,13,4,6);
        rect(-4,0,1,14,shine);c.restore();
      }
      rect(-8,-1,19,3,ink);rect(-8,0,17,1,shine);
      shape(c,sun[2],6,-3,12,0,6,3);
    }else if(zone!==0){
      c.rotate(-.08);
      shape(c,ink,-4,-1,-4,-17,1,-24,5,-17,5,-1);
      shape(c,'#92c6de',-2,-2,-2,-16,1,-20,3,-16,3,-2);
      rect(1,-16,2,13,'#fff');rect(-2,1,5,7,ink);
      rect(-5,-1,10,3,sun[3]);
    }else{
      tile(c,-4,-16,10,19,2,ink);rect(-2,-14,6,14,'#97512d');
      rect(-2,-13,2,11,'#e48a36');rect(-3,-8,8,3,frost[2]);
      rect(-1,0,4,7,'#6e3a32');
    }
    c.restore();
    tile(c,40,36+stride,7,6,1,ink);rect(41,37+stride,5,3,green[3]);
    return el;
  }
  if(!zone)for(const side of [-1,1]){
    c.save();c.translate(26,0);c.scale(side,1);
    shape(c,ink,8,17,26,10,24,23,11,30);
    shape(c,green[3],12,18,24,13,22,22,11,27);
    shape(c,green[1],11,21,21,17,17,23,12,25);
    c.restore();
  }
  tile(c,10,12,32,25,5,ink);tile(c,12,14,28,21,4,green[1]);
  tile(c,13,14,26,18,3,green[2]);rect(15,18,21,8,green[3]);
  if(bone){
    tile(c,11,11,30,21,5,ink);tile(c,13,13,26,17,4,green[3]);
    rect(17,15,16,3,green[4]);rect(20,29,12,6,green[3]);
    for(const x of [15,29]){
      tile(c,x,19,9,9,2,ink);rect(x+2,21,5,4,'#0eb6c4');rect(x+3,22,3,2,'#acffff');
    }
    for(const x of [22,25,28])rect(x,31,1,4,ink);
    shape(c,ink,26,25,23,30,29,30);
    if(kind==='raider'){
      tile(c,10,8,32,12,4,ink);tile(c,12,10,28,8,2,frost[1]);
      rect(15,10,22,3,frost[2]);rect(23,9,6,11,sun[2]);
      for(const x of [7,39])shape(c,shine,x,4,x+6,13,x,18);
    }
  }
  if(kind!=='raider'||bandit){
    shape(c,ink,7,26,9,10,21,2,32,3,44,12,45,26,36,19,19,19);
    shape(c,scarf[0],9,21,11,11,22,4,31,5,42,12,43,22,35,17,19,17);
    shape(c,scarf[1],11,19,14,10,22,5,31,6,39,13,31,11,19,14);
    rect(17,13,18,3,scarf[2]);gem(c,26,13,3,kind==='shaman'?'#ff5fff':'#ffbf35');
  }else if(!bone){
    rect(18,10,16,4,ink);rect(21,8,10,4,green[2]);rect(15,14,22,3,green[4]);
  }
  if(bone)return armed();
  for(const s of [-1,1]){
    const x=s===-1?15:29;
    tile(c,x,20,8,7,1,ink);rect(x+1,21,6,4,'#ffec70');rect(x+(s===-1?4:2),21,2,4,ink);
    shape(c,ink,26,24,26+12*s,20,26+13*s,17,26,21);
  }
  if(bandit){
    tile(c,9,26,34,11,3,ink);tile(c,11,27,30,8,2,scarf[0]);
    shape(c,scarf[1],11,28,26,30,41,26,37,32,21,34);
    rect(22,29,10,1,scarf[2]);
    shape(c,ink,13,28,1,31+stride,3,39+stride,15,35);
    shape(c,scarf[1],13,30,3,32+stride,6,36+stride,15,34);
    return armed();
  }
  rect(18,29,16,4,ink);rect(24,31,5,2,'#ee4650');
  for(const x of [19,30])shape(c,'#fff6c1',x,32,x,27,x+3,32);
  rect(24,24,4,4,green[3]);rect(24,25,4,1,green[4]);
  return armed();
}
const factions=[0,1,2].map(zone=>Object.fromEntries(
  enemyKinds.map(k=>[k,[0,1,2,3].map(i=>foeArt(k,i,zone))])));
const goblins=factions[0];
function drawBarrel(c,angle){
  c.save();c.rotate(angle);
  for(const [w,col] of [[22,ink],[20,'#9b4f2c'],[18,'#d78436'],[15,'#653624'],[13,'#b6632d']]){
    c.beginPath();c.arc(0,0,w,0,TAU);c.fillStyle=col;c.fill();
  }
  for(let i=-1;i<=1;i++){
    box(c,-10,i*6,20,1,'#6b3627');box(c,-10,i*6+1,20,1,'#e6944a');
  }
  for(let i=0;i<8;i++){box(c,-2,16,4,4,ink);box(c,-1,16,2,3,shine);c.rotate(TAU/8)}
  c.restore();
}
const barrelSprite=canvas(48,48);
{const c=barrelSprite.getContext('2d');c.translate(24,24);drawBarrel(c,0)}
function battlefieldObjects(r,things){
  for(const row of r.rows){
    const d=row.m-r.m;
    if(!row.enemies||d>64||d<-.5)continue;
    for(const enemy of row.enemies)if(!enemy.dead)things.push({type:'enemy',lane:enemy.lane,enemy,d:d*1.14});
  }
  for(const o of r.orbs){
    const d=o.m-r.m,k=clamp(2*(1-d/o.start),0,1);
    things.push({type:'orb',enemy:o,d,lane:o.from+(o.lane-o.from)*k});
  }
  if(r.barrel)things.push({type:'barrel',d:r.barrel.m-r.m,lane:r.barrel.lane});
}
function drawFighter(r,type,enemy,x,y,s,d){
  if(type==='enemy'){
    const y0=y-s*.41*(enemy.hop||0);
    const frozen=r.freezing||enemy.ice>0;
    const frame=frozen?0:Math.floor(r.time*(enemy.zone===2?7:10))%4;
    if(enemy.aim!=null&&!frozen){
      const tx=midpoint+laneWidth*enemy.aim;
      g.save();g.strokeStyle=enemy.kind==='rogue'?'#ffe89a':'#ff713a';
      g.lineWidth=Math.max(2,unit*.024);g.setLineDash([unit*.07,unit*.055]);
      g.beginPath();g.moveTo(x,y0-s*.68);g.lineTo(tx,foot);g.stroke();
      g.setLineDash([]);g.beginPath();g.ellipse(tx,foot,unit*.37,unit*.09,0,0,TAU);g.stroke();
      g.restore();
    }
    const target=d/1.14<=r.weapon.range&&(r.look.weapon===2||Math.abs(r.target-enemy.lane)<.55);
    shadow(x,y,s*.39,s*.09);
    if(target&&r.cool===0){
      g.strokeStyle='#ffdd5f';g.lineWidth=Math.max(2,s*.026);
      g.beginPath();g.ellipse(x,y,s*.45,s*.095,0,0,TAU);g.stroke();
      shape(g,ink,x-s*.14,y0-s*1.11,x+s*.14,y0-s*1.11,x,y0-s*.91);
      shape(g,'#ffdd5f',x-s*.10,y0-s*1.09,x+s*.10,y0-s*1.09,x,y0-s*.95);
    }
    const yHit=enemy.flash>0?s*.12*Math.sin(enemy.flash*Math.PI/.18):0;
    const lunge=enemy.kind==='raider'&&!frozen?clamp(1-d/(r.speed*.35),0,1):0;
    g.save();
    g.translate(x,y0-yHit);
    g.rotate(-.16*lunge);
    g.drawImage(factions[enemy.zone][enemy.kind][frame],-s*.5,-s,s,s);
    if(lunge>0){
      const swing=Math.sin(lunge*Math.PI);
      g.globalAlpha=swing;
      heroArc(0,-s*.43,s*.63,s*.33,-.46+2.6*lunge,1.58,.16,'#ff8159');
    }
    g.restore();
    if(enemy.maxHp>1){
      const w=Math.max(5,s*.16),h=Math.max(3,s*.055);
      box(g,x-w-3,y0-1.22*s-h-2,w*2+6,h+4,ink);
      for(let i=0;i<2;i++)box(g,x-w-1+(w+2)*i,y0-1.22*s-h,w,h,i<enemy.hp?'#86f9ff':'#49364e');
    }
    if(frozen)shape(g,'#75e4ff91',x-s*.42,y0,x-s*.49,y0-s*.66,x,y0-s*1.07,x+s*.49,y0-s*.66,x+s*.42,y0);
  }else if(type==='barrel'){
    shadow(x,y,s*.39,s*.075);
    g.save();g.translate(x,y-s*(.4+.05*Math.sin(24*r.time)));g.rotate(r.time*10);
    g.drawImage(barrelSprite,-s*.44,-s*.44,s*.88,s*.88);g.restore();
  }else{
    shadow(x,y,s*.23,s*.06);
    if(enemy.kind==='arrow'){
      // The broadhead travels at chest height, above a sliding runner.
      const cy=y-s*.69;
      g.save();g.translate(x,cy);g.rotate(-.13);
      shape(g,'#ffe27b85',-s*.12,0,0,-s*.85,s*.12,0);
      box(g,-s*.047,-s*.57,s*.094,s*.6,ink);
      box(g,-s*.025,-s*.52,s*.05,s*.52,shine);
      shape(g,'#ff6428',-s*.12,-s*.62,0,-s*.52,s*.12,-s*.62,s*.12,-s*.47,0,-s*.38,-s*.12,-s*.47);
      shape(g,ink,-s*.18,-s*.11,0,s*.19,s*.18,-s*.11);
      shape(g,'#fffbb0',-s*.12,-s*.08,0,s*.12,s*.12,-s*.08);
      g.restore();return;
    }
    const cy=y-s*.28;
    for(let i=6;i>=0;i--){
      const size=s*(.38-i*.044);
      box(g,x-size/2+Math.sin(i+r.time*20)*i*s*.017,cy-size/2-i*s*.061,size,size,i>2?'#ff8b16':'#ed3033');
    }
    box(g,x-s*.14,cy-s*.15,s*.28,s*.28,'#ffbb16');box(g,x-s*.09,cy-s*.1,s*.18,s*.20,shine);
  }
}
function drawBattle(r){
  const heroX=midpoint+r.lane*laneWidth,heroY=foot-unit*(.45+r.z*.86);
  if(r.power>0)ultimateArt(r,heroX,heroY);
  for(const fx of r.effects){
    const f=fx.age/fx.ttl;
    const p=projection(Math.max(0,fx.d-r.speed*fx.age*.55));
    const x=midpoint+fx.lane*laneWidth*p,y=floorY(p)-unit*p*.48;
    g.save();g.globalAlpha=Math.min(1,(1-f)*2);
    if(fx.kind==='strike'){
      heroStrike(r,fx,f,heroX,heroY);
    }else if(fx.kind==='power'){
      const color=skills[r.id].color;
      const dist=unit*(.35+f*.79);
      heroCircle(heroX,heroY,dist,.68,TAU*f*.32,color,false);
      for(let j=0;j<12;j++){
        const a=TAU*(j/12+f*.1);
        heroSpark(heroX+Math.cos(a)*dist,heroY+Math.sin(a)*dist*.68,unit*(1-f)*.11,shine);
      }
    }else if(fx.kind==='gold'){
      g.drawImage(coinArt,x+(heroX-x)*f,y+(heroY-y)*f,unit*.18,unit*.18);
    }else{
      const tones=fx.kind==='bone'?['#bfd5e3','#e6fff8','#fffddb']:fx.kind==='wood'?['#824324','#e28237','#fbd372']:fx.kind==='poof'?['#aff054','#ffdf6e','#fffddd']:['#ffd652','#ff8a2e','#fff096'];
      for(let j=0;j<20;j++){
        const size=Math.max(3,unit*p*(1-f)*.15);
        const d=unit*p*f*(.65+j%4*.24);
        box(g,x+Math.cos(j*27)*d,y+Math.sin(j*27)*d-d*(1-f),size,size,tones[j%3]);
      }
    }
    g.restore();
  }
}
const locations=['Магический сад','Горящая площадь','Крепостной мост'];
function prepareHUD(r){
  itemIcon($('special').querySelector('canvas'),'skill',0,r.id);
  itemIcon($('swing').querySelector('canvas'),'weapon',r.look.weapon,r.id);
  $('special').querySelector('span').textContent=skills[r.id].name;
  $('special').title='Заряд за '+ULT_KILLS+' побед. '+skills[r.id].hint;
  $('swing').title=gearHint('weapon',r.look.weapon,r.id);
}
function combatHUD(r){
  const prev=r.previous,zone=zoneAt(r.m);
  if(prev.zone!==zone){
    prev.zone=zone;
    const c=$('goblinMark').getContext('2d');c.clearRect(0,0,42,42);
    c.drawImage(factions[zone].raider[0],0,4,52,36,0,5,42,32);
    $('region').textContent=locations[zone];
    $('location').style.setProperty('--region',terrains[zone].cap);
  }
  const pace=Math.round(r.speed),progress=Math.floor(r.m%250);
  if(progress!==prev.progress){
    $('location').querySelector('i').style.width=progress*.4+'%';prev.progress=progress;
  }
  if(pace!==prev.pace){$('speed').textContent=pace+' м/с';prev.pace=pace}
  if(r.kills!==prev.kills){$('kills').textContent=r.kills;prev.kills=r.kills}
  const charge=r.charge,ready=r.skillReady;
  if(charge!==prev.charge||ready!==prev.ready){
    prev.ready=ready;prev.charge=charge;
    const btn=$('special');
    btn.classList.toggle('cooling',!ready);
    btn.setAttribute('aria-disabled',String(!ready));
    btn.querySelector('small').textContent=ready?'':charge+'/'+ULT_KILLS;
    btn.querySelector('em').style.width=charge*100/ULT_KILLS+'%';
  }
  const val=Math.ceil(r.cool*10);
  if(prev.swing!==val){
    prev.swing=val;
    const btn=$('swing');
    btn.classList.toggle('cooling',val>0);
    btn.setAttribute('aria-disabled',String(val>0));
    btn.querySelector('small').textContent=!val?'':(val/10).toFixed(1).replace('.',',');
    btn.querySelector('em').style.width=(100-r.cool*100/r.swingTime)+'%';
  }
}
