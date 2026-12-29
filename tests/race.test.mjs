import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// Run the simulation without a renderer or a browser clock.
const code=['combat','runner'].map(name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8')).join('\n');
function race(seed=1,id=0,kit={}){
  const math=Object.create(Math);
  math.random=()=>((seed=seed*16807%2147483647)/2147483647);
  const Race=runInNewContext(code+'\nmakeRunner=()=>[];Race;',{
    Math:math,TAU:Math.PI*2,state:'running',sfx(){},
    clamp:(x,a,b)=>Math.max(a,Math.min(x,b))
  });
  const r=new Race(id,kit,0);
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

test('every obstacle can be cleared at maximum speed, including fire',()=>{
  for(const seed of [1,9,47,83,199]){
    const r=race(seed);
    let previous=null;
    for(let i=0;i<12000&&r.m<3000;i++){
      if(r.orbs.length&&r.orbs[0].lane===r.target)r.input(r.target===1?'left':'right');
      const row=r.rows.find(x=>!x.checked);
      const time=(row.m-r.m)/r.speed;
      if(row.action==='fire'&&row.armed&&time<1.1&&row!==previous){
        r.input(row.lane===1?'left':'right');previous=row;
      }else if(row.action!=='fire'&&row!==previous&&time<.48){
        while(r.target!==row.path)r.input(r.target>row.path?'left':'right');
        const type=row.types[row.path+1];
        if(type==='fence')r.input('jump');
        if(type==='arch')r.input('slide');
        previous=row;
      }
      r.step(1/45);
      r.shield=false;
      assert.equal(r.hearts,3,'unexpected hit at '+r.m+' m');
    }
    assert.ok(r.m>=3000);
    assert.ok(r.items.length<60 && r.rows.length<9);
  }
});

test('all hero powers work and cooldowns prevent repeated casts',()=>{
  const party=Array.from({length:6},(_,id)=>race(1,id));
  for(const hero of party){
    until(hero,17);
    hero.input('skill');hero.step(.05);const remaining=hero.recharge;
    hero.input('skill');assert.equal(hero.recharge,remaining);
  }
  const [knight,archer,mage,farmer,warrior,witch]=party;
  until(knight,47);assert.equal(knight.hearts,3);assert.equal(knight.kills,1);
  assert.ok(archer.kills>0&&archer.coins>10);
  assert.equal(archer.rows[1].types[1],'');
  assert.ok(mage.freezing&&mage.speed<10);
  until(mage,27);assert.equal(mage.kills,1);assert.equal(mage.hearts,3);
  assert.ok(farmer.barrel);until(farmer,46);assert.equal(farmer.hearts,3);assert.equal(farmer.kills,2);
  until(warrior,46);assert.equal(warrior.hearts,3);assert.ok(warrior.kills>=1);
  const before=witch.coins;until(witch,46);assert.equal(witch.hearts,3);assert.equal(witch.kills,0);assert.equal(witch.coins-before,3);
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
  const horn=race(1,5,{helm:2,armor:2});horn.input('skill');assert.equal(horn.recharge,8);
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
