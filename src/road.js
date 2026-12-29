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
  bg=[];
}
const terrains=[
  {image:'garden',haze:'#102035',cap:'#bff3dd',base:'#477e78',stone:'#294255',rim:'#477969',drop:'#1d3345'},
  {image:'square',haze:'#310f22',cap:'#ffbb66',base:'#af6441',stone:'#593043',rim:'#94463d',drop:'#411e36'},
  {image:'city',haze:'#1c102a',cap:'#f2af83',base:'#8f768b',stone:'#574667',rim:'#775371',drop:'#342844'}
];
function distantLayer(index){
  const land=terrains[index],picture=$(land.image);
  const source=picture?.naturalWidth?picture:$('city');
  const loaded=source?.naturalWidth?source:null;
  if(bg[index]&&bg[index].image===loaded)return bg[index].layer;
  const el=canvas(W+48,H+12),c=el.getContext('2d');
  const width=Math.max(W+48,H*1.2);
  const height=Math.max(H*(index===2&&W<H*.9?1.12:index===2?.76:.665)+14,Math.min(width*.5625,H*(index===0?.81:index===1?.715:.85)));
  const bottom=horizon+(foot-horizon)*.105+6;
  const top=index===2&&W<H*.9?0:Math.min(0,bottom-height*[.55,.62,.395][index]);
  c.fillStyle=land.haze;c.fillRect(0,0,el.width,el.height);
  if(loaded)c.drawImage(loaded,(el.width-width)/2,top,width,height);
  const grd=c.createLinearGradient(0,.41*H,0,Math.min(.69*H,top+height-2));
  grd.addColorStop(0,land.haze+'00');grd.addColorStop(1,land.haze);
  c.fillStyle=grd;c.fillRect(0,.41*H,el.width,H);
  bg[index]={image:loaded,layer:el};
  return el;
}
// A single rocky escarpment joins the fortress to the valley beneath the bridge.
const cliff=sceneSprite(384,146,c=>{
  for(const side of [-1,1]){
    c.save();c.translate(192,0);c.scale(side,1);
    shape(c,'#2c2342',-1,0,133,0,142,24,170,41,192,103,192,146,-1,146);
    for(let i=0;i<17;i++){
      const x=i*10-3,y=Math.max(0,(i-11)*8);
      const h=32+(i*19)%46;
      const stone=['#524363','#65506c','#443957'][i%3];
      shape(c,stone,x,y,x+13,y,x+9,y+h*.75,x+5,y+h,x,y+h*.72);
      box(c,x+3,y,3,h*.52,'#80627c');box(c,x+6,y,3,h*.3,'#ac817d');
      for(let j=0;j<4;j++){
        const sx=x+j*3,sy=y+Math.floor(Math.sin(i*18+j)*4);
        tile(c,sx,sy,7,9,2,'#303346');box(c,sx+2,sy+1,4,4,'#59633f');
      }
    }
    c.restore();
  }
  c.globalCompositeOperation='destination-in';
  const fade=c.createLinearGradient(0,0,0,146);
  fade.addColorStop(0,'#000');fade.addColorStop(.21,'#000');fade.addColorStop(1,'#0000');
  c.fillStyle=fade;c.fillRect(0,0,384,146);
});
function landscape(r){
  const zone=zoneAt(r.m);
  const slide=reduceMotion?0:r.follow*8+Math.sin(r.m*.013)*4;
  const progress=clamp((r.m%250-218)/32,0,1);
  const dissolve=progress*progress*(3-2*progress);
  const x=-24-Math.round(slide);
  const offset=i=>i===2&&W<H*.9?-24:x;
  g.drawImage(distantLayer(zone),offset(zone),-6);
  if(progress>0){
    g.globalAlpha=dissolve;
    g.drawImage(distantLayer((zone+1)%3),offset((zone+1)%3),-6);
    g.globalAlpha=1;
  }
  // The destination is independent of the scrolling and cross-fading scenery.
  const castle=$('citadel');
  if(castle.naturalWidth){
    const base=floorY(.105);
    const h=Math.min(H*(W<H*.9?.234:.322),W*.51);
    const w=h*castle.naturalWidth/castle.naturalHeight;
    g.drawImage(cliff,midpoint-w*.595,base-h*.018,w*1.19,w*.45);
    g.save();g.imageSmoothingEnabled=true;
    g.drawImage(castle,midpoint-w*.5,base-h*.914,w,h);
    g.restore();
    glow(g,midpoint,base-h*.088,h*(.12+.012*Math.sin(r.time*2)),'#ffb643');
  }
  // Objects outside the parapet have their own vanishing points and drift.
  for(let i=8;i>=-1;i--){
    const n=i+Math.floor(r.m/9),d=i*9-r.m%9;
    if(d<-3.8)continue;
    const land=zoneAt(Math.max(0,r.m+d));
    const p=projection(d),s=unit*p;
    for(const side of [-1,1]){
      const which=(n+side+18)%4;
      if(which===0)continue;
      const sprite=scenery[land][which];
      const h=s*(land===1?2.45:land===2?3.4:2.98)*(1+which*.062);
      const w=h*sprite.width/sprite.height;
      const px=midpoint+(2.07+which*.26)*side*laneWidth*p+side*w*.33-slide*1.8;
      const y=floorY(p)+s*.63;
      if(px+w/2<0||px-w/2>W)continue;
      g.globalAlpha=clamp((p-.11)*3.2,0,.95);
      g.drawImage(sprite,px-w/2,y-h,w,h);
      if(land===1&&which===1){
        const flame=rooftopFire[Math.floor(r.time*10+n)%rooftopFire.length];
        g.drawImage(flame,px-w*.38,y-h*1.24,w*.76,h*.56);
      }
    }
  }
  g.globalAlpha=1;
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
// The repeating scenery is drawn once at its native pixel resolution.
function star(c,x,y,size,color){
  shape(c,color,x,y-size,x+size*.25,y-size*.25,x+size,y,x+size*.25,y+size*.25,x,y+size,x-size*.25,y+size*.25,x-size,y,x-size*.25,y-size*.25);
}
function glow(c,x,y,r,color){
  const light=c.createRadialGradient(x,y,0,x,y,r);
  light.addColorStop(0,color+'dd');light.addColorStop(1,color+'00');
  c.fillStyle=light;c.fillRect(x-r,y-r,2*r,2*r);
}
function sceneSprite(w,h,paint){
  const page=canvas(w,h),c=page.getContext('2d');
  paint(c);
  return page;
}
function enchantedTree(variant){
  return sceneSprite(120,164,c=>{
    const palette=variant===1?['#1b213a','#313472','#5a429a','#a676e5','#ffd4ff']:
      variant===2?['#182638','#164a55','#21756b','#43b48c','#c3f6b8']:
      ['#23203b','#5b2b60','#aa457c','#e5759d','#ffd7b7'];
    let seed=variant*75;
    const random=()=>((seed=seed*16807%2147483647)/2147483647);
    shape(c,ink,39,164,45,115,22,82,42,90,52,102,62,20,73,71,68,92,102,64,76,108,66,119,78,164);
    shape(c,'#472747',45,164,49,116,32,93,55,108,61,44,67,86,62,103,87,83,60,117,69,164);
    shape(c,'#b36462',47,151,53,112,37,97,56,109,60,82,59,114,52,119);
    for(let i=0;i<42;i++){
      const a=i*2.39,b=Math.sqrt(random());
      const x=Math.round(60+42*Math.cos(a)*b),y=Math.round(52+37*Math.sin(a)*b),w=Math.round(11+random()*9);
      tile(c,x-w,y-w,w*2,w*2,7,palette[0]);
      tile(c,x-w+1,y-w,w*2-2,w*2-4,6,palette[1]);
      tile(c,x-w+3,y-w,w*2-6,w+4,5,palette[2]);
      for(let j=0;j<10;j++)box(c,x+(random()-.5)*(w*1.6),y-w+random()*8,3+random()*3,2,palette[3]);
    }
    for(let i=0;i<13;i++){
      const x=12+random()*96,y=35+random()*43;
      glow(c,x,y,10,palette[3]);star(c,x,y,4,palette[4]);
    }
    for(const [x,y] of [[22,88],[39,105],[84,98],[95,81]]){
      box(c,x,y-22,1,22,'#674463');
      tile(c,x-4,y,9,13,2,'#d27931');box(c,x-2,y+2,5,8,shine);
      glow(c,x,y+5,13,'#fff269');
    }
  });
}
function villageHouse(variant){
  return sceneSprite(120,142,c=>{
    const paint=['','#af3137','#ba6030','#574271'][variant];
    rect(c,14,54,94,88,'#ca7041','#754039');
    for(let y=64;y<=132;y+=34)for(let x=19;x<=94;x+=22){
      rect(c,x,y,16,24,'#cb7752','#3f1e32');
      box(c,x+3,y+3,10,16,'#ee5922');box(c,x+3,y+11,10,8,'#ffb439');
      box(c,x+7,y+3,2,17,ink);box(c,x+2,y+8,12,2,ink);
      glow(c,x+8,y+13,17,'#ff952e');
    }
    box(c,15,88,92,6,'#36172a');
    rect(c,81,18,14,24,'#ae5538','#522a39');rect(c,78,14,20,6,'#bc6a51','#562a34');
    shape(c,ink,0,66,59,0,120,66);
    shape(c,'#422139',5,62,59,4,115,62);
    for(let y=11;y<60;y+=5){
      const w=y-6;
      box(c,60-w,y,2*w,4,paint);
      for(let x=62-w;x<54+w;x+=10)box(c,x,y,7,1,'#eaa25473');
    }
    shape(c,'#ffd267',0,64,59,0,63,4,11,63);
    rect(c,50,37,20,21,'#b2593a','#361a24');rect(c,54,40,12,14,'#fff0a0','#ff942f');
    if(variant!==1){
      rect(c,5,91,110,23,'#f9b36b','#271829');
      for(let x=9;x<114;x+=10){
        const red=x%20===9;
        box(c,x,93,10,15,red?paint:'#fcd396');
        tile(c,x,105,10,12,2,red?'#8f373d':'#ce794b');
      }
    }
  });
}
function keep(variant){
  return sceneSprite(84,184,c=>{
    rect(c,13,46,58,138,'#eb9b89','#5b4263');
    for(let i=0;i<10;i++){
      const y=49+14*i;
      box(c,14,y,55,1,'#3b2b50');
      box(c,23+i%2*14,y,2,14,'#392445');
      box(c,43+i%2*14,y,2,14,'#392445');
    }
    box(c,15,47,10,137,'#cf80904d');box(c,59,47,11,137,'#26193788');
    for(let y=69;y<=134;y+=39)for(const x of [25,47]){
      tile(c,x,y,10,21,3,ink);box(c,x+3,y+3,4,14,'#ffb347');
      glow(c,x+4,y+12,11,'#e6742a');
    }
    rect(c,9,47,66,15,'#ffcb94','#5a3d60');
    if(variant===1){
      for(let i=0;i<4;i++)rect(c,9+i*18,35,13,15,'#ffd8ab','#644663');
    }else{
      shape(c,ink,5,48,42,6,79,48);
      shape(c,'#493687',10,46,42,10,74,46);
      shape(c,'#7c5abb',10,46,42,10,28,46);
      shape(c,'#281946',53,46,42,10,74,46);
      box(c,41,0,2,12,'#ffdb6a');
      shape(c,'#dc3443',43,0,72,5,43,9);
    }
  });
}
const scenery=[enchantedTree,villageHouse,keep].map(draw=>{
  const variants=[null];
  for(let i=1;i<=3;i++){
    // Let the foot of the scenery disappear into the mist below the bridge.
    const sprite=draw(i),c=sprite.getContext('2d');
    const mist=c.createLinearGradient(0,sprite.height*.74,0,sprite.height);
    mist.addColorStop(0,'#000');mist.addColorStop(1,'#0000');
    c.globalCompositeOperation='destination-in';
    c.fillStyle=mist;c.fillRect(0,0,sprite.width,sprite.height);
    variants.push(sprite);
  }
  return variants;
});
const rooftopFire=Array.from({length:8},(_,frame)=>sceneSprite(80,100,c=>{
  glow(c,40,56,40,'#ff4a14');
  for(let i=0;i<16;i++){
    const x=9+i*4,y=54+Math.cos(i)*8,h=16+9*Math.sin(i*12+frame*.785)+Math.sin(i*.22)*13;
    const q=Math.sin(i+frame*.785)*6;
    shape(c,'#fa431d',x-6,y,x+q,y-h,x+9,y);
    shape(c,'#ffb922',x-4,y,x+q*.5,y-h*.78,x+5,y);
    box(c,x,y-h*.27,3,h*.27,'#fffdb1');
    if(i%3===0)box(c,x+q,y-h-5,1.5,2,'#ffbd45');
  }
}));
function festiveFir(frame){
  return sceneSprite(82,120,c=>{
    rect(c,36,81,11,39,'#9b5b4b','#5e3141');
    for(let i=0;i<4;i++){
      const w=38-i*7,y=102-i*19;
      shape(c,'#0c2434',41-w,y,41,y-47,41+w,y,41,y+5);
      shape(c,'#1a5857',44-w,y-3,41,y-44,38+w,y-3,41,y+1);
      shape(c,'#258577',45-w,y-4,41,y-43,38,y-4);
      for(let x=41-w+4;x<40+w-4;x+=3){
        box(c,x,y-6+Math.sin(x*.45)*2,4,4,'#afd6e0');
        box(c,x,y-7+Math.sin(x*.45)*2,4,2,'#f7ffff');
      }
      for(let j=0;j<5;j++){
        const x=41+(j-2)*w*.32,y0=y-14+3*Math.sin(j+i);
        const lamp=['#ff5679','#ffd860','#51edff','#c991ff'][(j+i)%4];
        if((i+j+frame)%2===0)glow(c,x,y0,7,lamp);
        tile(c,x-2,y0-2,5,5,1,lamp);box(c,x-1,y0-1,2,2,shine);
      }
    }
    glow(c,41,9,13,'#fff182');star(c,41,9,10,'#ffc429');star(c,41,9,6,shine);
    for(const [x,y,col] of [[12,105,'#cf2b49'],[26,109,'#7844c0'],[52,102,'#ed4340']]){
      rect(c,x,y,17,120-y,'#ffb276',col);box(c,x+7,y,3,120-y,'#ffda56');box(c,x,y+4,17,2,shine);
    }
  });
}
const firs=[festiveFir(0),festiveFir(1)];
const crystals=Array.from({length:5},(_,i)=>sceneSprite(64,112,c=>{
  rect(c,21,72,22,40,'#adecb8','#295556');
  rect(c,16,66,32,8,'#8bfadc','#29796e');
  rect(c,18,104,28,8,'#8fb48e','#315c54');
  const dy=Math.sin(i*TAU/5)*3;
  for(const [x,y,w] of [[14,57,7],[49,59,6],[32,40,14]]){
    const color=x===32?'#70fff8':'#dd8bff';
    const h=w*1.5;
    glow(c,x,y+dy,w*2,color);
    shape(c,'#336c97',x-w,y+dy,x,y-h+dy,x+w,y+dy,x,y+h+dy);
    shape(c,color,x-w+1,y+dy,x,y-h+dy,x+w-1,y+dy,x,y+h*.6+dy);
    shape(c,'#f1ffff',x-w+2,y+dy,x,y-h+dy,x-2,y+dy);
  }
}));
function props(r){
  for(let i=10;i>=0;i--){
    const n=i+Math.floor(r.m/8.5)-1,d=n*8.5-r.m;
    if(d<-5||d>73)continue;
    const p=projection(d),s=unit*p,y=floorY(p)-s*.32;
    const land=zoneAt(Math.max(0,n*8.5));
    for(const side of [-1,1]){
      const fir=user.festive&&(n+(side<0?1:0))%3===0;
      const banner=!fir&&land===2&&n%3!==0;
      const magic=!fir&&land===0;
      const sprite=fir?firs[(Math.floor(r.time*2)+n+2)%2]:banner?flag:magic?crystals[Math.floor(r.time*6)%5]:flames[Math.floor(r.time*12)%6];
      const h=s*(fir?1.77:banner?2.36:magic?1.53:1.75);
      const w=h*sprite.width/sprite.height;
      const x=midpoint+side*(1.63*laneWidth*p+w*(fir?.24:banner?.18:.12));
      if(x+w*.52<0||x-w*.52>W)continue;
      g.drawImage(sprite,x-w/2,y-h,w,h);
    }
  }
}
function weather(r){
  if(reduceMotion)return;
  const zone=zoneAt(r.m);
  for(let i=0;i<(user.festive?86:39);i++){
    const snow=i>=39;
    if(!snow&&zone===2)continue;
    const depth=(i%7+1)*.142;
    const drift=Math.sin(i*.7+r.time*1.27)*.026;
    const height=((i*.863+ r.time*(.08+depth*.12))%1);
    const x=((.731*i+.03+r.time*.024+drift)%1)*W;
    const y=snow?height*H:(.65-height*.58)*H;
    const size=Math.max(1,Math.round(H*(.0014+depth*.003)));
    if(!snow&&Math.abs(x-midpoint)<laneWidth*.8)continue;
    g.globalAlpha=(snow?.45:.76)*Math.sin(height*Math.PI);
    box(g,x,y,size,size,snow?'#fcffff':zone===0?'#abffb4':'#ffb04e');
    if(depth>.92)star(g,x,y,size*1.8,snow?shine:zone===0?'#ccffff':'#ffd945');
  }
  g.globalAlpha=1;
}
// A wrapped coin also counts toward the Christmas title.
const wrappedCoin=sceneSprite(32,32,c=>{
  tile(c,2,10,28,21,2,ink);box(c,4,12,24,17,'#a41242');
  box(c,5,14,20,13,'#ed3340');box(c,6,17,2,9,'#ff8368');
  tile(c,0,8,32,9,2,ink);box(c,2,10,28,5,'#009b70');box(c,3,10,25,2,'#83ffba');
  box(c,12,10,8,19,'#ff9821');box(c,13,10,4,18,'#ffeb5e');
  for(const s of [-1,1]){
    c.save();c.translate(16,10);c.scale(s,1);
    shape(c,ink,-1,0,3,-9,10,-10,13,-4,8,0);
    shape(c,'#ffbf2e',1,-1,4,-7,9,-8,11,-5,7,-1);
    shape(c,'#a84131',4,-2,6,-6,9,-5,7,-3);c.restore();
  }
  box(c,13,6,6,5,'#fff78f');
});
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
function paving(zone){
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
  if(zone===0){
    box(c,0,0,384,384,'#06615d66');
    for(let i=0;i<60;i++){
      const x=Math.floor(rand()*26)+(i%2?354:4),y=Math.floor(rand()*383);
      box(c,x,y,6,3,i%4?'#378463':'#83d595');
      if(i%3===0)box(c,x+3,y+1,3,3,i%2?'#f599cc':'#ffe3bd');
    }
  }else if(zone===1){
    box(c,0,0,384,384,'#8f260637');
    for(let i=0;i<28;i++){
      const x=rand()*358,y=rand()*362;
      shape(c,'#47283c',x,y,x+14,y+3,x+18,y+11,x+28,y+12,x+16,y+13,x+12,y+5);
      box(c,x+8,y+2,6,1,'#ffb558');
    }
  }
  for(const edge of [2,128,256,382]){
    box(c,edge-2,0,4,384,'#4e3b52');box(c,edge,0,1,384,'#d69c86');
    for(let y=8;y<384;y+=64){
      box(c,edge-2,y,4,27,terrains[zone].cap);
      shape(c,zone===0?'#84f4e3':'#fecb87',edge-4,y+39,edge,y+31,edge+4,y+39,edge,y+47);
    }
  }
  return page;
}
const pavement=terrains.map((_,i)=>paving(i));
function road(r){
  const rate=128/2.5;
  const left=midpoint;
  const base=horizon+(foot-horizon)*.105;
  for(let y=Math.floor(base);y<H;y++){
    const p=(y-horizon)/(foot-horizon);
    const d=9.5/p-9.5,ty=Math.floor((r.m+d)*rate+3840)%384;
    const dx=Math.round(laneWidth*1.5*p);
    g.drawImage(pavement[zoneAt(r.m+d)],0,383-ty,384,1,Math.floor(left-dx),y,dx*2+1,1);
  }
  const shade=g.createLinearGradient(0,base,0,H);
  shade.addColorStop(0,terrains[zoneAt(r.m+75)].cap+'80');shade.addColorStop(.33,'#61426815');shade.addColorStop(1,'#25163780');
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
      const k=j+Math.floor(r.m/2.7),loc=terrains[zoneAt(r.m+d)];
      shape(g,loc.stone,a,top,b,base,b,floorY(q)-3*q,a,floorY(p)-3*p);
      shape(g,'#39243e',a,top,a+side*2*p,top,a+side*2*p,floorY(p),a,floorY(p));
      shape(g,loc.rim,a,top,b,base,b,base+6*q,a,top+6*p);
      trapezoid(x,side*1.72,p,q,user.festive?'#effeff':loc.cap,h);
      trapezoid(x+side*.025,side*1.7,p,q*.999,user.festive?'#a1cce3':loc.base,h);
      trapezoid(x,side*1.72,p,p+(q-p)*.035,'#5b3e53',h);
      if(user.festive&&q>.29){
        const mid=(p+q)*.5;
        const lamp=['#ffc848','#ff4c74','#92ffdd','#d0a6ff'][(k+12)%4];
        const yy=(base+top)/2+h*.52*mid,xx=(a+b)/2;
        g.strokeStyle='#163343';g.lineWidth=Math.max(1,unit*mid*.035);
        g.beginPath();g.moveTo(a,top+4*p);g.quadraticCurveTo(xx,yy+h*.3*mid,b,base+4*q);g.stroke();
        const size=Math.max(1,unit*mid*.06);
        box(g,xx-size/2,yy-size*.8,size,size,lamp);
        box(g,xx-size*.35,yy-size*.68,size*.42,size*.39,shine);
      }
    }
  }
}
function shadow(x,y,w,h){
  g.fillStyle='#24152e85';g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);g.fill();
}
function drawRunner(r){
  const slide=r.duck>0&&r.z<.1;
  const running=Math.floor(r.phase*24/TAU)%24;
  const jump=24+Math.round(clamp((5.55-r.v)/11.1,0,1)*11);
  const cast=r.effects.find(e=>e.kind==='power'&&e.age<.33);
  const attack=r.effects.find(e=>e.kind==='strike');
  const pose=attack||cast;
  const i=slide?36+Math.floor(clamp(1-r.duck/.74,0,1)*7):
    r.z>0?jump:pose?44+Math.round(clamp(pose.age/Math.min(.33,pose.ttl),0,1)*17):running;
  const x=midpoint+laneWidth*r.lane,y=foot-r.z*unit*.86;
  shadow(x,foot,unit*(.32-.09*r.z),unit*.07);
  drawFootwork(r,x,y,slide);
  if(r.shield){
    const cy=y-unit*(slide?.21:.46),radius=unit*(slide?.42:.61);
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
  const lunge=pose?Math.sin(Math.PI*pose.age/Math.min(.33,pose.ttl)):0;
  g.rotate((r.target-r.lane)*.21+(slide?0:lunge*.115));
  if(r.charging)g.translate(0,-unit*.025*Math.sin(r.time*26));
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
  for(const c of r.items)if(!c.done&&c.m-r.m>-3.6&&c.m-r.m<81)things.push({type:'coin',d:c.m-r.m,lane:c.lane,high:c.high,gift:c.gift});
  things.push({type:'runner',d:-.07,lane:r.lane});
  things.sort((a,b)=>b.d-a.d);
  for(const {type,d,lane,high,gift,enemy} of things){
    if(type==='runner'){drawRunner(r);continue}
    const p=projection(d),x=midpoint+lane*laneWidth*p,y=floorY(p),s=unit*p;
    if(type==='enemy'||type==='barrel'||type==='orb'){drawFighter(r,type,enemy,x,y,s,d);continue}
    if(type==='coin'){
      const a=s*.275,w=a*(.35+.65*Math.abs(Math.cos(r.time*3+d*.09)));
      shadow(x,y,a*.42,a*.095);
      const yy=y-a*(high?3.7:1.53)-s*.025*Math.sin(d+r.time);
      if(gift){
        const size=a*1.6;
        glow(g,x,yy+a*.5,size*.84,'#ffcb49');
        g.drawImage(wrappedCoin,x-size/2,yy+a*.5-size/2,size,size);
      }else g.drawImage(coinArt,x-w/2,yy,w,a);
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
// One wing beat has a short downstroke, a folded recovery and a gliding phase.
// Wrist, elbow and the four webbed fingers trail one another in phase.
function wingFrame(index){
  return sceneSprite(274,184,c=>{
    c.translate(0,81);
    const t=index*TAU/36;
    const wave=offset=>Math.sin(t-offset)+.16*Math.sin(2*(t-offset));
    const flex=(1+Math.cos(t-.9))*.5;
    const shoulder=[14,61],elbow=[60-flex*5,31+wave(.1)*12];
    const wrist=[149-flex*18,-13+wave(.58)*32];
    const [wx,wy]=wrist;
    const tips=[[32,83],[71,74],[120,66],[189,53],[254,29]].map(([x,y],j)=>[
      x-flex*Math.max(0,j-1)*10,y+wave(.75+j*.21)*j*7
    ]);
    // Webbing is stretched between the leading edge and the fan of fingers.
    shape(c,ink,...shoulder,...elbow,...wrist,...tips[4],...tips[3],...tips[2],...tips[1],...tips[0]);
    for(let i=0;i<4;i++){
      const [x1,y1]=tips[i],[x2,y2]=tips[i+1];
      const rx=i===0?elbow[0]:wx,ry=i===0?elbow[1]:wy;
      const mx=(x1+x2)*.5,my=(y1+y2)*.5-18+i;
      c.beginPath();c.moveTo(rx,ry+1);c.lineTo(x1,y1);c.quadraticCurveTo(mx,my-3,x2,y2);c.closePath();
      c.fillStyle=['#7b2044','#9d2444','#b62942','#8f2145'][i];c.fill();
      shape(c,'#d53645',rx,ry+3,x1+9,y1-12,mx,my-5);
      shape(c,'#e2484c',rx,ry+3,x1+10,y1-14,x1+15,y1-16);
      shape(c,'#67183b',rx,ry+3,mx+8,my-6,x2,y2);
      shape(c,ink,rx-2,ry,rx+4,ry+2,x1+2,y1-3,x1,y1+4,x1-3,y1-3);
      shape(c,'#71304c',rx-1,ry,rx+1,ry,x1,y1);
    }
    const [tx,ty]=tips[4];
    shape(c,ink,wx-3,wy,wx+18,wy-2,wx+49,wy+8,tx-7,ty-6,tx+5,ty+4,tx-18,ty-3,wx+22,wy+10);
    shape(c,'#761e46',wx,wy+1,wx+16,wy,wx+42,wy+6,tx-6,ty-4,tx,ty,wx+22,wy+7);
    shape(c,'#ff8152',wx+2,wy,wx+19,wy,wx+46,wy+8,wx+25,wy+4);
    // Upper arm and forearm retain their thickness as the wrist rises.
    const [ex,ey]=elbow;
    shape(c,ink,11,62,ex-6,ey-6,wx-8,wy-6,wx+7,wy-5,wx+10,wy+7,ex+8,ey+8,26,78);
    shape(c,'#74204b',16,61,ex-4,ey-4,wx-4,wy-4,wx+5,wy-3,wx+6,wy+4,ex+6,ey+6,31,70);
    shape(c,'#c53754',20,57,ex-4,ey-5,wx-8,wy-5,wx,wy,ex,ey+2);
    shape(c,'#ff9569',19,60,ex-4,ey-5,wx-8,wy-5,ex+1,ey-2);
    for(let j=1;j<5;j++){
      const k=j/5,x=ex+(wx-ex)*k,y=ey+(wy-ey)*k;
      shape(c,'#451833',x-4,y+1,x+1,y+7,x+5,y-3,x,y+1);
    }
    for(const [x,y,a] of [[wx,wy,1],[ex,ey,.56]]){
      shape(c,ink,x-8*a,y,x-5*a,y-10*a,x-12*a,y-25*a,x+4*a,y-13*a,x+9*a,y+2*a);
      shape(c,'#ea7645',x-4*a,y-3*a,x-7*a,y-20*a,x+5*a,y-4*a);
      shape(c,'#ffd57b',x-4*a,y-8*a,x-7*a,y-20*a,x,y-9*a);
    }
  });
}
const wings=Array.from({length:36},(_,index)=>wingFrame(index));
const dragonLayer=canvas(560,205);
function claws(c,x,y,grip){
  c.save();c.translate(x,y);
  shape(c,ink,-4,40,-14,9,-12,-6,-2,-12,7,-4,11,8,19,32);
  shape(c,'#702247',-3,35,-11,6,-6,-7,4,-3,15,32);
  for(let i=0;i<3;i++){
    const dx=i*7-11,dy=i===1?0:4;
    tile(c,dx-2,dy-9,11,17,3,ink);
    tile(c,dx,dy-7,7,13,2,'#b52f45');
    box(c,dx,dy-5,5,2,'#ff8055');
    shape(c,ink,dx-1,dy-3,dx-1,dy-11,dx+2+grip,dy-19,dx+7,dy-10,dx+7,dy);
    shape(c,'#ffb265',dx+1,dy-5,dx+2+grip,dy-15,dx+5,dy-4);
  }
  c.restore();
}
function dragon(r){
  const c=dragonLayer.getContext('2d');
  // Integrate speed via travelled distance so a dash doesn't skip wing poses.
  const t=r.time,angle=reduceMotion?0:t*4.6+r.m*.021;
  const target=r.attack&&!r.freezing?r.attack:null;
  const fire=target?.checked;
  const until=target?(target.m-r.m)/Math.max(1,r.speed):0;
  const heat=target?clamp(fire?(until+.38)/.18:1-until/r.mode.fire,0,1):0;
  const attackLean=target?(target.lane-r.follow)*.25*heat:0;
  const catchUp=r.caught?Math.min(1,r.caught*2.15):0;
  const surge=1-(1-catchUp)**3;
  const pursuit=(3-r.hearts)*.017;
  const px=midpoint+laneWidth*(r.follow*.52+(r.lane-r.follow*.52)*surge+attackLean);
  const drift=reduceMotion?0:Math.sin(angle-.84);
  const py=H*(.846-pursuit-surge*.39-.026*r.flash+.012*drift-.018*heat);
  const scale=Math.min(H/313,W/194)*(1+pursuit+surge*.82);
  const follow=clamp(r.lane-r.follow,-1,1);
  c.clearRect(0,0,dragonLayer.width,dragonLayer.height);
  c.save();c.translate(280,81);
  c.rotate(.056*follow);
  c.fillStyle='#451331';c.beginPath();c.ellipse(0,71,35,34,0,0,TAU);c.fill();
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    // The wing nearest the inside of a turn folds while the other lifts.
    const phase=angle+.45*side*follow;
    const flap=(Math.round(phase*36/TAU)+36)%36;
    c.translate(0,12+side*follow*6);
    c.drawImage(wings[flap],0,-81);
    if(r.hearts<3||heat>.6||surge){
      const reach=clamp((3-r.hearts)*.45+surge+heat*.45,0,1);
      const handY=90-43*reach+Math.sin(angle+side)*5;
      claws(c,61,handY,Math.round(2*drift));
    }
    c.restore();
  }
  const aim=attackLean*37+follow*9+drift*2;
  c.translate(aim,4*drift+(fire?3:0));c.rotate(.018*drift+.12*follow+attackLean*.24);
  if(heat>0){
    glow(c,0,8,26+heat*27,'#f75113');
    for(let k=0;k<16;k++){
      const u=(t*1.75+k*.318)%1;
      box(c,Math.sin(k*23)*22*u,8-u*heat*31,2,2,u>.5?'#ff8b23':'#ffe05c');
    }
  }
  c.drawImage(dragonHead,-82,0);
  // Jaw plates, flared frill and molten scales reveal the fire-breath windup.
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    const eye=19+Math.round(heat*4);
    shape(c,'#e8513e',4,23,11,15,18,18,12,23,6,25);
    shape(c,'#520e32',12,24,eye+4,18,17,26,12,28);
    shape(c,fire?'#fffbd9':'#ffb435',13,24,eye+1,20,16,25);
    for(let j=0;j<3;j++){
      const y=30+j*8,tip=34+heat*7-2*j;
      shape(c,ink,14,y+3,tip,y-3,22,y+10,13,y+8);
      shape(c,'#a32346',16,y+4,tip-4,y,21,y+8);
      shape(c,'#fb643f',16,y+3,tip-4,y,19,y+5);
    }
    c.restore();
  }
  if(heat>.05){
    c.globalAlpha=heat;
    for(let j=0;j<4;j++)glow(c,0,14+j*12,8,'#ffbd30');
  }
  c.restore();
  // Fire starts at the snout and follows the telegraphed lane into the distance.
  if(fire){
    const x0=px+scale*aim,y0=py+scale*10;
    const x1=midpoint+target.lane*laneWidth,y1=foot-unit*.03;
    const width=unit*.24;
    shape(g,'#fe4312',x0-width*.22,y0,x0+width*.22,y0,x1+width,y1,x1-width,y1);
    shape(g,'#ffa126',x0,y0,x1+width*.71,y1,x1-width*.71,y1);
    for(let j=0;j<15;j++){
      const f=j/15;
      const w=unit*(.064+.19*f)*(1+.22*Math.sin(t*35+j));
      const x=x0+(x1-x0)*f,y=y0+(y1-y0)*f;
      shape(g,'#ff5015',x-w,y,x+w,y,x,y-w*2.3);
      shape(g,'#ffdc45',x-w*.6,y,x+w*.6,y,x,y-w*1.83);
      box(g,x-w*.21,y-w*.5,.41*w,w*.47,shine);
    }
  }
  g.drawImage(dragonLayer,Math.round(px-280*scale),Math.round(py-81*scale),560*scale,205*scale);
}
function renderRace(r){
  g.save();
  landscape(r);
  const shake=reduceMotion?0:r.flash;
  if(shake)g.translate(Math.sin(r.time*75)*shake*12,Math.cos(r.time*46)*shake*8);
  road(r);wall(r);props(r);drawThings(r);drawBattle(r);dragon(r);weather(r);
  if(r.flash>0)box(g,0,0,W,H,'rgba(255,24,17,'+r.flash*.56+')');
  if(r.caught)box(g,0,0,W,H,'rgba(40,8,25,'+Math.min(.46,r.caught*.65)+')');
  g.restore();
}
