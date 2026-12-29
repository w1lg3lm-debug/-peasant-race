import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const {migrate, deposit,tier,epithet}=runInNewContext(
  readFileSync(new URL('../src/rewards.js',import.meta.url),'utf8')+'\n;({migrate,deposit,tier,epithet})',
  {names:Array(6).fill(['default']),roles:Array(6).fill('hero'),initialColors:[0,2,4,1,3,5],trim:[],auras:[]}
);
test('migrate an old save without dropping names, colors, sound or best distance',()=>{
  const profile=migrate({id:1,best:2801,audio:false,looks:[{},{cloth:4,name:'Ева'},{}]});
  assert.equal(profile.metres,2801);assert.equal(profile.money,0);
  assert.equal(profile.looks.length,6);assert.equal(profile.looks[1].name,'Ева');
  assert.equal(profile.id,1);assert.equal(profile.looks[1].cloth,4);assert.equal(profile.audio,false);
  assert.equal(migrate(profile).metres,2801);
});
test('all six milestones unlock independently and checkpoints never double count',()=>{
  const account=migrate();
  for(const [i,n] of [1000,2000,5000,10000,100000,999999].entries()){
    const run={m:n-account.metres-.3,coins:0};
    assert.equal(deposit(run,account).length,0);
    run.m+=1;
    const gift=deposit(run,account);assert.equal(gift.length,1);assert.equal(gift[0].key,'metres');
    assert.equal(tier(account.money),i);assert.equal(tier(account.metres),i+1);
    run.coins=n-account.money;
    assert.equal(deposit(run,account)[0].key,'money');
    assert.equal(deposit(run,account).length,0);
    assert.equal(account.metres,n);assert.equal(account.money,n);
  }
  assert.equal(epithet('money',0,1),'Златорукая');assert.equal(epithet('metres',0,3),'Быстроногий');
});
test('separate personal bests, persistent outfits and shared milestones',()=>{
  const account=migrate({best:878,looks:[{helm:2}]});
  assert.deepEqual([...account.bests],[0,878,0]);
  assert.equal(account.festive,true);assert.equal(account.difficulty,1);
  assert.equal(account.looks[0].crest,0);assert.equal(account.looks[0].helm,2);
  account.festive=false;account.difficulty=2;account.looks[0].crest=3;
  const r={difficulty:2,m:122,coins:40};
  assert.equal(deposit(r,account).length,1);
  deposit(r,account);deposit({difficulty:0,m:999,coins:5},account);
  const restored=migrate(account);
  assert.deepEqual([...restored.bests],[999,878,122]);
  assert.equal(restored.best,999);assert.equal(restored.money,45);
  assert.equal(restored.metres,1999);assert.equal(restored.festive,false);
  assert.equal(restored.difficulty,2);assert.equal(restored.looks[0].crest,3);
});
test('the holiday title unlocks once across multiple runs and survives a reload',()=>{
  let account=migrate(),r={m:7,coins:5,presents:5};
  assert.equal(deposit(r,account).length,0);
  assert.equal(deposit(r,account).length,0);
  account=migrate(account);assert.equal(account.presents,5);
  r={m:9,coins:8,presents:7};
  assert.equal(deposit(r,account)[0].key,'winter');
  assert.equal(deposit(r,account).length,0);
  account.looks[0].title='winter';account.festive=false;
  assert.equal(migrate(account).looks[0].title,'winter');
  assert.equal(migrate(account).presents,12);
});
