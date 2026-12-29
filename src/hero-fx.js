"use strict";

// Local coordinates under the hero use the rendered character height as one unit.
function heroFlare(x,y,size,tone){
  const rad=g.createRadialGradient(x,y,0,x,y,size);
  rad.addColorStop(0,'#fffae5e0');rad.addColorStop(.28,tone+'b0');rad.addColorStop(1,tone+'00');
  g.fillStyle=rad;g.fillRect(x-size,y-size,size*2,size*2);
}
function heroSpark(x,y,size,color){
  shape(g,color,x,y-size,x+size*.22,y-size*.19,x+size*.81,y,x+size*.22,y+size*.19,
    x,y+size,x-size*.22,y+size*.19,x-size*.81,y,x-size*.22,y-size*.19);
}
function drawFootwork(r,x,y,slide){
  const echo=r.ghost||r.charging;
  if(echo){
    g.save();
    for(let n=3;n>=1;n--){
      const off=n*.118;
      g.globalAlpha=(4-n)*.098;
      const xx=x+(r.follow-r.lane)*laneWidth*off*2+Math.sin(r.time*10-n*.5)*unit*.07;
      g.drawImage(r.frames[(Math.floor(r.phase*24/TAU)+24-n*2)%24],xx-unit*.47,y-unit*(.96-off),unit*.94,unit);
    }
    g.restore();
  }
  if(reduceMotion||r.z>.08)return;
  g.save();
  const amount=slide?24:12;
  for(let i=0;i<amount;i++){
    const f=(r.phase/TAU+i*.417)%1;
    const side=i%2?-1:1;
    const xx=x+side*unit*(.12+f*(.12+.09*Math.sin(i*17)))+(r.follow-r.lane)*laneWidth*f*.25;
    const yy=y+unit*(f*.32-.09*Math.sin(f*Math.PI));
    const s=unit*(1-f)*(slide?.048:.038);
    g.globalAlpha=(1-f)*(slide?.92:.57);
    box(g,xx,yy,s,Math.max(1,s*.84),slide?i%3?'#ffc547':'#fff4c4':i%3?'#e4b7a5':'#e9d8bd');
  }
  g.restore();
}
function heroArc(x,y,w,h,angle,spread,width,tone){
  g.save();g.translate(x,y);g.scale(w,h);
  for(const [color,thickness] of [[tone+'69',width*1.6],[tone,width],['#fffedd',width*.32]]){
    g.beginPath();
    for(let i=0;i<=24;i++){
      const a=angle-spread*i/24;
      g.lineTo(Math.cos(a),Math.sin(a));
    }
    for(let i=24;i>=0;i--){
      const a=angle-spread*i/24,r=1-thickness*Math.sqrt(1-i/24);
      g.lineTo(Math.cos(a)*r,Math.sin(a)*r);
    }
    g.closePath();g.fillStyle=color;g.fill();
  }
  g.restore();
}
function heroCircle(x,y,radius,ratio,angle,color,symbol){
  g.save();g.translate(x,y);g.scale(radius,radius*ratio);g.rotate(angle);
  g.lineWidth=.025;g.strokeStyle=color;
  for(const size of [1,.82]){
    g.beginPath();g.arc(0,0,size,0,TAU);g.stroke();
  }
  for(let i=0;i<16;i++){
    g.rotate(TAU/16);
    shape(g,i%2?color:'#fffde8',-.036,.91,0,.81,.036,.91,0,i%2?1:1.13);
  }
  if(symbol){
    g.lineWidth=.02;
    for(let k=0;k<2;k++){
      g.beginPath();g.moveTo(0,-.8);g.lineTo(.69,.4);g.lineTo(-.69,.4);
      g.closePath();g.stroke();g.rotate(Math.PI);
    }
  }
  g.restore();
}
function drawFlightArrow(x,y,height,angle,color){
  g.save();g.translate(x,y);g.rotate(angle);g.scale(height,height);
  shape(g,color+'50',-.09,-.18,.09,-.18,0,-1.7);
  shape(g,color,-.035,-.08,.035,-.08,0,-1.2);
  shape(g,'#ffffe0',-.014,-.04,.014,-.04,0,-.86);
  shape(g,'#21364a',-.13,-.27,0,0,.13,-.27,0,-.2);
  shape(g,'#fffebe',-.095,-.24,0,-.035,.095,-.24,0,-.18);
  for(const dir of [-1,1])shape(g,color,0,-.65,dir*.086,-.71,dir*.11,-.86,0,-.79);
  g.restore();
}
function heroStrike(r,fx,f,x,y){
  const winter=r.look.weapon===3;
  const color=winter?'#6cefff':skills[r.id].color;
  const melee=[0,3,4].includes(r.id)&&r.look.weapon!==1;
  const energy=Math.sin(Math.PI*f);
  const reach=1-(1-f)**4;
  if(melee||r.look.weapon===1){
    const dir=r.id===4?-1:1;
    const size=unit*(.48+reach*.4);
    g.save();g.translate(x,y);g.scale(dir,1);g.rotate(-.43);
    heroArc(0,0,size,size*.6,-.65-reach*2.35,-2.16,.19,color);
    if(r.look.weapon===2)heroArc(0,0,size*1.23,size*.75,-.38-reach*2.35,-1.9,.12,color);
    g.restore();
  }
  for(const lane of r.look.weapon===2?[-1,0,1]:[fx.lane]){
    const p=projection(fx.d*reach);
    const tx=midpoint+lane*laneWidth*p,ty=floorY(p)-unit*.48*p;
    const xx=x+unit*.21;
    const tail=clamp(1.25*(1-f),0,1);
    const bx=tx+(xx-tx)*tail,by=ty+(y-ty)*tail;
    if(r.id===1){
      drawFlightArrow(tx,ty,unit*.68,Math.atan2(tx-xx,y-ty)+Math.PI,color);
    }else if(r.id===3&&(r.look.weapon===0||winter)){
      // The peasant thrusts all three prongs through the same lane.
      for(const prong of [-1,0,1]){
        const offset=unit*.114*prong;
        const gx=tx+offset*p,gy=ty+Math.abs(prong)*unit*p*.12;
        const w=unit*energy*.026;
        shape(g,color+'b8',bx+offset,by,gx-w,gy,gx+w,gy);
        heroSpark(gx,gy,energy*unit*.112,'#ffffcd');
      }
    }else{
      const dash=unit*(r.id===2||r.id===5?.12:.07)*energy;
      shape(g,color+'a0',bx-dash,by,tx,ty,bx+dash,by);
      shape(g,'#fffef1',bx-dash*.28,by,tx,ty,bx+dash*.28,by);
      if(!melee){
        for(let i=0;i<8;i++){
          const k=i/8;
          box(g,tx+(bx-tx)*k+Math.sin(f*12+i)*dash*.68,ty+(by-ty)*k,dash*.3,dash*.3,'#fffde1');
        }
        heroFlare(tx,ty,unit*.33,color);
        if(r.id===2)heroCircle(tx,ty,unit*(.07+.19*energy),.87,-f*TAU,color,true);
        if(r.id===5)for(let k=0;k<3;k++){
          const a=k*TAU/3+f*7;
          heroArc(tx,ty,unit*.23,unit*.17,a,1.28,.21,color);
          heroSpark(tx+unit*.23*Math.cos(a),ty+unit*.17*Math.sin(a),unit*.076*energy,'#fff9c0');
        }
      }
    }
    heroSpark(tx,ty,unit*.19*energy,'#fffce9');
    if(winter)for(let k=0;k<6;k++){
      const a=k*TAU/6;
      heroSpark(tx+Math.cos(a)*unit*.18*reach,ty+Math.sin(a)*unit*.18*reach,unit*.06*energy,color);
    }
  }
}
function heroWings(t,x,y,size){
  const flap=Math.sin(t*13);
  g.save();g.translate(x,y);g.scale(size,size);
  for(const side of [-1,1]){
    g.save();g.scale(side,1);g.rotate(flap*.12);
    for(let j=6;j>=0;j--){
      const height=-.91+j*.205,width=1.08-j*.085;
      const root=.16+j*.016,base=-.11+j*.049;
      shape(g,'#cc5c24d7',root,base,width*.68,height*.31,width,height,width-.06,height+.2,width*.75,height*.86+.22,root,base+.14);
      shape(g,'#ffba3d',root,base,width*.65,height*.32,width,height,width-.09,height+.17,width*.7,height*.84+.18,root,base+.11);
      shape(g,'#ffffc8',root,base,width*.7,height*.48,width,height,width*.74,height*.81+.12);
    }
    g.restore();
  }
  g.restore();
  for(let i=0;i<28;i++){
    const f=(t*2.6+i*.117)%1,side=i%2?1:-1;
    const xx=x+side*size*(.32+.21*Math.sin(i*25)+.86*f);
    const yy=y+size*(.42*Math.cos(i*23)+.97*f);
    shape(g,'#ffca508c',xx,yy,xx+9*side,yy+22,xx-side*size*.24,yy-size*.39);
    heroSpark(xx,yy,size*(1-f)*.065,'#fff6b8');
  }
}
function heroVolley(t,life,r,x,y){
  const spread=r.skillRange||55;
  const shade='#86ff9b';
  for(let i=0;i<42;i++){
    const d=1.4+(i*11%42)/42*spread;
    const p=projection(d),tx=midpoint+laneWidth*((i%3)-1+Math.sin(i*3)*.26)*p,ty=floorY(p);
    const delay=(i%7)*.069;
    const f=clamp((life-delay)*2.65,0,1),height=H*(1-f*f)*.74;
    if(!f)continue;
    if(f<1)drawFlightArrow(tx+height*.39,ty-height,unit*(.26+.54*p),.375,shade);
    else{
      const impact=clamp((life-delay-.37)*6,0,1);
      const s=unit*p*(1-impact);
      if(s>0){
        heroSpark(tx,ty-s*.09,s*.45,shine);
        heroArc(tx,ty,s*.55,s*.13,t*12,TAU,.2,shade);
      }
    }
  }
  heroArc(x,y,unit*.63,unit*.6,life*TAU,4,.09,shade);
}
function heroBlizzard(t,x,y){
  heroCircle(x,y,unit*.8,.34,t*.78,'#87efff',true);
  for(let j=0;j<20;j++){
    const f=(t*.77+.138*j)%1,side=j%2?1:-1;
    const p=projection(15*(1-f)),size=p*unit;
    const xx=midpoint+side*laneWidth*p*(1.3+.12*Math.sin(j));
    const yy=floorY(p);
    const h=size*.76*Math.sin(Math.PI*f),d=size*.15;
    shape(g,'#397cd2',xx-d,yy,xx+side*d*.75,yy-h,xx+d,yy);
    shape(g,'#70fcff',xx-d,yy,xx+side*d*.75,yy-h,xx,yy-h*.18);
    shape(g,'#fff',xx-d*.46,yy-h*.43,xx+side*d*.75,yy-h,xx+.28*d,yy-h*.43);
    heroSpark(xx+side*d*.75,yy-h,h*.17,'#efffff');
  }
  for(let j=0;j<44;j++){
    const f=(t*.47+.382*j)%1;
    const xx=midpoint+(j%2?1:-1)*laneWidth*(.3+Math.sin(j*.8))+.09*unit*Math.cos(t*6+j);
    heroSpark(xx,horizon+f*H*.56,unit*(.014+.037*Math.sin(Math.PI*f)),'#d7ffff');
  }
}
function heroBarrel(r,t,x,y){
  const b=r.barrel;
  if(!b)return;
  const d=Math.max(0,b.m-r.m);
  const p=projection(d),xx=midpoint+laneWidth*b.lane*p,s=unit*p;
  const yy=floorY(p)-s*(.4+.05*Math.sin(24*t));
  for(let i=0;i<18;i++){
    const f=(t*2+i*.328)%1,side=i%2?-1:1;
    const trailP=projection(d*(1-f*.78));
    const dx=midpoint+laneWidth*b.lane*trailP+side*unit*trailP*(.32+.19*Math.sin(i*2.2));
    const dy=floorY(trailP)-unit*trailP*f*(.4+.24*Math.cos(i));
    const w=unit*trailP*(1-f)*.105;
    box(g,dx,dy,w,w,i%3?'#fee48d':'#ffaf33');
  }
  for(let i=0;i<2;i++)heroArc(xx,yy,s*.49,s*.48,Math.PI*i+t*11,2.4,.15,'#ffad38');
  heroSpark(xx+s*.35,yy-s*.3,s*.162,'#fff');
  const f=clamp(((r.skillDuration||2)-r.power)/.52,0,1);
  if(f<1)heroArc(x,y,unit*f,unit*.34*f,t*12,TAU,.22,'#fde76e');
}
function heroWhirl(t,x,y){
  // Three spinning axes trace overlapping curved contrails before returning.
  for(let i=0;i<3;i++){
    const a=7*t+TAU*i/3;
    const width=laneWidth*(1.04+Math.cos(t*4)*.11),height=unit*.37;
    const xx=x+width*Math.cos(a),yy=y+height*Math.sin(a);
    g.save();
    heroArc(x,y,width,height,a,1.71,.16,'#55ffe0');
    heroArc(x,y,width*.86,height*.86,a-.05,1.31,.062,'#9bfff1');
    heroFlare(xx,yy,unit*.27,'#58d8ae');
    g.translate(xx,yy);g.rotate(a*2.7);g.scale(unit/74,unit/74);
    g.translate(0,13);weaponArt(g,4,2);
    g.restore();
  }
}
function heroVeil(r,t,x,y){
  const shade='#ef93ff';
  heroCircle(x,y+unit*.41,unit*.58,.32,-t*1.6,shade,false);
  for(let j=0;j<3;j++){
    heroArc(x,y,unit*(.55+j*.064),unit*.65,t*4+j*TAU/3,1.45,.07,shade);
  }
  for(let j=0;j<17;j++){
    const a=j*2.4+t*3,f=(j*.385+t*.56)%1;
    const dx=x+unit*Math.cos(a)*(.52+.3*f),dy=y+unit*(.54-f*1.29);
    heroSpark(dx,dy,Math.sin(f*Math.PI)*unit*.069,j%2?'#f8a6ff':'#fffbd0');
  }
  for(const c of r.items){
    const d=c.m-r.m;
    if(c.done||d<0||d>8)continue;
    const p=projection(d),dx=midpoint+c.lane*laneWidth*p,dy=floorY(p)-unit*.34*p;
    for(let i=0;i<6;i++){
      const k=(i*.153+t*2)%1;
      const xx=dx+(x-dx)*k,yy=dy+(y-dy)*k-unit*.14*Math.sin(Math.PI*k);
      box(g,xx,yy,unit*.03,unit*.03,i%2?shade:shine);
    }
  }
}
function ultimateArt(r,x,y){
  const hue=skills[r.id].color;
  const duration=r.skillDuration||skills[r.id].duration;
  const t=r.time,life=clamp(1-r.power/duration,0,1);
  g.save();
  g.globalAlpha=clamp(Math.min(life*15,r.power*6),.16,1);
  if(!reduceMotion){
    const shade=g.createRadialGradient(x,y,unit*.52,x,y,Math.max(W,H)*.65);
    shade.addColorStop(.05,hue+'00');shade.addColorStop(1,hue+'69');
    g.fillStyle=shade;g.fillRect(0,0,W,H);
  }
  if(r.id===0)heroWings(t,x,y,unit*(.81+.08*Math.sin(6*t)));
  if(r.id===1)heroVolley(t,life,r,x,y);
  if(r.id===2)heroBlizzard(t,x,foot);
  if(r.id===3)heroBarrel(r,t,x,y);
  if(r.id===4)heroWhirl(t,x,y);
  if(r.id===5)heroVeil(r,t,x,y);
  g.restore();
}
