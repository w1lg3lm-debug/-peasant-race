import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// Run the simulation without a renderer or a browser clock.
const code=['combat','runner'].map(name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8')).join('\n');
function race(seed=1,id=0,kit={},difficulty=1,festive=false){
  const math=Object.create(Math);
  math.random=()=>((seed=seed*16807%2147483647)/2147483647);
  const Race=runInNewContext(code+'\nmakeRunner=()=>[];Race;',{
    Math:math,TAU:Math.PI*2,state:'running',sfx(){},
    clamp:(x,a,b)=>Math.max(a,Math.min(x,b))
  });
  const r=new Race(id,kit,0,difficulty,festive);
  r.hud=()=>{};
  return r;
}
function until(r,m){
  while(!r.caught&&r.m<m)r.step(1/60);
}

test('lane limits, jump, fast landing and slide',()=>{
  const r=race();
  r.input('left');r.input('left');until(r,3);
  assert.equal(r.lane,-1);
  r.input('jump');until(r,5);assert.ok(r.z>.5);
  r.input('slide');until(r,7);assert.equal(r.z,0);assert.ok(r.duck>0);
  until(r,18);assert.equal(r.duck,0);
});

test('three missed obstacles end a run and freeze distance',()=>{
  const r=race();
  until(r,110);assert.equal(r.hearts,0);assert.ok(r.caught>0);
  assert.equal(Math.floor(r.m),73);
  const m=r.m;r.step(.07);assert.equal(r.m,m);
});

test('a single shield blocks one hit, with a cooldown for continuous fire',()=>{
  const r=race();
  r.coins=49;until(r,7);assert.ok(r.shield);
  r.hit();assert.equal(r.shield,false);assert.equal(r.hearts,3);
  r.hit();assert.equal(r.hearts,3);until(r,21);
  r.hit();assert.equal(r.hearts,2);
});

for(const mode of [0,1,2])test('clearing every obstacle without combat or shields in difficulty '+mode,()=>{
  for(const seed of [1,9,47,83,199]){
    const r=race(seed,0,{},mode);
    let previous=null;
    for(let i=0;i<12000&&r.m<3000;i++){
      if(r.orbs.some(o=>o.lane===r.target&&(o.m-r.m)/r.speed<1.6))r.input(r.target===1?'left':'right');
      const row=r.rows.find(x=>!x.checked);
      const time=(row.m-r.m)/r.speed;
      if(row.action==='fire'&&row.armed&&time<1.1&&row!==previous){
        r.input(row.lane===1?'left':'right');previous=row;
      }else if(row.action!=='fire'&&row!==previous&&time<.39){
        while(r.target!==row.path)r.input(r.target>row.path?'left':'right');
        const type=row.types[row.path+1];
        if(type==='fence')r.input('jump');
        if(type==='arch')r.input('slide');
        previous=row;
      }
      r.step(1/45);
      r.shield=false;
      assert.equal(r.hearts,3,'unexpected hit at '+r.m+' m seed '+seed);
    }
    assert.ok(r.m>=3000);
    assert.ok(r.items.length<60 && r.rows.length<9);
  }
});

for(const mode of [0,1,2])test('all hero powers require charge and cannot be cast twice in difficulty '+mode,()=>{
  const party=Array.from({length:6},(_,id)=>race(1,id,{},mode));
  for(const hero of party){
    // Give each difficulty the same two targets and crate.
    hero.rows=[];hero.items=[];hero.next=0;hero.lastLane=0;
    hero.encounter(25,[['raider',0]],1);
    hero.row(42,['fence','crate',''],1,'move');
    hero.encounter(57,[['raider',0]],1,['crate','','']);
    hero.row(74,['fence','fence','fence'],1,'jump');
    hero.row(142,['arch','arch','arch'],1,'slide');
    until(hero,17);
    hero.input('skill');assert.equal(hero.power,0);
    hero.charge=10;hero.input('skill');hero.step(.05);const remaining=hero.power;
    assert.ok(remaining>0);hero.input('skill');assert.equal(hero.power,remaining);
  }
  const [knight,archer,mage,farmer,warrior,witch]=party;
  until(knight,47);assert.equal(knight.hearts,3);assert.equal(knight.kills,1);
  assert.ok(archer.kills>0&&archer.coins>10);
  assert.equal(archer.rows[1].types[1],'');
  assert.ok(mage.freezing&&mage.speed<mage.mode.start);
  until(mage,27);assert.equal(mage.kills,1);assert.equal(mage.hearts,3);
  assert.ok(farmer.barrel);until(farmer,46);assert.equal(farmer.hearts,3);assert.equal(farmer.kills,2);
  until(warrior,46);assert.equal(warrior.hearts,3);assert.ok(warrior.kills>=1);
  const remaining=witch.items.filter(c=>!c.done&&c.m>witch.m&&c.m<46).length,before=witch.coins;
  until(witch,46);assert.equal(witch.hearts,3);assert.equal(witch.kills,0);assert.equal(witch.coins-before,remaining);
});

test('different weapon types have distinct reach, targeting and crate damage',()=>{
  const swift=race(1,3),heavy=race(1,3,{weapon:1}),wide=race(1,3,{weapon:2});
  until(swift,10);swift.input('strike');assert.equal(swift.kills,1);
  swift.input('strike');assert.equal(swift.kills,1);
  until(heavy,20);heavy.input('strike');assert.equal(heavy.rows[1].types[1],'');
  until(wide,15);wide.input('right');wide.input('strike');assert.equal(wide.kills,1);
  until(wide,20);assert.equal(wide.rows[1].types[1],'crate');
});

test('helm perks and armor apply to the simulation',()=>{
  const r=race(1,1,{helm:1,armor:1});
  assert.ok(r.shield);r.input('jump');r.step(.3);r.input('jump');assert.ok(r.jumped);
  r.step(.15);assert.ok(r.z>1.3);
  const horn=race(1,5,{helm:2,armor:2});horn.charge=10;horn.input('skill');assert.equal(horn.power,3.75);
  horn.power=0;assert.equal(horn.fireproof,true);
});

test('a shaman casts one dodgeable or destructible shot before reaching the player',()=>{
  for(const block of ['miss','dodge','strike','armor']){
    const r=race(9,3,{armor:block==='armor'?2:0});
    r.m=160;r.rows=r.rows.filter(row=>row.m>160);r.items=[];
    until(r,175);assert.equal(r.orbs.length,1);
    if(block==='strike')r.input('strike');
    if(block==='dodge')r.input('left');
    until(r,184);
    assert.equal(r.hearts,block==='miss'?2:3);assert.equal(r.orbs.length,0);
  }
});

test('three independent speed curves accelerate to hard limits even during charges',()=>{
  for(const [difficulty,start,cap,ramp] of [[0,10,18,640],[1,13.6,24,500],[2,18,30,360]]){
    const r=race(5,0,{},difficulty);
    assert.equal(r.speed,start);
    assert.equal(r.paceAt(ramp/2),(start+cap)/2);
    assert.equal(r.paceAt(ramp),cap);assert.equal(r.paceAt(999999),cap);
    r.rows.length=r.items.length=0;
    r.m=ramp+2;r.next=r.m+100;r.charge=10;r.input('skill');r.step(.12);
    assert.equal(r.speed,cap);
  }
});

test('ten defeated enemies charge one ultimate, independent of elapsed time and damage',()=>{
  for(const difficulty of [0,1,2]){
    const r=race(18,3,{},difficulty);
    r.rows=[];r.items=[];r.next=0;
    for(let i=1;i<=11;i++){
      const row=r.encounter(20*i,[['raider',0]],-1);
      const foe=row.enemies[0];
      r.damageEnemy(foe,13);r.damageEnemy(foe,13);
      assert.equal(r.kills,i);assert.equal(r.charge,Math.min(i,10));
      assert.equal(r.skillReady,i>=10);
      if(i<10){r.input('skill');assert.equal(r.power,0)}
    }
    r.hit();r.combatStep(120,15);assert.equal(r.charge,10);
    r.input('skill');assert.equal(r.charge,0);assert.ok(r.power>0);
    r.combatStep(120,15);assert.equal(r.charge,0);
    r.input('skill');assert.equal(r.power,0);
  }
});

test('factions cycle by encounter distance; a lingering strike can never hit a skeleton twice',()=>{
  for(const weapon of [0,1,2,3]){
    for(const difficulty of [0,1,2]){
      const r=race(1,3,{weapon},difficulty);
      r.rows=[];r.items=[];r.next=0;
      for(const [m,zone] of [[0,0],[249,0],[250,1],[499,1],[500,2],[749,2],[750,0],[1250,2]]){
        const {enemies}=r.encounter(m,[['raider',0],['rogue',1],['shaman',-1]],0);
        for(const e of enemies){
          assert.equal(e.zone,zone);assert.equal(e.hp,zone===2?2:1);
        }
      }
      r.m=1238;
      r.input('strike');r.step(.17);
      const target=r.rows.find(row=>row.m===1250).enemies[0];
      assert.equal(target.hp,1);assert.equal(target.dead,false);assert.equal(r.kills,0);
      if(weapon===3)assert.ok(target.ice>0&&target.cast);
      r.input('strike');assert.equal(target.hp,0);assert.equal(target.dead,true);
      assert.equal(r.kills,weapon===2?3:1);
    }
  }
});

test('arrows can be ducked, struck, or reflected by winter armor; magic-proof armor alone does not help',()=>{
  for(const response of ['miss','slide','strike','ice','scale']){
    const r=race(12,1,{armor:response==='ice'?3:response==='scale'?2:0});
    r.m=197;r.rows=r.rows.filter(row=>row.m>197);r.items=[];
    until(r,206);
    assert.equal(r.orbs[0].kind,'arrow');
    until(r,214);
    r.input(response);
    until(r,224);
    assert.equal(r.hearts,['miss','scale'].includes(response)?2:3);
    assert.equal(r.orbs.length,0);
  }
});

test('the winter cap attracts coins on other lanes',()=>{
  const plain=race(3,3),hat=race(3,3,{helm:3});
  until(plain,22);until(hat,22);
  assert.ok(hat.coins>plain.coins);
});

test('gift wrapping preserves coin value and works for both pickups and arrow volleys',()=>{
  const winter=race(12,1,{helm:3},1,true),summer=race(12,1,{helm:3});
  assert.equal(summer.items.some(c=>c.gift),false);
  assert.equal(winter.items[3].gift,true);
  for(const r of [winter,summer])until(r,35);
  assert.equal(winter.presents,1);assert.equal(summer.presents,0);
  const wrapped=winter.items.filter(c=>c.gift&&!c.done&&c.m-winter.m<=55).length;
  assert.ok(wrapped>0);
  for(const r of [winter,summer]){r.charge=10;r.input('skill')}
  assert.equal(winter.presents,1+wrapped);assert.equal(summer.presents,0);
  assert.equal(winter.coins,summer.coins);
});

test('thirteen heroes keep gear, charge limits and all three difficulty modes',()=>{
  const data=runInNewContext(code+'\n;({roles,roster,traits,skills,kits,gearName})');
  assert.equal(new Set(data.roster).size,13);assert.equal(data.roles[3],'Крестьянин');
  assert.equal(data.skills[3].name,'Бочка');
  for(const id of data.roster){
    assert.ok(data.traits[id][0]&&data.skills[id].name);
    for(const slot of Object.keys(data.kits))for(let i=0;i<4;i++)assert.ok(data.gearName(slot,i,id));
    for(let i=0;i<3;i++){
      const r=race(12,id,{},i);
      r.rows=[];r.items=[];r.next=100;
      r.charge=9;r.input('skill');assert.equal(r.power,0);
      r.charge=10;r.input('skill');assert.ok(r.power>0);assert.equal(r.charge,0);
      r.input('strike');r.step(.2);assert.ok(Number.isFinite(r.speed));
    }
  }
});
test('existing heroes gain individual passive traits without losing the peasant barrel',()=>{
  const [paladin,ranger,wizard,farmer,barbarian,sorcerer]=Array.from({length:6},(_,id)=>race(1,id));
  for(let i=0;i<5;i++)paladin.damageEnemy({hp:1,zone:0,lane:0},1);
  assert.equal(paladin.shield,true);
  assert.equal(ranger.weapon.range,21);assert.equal(wizard.weapon.range,17);
  const foe=wizard.encounter(510,[['rogue',0]],1).enemies[0];
  wizard.damageEnemy(foe,12);assert.ok(foe.ice>0&&foe.cast);
  for(let i=0;i<3;i++)farmer.gather({});
  assert.equal(farmer.coins,4);farmer.charge=10;farmer.skill();assert.equal(farmer.barrel.end,55);
  barbarian.hit();barbarian.strike();assert.equal(barbarian.cool,barbarian.swingTime/2);
  sorcerer.orbs=[{m:.2,lane:0,speed:1,kind:'magic'}];sorcerer.step(.01);
  assert.equal(sorcerer.coins,3);assert.equal(sorcerer.hearts,3);
});
test('rogue throws two distinct volleys, monk repeats punches, cleric heals and bard draws coins',()=>{
  const [rogue,cleric,bard,monk]=[6,7,8,10].map(id=>race(2,id));
  for(const r of [rogue,monk]){
    r.m=510;r.next=700;r.rows=[];r.items=[];
    const foe=r.encounter(521,[['raider',1]],0).enemies[0];
    r.charge=10;r.skill();r.step(.05);assert.equal(foe.hp,1);
    r.step(.21);assert.equal(foe.dead,true);assert.equal(r.kills,1);
  }
  cleric.hearts=1;cleric.reward(50);assert.equal(cleric.hearts,2);
  cleric.charge=10;cleric.skill();cleric.hit();assert.equal(cleric.hearts,3);assert.ok(cleric.shield);
  bard.charge=10;bard.skill();bard.items=[{m:1,lane:-1,gift:true}];bard.step(.03);
  assert.equal(bard.coins,3);assert.equal(bard.presents,1);
});
test('druid, warlock and fighter clear different obstacles',()=>{
  for(const id of [9,11,12]){
    const r=race(7,id);r.rows=[];r.next=100;
    const row=r.row(10,['arch','crate','fence'],1,'choose');
    if(id===12){r.strike();assert.equal(row.types[1],'')}
    r.charge=10;r.skill();r.step(.02);
    assert.deepEqual(row.types,id===9?['arch','','']:id===11?['','','']:['arch','','fence']);
    if(id===12){r.hit();assert.equal(r.hearts,3)}
  }
});
