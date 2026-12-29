"use strict";
const world=$('world'),g=world.getContext('2d',{alpha:false});
let W,H,laneWidth,foot,horizon,unit,midpoint,bg;
function resizeRoad(w,h){
  const k=Math.min(1,900/h,1660/w);
  W=world.width=Math.max(2,Math.round(w*k));H=world.height=Math.max(2,Math.round(h*k));
  g.imageSmoothingEnabled=false;
  midpoint=W*.5;foot=H*.749;horizon=H*.288;
  laneWidth=Math.min(H*.244,W*.277);
  unit=Math.min(laneWidth*.8,H*.194);
  bg=canvas(W,H);
  const c=bg.getContext('2d');
  const width=Math.max(W,H*1.12),height=Math.max(H*.65,Math.min(width*.5625,H*.83));
  c.drawImage($('city'),(W-width)/2,horizon-height*.415,width,height);
  const grd=c.createLinearGradient(0,.37*H,0,.66*H);
  grd.addColorStop(0,'#1c102a00');grd.addColorStop(1,'#1c102a');
  c.fillStyle=grd;c.fillRect(0,.37*H,W,H);
}
const projection=d=>9.5/(9.5+d);
const floorY=p=>horizon+(foot-horizon)*p;
function rect(c,x,y,w,h,top,bottom){
  box(c,x,y,w,h,ink);box(c,x+1,y+1,w-2,h-2,bottom);box(c,x+1,y+1,w-2,2,top);
}
function makeObject(kind){
  const el=canvas(72,86),c=el.getContext('2d');
  const dark='#482032',wood='#97412d',orange='#d77b3f',gold='#ffd276';
  function crate(x,y,s){
    rect(c,x,y,s,s,'#ffb349',dark);
    for(let i=3;i<s-4;i+=5){
      box(c,x+i,y+3,4,s-6,i%2?wood:'#78342b');
      box(c,x+i,y+3,1,s-6,'#ad5430');
    }
    for(const mirror of [0,1]){
      const a=mirror?x+s-6:x+1;
      box(c,a,y+1,5,s-2,orange);box(c,a,y+1,1,s-2,'#ffbd5b');
      for(let j=6;j<s-10;j++){
        const b=mirror?x+j:x+s-1-j;
        box(c,b,y+j-1,1,6,dark);box(c,b,y+j,1,3,orange);box(c,b,y+j,1,1,'#ffa352');
      }
    }
    for(const yy of [y+1,y+s-6]){
      box(c,x+1,yy,s-2,5,orange);box(c,x+1,yy,s-2,1,'#ffcb71');
      box(c,x+3,yy+1,2,2,ink);box(c,x+s-5,yy+1,2,2,ink);
    }
  }
  if(kind==='crate'){
    crate(9,53,32);crate(39,58,27);crate(21,23,36);
    rect(c,14,54,46,5,'#c39673','#6b4c61');
    rect(c,22,32,34,4,'#c39673','#6b4c61');
    rect(c,7,78,59,5,'#c39673','#6b4c61');
    tile(c,29,39,19,12,2,ink);tile(c,31,40,15,9,2,'#e23538');
    box(c,33,43,11,3,shine);
  }
  if(kind==='fence'||kind==='arch'){
    const up=kind==='fence',y=up?55:15;
    for(const x of [6,59]){
      rect(c,x,y-2,8,86-y,'#ffbf6b',wood);box(c,x+1,y,2,82-y,orange);
      rect(c,x-1,76,10,9,'#def0f4','#55516c');
      shape(c,ink,x-1,y,x+4,y-8,x+9,y);shape(c,gold,x+1,y-1,x+4,y-6,x+6,y-1);
      box(c,x+1,74,6,2,gold);
    }
    rect(c,3,y,66,21,gold,dark);
    box(c,5,y+2,62,15,'#53182c');
    for(let i=0;i<5;i++){
      const x=6+13*i;
      if(i===2)continue;
      box(c,x,y+3,8,14,'#dc2838');
      shape(c,'#fff0bd',x,y+3,x+5,y+3,x+9,y+16,x+4,y+16);
    }
    tile(c,24,y-2,24,24,5,ink);tile(c,26,y,20,20,4,'#e84039');
    c.save();c.translate(36,y+10);if(!up)c.scale(1,-1);
    shape(c,shine,0,-8,8,0,3,0,3,7,-3,7,-3,0,-8,0);c.restore();
    if(!up)for(let x=14;x<59;x+=7)shape(c,'#d7c7c7',x,y+21,x+5,y+21,x+2,y+26);
  }
  return el;
}
const obstacles={crate:makeObject('crate'),arch:makeObject('arch'),fence:makeObject('fence')};
function guideIcon(type,el){
  const c=el.getContext('2d');c.imageSmoothingEnabled=false;
  c.drawImage(obstacles[type],8,-3,55,65);
}
function torchFrame(frame){
  const el=canvas(64,112),c=el.getContext('2d');
  rect(c,22,53,20,58,'#b78373','#493655');
  for(let i=0;i<4;i++){
    box(c,23,58+i*12,18,11,i%2?'#654966':'#785474');
    box(c,24,58+i*12,4,10,'#b16e6f');
    box(c,37,58+i*12,4,10,'#362046');
  }
  rect(c,18,50,28,8,'#ffba70','#69465d');rect(c,20,105,24,7,'#ba7973','#513050');
  rect(c,29,33,6,17,'#ffc075','#482032');
  shape(c,ink,19,33,44,33,39,43,25,43);
  box(c,20,34,23,2,'#ffb044');
  for(let i=0;i<5;i++)box(c,22+i*4,36,2,4,'#dd6542');
  const halo=c.createRadialGradient(32,26,0,32,26,30);
  halo.addColorStop(0,'#ffaa34d0');halo.addColorStop(1,'#ff730000');
  c.fillStyle=halo;c.fillRect(0,0,64,64);
  for(let i=0;i<9;i++){
    const height=7+Math.sin(i*9+frame)*4+Math.sin(i/9*Math.PI)*11;
    box(c,23+i*2,33-height,3,height,'#ff741b');box(c,23+i*2,34-height*.65,3,height*.65,'#ffdc29');
    box(c,24+i*2,34-height*.4,2,height*.4,shine);
    if(i%3===0)box(c,22+i*2,5+(i*4+frame*2)%12,2,2,'#ffb63f');
  }
  return el;
}
const flames=Array.from({length:6},(_,i)=>torchFrame(i));
function standard(){
  const el=canvas(64,125),c=el.getContext('2d');
  rect(c,30,4,5,121,'#e2904e','#773840');
  rect(c,9,13,46,5,'#ffa650','#773840');
  shape(c,'#ffca50',32,0,36,7,32,13,28,7);
  for(const [x,y,a] of [[13,16,ink],[15,17,'#ffa43a'],[17,18,'#aa1f42']]){
    shape(c,a,x,y,64-x,y,64-x,62,32,83-(x-13),x,62);
  }
  box(c,19,19,4,43,'#de2a47');box(c,40,19,5,43,'#711939');
  shape(c,shine,32,28,35,41,43,44,35,47,32,61,29,47,21,44,29,41);
  return el;
}
const flag=standard();
function coinSprite(){
  const page=canvas(32,32),c=page.getContext('2d');
  function disk(r,col,y=16){
    for(let i=-r;i<=r;i++){
      const w=Math.round(Math.sqrt((r+.2)**2-i*i));
      box(c,16-w,y+i,2*w,1,col);
    }
  }
  disk(15,'#762d24');disk(14,'#e37813');disk(13,'#fff279',15);disk(11,'#ffbc0a',15);disk(9,'#d77b10',15);disk(8,'#ffa800',16);
  shape(c,'#fff586',16,7,19,13,23,15,19,18,16,24,13,18,9,15,13,13);
  box(c,6,5,5,3,'#fffebb');box(c,23,21,3,4,shine);
  return page;
}
const coinArt=coinSprite();
// A repeating stone surface projected into horizontal scan lines.
function paving(){
  const page=canvas(384,384),c=page.getContext('2d');
  const shades=['#88657b','#795b74','#896980','#755974','#88647b','#906e81','#937080'];
  let seed=444;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  box(c,0,0,384,384,'#493650');
  for(let i=0;i<12;i++){
    let x=-Math.round(rand()*50),y=i*32;
    while(x<384){
      const size=Math.round(rand()*35)+43;
      tile(c,x+1,y+1,size-2,30,2,shades[Math.floor(rand()*shades.length)]);
      box(c,x+4,y+1,size-8,2,'#b98a8d');box(c,x+1,y+4,2,23,'#a97a83');
      box(c,x+3,y+28,size-8,3,'#604563');
      for(let j=0;j<10;j++)box(c,x+4+rand()*(size-14),y+rand()*22+3,2+rand()*7,2,rand()<.5?'#3e2d451a':'#ffe6b31a');
      x+=size;
    }
  }
  for(const edge of [2,128,256,382]){
    box(c,edge-2,0,4,384,'#4e3b52');box(c,edge,0,1,384,'#d69c86');
    for(let y=8;y<384;y+=64){
      box(c,edge-2,y,4,27,'#f1bc8d');
      shape(c,'#fecb87',edge-4,y+39,edge,y+31,edge+4,y+39,edge,y+47);
    }
  }
  return page;
}
const pavement=paving();
function road(r){
  const rate=128/2.5;
  const left=midpoint;
  const base=horizon+(foot-horizon)*.105;
  for(let y=Math.floor(base);y<H;y++){
    const p=(y-horizon)/(foot-horizon);
    const d=9.5/p-9.5,ty=Math.floor((r.m+d)*rate+3840)%384;
    const dx=Math.round(laneWidth*1.5*p);
    g.drawImage(pavement,0,383-ty,384,1,Math.floor(left-dx),y,dx*2+1,1);
  }
  const shade=g.createLinearGradient(0,base,0,H);
  shade.addColorStop(0,'#fed4ad80');shade.addColorStop(.33,'#61426815');shade.addColorStop(1,'#25163780');
  trapezoid(-1.5,1.5,.105,1.7,shade);
  if(r.attack&&!r.freezing){
    const burn=r.attack.checked;
    const t=(r.attack.m-r.m)/r.speed;
    const intensity=burn?.87:.3+.18*Math.cos(21*r.time);
    const l=r.attack.lane;
    trapezoid(l-.49,l+.49,.18,1.68,'rgba(255,24,9,'+intensity+')');
    for(const x of [l-.49,l+.45])trapezoid(x,x+.04,.18,1.68,'#ffcd72');
    if(!burn)trapezoid(l-.48,l+.48,clamp(.24+t*.44,.24,1.05),1.6,'#ff3a2760');
    else for(let j=0;j<76;j++){
      const p=.25+(j%19)*.064;
      const x=midpoint+laneWidth*(l+.41*Math.sin(j*771))*p;
      const h=unit*p*(.32+.25*Math.sin(j*34+r.time*24)),y=floorY(p),a=laneWidth*p*.11;
      shape(g,'#ff8025',x-a,y,x,y-h,x+a,y);shape(g,'#ffea62',x-a*.6,y,x,y-h*.7,x+a*.6,y);
    }
  }
}
function trapezoid(a,b,p,q,color,h=0){
  shape(g,color,midpoint+laneWidth*a*p,floorY(p)-h*p,midpoint+laneWidth*b*p,floorY(p)-h*p,
    midpoint+laneWidth*b*q,floorY(q)-h*q,midpoint+laneWidth*a*q,floorY(q)-h*q);
}
function wall(r){
  const h=unit*.37;
  for(const side of [-1,1]){
    const x=side*1.48;
    shape(g,'#38243d',midpoint+x*laneWidth*.104,floorY(.104),midpoint+x*laneWidth*2,floorY(2),
      midpoint+x*laneWidth*2,floorY(2)-h*2,midpoint+x*laneWidth*.104,floorY(.104)-h*.104);
    for(let j=30;j>=-2;j--){
      const d=j*2.7-r.m%2.7;
      const p=projection(d+2.7),q=projection(d);
      if(p>2.35)continue;
      const a=midpoint+x*laneWidth*p,b=midpoint+x*laneWidth*q;
      const top=floorY(p)-h*p,base=floorY(q)-h*q;
      shape(g,'#644260',a,top,b,base,b,floorY(q)-3*q,a,floorY(p)-3*p);
      shape(g,'#39243e',a,top,a+side*2*p,top,a+side*2*p,floorY(p),a,floorY(p));
      shape(g,'#8e5e74',a,top,b,base,b,base+6*q,a,top+6*p);
      trapezoid(x,side*1.72,p,q,'#f2af83',h);
      trapezoid(x+side*.025,side*1.7,p,q*.999,'#a17685',h);
      trapezoid(x,side*1.72,p,p+(q-p)*.035,'#5b3e53',h);
    }
  }
}
function shadow(x,y,w,h){
  g.fillStyle='#24152e85';g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);g.fill();
}
function drawRunner(r){
  const i=r.duck>0&&r.z<.1?13:r.z>0?12:Math.floor(r.phase*12/TAU)%12;
  const x=midpoint+laneWidth*r.lane,y=foot-r.z*unit*.86;
  shadow(x,foot,unit*(.32-.09*r.z),unit*.07);
  if(r.shield){
    const cy=y-unit*(i===13?.21:.46),radius=unit*(i===13?.42:.61);
    g.strokeStyle='#a1f8ff';g.lineWidth=Math.max(2,unit*.016);
    const blue=g.createRadialGradient(x,cy,radius*.65,x,cy,radius);
    blue.addColorStop(0,'#1dafff08');blue.addColorStop(1,'#44e9ff88');
    g.fillStyle=blue;g.beginPath();g.arc(x,cy,radius,0,TAU);g.fill();g.stroke();
  }
  if(r.look.aura){
    const glow=auras[r.look.aura];
    for(let j=0;j<20;j++){
      const p=(j*.22+r.time*1.6)%1;
      const xx=x+unit*(.24+.17*p)*Math.sin(j*40),yy=y+unit*(p*.46-.12);
      g.globalAlpha=1-p;
      box(g,xx,yy,unit*.035,unit*.035,glow);
    }
    g.globalAlpha=1;
  }
  g.save();
  if(r.ghost)g.globalAlpha=.52;
  if(r.hurt>0&&Math.floor(r.hurt*14)%2)g.globalAlpha=.5;
  g.translate(x,y);
  g.rotate((r.target-r.lane)*.17);
  g.drawImage(r.frames[i],-.47*unit,-.96*unit,.94*unit,unit);
  g.restore();
  for(const p of r.particles){
    g.globalAlpha=clamp(1-p.age/.42,0,1);
    const px=midpoint+laneWidth*p.lane+unit*p.dx,py=foot-unit*p.y;
    const c=p.kind==='coin'?'#ffeb60':p.kind==='shield'?'#adffff':'#ff5844';
    box(g,px,py,unit*.035,unit*.035,c);
    if(p.age<.2)box(g,px,py,unit*.017,unit*.017,shine);
  }
  g.globalAlpha=1;
}
function drawThings(r){
  const things=[];
  battlefieldObjects(r,things);
  for(const row of r.rows){
    if(row.action==='fire')continue;
    const d=row.m-r.m;
    if(d<-3.7||d>81)continue;
    row.types.forEach((type,i)=>{if(type)things.push({type,d,lane:i-1})});
  }
  for(const c of r.items)if(!c.done&&c.m-r.m>-3.6&&c.m-r.m<81)things.push({type:'coin',d:c.m-r.m,lane:c.lane,high:c.high});
  for(let i=0;i<11;i++){
    const d=(i-1)*8.5-r.m%8.5;
    if(d<-4.4||d>80)continue;
    const type=(i+Math.floor(r.m/8.5))%3?'torch':'flag';
    for(const lane of [-1.6,1.6])things.push({type,d,lane});
  }
  things.push({type:'runner',d:-.07,lane:r.lane});
  things.sort((a,b)=>b.d-a.d);
  for(const {type,d,lane,high,enemy} of things){
    if(type==='runner'){drawRunner(r);continue}
    const p=projection(d),x=midpoint+lane*laneWidth*p,y=floorY(p),s=unit*p;
    if(type==='enemy'||type==='barrel'||type==='orb'){drawFighter(r,type,enemy,x,y,s,d);continue}
    if(type==='torch'||type==='flag'){
      const flagpole=type==='flag',h=s*(flagpole?2.45:1.75);
      const sprite=flagpole?flag:flames[Math.floor(r.time*12)%6];
      g.drawImage(sprite,x-s*.52,y-h-s*.28,s*1.04,h);
    }else if(type==='coin'){
      const a=s*.275,w=a*(.35+.65*Math.abs(Math.cos(r.time*3+d*.09)));
      shadow(x,y,a*.42,a*.095);
      const yy=y-a*(high?3.7:1.53)-s*.025*Math.sin(d+r.time);
      g.drawImage(coinArt,x-w/2,yy,w,a);
    }else{
      const width=laneWidth*p;
      if(d<0)g.globalAlpha=clamp(1+d*.64,0,1);
      shadow(x,y,width*.44,s*.1);
      g.drawImage(obstacles[type],x-width/2,y-s*1.42,width,s*1.42);
      g.globalAlpha=1;
    }
  }
}
// Rear view of the pursuer. Each wing is jointed at the shoulder and wrist.
function makeDragon(){
  const el=canvas(164,90),c=el.getContext('2d');
  c.translate(82,0);
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    shape(c,ink,-1,88,-2,25,11,15,20,19,23,26,38,21,29,39,45,35,34,50,45,55,26,60,21,87);
    shape(c,'#591e4c',-1,86,-1,28,10,19,20,24,21,30,34,24,24,43,40,38,30,50,39,54,23,57,18,87);
    shape(c,'#992540',1,27,13,16,19,20,23,35,10,42,0,39);
    shape(c,'#ea4140',0,25,12,16,18,21,12,20,7,28,0,29);
    shape(c,'#ffb74a',18,25,27,21,21,32,14,34);
    shape(c,'#461533',16,33,23,25,21,33);
    // swept horns
    shape(c,ink,13,36,23,22,32,19,51,3,49,21,39,37,29,46,19,43);
    shape(c,'#864060',17,36,23,25,33,21,49,7,46,22,37,36,29,42,20,40);
    shape(c,'#e8814d',19,37,24,26,35,21,48,8,42,22,26,34);
    shape(c,'#ffcd79',26,26,39,18,49,7,42,19);
    for(let j=0;j<4;j++)shape(c,'#4e193b',23+j*5,27-j*3,31+j*4,38-j*5,27+j*4,36-j*5);
    shape(c,'#301331',0,39,20,30,28,48,18,57,22,87,0,87);
    for(let j=0;j<6;j++){
      const y=j*9+29;
      shape(c,ink,-1,y,16,y-5,24,y+4,7,y+15,-1,y+13);
      shape(c,j<2?'#b42e4c':'#872247',0,y+1,15,y-3,21,y+4,7,y+12,0,y+12);
      shape(c,'#e14a42',3,y+1,15,y-3,19,y+1,13,y,0,y+5);
      shape(c,'#501c40',1,y+10,20,y+4,10,y+12,1,y+13);
    }
    c.restore();
  }
  for(let j=0;j<6;j++){
    const y=15+j*12;
    shape(c,ink,-8,y+7,0,y-9,8,y+7,0,y+16);
    shape(c,'#e8413a',-5,y+7,0,y-5,5,y+7,0,y+12);
    shape(c,'#ff962d',-5,y+7,0,y-5,0,y+10);
  }
  return el;
}
const dragonHead=makeDragon();
function dragon(r){
  const t=r.time,pursuit=(3-r.hearts)*.022;
  const catchUp=r.caught?Math.min(1,r.caught*2.35):0;
  const scale=Math.min(H/315,W/176)*(1+pursuit+catchUp*.91);
  const x=midpoint+laneWidth*(r.follow*.54+(r.lane-r.follow*.54)*catchUp);
  const y=H*(.852-pursuit-catchUp*.37-.035*r.flash)+Math.sin(t*5)*H*.009;
  g.save();g.translate(Math.round(x),Math.round(y));g.scale(scale,scale);
  const flap=Math.sin(t*4.4);
  for(const side of [-1,1]){
    g.save();g.translate(0,10);g.scale(side,1);
    const a=flap*12,b=flap*25;
    shape(g,ink,9,65,56,28+a,93,13+a,125,-8+b,146,-12+b,143,-26+b,161,-8+b,192,-3+b,227,11+b,258,37+b,208,29+b,192,50+b,160,40+b,131,69+a,107,55+a,83,75+a,60,69,34,91);
    shape(g,'#801e45',24,63,59,30+a,98,15+a,132,-7+b,157,-5+b,215,8+b,244,30+b,207,25+b,191,45+b,158,35+b,131,64+a,108,49+a,83,69+a,56,66,34,83);
    shape(g,'#c53046',60,31+a,137,-5+b,89,51+a,77,59+a,88,31+a);
    shape(g,'#d63749',144,-5+b,210,7+b,182,32+b,153,23+b,130,49+b);
    shape(g,'#35142e',77,65+a,130,2+b,96,12+a,146,-8+b,166,-4+b,206,25+b,160,6+b,134,54+b,142,8+b);
    shape(g,'#5d2049',22,59,58,27+a,102,11+a,145,-13+b,160,-5+b,128,3+b,58,38+a);
    shape(g,'#de484d',36,44,59,26+a,98,10+a,146,-11+b,134,-2+b,88,20+a,60,30+a);
    shape(g,'#ff9e59',146,-21+b,157,-8+b,148,-11+b);
    g.restore();
  }
  g.drawImage(dragonHead,-82,0);
  g.restore();
}
function renderRace(r){
  g.save();
  g.drawImage(bg,0,0);
  const shake=reduceMotion?0:r.flash;
  if(shake)g.translate(Math.sin(r.time*75)*shake*12,Math.cos(r.time*46)*shake*8);
  road(r);wall(r);drawThings(r);drawBattle(r);dragon(r);
  if(r.flash>0)box(g,0,0,W,H,'rgba(255,24,17,'+r.flash*.56+')');
  if(r.caught)box(g,0,0,W,H,'rgba(40,8,25,'+Math.min(.46,r.caught*.65)+')');
  g.restore();
}
