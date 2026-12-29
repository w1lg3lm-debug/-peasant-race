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
