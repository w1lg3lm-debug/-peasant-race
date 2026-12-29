"use strict";
// Slots are saved by index. The first three slots are also the defaults for old profiles.
const kits = {
  helm: [
    {name:['Забрало','Капюшон','Колпак','Солома','Венец','Диадема'],hint:'Атака восстанавливается на 25% быстрее.'},
    {name:'Грифон',hint:'Можно прыгнуть второй раз в воздухе.'},
    {name:'Рога',hint:'Умение готово через 8 секунд вместо 12.'}
  ],
  armor: [
    {name:['Сталь','Кожа','Мантия','Лохмотья','Кольчуга','Шёлк'],hint:'За каждого гоблина получаешь ещё 2 монеты.'},
    {name:'Солнце',hint:'Начинаешь забег с защитным щитом.'},
    {name:'Чешуя',hint:'Пламя дракона и шары шаманов не обжигают.'}
  ],
  weapon: [
    {name:['Меч','Лук','Посох','Вилы','Топор','Сфера'],hint:'Быстрая атака по своей полосе на 17 м.',range:17,delay:.64},
    {name:['Молот','Арбалет','Кристалл','Кувалда','Молот','Кристалл'],hint:'Пробивает ящики и врагов на одной полосе до 24 м.',range:24,delay:1.28},
    {name:['Секира','Три стрелы','Трезубец','Коса','Секира','Трезубец'],hint:'Бьёт по всем трём полосам на 13 м.',range:13,delay:1.1}
  ]
};
const skills = [
  {name:'Таран',hint:'На 2,5 с ускоряешься и сносишь всё на пути.',duration:2.5,color:'#ffca49'},
  {name:'Ливень стрел',hint:'Стрелы сметают врагов и ящики, собирают монеты в радиусе 55 м.',duration:.74,color:'#89f8a6'},
  {name:'Стужа',hint:'На 4 с замедляешь бег, замораживаешь гоблинов и гасишь огонь.',duration:4,color:'#88e5ff'},
  {name:'Бочка',hint:'Бочка катится по твоей полосе 55 м, сносит преграды и гоблинов.',duration:2,color:'#ffab51'},
  {name:'Вихрь',hint:'4 секунды топоры рубят гоблинов и ящики на всех полосах.',duration:4,color:'#64fbe7'},
  {name:'Тень',hint:'На 3 секунды проходишь сквозь опасности и притягиваешь монеты.',duration:3,color:'#ef93ff'}
];
const gearName=(key,i,id)=>{const n=kits[key][i].name;return typeof n==='string'?n:n[id]};
const enemyKinds=['raider','rogue','shaman'];
class Combat{
  constructor(id,look){
    this.id=id;
    this.look={weapon:0,armor:0,helm:0,...look};
    this.weapon=kits.weapon[this.look.weapon];
    this.swingTime=this.weapon.delay*(this.look.helm===0?.75:1);
    this.skillTime=this.look.helm===2?8:12;
    this.cool=0;this.recharge=0;this.power=0;this.swing=0;this.kills=0;
    this.shield=this.look.armor===1;this.jumped=false;this.orbs=[];this.effects=[];
    this.combo=0;this.comboTime=0;
  }
  get charging(){return this.id===0&&this.power>0}
  get freezing(){return this.id===2&&this.power>0}
  get ghost(){return this.id===5&&this.power>0}
  get fireproof(){return this.ghost||this.look.armor===2||this.freezing||this.charging}
  encounter(m,formation,path,objects=['','','']){
    const row=this.row(m,objects,path,'ambush');
    row.enemies=formation.map(([kind,to,from=to])=>({kind,to,from,lane:from,dead:false,cast:false}));
    return row;
  }
  nextEncounter(m,r){
    // Leave one route for players who prefer to dodge every encounter.
    const flip=Math.random()<.5?1:-1;
    if(r<.2){
      this.encounter(m+28,[['shaman',flip]],-flip);
    }else if(r<.45){
      this.encounter(m+19,[['rogue',0,flip],['raider',-flip]],flip);
    }else if(r<.75){
      const cover=['','',''];
      if(m>300)cover[flip+1]='crate';
      this.encounter(m,[['raider',0]],-flip,cover);
    }else this.encounter(m,[['raider',1],['raider',-1]],0,m>340?['','fence','']:['','','']);
  }
  effect(kind,d,lane,ttl=.38){
    this.effects.push({kind,d,lane,age:0,ttl});
  }
  reward(amount){
    const was=Math.floor(this.coins/50);
    this.coins+=amount;
    if(Math.floor(this.coins/50)>was&&!this.shield){
      this.shield=true;this.banner='Получен щит!';this.bannerTime=1.5;
    }
  }
  defeat(enemy,d){
    if(enemy.dead)return;
    enemy.dead=true;this.kills++;this.combo++;this.comboTime=3.5;
    const gain=3+(this.look.armor===0?2:0)+Math.min(this.combo-1,4);
    this.effect('poof',d,enemy.lane,.52);
    this.banner=(this.combo>1?'Серия ×'+this.combo+'  ':'Гоблин  ')+'+'+gain+' мон.';
    this.bannerTime=1.05;this.reward(gain);sfx('defeat');
  }
  strike(){
    if(this.cool>0||this.caught)return;
    this.swing=.31;this.cool=this.swingTime;
    this.swingLane=this.target;
    this.effect('strike',this.weapon.range,this.target,.31);
    sfx(['sword','bow','bolt','sword','sword','bolt'][this.id]);
    this.attackArea(this.weapon.range,this.swingLane,this.look.weapon===2,this.look.weapon===1);
  }
  attackArea(range,aim,all,smash){
    const covers=l=>all||Math.abs(l-aim)<.55;
    for(const row of this.rows){
      const d=row.m-this.m;
      if(row.checked||d<0||d>range)continue;
      for(const enemy of row.enemies||[]){
        if(!enemy.dead&&covers(enemy.lane))this.defeat(enemy,d);
      }
      if(smash)row.types.forEach((type,i)=>{
        if(type==='crate'&&covers(i-1)){
          row.types[i]='';this.effect('wood',d,i-1);sfx('smash');
        }
      });
    }
    for(const orb of this.orbs)if(!orb.gone&&orb.m-this.m<=range&&covers(orb.lane)){
      orb.gone=true;this.effect('spark',orb.m-this.m,orb.lane);
    }
  }
  skill(){
    if(this.recharge>0||this.caught)return;
    this.recharge=this.skillTime;this.power=skills[this.id].duration;
    this.effect('power',0,this.lane,.6);sfx('power');
    this.banner=skills[this.id].name+'!';this.bannerTime=.94;
    if(this.id===1){
      this.attackArea(55,0,true,true);
      let count=0;
      for(const c of this.items)if(!c.done&&c.m>=this.m&&c.m<=this.m+55){
        c.done=true;count++;this.effect('gold',c.m-this.m,c.lane,.56);
      }
      if(count)this.reward(count);
    }else if(this.id===2){
      this.orbs.length=0;
    }else if(this.id===3){
      this.barrel={lane:this.target,m:this.m,end:this.m+55};
    }
  }
  combatStep(dt,pace){
    for(const k of ['cool','recharge','power','swing','comboTime'])this[k]=Math.max(0,this[k]-dt);
    if(!this.comboTime)this.combo=0;
    for(const fx of this.effects)fx.age+=dt;
    if(this.effects.some(f=>f.age>f.ttl))this.effects=this.effects.filter(f=>f.age<=f.ttl);
    // Keep melee and projectiles active briefly so early taps can connect.
    if(this.swing>.1)this.attackArea(this.weapon.range,this.swingLane,this.look.weapon===2,this.look.weapon===1);
    if(this.id===4&&this.power>0)this.attackArea(10,0,true,true);
    if(this.barrel){
      const b=this.barrel;
      b.m+=dt*30;
      for(const row of this.rows){
        if(row.m<b.m-1||row.m>b.m+1||row.checked)continue;
        const i=b.lane+1,d=row.m-this.m;
        if(row.types[i]){row.types[i]='';this.effect('wood',d,b.lane);sfx('smash')}
        for(const e of row.enemies||[])if(!e.dead&&Math.abs(e.lane-b.lane)<.55)this.defeat(e,d);
      }
      if(b.m>=b.end)this.barrel=null;
    }
    if(this.charging){
      this.attackArea(3,this.target,false,true);
      for(const row of this.rows){
        if(row.m-this.m>2||row.checked)continue;
        const i=Math.round(this.lane)+1;
        if(row.types[i]){row.types[i]='';this.effect('wood',2,i-1);sfx('smash')}
      }
    }
    for(const orb of this.orbs){
      if(orb.gone)continue;
      orb.m-=pace*dt*.72;
      if(orb.m-this.m<=.48){
        orb.gone=true;
        const contact=Math.abs(orb.lane-this.lane)<.5&&this.z<.49;
        if(contact&&!this.fireproof)this.hit();
        if(contact)this.effect('spark',0,orb.lane);
      }
    }
    if(this.orbs.some(o=>o.gone))this.orbs=this.orbs.filter(o=>!o.gone);
  }
  approach(row,d,pace){
    if(!row.enemies||row.checked)return;
    const remaining=d/pace;
    for(const enemy of row.enemies){
      if(enemy.dead)continue;
      if(!this.freezing){
        // The rogue lands a full second before impact, giving time to evade.
        const k=clamp((1.56-remaining)/.48,0,1);
        enemy.lane=enemy.from+(enemy.to-enemy.from)*k;
        enemy.hop=4*k*(1-k);
        if(enemy.kind==='shaman'&&!enemy.cast&&remaining<1.78){
          enemy.cast=true;
          if(remaining>1.28){
            this.orbs.push({lane:Math.round(this.lane),m:row.m,from:enemy.lane,start:row.m-this.m});
            sfx('warn');
          }
        }
      }
      if(d<=.34&&Math.abs(enemy.lane-this.lane)<.51){
        if(this.charging||this.freezing)this.defeat(enemy,d);
        else if(this.z<.52)this.hit();
      }
    }
  }
}
