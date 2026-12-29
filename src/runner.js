"use strict";
// Distances are in metres, all timers in seconds. Each row has a known escape.
class Race extends Combat{
  constructor(id,look,oldBest,difficulty=1,festive=false){
    super(id,look,difficulty);this.oldBest=oldBest;
    this.festive=festive;this.presents=0;this.placed=0;
    this.lastSave=0;this.awards=[];this.time=0;this.m=0;this.speed=this.mode.start;this.phase=0;this.target=0;this.lane=0;
    this.z=0;this.v=0;this.duck=0;this.hearts=3;this.coins=0;this.hurt=0;
    this.caught=0;this.follow=0;this.flash=0;this.attack=null;this.lastLane=0;
    this.rows=[];this.items=[];this.particles=[];this.bannerTime=0;this.banner='';this.next=0;
    if(this.difficulty===2){
      this.encounter(21,[['raider',0],['raider',1]],-1);
      this.row(36,['arch','crate','arch'],-1,'slide');
      this.row(52,['crate','fence','crate'],0,'jump');
      this.encounter(70,[['raider',-1,0]],1,['','crate','']);
      this.encounter(111,[['rogue',0],['raider',1]],-1);
      this.row(139,[],0,'fire');
      this.encounter(192,[['shaman',0],['raider',-1]],1);
    }else{
      this.encounter(25,[['raider',0]],1);
      this.row(42,['fence','crate',''],1,'move');
      this.encounter(57,[['raider',1,0]],0,['crate','','']);
      this.row(74,['fence','fence','fence'],1,'jump');
      this.row(92,['arch','arch','arch'],1,'slide');
      this.encounter(110,[['raider',1],['raider',-1]],0);
      this.row(140,[],0,'fire');
      this.encounter(192,[['shaman',0]],-1);
      this.encounter(234,[['rogue',-1]],0);
    }
    this.frames=makeRunner(id,this.look);
    this.previous={};
  }
  row(m,types,path,action){
    const previous=this.rows[this.rows.length-1];
    // Two required jumps need a full jump arc between their landing lines.
    if(types[path+1]==='fence'&&previous?.types[previous.path+1]==='fence'){
      m=Math.max(m,previous.m+.87*this.paceAt(m+15));
    }
    const row={m,types,path,action,checked:false};
    this.sinceEnemy++;
    this.rows.push(row);
    if(action!=='fire'){
      const lane=this.lastLane;
      const start=this.next+6,end=m-4;
      for(let d=start;d<=end;d+=3.1){
        const l=d<start+(end-start)*.38?lane:path;
        this.items.push({m:d,lane:l,gift:this.festive&&(this.placed++%12===3),high:types[l+1]==='fence'&&m-d<5});
      }
    }
    this.lastLane=path;this.next=m;return row;
  }
  generate(){
    const hard=this.difficulty===2;
    while(this.next<this.m+85){
      const prev=this.rows[this.rows.length-1],r=Math.random();
      const p=clamp(this.next/1300,0,1);
      const gap=this.mode.gap+Math.random()*this.mode.jitter;
      const m=this.next+gap+(prev.action==='fire'?this.mode.cap*.5:0);
      const lane=clamp(this.lastLane+(Math.random()<.5?-1:1),-1,1);
      const types=['','',''];
      if(this.sinceEnemy>=2){
        this.nextEncounter(m,Math.random());
      }else if(r<.13&&prev.action!=='fire'){
        this.row(Math.max(m,this.next+(this.mode.fire+.15)*this.paceAt(m+35)),[],this.lastLane,'fire');
      }else if(r<.58){
        this.nextEncounter(m,Math.random());
      }else if(r<.81){
        const type=Math.random()<.5?'arch':'fence';
        types.fill(type);
        if(hard)types.forEach((_,i)=>{if(i!==lane+1)types[i]='crate'});
        else if(Math.random()<.72)types[lane===1?0:2]='crate';
        this.row(m,types,lane,type);
      }else{
        const safe=lane===this.lastLane?0:lane;
        for(let l=-1;l<=1;l++)if(l!==safe){
          types[l+1]=Math.random()>.43+p*.2?(Math.random()<.5?'arch':'fence'):'crate';
        }
        if(!hard&&Math.random()<.13)types[safe===0?2:1]='';
        this.row(m,types,safe,'choose');
      }
    }
  }
  input(dir){
    if(this.caught)return;
    if(dir==='strike')return this.strike();
    if(dir==='skill')return this.skill();
    if(dir==='left'||dir==='right'){
      const dest=clamp(this.target+(dir==='left'?-1:1),-1,1);
      if(this.target!==dest)sfx('switch');
      this.target=dest;
    }else if(dir==='jump'&&(this.z===0||this.look.helm===1&&!this.jumped)){
      if(this.z>0){this.jumped=true;this.v=4.4;this.effect('power',0,this.lane,.3);sfx('jump');return}
      this.duck=0;this.v=5.55;sfx('jump');
    }else if(dir==='slide'){
      this.duck=.74;this.v=-11;sfx('slide');
    }
  }
  hit(){
    if(this.hurt>0||this.caught||this.charging||this.ghost||this.guarded)return;
    if(this.shield){
      this.shield=false;this.hurt=.9;this.bannerTime=1.25;this.banner='Щит принял удар!';
      this.burst('shield');sfx('slide');return;
    }
    this.combo=0;this.hearts--;this.hurt=this.difficulty===2?.47:.74;this.flash=.38;
    if(this.id===4){this.rage=3;this.banner='Ярость!';this.bannerTime=1;this.cool*=.5}
    this.burst('damage');
    sfx(this.hearts?'hit':'end');
    if(!this.hearts){this.caught=.001;state='caught'}
  }
  burst(kind){
    for(let i=0;i<11;i++)this.particles.push({
      lane:this.lane,dx:0,y:this.z*.85+(kind==='coin'?.53:.4),
      vx:(Math.random()-.5)*1.8,vy:Math.random()*2,age:0,kind
    });
  }
  step(dt){
    if(this.caught){this.caught+=dt;this.time+=dt;return}
    const n=Math.max(1,Math.ceil(dt*120));
    for(let i=0;i<n&&!this.caught;i++)this.integrate(dt/n);
    this.hud();
  }
  integrate(dt){
    this.generate();
    const pace=this.paceAt(this.m);
    this.combatStep(dt,pace);
    this.time+=dt;this.speed=Math.min(this.mode.cap,pace*(this.charging?1.52:this.freezing?.53:1));
    this.phase+=dt*(12+this.speed*.48);
    this.m+=this.speed*dt;
    this.lane+=clamp(this.target-this.lane,-dt*7,dt*7);
    this.follow+=(this.lane-this.follow)*dt*2.35;
    this.v-=14.5*dt;this.z=Math.max(0,this.z+this.v*dt);
    if(!this.z){this.v=0;this.jumped=false}
    this.duck=Math.max(0,this.duck-dt);
    this.hurt=Math.max(0,this.hurt-dt);this.flash=Math.max(0,this.flash-dt);
    this.bannerTime-=dt;
    if(this.m>this.oldBest&&this.oldBest>0&&!this.passed){
      this.passed=true;this.bannerTime=1.5;this.banner='Новый рекорд!';
    }
    for(const row of this.rows){
      const d=row.m-this.m;
      this.approach(row,d,pace,dt);
      if(row.action==='fire'){
        if(!row.armed&&d<pace*this.mode.fire){
          row.armed=true;row.lane=Math.round(this.lane);
          this.attack=row;sfx('warn');
        }
        if(this.attack===row&&d<=0&&!row.checked){
          row.checked=true;sfx('fire');
        }
        if(d<=0&&d>-.38*pace&&!this.fireproof&&Math.abs(row.lane-this.lane)<.49)this.hit();
        if(this.attack===row&&d<=-.38*pace)this.attack=null;
      }else if(!row.checked&&d<=.34){
        const type=row.types[Math.round(this.lane)+1];
        if(type==='crate'||(type==='arch'&&!(this.duck>0&&this.z<.1))||(type==='fence'&&this.z<.36))this.hit();
        row.checked=true;
      }
    }
    for(const coin of this.items){
      const d=coin.m-this.m;
      if(!coin.done&&Math.abs(d)<.83&&(this.ghost||this.singing||this.look.helm===3||Math.abs(coin.lane-this.lane)<(this.id===9?1.1:.48)&&Math.abs(this.z-(coin.high?.64:0))<.8)){
        this.gather(coin);sfx('coin');this.burst('coin');
      }
    }
    for(const p of this.particles){p.age+=dt;p.dx+=p.vx*dt;p.y+=p.vy*dt;p.vy-=dt*5}
    while(this.particles.length&&this.particles[0].age>.42)this.particles.shift();
    while(this.rows[0]?.m<this.m-10)this.rows.shift();
    while(this.items[0]?.m<this.m-6)this.items.shift();
  }
  hud(){
    const m=Math.floor(this.m),prev=this.previous;
    if(prev.m!==m){$('distance').textContent=m+' м';prev.m=m}
    if(prev.coins!==this.coins){$('gold').textContent=this.coins;prev.coins=this.coins}
    if(prev.hearts!==this.hearts||prev.shield!==this.shield){
      prev.shield=this.shield;
      prev.hearts=this.hearts;
      $('hearts').innerHTML=[0,1,2].map(n=>'<i style="opacity:'+(n<this.hearts?1:.2)+'">'+svg('heart')+'</i>').join('');
      if(this.shield)$('hearts').innerHTML+='<i class="shield">'+svg('shield')+'</i>';
      $('hearts').setAttribute('aria-label','Жизни '+this.hearts);
    }
    const row=this.rows.find(r=>!r.checked);
    let hint='';
    if(this.attack&&!this.attack.checked&&!this.fireproof)hint='Уйди с красной полосы!';
    else if(row&&row.m-this.m<this.speed*1.92&&row.m-this.m>.5){
      if(row.enemies?.some(e=>!e.dead)&&!this.charging&&!this.freezing){
        if(row.m===25&&row.m-this.m<=this.weapon.range&&this.target===0)hint=coarse?'Коснись экрана для атаки!':'F  Ударь гоблина!';
        if(row.m===57&&this.target===1&&row.m-this.m<=this.weapon.range)hint=coarse?'Ударь или уклонись!':'F  Удар или смена полосы';
        const skeleton=row.enemies.find(e=>!e.dead&&e.maxHp>1&&Math.abs(e.lane-this.target)<.5);
        if(skeleton&&row.m-this.m<=this.weapon.range)hint=skeleton.hp===1?'Ещё один удар!':'Скелет · два удара!';
      }
      if(row.action==='move'&&this.target===0&&row.types[1])hint=coarse?'Свайп вбок':'←  Смени полосу  →';
      if(row.action==='jump'&&row.m-this.m<this.speed*.88)hint=coarse?'Свайп вверх':'↑  Прыжок';
      if(row.action==='slide'&&row.m-this.m<this.speed*.88)hint=coarse?'Свайп вниз':'↓  Подкат';
    }
    const incoming=this.orbs.find(o=>!o.gone&&o.lane===this.target);
    if(incoming?.kind==='arrow'&&this.look.armor!==3)hint=coarse?'Стрела! Ударь или пригнись!':'Стрела!  F  или  ↓';
    if(incoming?.kind==='magic'&&this.id!==5&&!this.fireproof)hint=coarse?'Шар! Ударь или прыгай!':'Шар!  F  или  ↑';
    if(this.caught||this.charging||this.ghost||this.guarded)hint='';
    checkpoint();combatHUD(this);
    if(prev.hint!==hint){
      $('notice').textContent=hint;$('notice').hidden=!hint;prev.hint=hint;
    }
    const msg=this.bannerTime>0&&!hint?this.banner:'';
    if(prev.msg!==msg){$('toast').hidden=!msg;$('toast').textContent=msg;prev.msg=msg}
  }
}

// Small pixel drawing utilities shared by the runner, dragon and road sprites.
function box(c,x,y,w,h,color){
  c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
}
function shape(c,fill,...coords){
  c.beginPath();c.moveTo(coords[0],coords[1]);
  for(let i=2;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);
  c.closePath();c.fillStyle=fill;c.fill();
}
function tile(c,x,y,w,h,cut,color){
  box(c,x+cut,y,w-2*cut,h,color);box(c,x,y+cut,w,h-2*cut,color);
}
const ink='#160f25',shine='#fff5c3';
const shade=(color,value)=>'rgb('+tint(color,value).join(',')+')';
function makeRunner(id,look){
  const dye=colors[look.cloth],trimColor=trim[look.metal];
  const [deep,low,mid,high,light]=[.28,.56,.81,1,1.35].map(s=>shade(dye,s));
  const [edge,metal,glint]=[.49,.95,1.48].map(s=>shade(trimColor,s));
  const steel=['#2d2850','#585b86','#909ec9','#c9ddf6','#fff9ec'];
  const leather=['#301e31','#613237','#9d5434','#e0924b','#ffc56b'];
  const armor=look.armor===1?['#492438','#915425','#e69732','#ffce63','#fff9de']:
    look.armor===2?['#1a1424','#401c4b','#682951','#ba4155','#ff8b49']:
    look.armor===3?iceMetal:id===0||id===4?steel:leather;
  // Build the walk, flight, casting and sliding poses once for this loadout.
  function draw(index){
    const page=canvas(64,68),c=page.getContext('2d');
    const air=index>=24&&index<36,roll=index>=36&&index<44,swing=index>=44;
    const jump=air?(index-24)/11:0,slide=roll?(index-36)/7:0;
    const cast=swing?Math.sin(Math.PI*(index-44)/17):0;
    const p=air?jump*Math.PI:roll?slide*TAU:swing?(index-44)*TAU/18:index*TAU/24;
    const wave=Math.sin(p),bounce=Math.abs(Math.sin(p-.36));
    const bob=Math.round(air?-1-2*wave:roll?0:1-bounce*3.4);
    const sway=Math.round(Math.cos(p)*1.3);
    c.translate(32,0);
    for(const side of [-1,1]){
      const stride=air?side*(1-jump*2):wave*side;
      const lift=air?4+Math.round(6*wave+stride*4):Math.round(Math.max(0,stride)*10+bounce);
      const x=side*6-5+Math.round(side*Math.max(0,stride)*3), y=54-lift;
      tile(c,side*6-6,39,12,y-27,2,ink);
      box(c,x+1,41,8,y-33,armor[1]);
      tile(c,x-1,y-4,12,16,2,ink);
      box(c,x+1,y-2,8,7,armor[2]);box(c,x+1,y-2,3,7,armor[3]);
      box(c,x,y-2,10,2,metal);box(c,x+1,y+5,8,3,armor[0]);
      const heel=Math.round(Math.max(1,Math.min(7,lift*.6)));
      box(c,x+1,y+9-heel,8,heel,'#392131');
      if(heel>3){
        box(c,x+2,y+9-heel,6,2,'#664041');box(c,x+2,y+7,6,1,'#875042');
      }else box(c,x+1,y+6,8,2,armor[1]);
    }
    c.translate(sway,bob);
    tile(c,-12,26,24,24,3,ink);
    box(c,-10,28,20,19,armor[1]);
    for(const side of [-1,1]){
      const stride=wave*side;
      const reach=side===1?cast:0;
      const x=side*14-5+Math.round(side*(air?3+2*wave:Math.abs(stride)*2));
      const y=Math.round((air?34-5*wave:37+stride*5)-reach*10);
      // Arms counter-rotate with the stride, following the weapon hand.
      const ax=side*14,hand=x+5-side*reach*4;
      shape(c,ink,ax-5,29,ax+5,29,hand+5,y+5,hand-5,y+5);
      shape(c,armor[1],ax-3,30,ax+3,30,hand+3,y+5,hand-3,y+5);
      tile(c,hand-5,y,11,11,2,ink);tile(c,hand-3,y+2,7,7,1,armor[2]);box(c,hand-4,y+2,9,2,metal);
      const shoulder=27+Math.round(stride*1.6);
      tile(c,ax-6,shoulder,13,12,3,ink);tile(c,ax-4,shoulder+2,9,8,2,armor[2]);
      box(c,ax-3,shoulder+2,6,2,armor[4]);box(c,ax-4,shoulder+7,9,2,metal);
    }
    if(id===1){
      for(let j=0;j<3;j++){
        box(c,11+j*3,19+j,2,15,edge);box(c,11+j*3,17+j,2,6,shine);
      }
    }
    // A cloth simulation in horizontal strips, with folds, hem and heraldry.
    for(let i=0;i<22;i++){
      const drift=Math.round(Math.sin(i*.22-p)*i*.14-cast*i*.15);
      const width=10+Math.round(i*.26);
      const y=30+i-Math.round(i*(air?.27:.08+.13*bounce));
      box(c,drift-width-2,y,width*2+4,3,ink);
      box(c,drift-width,y,width*2,1,i>19?metal:low);
      if(i<20){
        box(c,drift-width+1,y,4,1,mid);box(c,drift+width-4,y,2,1,deep);
        box(c,drift-5,y,9,1,high);box(c,drift-4,y,2,1,light);
      }
    }
    const crest=Math.round(Math.sin(2-p)*1.5-cast*1.5);
    stampCrest(c,look.crest||0,crest,air?38:40-bounce,air?10:12,glint);
    tile(c,-13,27,26,6,2,deep);tile(c,-11,28,22,3,1,mid);
    c.save();c.translate(-sway,0);
    if(id===0){
      tile(c,-14,9,28,22,5,ink);tile(c,-12,11,24,18,4,steel[1]);
      tile(c,-11,11,21,15,4,steel[2]);tile(c,-9,12,14,9,2,steel[3]);
      box(c,-8,13,6,4,steel[4]);box(c,-12,19,2,6,steel[3]);
      box(c,-11,25,22,2,steel[0]);box(c,-11,25,21,1,steel[3]);
      box(c,-12,21,2,2,ink);box(c,10,21,2,2,ink);
      tile(c,-5,9,10,6,2,ink);box(c,-3,10,6,3,metal);
      const tip=Math.round(wave*3);
      shape(c,ink,4,11,-4,12,-8,9,-14,12+tip,-25,9+tip,-17,5+tip,-7,1,1,2,4,5);
      shape(c,mid,2,10,-3,10,-7,7,-14,10+tip,-21,9+tip,-13,6+tip,-6,3,0,4);
      shape(c,light,1,8,-6,5,-15,8+tip,-6,3,0,4);
    }else if(id===1){
      tile(c,-14,9,28,23,6,ink);tile(c,-12,11,24,19,5,low);
      tile(c,-11,11,21,14,4,mid);tile(c,-9,12,13,7,3,high);
      shape(c,deep,-12,20,-7,25,10,26,6,31,-6,33);
      box(c,-9,13,6,2,light);box(c,-11,23,2,4,metal);
      box(c,10,22,2,4,metal);box(c,-9,29,17,1,metal);
    }else if(id===2){
      tile(c,-13,14,26,17,4,ink);tile(c,-11,16,22,13,2,low);
      shape(c,ink,-15,21,-9,7,-4,2,12,4,16,12,7,9,13,20,23,24,21,29,-20,29,-22,24);
      shape(c,mid,-13,21,-8,9,-4,4,10,5,13,10,4,7,11,21,20,25,18,27,-19,27,-20,25);
      shape(c,high,-11,20,-5,6,4,6,-3,18);
      box(c,-11,17,22,3,edge);box(c,-11,17,21,2,metal);box(c,-9,17,9,1,glint);
      box(c,-18,25,36,2,metal);box(c,-15,23,29,2,high);
    }
    if(id>=3)extraHead(c,id,look,wave);
    c.restore();
    runnerGear(c,id,look,wave,cast);
    if(roll){
      c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,64,68);
      const tuck=Math.round(Math.sin(slide*Math.PI)*3);
      tile(c,10,53,45,13,4,ink);tile(c,12,55,41,9,3,armor[1]);
      tile(c,17,40+tuck,30,19,5,ink);
      tile(c,19,42+tuck,26,15,4,id===0?steel[1]:low);
      tile(c,21,42+tuck,21,10,3,id===0?steel[3]:high);
      box(c,23,43+tuck,11,2,id===0?steel[4]:light);
      c.save();c.translate(32,47+tuck);c.scale(.51,.42);
      if(look.helm)helm(c,look.helm,wave);
      else if(id===0){
        shape(c,ink,4,-3,-5,-16,-36,1,-17,-3,1,6);
        shape(c,high,1,-4,-7,-13,-30,0,-13,-5,0,3);
      }else if(id===2||id===3){
        tile(c,-37,-2,74,9,2,ink);tile(c,-35,0,70,4,2,id===3?'#ffc475':metal);
      }else box(c,-18,0,36,3,metal);
      c.restore();
      const push=Math.round(wave*2);
      tile(c,14+push,54,36,12,3,deep);tile(c,17+push,55,30,9,2,mid);
      box(c,17+push,62,30,2,metal);
      stampCrest(c,look.crest||0,32+push,59,8,glint);
    }
    return page;
  }
  return Array.from({length:62},(_,i)=>draw(i));
}
