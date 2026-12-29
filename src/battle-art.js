"use strict";
function goblinArt(kind,frame){
  const el=canvas(56,58),c=el.getContext('2d');
  const green=['#183537','#286244','#5c9e39','#97d947','#ddfa74'];
  const cap=kind==='shaman'?['#371958','#7940ad','#b273f7']:kind==='rogue'?['#761735','#dd3537','#ff8356']:['#553326','#a86329','#f6ad3b'];
  const bob=[0,-2,-1,-2][frame];
  function rect(x,y,w,h,tint){box(c,x,y,w,h,tint)}
  for(const s of [-1,1]){
    const x=28+6*s, y=46+s*[0,3,0,-3][frame];
    tile(c,x-5,y-4,10,12,2,ink);rect(x-3,y-2,6,6,green[2]);
    tile(c,x-6,y+3,12,7,2,ink);rect(x-4,y+4,8,3,'#87422c');
  }
  c.translate(0,bob);
  tile(c,16,29,24,19,4,ink);tile(c,18,31,20,15,3,cap[1]);
  rect(18,39,20,5,cap[0]);rect(23,39,8,5,sun[2]);rect(25,40,4,3,ink);
  for(const s of [-1,1]){
    const y=34+[0,3,0,-3][frame]*s;
    tile(c,23+s*14,y-2,10,12,2,ink);tile(c,25+s*14,y,6,8,1,green[2]);
  }
  c.save();c.translate(43,38);c.rotate(.17+.16*bob);
  if(kind==='shaman'){
    rect(-2,-24,5,36,ink);rect(-1,-18,2,29,'#c26431');
    gem(c,0,-20,6,'#ff401d');
  }else if(kind==='rogue'){
    shape(c,ink,-4,-1,-3,-12,5,-18,4,-3,2,1);
    shape(c,'#b1d5df',-2,-3,-1,-11,4,-15,2,-3);
    rect(-5,-1,10,3,sun[3]);
  }else{
    tile(c,-4,-16,10,19,2,ink);rect(-2,-14,6,14,'#97512d');
    rect(-2,-13,2,11,'#e48a36');rect(-3,-8,8,3,frost[2]);
    rect(-1,0,4,7,'#6e3a32');
  }
  c.restore();
  for(const side of [-1,1]){
    c.save();c.translate(26,0);c.scale(side,1);
    shape(c,ink,8,17,26,10,24,23,11,30);
    shape(c,green[3],12,18,24,13,22,22,11,27);
    shape(c,green[1],11,21,21,17,17,23,12,25);
    c.restore();
  }
  tile(c,10,12,32,25,5,ink);tile(c,12,14,28,21,4,green[1]);
  tile(c,13,14,26,18,3,green[2]);rect(15,18,21,8,green[3]);
  if(kind!=='raider'){
    shape(c,ink,9,22,11,9,22,3,32,4,43,12,43,23,36,18,19,18);
    shape(c,cap[1],11,18,13,10,22,5,31,6,40,12,41,20,35,16,19,16);
    rect(17,11,18,3,cap[2]);gem(c,26,12,3,kind==='rogue'?'#ffbf35':'#ff5fff');
  }else{
    rect(18,10,16,4,ink);rect(21,8,10,4,green[2]);rect(15,14,22,3,green[4]);
  }
  for(const s of [-1,1]){
    const x=s===-1?15:29;
    tile(c,x,20,8,7,1,ink);rect(x+1,21,6,4,'#ffec70');rect(x+(s===-1?4:2),21,2,4,ink);
    shape(c,ink,26,24,26+12*s,20,26+13*s,17,26,21);
  }
  rect(18,29,16,4,ink);rect(24,31,5,2,'#ee4650');
  for(const x of [19,30])shape(c,'#fff6c1',x,32,x,27,x+3,32);
  rect(24,24,4,4,green[3]);rect(24,25,4,1,green[4]);
  return el;
}
const goblins=Object.fromEntries(enemyKinds.map(k=>[k,[0,1,2,3].map(i=>goblinArt(k,i))]));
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
    things.push({type:'orb',d,lane:o.from+(o.lane-o.from)*k});
  }
  if(r.barrel)things.push({type:'barrel',d:r.barrel.m-r.m,lane:r.barrel.lane});
}
function drawFighter(r,type,enemy,x,y,s,d){
  if(type==='enemy'){
    const y0=y-s*.41*(enemy.hop||0);
    const frame=r.freezing?0:Math.floor(r.time*10)%4;
    const target=d/1.14<=r.weapon.range&&(r.look.weapon===2||Math.abs(r.target-enemy.lane)<.55);
    shadow(x,y,s*.39,s*.09);
    if(target&&r.cool===0){
      g.strokeStyle='#ffdd5f';g.lineWidth=Math.max(2,s*.026);
      g.beginPath();g.ellipse(x,y,s*.45,s*.095,0,0,TAU);g.stroke();
      shape(g,ink,x-s*.14,y0-s*1.11,x+s*.14,y0-s*1.11,x,y0-s*.91);
      shape(g,'#ffdd5f',x-s*.10,y0-s*1.09,x+s*.10,y0-s*1.09,x,y0-s*.95);
    }
    g.drawImage(goblins[enemy.kind][frame],x-s*.5,y0-s,s,s);
    if(r.freezing)shape(g,'#75e4ff91',x-s*.42,y0,x-s*.49,y0-s*.66,x,y0-s*1.07,x+s*.49,y0-s*.66,x+s*.42,y0);
  }else if(type==='barrel'){
    shadow(x,y,s*.39,s*.075);
    g.save();g.translate(x,y-s*(.4+.05*Math.sin(24*r.time)));g.rotate(r.time*10);
    g.drawImage(barrelSprite,-s*.44,-s*.44,s*.88,s*.88);g.restore();
  }else{
    shadow(x,y,s*.23,s*.06);
    const cy=y-s*.34;
    for(let i=6;i>=0;i--){
      const size=s*(.38-i*.044);
      box(g,x-size/2+Math.sin(i+r.time*20)*i*s*.017,cy-size/2-i*s*.061,size,size,i>2?'#ff8b16':'#ed3033');
    }
    box(g,x-s*.14,cy-s*.15,s*.28,s*.28,'#ffbb16');box(g,x-s*.09,cy-s*.1,s*.18,s*.20,shine);
  }
}
function drawBattle(r){
  const heroX=midpoint+r.lane*laneWidth,heroY=foot-unit*(.45+r.z*.86);
  if(r.power>0){
    const color=skills[r.id].color;
    if(r.ghost||r.charging||r.freezing){
      const vignette=g.createRadialGradient(midpoint,H*.55,0,midpoint,H*.55,H*.88);
      vignette.addColorStop(.24,color+'00');vignette.addColorStop(1,color+'7a');
      g.fillStyle=vignette;g.fillRect(0,0,W,H);
      for(let j=0;j<20;j++){
        const f=(r.time*(r.charging?1.8:.65)+j*.377)%1;
        const x=midpoint+Math.cos(j*2.7)*W*.69*f,y=H*(.4+.7*f*Math.sin(j));
        box(g,x,y,4,4,color);
        if(r.charging)shape(g,'#fff4bfbd',x,y,x+2,y+2,midpoint+(x-midpoint)*1.25,y+H*.08);
      }
    }
    if(r.id===4){
      for(let j=0;j<3;j++){
        const a=r.time*8+j*TAU/3;
        g.save();g.translate(heroX+laneWidth*Math.sin(a),heroY+unit*.29*Math.cos(a));
        g.rotate(a*2);g.scale(unit/85,unit/85);weaponArt(g,4,2);g.restore();
      }
    }
    if(r.id===1)for(let j=0;j<32;j++){
      const p=projection(2+j*.91),x=midpoint+laneWidth*((j%3)-1)*p,y=floorY(p);
      const f=clamp(1.5*r.power-.2*(j%4),0,1);
      const yy=y-H*f;
      shape(g,'#afffac',x,yy,x+4,yy,x+50,yy-H*.2);
      shape(g,shine,x-3,yy-5,x+6,yy-4,x,yy+4);
    }
  }
  for(const fx of r.effects){
    const f=fx.age/fx.ttl;
    const p=projection(Math.max(0,fx.d-r.speed*fx.age*.55));
    const x=midpoint+fx.lane*laneWidth*p,y=floorY(p)-unit*p*.48;
    g.save();g.globalAlpha=Math.min(1,(1-f)*2);
    if(fx.kind==='strike'){
      const shade=skills[r.id].color;
      for(const lane of r.look.weapon===2?[-1,0,1]:[fx.lane]){
        const end=projection(fx.d*Math.min(1,f*3));
        const tx=midpoint+lane*laneWidth*end,ty=floorY(end)-unit*.45*end;
        const tail=Math.min(1,1.35*(1-f));
        const bx=tx+(heroX-tx)*tail,by=ty+(heroY-ty)*tail;
        const size=unit*.06;
        shape(g,shade+'c4',bx-size,by,tx,ty,bx+size,by);
        shape(g,'#fffad9',bx-size*.3,by,tx,ty,bx+size*.3,by);
        if(r.id===1)shape(g,shine,tx,ty-10,tx-7,ty+5,tx+7,ty+5);
      }
      g.strokeStyle=shade;g.lineWidth=unit*.067;
      g.beginPath();g.ellipse(heroX,heroY,unit*.68,unit*.34,-.25,Math.PI*f,Math.PI*f+3);g.stroke();
    }else if(fx.kind==='power'){
      g.strokeStyle=skills[r.id].color;g.lineWidth=4;
      g.beginPath();g.ellipse(heroX,heroY,unit*f,unit*f,0,0,TAU);g.stroke();
    }else if(fx.kind==='gold'){
      g.drawImage(coinArt,x+(heroX-x)*f,y+(heroY-y)*f,unit*.18,unit*.18);
    }else{
      const tones=fx.kind==='wood'?['#824324','#e28237','#fbd372']:fx.kind==='poof'?['#aff054','#ffdf6e','#fffddd']:['#ffd652','#ff8a2e','#fff096'];
      for(let j=0;j<20;j++){
        const size=Math.max(3,unit*p*(1-f)*.15);
        const d=unit*p*f*(.65+j%4*.24);
        box(g,x+Math.cos(j*27)*d,y+Math.sin(j*27)*d-d*(1-f),size,size,tones[j%3]);
      }
    }
    g.restore();
  }
}
function prepareHUD(r){
  const c=$('goblinMark').getContext('2d');c.clearRect(0,0,42,42);
  c.drawImage(goblins.raider[0],0,4,52,36,0,5,42,32);
  itemIcon($('special').querySelector('canvas'),'skill',0,r.id);
  itemIcon($('swing').querySelector('canvas'),'weapon',r.look.weapon,r.id);
  $('special').querySelector('span').textContent=skills[r.id].name;
  $('special').title=skills[r.id].hint;
  $('swing').title=kits.weapon[r.look.weapon].hint;
}
function combatHUD(r){
  const prev=r.previous;
  if(r.kills!==prev.kills){$('kills').textContent=r.kills;prev.kills=r.kills}
  for(const [id,left,total] of [['swing',r.cool,r.swingTime],['special',r.recharge,r.skillTime]]){
    const val=Math.ceil(left*10);
    if(prev[id]===val)continue;
    prev[id]=val;
    const btn=$(id);
    btn.classList.toggle('cooling',val>0);
    btn.setAttribute('aria-disabled',String(val>0));
    btn.querySelector('small').textContent=!val?'':val>10?Math.ceil(left)+' с':(val/10).toFixed(1);
    btn.querySelector('em').style.width=(100-left*100/total)+'%';
  }
}
