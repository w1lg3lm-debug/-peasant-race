"use strict";
const milestones=[1000,2000,5000,10000,100000,999999];
const ranks=['Новобранец','Бывалый','Ветеран','Уважаемый','Легенда','Божество'];
const rewards={
  metres:{
    label:'Дистанция',unit:'м',slot:'aura',gift:'След',
    names:[['Быстроногий','Быстроногая'],'Ветер полей','Гроза застав','Щит короны','Бич драконов','Дух семи дорог'],
    colors:['#fd9746','#6affcf','#8795ff','#fffca4','#f7398a','#fbfaff']
  },
  money:{
    label:'Монеты',unit:'мон.',slot:'metal',gift:'Отделка',
    names:[['Златорукий','Златорукая'],'Звонкая монета',['Друг купцов','Подруга купцов'],['Хозяин казны','Хозяйка казны'],'Сокровище двора','Золотое солнце'],
    colors:['#ffa6b9','#fd6932','#70bbff','#82ea50','#ff3184','#fffcce']
  }
};
auras.push(...rewards.metres.colors);trim.push(...rewards.money.colors);
const tier=n=>milestones.filter(target=>n>=target).length;
const fmt=n=>Math.floor(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,' ');
function epithet(track,i,id){
  const n=rewards[track].names[i];
  return Array.isArray(n)?n[[1,4,5].includes(id)?1:0]:n;
}
function migrate(saved){
  const prior=saved?.looks||[];
  const result={id:roles[saved?.id]?saved.id:3,best:saved?.best||0,audio:saved?.audio??true,
    music:saved?.music??true,metres:saved?.metres??saved?.best??0,money:saved?.money||0};
  result.looks=initialColors.map((cloth,id)=>({
    name:names[id][0],cloth,metal:0,aura:0,weapon:0,helm:0,armor:0,title:'',...prior[id]
  }));
  return result;
}
function titleOf(l,id){
  const [track,i]=l.title.split('-');
  return rewards[track]&&+i<tier(user[track])?epithet(track,+i,id):'';
}
function fullName(){return [look().name,titleOf(look(),user.id)].filter(Boolean).join(' ')}
function deposit(r,account){
  const before=[tier(account.metres),tier(account.money)];
  const distance=Math.floor(r.m);
  account.metres+=Math.max(0,distance-(r.paidM||0));
  account.money+=Math.max(0,r.coins-(r.paidGold||0));
  r.paidM=distance;r.paidGold=r.coins;
  account.best=Math.max(account.best,distance);
  const added=[];
  for(const [j,key] of ['metres','money'].entries()){
    for(let i=before[j];i<tier(account[key]);i++)added.push({key,i});
  }
  return added;
}
function checkpoint(){
  if(!game)return;
  const fresh=deposit(game,user);
  for(const {key,i} of fresh){
    const text=epithet(key,i,user.id);
    game.awards.push(text);
    game.banner='Новое прозвище · '+text;game.bannerTime=2.2;
    sfx('power');
  }
  if(fresh.length||game.time-game.lastSave>=4){game.lastSave=game.time;save()}
}
let trackKey='metres';
function rewardScreen(){
  const data=rewards[trackKey],n=user[trackKey],level=tier(n);
  const tabs=Object.entries(rewards).map(([k,item])=>'<button data-act="track" data-key="'+k+'" aria-pressed="'+(k===trackKey)+'"><i>'+svg(k==='money'?'coin':'cup')+'</i>'+item.label+'</button>').join('');
  const list=milestones.map((limit,i)=>{
    const open=n>=limit,code=trackKey+'-'+i,current=look().title===code;
    return '<button class="prize" data-act="title" data-key="'+code+'" aria-pressed="'+current+'" '+(open?'':'disabled')+'>'+
      '<span class="jewel" style="--jewel:'+data.colors[i]+'"></span>'+
      '<span class="prizeName"><small>'+ranks[i]+'</small>'+epithet(trackKey,i,user.id)+'</span>'+
      '<span class="limit">'+(current?'Снять':open?'Выбрать':fmt(limit))+'</span></button>';
  }).join('');
  const progress=level===6?100:n/milestones[level]*100;
  const text=level===6?'Все награды получены':'До звания «'+ranks[level]+'» ещё '+fmt(milestones[level]-n)+' '+data.unit;
  dialog('rewards','Награды','<div class="tabs">'+tabs+'</div><div class="amount">'+fmt(n)+' '+data.unit+'</div>'+
    '<div class="trackBar"><div style="width:'+progress+'%"></div></div><p>'+text+'</p>'+
    '<div class="prizes">'+list+'</div><p class="explain">'+(trackKey==='metres'?'Каждое звание открывает прозвище и магический след.':'Каждое звание открывает прозвище и цвет отделки.')+' Прогресс суммируется за все забеги.</p>',[['close','К героям']]);
}
function showTitle(){
  $('nickname').textContent=titleOf(look(),user.id)?fullName():'';
  $('nickname').hidden=!$('nickname').textContent;
  $('best').textContent=fmt(user.best)+' м';
  $('gift').classList.toggle('earned',tier(user.metres)+tier(user.money)>0);
}
