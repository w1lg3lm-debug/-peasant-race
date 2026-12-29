import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// Run the simulation without a renderer or a browser clock.
const code=readFileSync(new URL('../src/runner.js',import.meta.url),'utf8');
function race(seed=1){
  const math=Object.create(Math);
  math.random=()=>((seed=seed*16807%2147483647)/2147483647);
  const Race=runInNewContext(code+'\nmakeRunner=()=>[];Race;',{
    Math:math,TAU:Math.PI*2,state:'running',sfx(){},
    clamp:(x,a,b)=>Math.max(a,Math.min(x,b))
  });
  const r=new Race(0,{},0);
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
  assert.equal(Math.floor(r.m),102);
  const m=r.m;r.step(.07);assert.equal(r.m,m);
});

test('a single shield blocks one hit, with a cooldown for continuous fire',()=>{
  const r=race();
  r.coins=29;until(r,7);assert.ok(r.shield);
  r.hit();assert.equal(r.shield,false);assert.equal(r.hearts,3);
  r.hit();assert.equal(r.hearts,3);until(r,21);
  r.hit();assert.equal(r.hearts,2);
});

test('every obstacle can be cleared at maximum speed, including fire',()=>{
  for(const seed of [1,9,47,83,199]){
    const r=race(seed);
    let previous=null;
    for(let i=0;i<12000&&r.m<3000;i++){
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
