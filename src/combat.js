"use strict";
// The ordinary running speed ramps linearly. All three profiles also cap dashes.
const difficulties=[
  {name:'Лёгкий',start:10,cap:18,ramp:640,gap:24,jitter:5,fire:1.9,shot:1.95},
  {name:'Обычный',start:13.6,cap:24,ramp:500,gap:19,jitter:4,fire:1.55,shot:1.78},
  {name:'Хард',start:18,cap:30,ramp:360,gap:15.5,jitter:3,fire:1.12,shot:1.45}
];
const ULT_KILLS=10;
const zoneAt=m=>Math.floor(Math.max(0,m)/250)%3;

// Existing profiles keep their original slot indices.
const kits = {
  helm: [
    {name:['Забрало','Капюшон','Колпак','Солома','Венец','Диадема','Тень','Нимб','Берет','Ветви','Лента','Руны','Гребень'],hint:'Атака восстанавливается на 25% быстрее.'},
    {name:'Грифон',hint:'Можно прыгнуть второй раз в воздухе.'},
    {name:'Рога',hint:'Умение действует на 25% дольше или дальше.'},
    {name:'Мороз',hint:'Притягивает монеты со всех трёх полос.'}
  ],
  armor: [
    {name:['Сталь','Кожа','Мантия','Лохмотья','Кольчуга','Шёлк','Кожа','Риза','Камзол','Листва','Ряса','Мантия','Латы'],hint:'За каждого врага получаешь ещё 2 монеты.'},
    {name:'Солнце',hint:'Начинаешь забег с защитным щитом.'},
    {name:'Чешуя',hint:'Пламя дракона и огненные шары не обжигают.'},
    {name:'Иней',hint:'Ледяная броня отражает стрелы.'}
  ],
  weapon: [
    {name:['Меч','Лук','Посох','Вилы','Топор','Сфера','Кинжал','Булава','Лютня','Ветвь','Шест','Око','Клинок'],hint:'Быстрая атака по своей полосе на 17 м.',range:17,delay:.64},
    {name:['Молот','Арбалет','Кристалл','Кувалда','Молот','Кристалл','Молот','Молот','Молот','Кристалл','Молот','Кристалл','Молот'],hint:'Пробивает ящики и врагов на одной полосе до 24 м.',range:24,delay:1.28},
    {name:['Секира','Три стрелы','Трезубец','Коса','Секира','Трезубец','Секира','Секира','Секира','Трезубец','Секира','Трезубец','Секира'],hint:'Бьёт по всем трём полосам на 13 м.',range:13,delay:1.1},
    {name:['Айсберг','Стужа','Ледопад','Сосульки','Север','Снежинка','Клык','Зима','Снег','Хрусталь','Лёд','Полюс','Айсберг'],hint:'Удар на 22 м. Замораживает уцелевших, гасит выстрелы.',range:22,delay:.84}
  ]
};
const skills = [
  {name:'Таран',hint:'На 2,5 с ускоряешься и сносишь всё на пути.',duration:2.5,color:'#ffca49'},
  {name:'Ливень стрел',hint:'Стрелы бьют врагов, разбивают ящики и собирают монеты в радиусе 55 м.',duration:.74,color:'#89f8a6'},
  {name:'Стужа',hint:'На 4 с замедляешь бег, замораживаешь врагов и гасишь огонь.',duration:4,color:'#88e5ff'},
  {name:'Бочка',hint:'Бочка катится по твоей полосе 55 м, сносит преграды и врагов.',duration:2,color:'#ffab51'},
  {name:'Вихрь',hint:'4 секунды топоры рубят врагов и ящики на всех полосах.',duration:4,color:'#64fbe7'},
  {name:'Тень',hint:'На 3 секунды проходишь сквозь опасности и притягиваешь монеты.',duration:3,color:'#ef93ff'},
  {name:'Засада',hint:'Две волны кинжалов бьют по всем полосам на 35 м.',duration:.88,color:'#df9fff'},
  {name:'Свет зари',hint:'Восстанавливаешь все сердца, получаешь щит и на 2 с становишься неуязвимой.',duration:2,color:'#ffec84'},
  {name:'Фанфары',hint:'5 с притягиваешь монеты со всей дороги. Каждая стоит втрое дороже.',duration:5,color:'#ff8e86'},
  {name:'Корни',hint:'4 с корни бьют врагов, ломают ящики и низкие барьеры на трёх полосах.',duration:4,color:'#a2fa67'},
  {name:'Шквал',hint:'3 с наносишь серию быстрых ударов по трём полосам на 12 м.',duration:3,color:'#ffab56'},
  {name:'Разлом',hint:'Портал поглощает все преграды и снаряды на 55 м и ранит врагов.',duration:1.35,color:'#a3ffb2'},
  {name:'Бастион',hint:'5 с защищён от любого урона. Щит сбивает стрелы и магию на всех полосах.',duration:5,color:'#89cfff'}
];
// Stable numeric slots keep saved outfits, names and awards compatible.
const roles=['Паладин','Следопытка','Волшебник','Крестьянин','Варварка','Чародейка','Плутовка','Жрица','Бард','Друидка','Монах','Колдун','Воин'];
const roster=[3,0,1,2,4,5,6,7,8,9,10,11,12];
const initialColors=[0,2,4,1,3,5,5,4,0,2,1,5,4];
const traits=[
  ['Клятва защиты','Каждый пятый поверженный враг даёт щит.'],
  ['Меткий глаз','Дальность любого оружия увеличена на 4 м.'],
  ['Ледяное касание','Первое попадание замораживает скелета и срывает его выстрел.'],
  ['Житейская хватка','Каждая третья монета на дороге приносит ещё одну.'],
  ['Ярость','После потери сердца оружие восстанавливается вдвое быстрее 3 с.'],
  ['Поглощение','Вражеский огненный шар при попадании даёт 3 монеты вместо урона.'],
  ['Ловкость рук','Победа в прыжке или подкате приносит ещё 3 монеты.'],
  ['Исцеление','За каждые 50 монет возвращаешь одно потерянное сердце.'],
  ['Вдохновение','Серия побед сохраняется 7 секунд между ударами.'],
  ['Живая лоза','Притягиваешь монеты и подарки с соседних полос.'],
  ['Быстрые руки','Перерыв между атаками короче на 20%.'],
  ['Тёмная сделка','За победу над лучником или магом получаешь ещё 4 монеты.'],
  ['Сокрушение','Любое оружие разбивает ящики в зоне удара.']
];
const gearName=(key,i,id)=>{const n=kits[key][i].name;return typeof n==='string'?n:n[id]};
const enemyKinds=['raider','rogue','shaman'];
class Combat{
  constructor(id,look,difficulty=1){
    this.id=id;
    this.difficulty=[0,1,2].includes(difficulty)?difficulty:1;
    this.mode=difficulties[this.difficulty];
    this.look={weapon:0,armor:0,helm:0,...look};
    this.weapon={...kits.weapon[this.look.weapon]};
    if(id===1)this.weapon.range+=4;
    this.smashCrates=id===12||this.look.weapon===1;
    this.roadCoins=0;this.rage=0;this.pulse=0;
    this.swingTime=this.weapon.delay*(this.look.helm===0?.75:1)*(id===10?.8:1);
    const boost=this.look.helm===2?1.25:1;
    this.skillDuration=skills[id].duration*boost;
    this.skillRange=Math.round((id===6?35:55)*boost);
    this.cool=0;this.charge=0;this.power=0;this.swing=0;this.kills=0;
    this.strikeId=0;this.skillId=0;
    this.shield=this.look.armor===1;this.jumped=false;this.orbs=[];this.effects=[];
    this.combo=0;this.comboTime=0;
    this.wave=0;this.sinceEnemy=0;
  }
  get skillReady(){return this.charge===ULT_KILLS&&this.power<=0}
  get charging(){return this.id===0&&this.power>0}
  get freezing(){return this.id===2&&this.power>0}
  get ghost(){return this.id===5&&this.power>0}
  get guarded(){return (this.id===12||this.id===7)&&this.power>0}
  get singing(){return this.id===8&&this.power>0}
  get fireproof(){return this.guarded||this.ghost||this.look.armor===2||this.freezing||this.charging}
  paceAt(m){
    const {start,cap,ramp}=this.mode;
    return start+(cap-start)*clamp(m/ramp,0,1);
  }
  encounter(m,formation,path,objects=['','','']){
    const row=this.row(m,objects,path,'ambush');
    const zone=zoneAt(m),hp=zone===2?2:1;
    row.enemies=formation.map(([kind,to,from=to])=>({
      kind,to,from,lane:from,zone,hp,maxHp:hp,dead:false,cast:false,aim:null,flash:0,ice:0
    }));
    this.sinceEnemy=0;
    return row;
  }
  nextEncounter(m,r){
    // Leave one route for players who prefer to dodge every encounter.
    const flip=Math.random()<.5?1:-1;
    const hard=this.difficulty===2;
    const kind=['raider','rogue','raider','shaman'][this.wave++%4];
    if(kind!=='raider'){
      // A shooter locks on only after the previous row can be cleared.
      const distance=Math.max(m,this.next+this.paceAt(m+65)*(this.mode.shot+.42));
      const others=hard||r<.4?[['raider',0]]:[];
      this.encounter(distance,[[kind,flip],...others],-flip);
    }else if(r<.46){
      const cover=['','',''];
      if(hard||m>300)cover[flip+1]=hard&&r<.22?'arch':'crate';
      this.encounter(m,[['raider',0,-flip]],-flip,cover);
    }else{
      const gates=(hard||m>340)?['',r>.75?'arch':'fence','']:['','',''];
      this.encounter(m,[['raider',1],['raider',-1]],0,gates);
    }
  }
  effect(kind,d,lane,ttl=.38){
    this.effects.push({kind,d,lane,age:0,ttl});
  }
  pickup(coin){
    coin.done=true;
    if(coin.gift){
      this.presents++;
      this.banner='Подарок найден!';this.bannerTime=.95;
      this.effect('gift',0,this.lane,.46);
    }
  }
  gather(coin){
    this.pickup(coin);this.roadCoins++;
    this.reward(this.singing?3:this.id===3&&this.roadCoins%3===0?2:1);
  }
  reward(amount){
    const was=Math.floor(this.coins/50);
    this.coins+=amount;
    if(Math.floor(this.coins/50)>was){
      if(this.id===7&&this.hearts<3){this.hearts++;this.effect('power',0,this.lane,.45)}
      if(this.shield)return;
      this.shield=true;this.banner='Получен щит!';this.bannerTime=1.5;
    }
  }
  damageEnemy(enemy,d,skill=false){
    // A hitbox can stay active for many simulation steps. Count each attack once.
    const key=skill?'lastSkill':'lastStrike';
    const id=skill?this.skillId:this.strikeId;
    if(enemy.dead||enemy[key]===id)return;
    enemy[key]=id;
    if(--enemy.hp>0){
      enemy.flash=.18;
      if(!skill){
        // A brief opening makes the second hit possible even with heavy weapons.
        this.cool=Math.min(this.cool,.12);
        if(this.look.weapon===3||this.id===2){enemy.ice=1.15;enemy.aim=null;enemy.cast=true}
      }
      this.effect('bone',d,enemy.lane,.32);sfx('smash');
      return;
    }
    enemy.dead=true;this.kills++;this.combo++;this.comboTime=this.id===8?7:3.5;
    const bonus=this.id===6&&(this.z>0||this.duck>0)?3:this.id===11&&enemy.kind!=='raider'?4:0;
    const gain=3+bonus+(this.look.armor===0?2:0)+Math.min(this.combo-1,4);
    this.effect('poof',d,enemy.lane,.52);
    const foe=['Гоблин','Бандит','Скелет'][enemy.zone];
    this.banner=(this.combo>1?'Серия ×'+this.combo:foe)+'  +'+gain+' мон.';
    this.bannerTime=1.05;this.reward(gain);sfx('defeat');
    if(this.id===0&&this.kills%5===0&&!this.shield){
      this.shield=true;this.banner='Клятва защиты · щит!';this.effect('power',0,this.lane,.38);
    }
    if(this.charge===ULT_KILLS)return;
    this.charge++;
    if(this.charge===ULT_KILLS){
      this.banner='Умение готово!';this.bannerTime=1.45;sfx('power');
    }
  }
  strike(){
    if(this.cool>0||this.caught)return;
    this.strikeId++;
    this.swing=.31;this.cool=this.swingTime*(this.rage>0?.5:1);
    this.swingLane=this.target;
    this.effect('strike',this.weapon.range,this.target,.31);
    sfx(['sword','bow','bolt','sword','sword','bolt','sword','bolt','bow','bolt','sword','bolt','sword'][this.id]);
    this.attackArea(this.weapon.range,this.swingLane,this.look.weapon===2,this.smashCrates);
  }
  attackArea(range,aim,all,smash,skill=false){
    const covers=l=>all||Math.abs(l-aim)<.55;
    for(const row of this.rows){
      const d=row.m-this.m;
      if(row.checked||d<0||d>range)continue;
      for(const enemy of row.enemies||[]){
        if(!enemy.dead&&covers(enemy.lane))this.damageEnemy(enemy,d,skill);
      }
      if(smash)row.types.forEach((type,i)=>{
        if(type==='crate'&&covers(i-1)){
          row.types[i]='';this.effect('wood',d,i-1);sfx('smash');
        }
      });
    }
    for(const orb of this.orbs)if(!orb.gone&&orb.m-this.m<=range&&(covers(orb.lane)||(!skill&&this.look.weapon===3))){
      orb.gone=true;this.effect('spark',orb.m-this.m,orb.lane);
    }
  }
  clearObstacles(range,types){
    for(const row of this.rows){
      const d=row.m-this.m;
      if(row.checked||d<0||d>range)continue;
      row.types.forEach((v,i)=>{
        if(types.includes(v)){row.types[i]='';this.effect('wood',d,i-1)}
      });
    }
  }
  skill(){
    if(this.caught||this.power>0)return;
    if(!this.skillReady){
      this.banner='Заряд умения · '+this.charge+'/'+ULT_KILLS+' побед';this.bannerTime=1.2;
      return;
    }
    this.charge=0;this.power=this.skillDuration;this.skillId++;
    this.effect('power',0,this.lane,.6);sfx('power');
    this.banner=skills[this.id].name+'!';this.bannerTime=.94;
    if(this.id===1){
      this.attackArea(this.skillRange,0,true,true,true);
      let count=0;
      for(const c of this.items)if(!c.done&&c.m>=this.m&&c.m<=this.m+this.skillRange){
        this.pickup(c);count++;this.effect('gold',c.m-this.m,c.lane,.56);
      }
      if(count)this.reward(count);
    }else if(this.id===2){
      this.orbs.length=0;
    }else if(this.id===3){
      this.barrel={lane:this.target,m:this.m,end:this.m+this.skillRange};
    }else if(this.id===6){
      this.attackArea(this.skillRange,0,true,false,true);this.pulse=.24;
    }else if(this.id===7){
      this.hearts=3;this.shield=true;
    }else if(this.id===10){
      this.pulse=0;
    }else if(this.id===11){
      this.attackArea(this.skillRange,0,true,true,true);
      this.clearObstacles(this.skillRange,['arch','fence']);
    }
  }
  combatStep(dt,pace){
    for(const k of ['cool','power','swing','comboTime','rage'])this[k]=Math.max(0,this[k]-dt);
    if(!this.comboTime)this.combo=0;
    for(const fx of this.effects)fx.age+=dt;
    if(this.effects.some(f=>f.age>f.ttl))this.effects=this.effects.filter(f=>f.age<=f.ttl);
    // Keep melee and projectiles active briefly so early taps can connect.
    if(this.swing>.1)this.attackArea(this.weapon.range,this.swingLane,this.look.weapon===2,this.smashCrates);
    if(this.id===4&&this.power>0)this.attackArea(10,0,true,true,true);
    if(this.power>0){
      if(this.id===6&&this.pulse>0){
        this.pulse-=dt;
        if(this.pulse<=0){this.skillId++;this.attackArea(this.skillRange,0,true,false,true)}
      }else if(this.id===9){
        this.attackArea(18,0,true,true,true);this.clearObstacles(18,['fence']);
      }else if(this.id===10){
        this.pulse-=dt;
        if(this.pulse<=0){
          this.skillId++;this.attackArea(12,0,true,false,true);this.pulse=.18;
        }
      }else if(this.id===12){
        for(const orb of this.orbs)if(!orb.gone&&orb.m-this.m<=10){
          orb.gone=true;this.effect('spark',orb.m-this.m,orb.lane);
        }
      }
    }
    if(this.barrel){
      const b=this.barrel;
      b.m+=dt*Math.max(30,pace+11);
      for(const row of this.rows){
        if(row.m<b.m-1||row.m>b.m+1||row.checked)continue;
        const i=b.lane+1,d=row.m-this.m;
        if(row.types[i]){row.types[i]='';this.effect('wood',d,b.lane);sfx('smash')}
        for(const e of row.enemies||[])if(!e.dead&&Math.abs(e.lane-b.lane)<.55)this.damageEnemy(e,d,true);
      }
      if(b.m>=b.end)this.barrel=null;
    }
    if(this.charging){
      this.attackArea(3,this.target,false,true,true);
      for(const row of this.rows){
        if(row.m-this.m>2||row.checked)continue;
        const i=Math.round(this.lane)+1;
        if(row.types[i]){row.types[i]='';this.effect('wood',2,i-1);sfx('smash')}
      }
    }
    for(const orb of this.orbs){
      if(orb.gone)continue;
      orb.m-=pace*dt*orb.speed;
      if(orb.m-this.m<=.48){
        orb.gone=true;
        const arrow=orb.kind==='arrow';
        const clear=arrow?this.look.armor===3||this.duck>0&&this.z<.1:this.fireproof||this.z>=.49;
        if(Math.abs(orb.lane-this.lane)<.5){
          if(!arrow&&this.id===5&&this.z<.49){
            this.banner='Поглощение · +3 мон.';this.bannerTime=1;this.reward(3);
          }else if(!clear)this.hit();
          this.effect('spark',0,orb.lane);
        }
      }
    }
    if(this.orbs.some(o=>o.gone))this.orbs=this.orbs.filter(o=>!o.gone);
  }
  approach(row,d,pace,dt){
    if(!row.enemies||row.checked)return;
    const remaining=d/pace;
    for(const enemy of row.enemies){
      if(enemy.dead)continue;
      enemy.flash=Math.max(0,enemy.flash-dt);
      enemy.ice=Math.max(0,enemy.ice-dt);
      if(!this.freezing&&enemy.ice<=0){
        // Goblins hop across the bridge, bandits lunge later, skeletons march in.
        const k=clamp(([1.18,.92,1.32][enemy.zone]-remaining)/.4,0,1);
        enemy.lane=enemy.from+(enemy.to-enemy.from)*k;
        enemy.hop=4*k*(1-k);
        if(enemy.kind!=='raider'&&!enemy.cast){
          const time=this.mode.shot;
          if(enemy.aim===null&&remaining<=time+.32)enemy.aim=Math.round(this.lane);
          if(remaining<=time){
            enemy.cast=true;
            const arrow=enemy.kind==='rogue';
            // Never cast a point-blank shot immediately after thawing.
            if(remaining>=time-.18){
              this.orbs.push({lane:enemy.aim,m:row.m,from:enemy.lane,start:d,zone:enemy.zone,
                kind:arrow?'arrow':'magic',speed:(arrow?1.14:.72)+(enemy.zone===1?.14:0)});
              sfx('warn');
            }
            enemy.aim=null;
          }
        }
      }
      if(d<=.34&&Math.abs(enemy.lane-this.lane)<.51){
        if(this.charging||this.freezing)this.damageEnemy(enemy,d,true);
        else if(enemy.ice<=0&&this.z<(enemy.zone===1?.72:.52))this.hit();
      }
    }
  }
}
