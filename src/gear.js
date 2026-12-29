"use strict";
// Equipment is layered over the six portraits, the back-facing runner and item icons.
const sun=['#5b2630','#c66222','#ffb627','#ffdf61','#fff8c0'];
const frost=['#282342','#4c5687','#96afd9','#d5edff','#ffffff'];
const scaleMail=['#1b142c','#392549','#643864','#a34a62','#f87b59'];
const gemColors=['#87f7ff','#fce557','#ff335d'];
function gem(c,x,y,size,color){
  const poly=(w,col)=>shape(c,col,x,y-w,x+w*.79,y,x,y+w,x-w*.79,y);
  poly(size+1.5,ink);poly(size+.6,sun[2]);poly(size-.5,color);
  shape(c,'#fff9',x-size*.6,y,x,y-size*.8,x,y+size*.5);
  box(c,x-1,y-size/2,1.4,1.4,'#fff');
}
function pauldron(c,x,y,s,key,side){
  const p=key===1?sun:scaleMail;
  c.save();c.translate(x,y);c.scale(s*side,s);
  if(key===2){
    shape(c,ink,0,-8,17,-20,14,-4,24,-10,19,6,9,10);
    shape(c,'#af5149',3,-7,15,-16,11,0,21,-6,16,5,8,7);
    shape(c,'#ffc272',3,-7,15,-16,8,-6,20,-6,12,0);
  }
  for(const yy of [6,0]){
    const path=(t,col)=>shape(c,col,-14+t,-2+yy,-6,-12+t+yy,6,-11+t+yy,14-t,-5+yy,18-t,5+yy,7,5+yy,2,10-t+yy,-11+t,6+yy);
    path(0,ink);path(1.7,p[1]);path(3,p[2]);
    shape(c,p[3],-8,yy,-5,-9+yy,4,-8+yy,11,yy,2,5+yy);
    shape(c,p[4],-5,-8+yy,3,-8+yy,5,-5+yy,-4,-4+yy);
    shape(c,p[4],-10,4+yy,2,7+yy,8,3+yy,2,9+yy);
  }
  gem(c,-5,2,4,gemColors[key]);c.restore();
}
function helm(c,key){
  const p=key===2?scaleMail:sun;
  for(const dir of [-1,1]){
    c.save();c.scale(dir,1);
    if(key===2){
      shape(c,ink,12,-2,28,-14,31,-29,36,-23,38,-8,31,2,18,8);
      shape(c,'#9b443d',15,-1,30,-12,32,-24,36,-11,32,-2,18,6);
      shape(c,'#f3a347',17,-1,30,-12,32,-24,34,-10,27,-2,18,3);
      shape(c,shine,22,-4,30,-12,32,-24,32,-11,28,-6);
      shape(c,ink,27,-10,35,-7,31,-6);
    }else{
      for(let j=0;j<3;j++){
        const pad=7*j;
        shape(c,ink,11,-4+pad*.46,36,-26+pad,33,-11+pad,24,1+pad*.42,16,8);
        shape(c,frost[2],14,-4+pad*.46,34,-22+pad,30,-9+pad,22,1+pad*.42,17,5);
        shape(c,frost[4],14,-4+pad*.46,34,-22+pad,30,-13+pad);
      }
    }
    shape(c,ink,-1,-10,13,-5,22,-11,20,4,1,7,-1,6);
    shape(c,p[2],0,-8,13,-3,20,-8,18,3,0,5);
    shape(c,p[4],0,-8,13,-3,20,-8,16,-2,0,-5);
    shape(c,p[1],0,-3,15,0,18,2,0,4);
    c.restore();
  }
  gem(c,0,-1,6,key===1?'#48bcff':'#ff2a3e');
}
function cuirass(c,key){
  const p=key===1?sun:scaleMail;
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    shape(c,ink,-1,-5,14,-10,19,-6,14,9,0,14,-1,12);
    for(let i=2;i>=0;i--){
      const y=i*5-4;
      shape(c,p[1],0,y+3,15-i,y-4,14-i,y+2,0,y+7);
      shape(c,p[3],0,y+3,14-i,y-3,13-i,y,0,y+5);
      shape(c,p[4],0,y+3,9,y-1,5,y+2);
    }
    c.restore();
  }
  gem(c,0,0,5,key===1?'#4ed2fe':'#fa2454');
}
function weaponArt(c,id,key){
  const p=key===0?frost:key===1?sun:scaleMail;
  const bright=key===1?'#55ecff':key===2?'#ff3e68':skills[id].color;
  // The grip sits at (0,0), the weapon points up.
  box(c,-2,-23,5,31,ink);box(c,-1,-19,3,26,'#924637');box(c,-1,-16,1,21,'#efaa56');
  box(c,-2,5,5,2,sun[3]);
  if(id===1){
    for(const dir of [-1,1]){
      c.save();c.scale(1,dir);
      shape(c,ink,-2,0,3,-14,1,-27,-3,-34,6,-30,10,-16,6,-1);
      shape(c,p[2],0,-1,5,-13,4,-28,1,-30,7,-27,8,-16,5,0);
      shape(c,shine,4,-8,7,-16,4,-27,8,-22,7,-13);
      shape(c,'#ffecb4',-2,-30,-7,0,-6,0);
      if(key===1)shape(c,sun[3],-8,-10,10,-10,12,-7,-9,-8);
      if(key===2)shape(c,'#ff4669',3,-18,14,-25,8,-12);
      c.restore();
    }
    gem(c,3,-6,3,bright);
  }else if(id===2||id===5){
    if(key===2){
      shape(c,ink,-13,-31,-5,-25,-6,-15,0,-13,6,-15,6,-26,13,-31,10,-10,0,-6,-10,-10);
      shape(c,sun[3],-11,-27,-8,-24,-8,-13,0,-11,8,-13,8,-24,11,-27,9,-11,0,-8,-9,-11);
    }
    gem(c,0,-21,key===2?7:10,bright);
    gem(c,0,-9,3,p[3]);
  }else if(id===3&&key===0){
    for(const x of [-7,0,7]){box(c,x-2,-30,4,15,ink);box(c,x-1,-29,2,14,frost[3])}
    box(c,-8,-17,16,5,ink);box(c,-7,-16,14,2,frost[2]);
  }else if(key===1){
    tile(c,-14,-30,29,17,3,ink);tile(c,-13,-28,27,13,2,frost[1]);
    for(const x of [-12,7]){
      box(c,x,-29,6,15,p[2]);box(c,x,-29,3,11,p[4]);box(c,x,-15,6,2,p[1]);
    }
    box(c,-6,-28,13,2,frost[3]);gem(c,0,-22,5,bright);
  }else if(id===3&&key===2){
    shape(c,ink,-6,-24,7,-32,23,-25,29,-9,18,-19,9,-20,0,-13);
    shape(c,frost[2],-4,-23,8,-30,22,-23,26,-14,17,-21,8,-22,0,-16);
    shape(c,shine,-2,-23,8,-30,22,-23,26,-14,19,-23,8,-27);
    gem(c,0,-21,4,bright);
  }else if(key===2||id===4){
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      if(side===1||key===2){
        shape(c,ink,-1,-27,7,-27,14,-32,18,-23,15,-9,7,-15,-1,-17);
        shape(c,frost[3],1,-25,9,-25,13,-29,16,-22,14,-12,8,-17,1,-19);
        shape(c,p[1],1,-25,10,-24,12,-26,13,-16,1,-20);
        shape(c,shine,12,-28,15,-23,14,-17);
      }
      c.restore();
    }
    gem(c,0,-22,4,bright);
  }else{
    shape(c,ink,-5,-7,-5,-26,0,-34,5,-26,5,-7);
    shape(c,frost[2],-3,-8,-3,-26,0,-31,3,-26,3,-8);
    shape(c,frost[4],0,-31,3,-26,3,-8,0,-9);
    box(c,-9,-10,18,5,ink);box(c,-8,-9,16,3,sun[3]);gem(c,0,-8,3,bright);
  }
}
function frontGear(c,id,l){
  if(l.weapon){
    // Cut out only the original weapon, retaining each portrait's grip and hand.
    const areas=[
      [100,109,116,88,144,82,144,144,111,144],
      [104,18,144,18,144,137,111,137,104,121,96,129,96,118,104,104,104,94,116,91,117,78,104,74],
      [111,0,144,0,144,72,116,72,116,55,110,46],
      [110,3,144,3,144,63,105,63,105,44,100,39],
      [109,0,144,0,144,65,112,64,114,42,109,36],
      [111,0,144,0,144,60,114,64,114,51,109,33]
    ];
    c.save();c.globalCompositeOperation='destination-out';shape(c,'black',...areas[id]);c.restore();
    const [x,y,a,s]=[[104,94,2.38,1.18],[111,83,.09,1.45],[118,74,.07,1.54],[110,66,.21,1.26],[116,68,.13,1.24],[118,68,.08,1.46]][id];
    c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);
    if(id===3&&l.weapon===2){
      c.rotate(.23);c.scale(-.65,1.38);
    }
    if(id===1){
      // A full bow curve above and below the hand.
      c.beginPath();c.rect(-32,-40,64,36);c.rect(-32,5,64,35);c.clip();
      weaponArt(c,id,l.weapon);
    }else{
    c.beginPath();c.rect(-40,-39,80,id===0?38:37);c.clip();
    box(c,-2,-18,5,18,ink);box(c,-1,-18,3,18,'#b67a40');weaponArt(c,id,l.weapon);
    }
    c.restore();
  }
  if(l.armor){
    const [x,y,xs,ys,xe,ye]=[[82,69,51,58,98,61],[76,68,54,61,92,60],[82,71,57,65,96,66],[77,74,53,64,92,67],[87,68,61,57,103,60],[86,69,64,62,99,63]][id];
    c.save();c.translate(x,y);c.scale(.98,.89);cuirass(c,l.armor);c.restore();
    pauldron(c,xe,ye,.71,l.armor,1);pauldron(c,xs,ys,.96,l.armor,-1);
  }
  if(l.helm){
    const [x,y,k]=[[77,31,.94],[76,27,.88],[79,31,.98],[74,25,.81],[82,25,.82],[81,25,.85]][id];
    c.save();c.translate(x,y);c.scale(k,k);helm(c,l.helm);c.restore();
  }
}
function extraHead(c,id,l,wave){
  const hair=id===4?['#6c2d22','#da7927','#ffbb30','#fff48d']:['#251020','#4d2222','#7e4131','#bd7352'];
  tile(c,-15,6,30,26,6,ink);tile(c,-13,8,26,23,5,hair[1]);
  for(let j=-11;j<=11;j+=4){
    const y=10+Math.abs(j)*.34;
    box(c,j,y,3,12,hair[2]);box(c,j,y,3,2,hair[3]);
  }
  if(id===3){
    tile(c,-14,4,28,15,3,ink);tile(c,-12,6,24,12,3,'#ec9b36');
    box(c,-11,8,20,3,'#ffc75e');box(c,-13,13,26,4,'#9a4825');
    tile(c,-23,16,46,6,2,ink);box(c,-21,17,42,3,'#ffcc6a');
    for(let i=-21;i<=21;i+=5)box(c,i,19,2,2+(i%3)**2,'#bc6828');
    box(c,-8,6,5,5,'#693327');box(c,3,7,4,2,shine);
  }else{
    if(id===5){
      tile(c,-7,1,16,13,4,ink);tile(c,-5,2,12,10,3,hair[2]);box(c,-6,10,13,2,sun[2]);
    }
    for(const s of [-1,1])for(let i=0;i<5;i++){
      const x=s*(id===4?10:12)+Math.sin(i+wave*2)*2+i*.6*wave,y=15+i*4;
      tile(c,x-5,y,9,8,2,ink);tile(c,x-4,y,7,7,2,hair[2]);box(c,x-3,y+1,4,2,hair[3]);
    }
    box(c,-13,12,26,2,id===4?frost[3]:sun[2]);
  }
}
function runnerGear(c,id,l,wave){
  if(l.armor)for(const side of [-1,1])pauldron(c,side*14,31,.49,l.armor,side);
  if(l.helm){
    c.save();c.translate(0,17);c.scale(.61,.55);helm(c,l.helm);c.restore();
  }
  if(id===2&&!l.weapon)return;
  c.save();c.translate(19,42+wave*3);c.rotate(.19+wave*.12);c.scale(.62,.67);
  weaponArt(c,id,l.weapon);c.restore();
}
function itemIcon(el,type,key,id){
  const c=el.getContext('2d');const n=el.width;
  c.save();c.clearRect(0,0,n,n);c.scale(n/56,n/56);c.translate(28,28);
  if(type==='helm'&&!key&&id!==0){
    c.scale(1.02,1.02);c.translate(0,-16);
    if(id>=3)extraHead(c,id,{},0);
    else if(id===2){
      shape(c,ink,-22,27,-10,5,13,-4,20,6,6,4,20,27);
      shape(c,'#4365f1',-17,25,-8,6,13,-2,18,4,5,2,16,25);
      box(c,-21,23,42,6,sun[3]);box(c,-15,17,29,5,sun[2]);
    }else{
      tile(c,-16,3,32,29,6,'#166a41');tile(c,-11,11,22,18,4,ink);tile(c,-10,5,19,7,3,'#40b14b');
      box(c,-6,19,3,2,shine);box(c,3,19,3,2,shine);
    }
  }else if(type==='helm'){
    tile(c,-15,-14,30,32,7,ink);tile(c,-13,-12,26,27,6,frost[2]);
    box(c,-12,0,24,6,ink);box(c,-3,0,6,16,ink);box(c,-9,-10,10,4,shine);
    if(key){c.translate(0,-2);c.scale(.73,.73);helm(c,key)}
    else{box(c,-3,-21,6,8,sun[3]);box(c,-14,-22,18,5,'#f44642')}
  }else if(type==='armor'){
    tile(c,-15,-14,30,35,3,ink);box(c,-12,-12,24,30,(key===2?scaleMail:key===1?sun:frost)[1]);
    if(key){
      c.scale(.83,.83);cuirass(c,key);for(const d of [-1,1])pauldron(c,d*15,-11,.68,key,d);
    }else{
      for(const d of [-1,1])tile(c,17*d-7,-14,14,13,3,frost[3]);
      box(c,-11,8,22,4,sun[2]);gem(c,0,-1,7,'#ff4a26');
    }
  }else if(type==='weapon'){
    if(id!==1){c.rotate(.65);c.translate(0,11);c.scale(1.07,1.07)}
    else c.scale(.8,.75);
    weaponArt(c,id,key);
  }else if(type==='skill'){
    if(id===3)drawBarrel(c,0);
    else if(id===0){shape(c,'#ffac34',-20,-18,1,-22,20,-18,16,9,0,23,-17,9);gem(c,0,-3,12,'#ff473b')}
    else if(id===4){for(const side of [-1,1]){c.save();c.rotate(side*.74);c.translate(0,13);c.scale(.75,.85);weaponArt(c,4,0);c.restore()}}
    else if(id===1){for(const x of [-12,0,12]){box(c,x-2,-13,4,34,'#80fea9');shape(c,shine,x,-23,x+7,-7,x,-11,x-7,-7)}}
    else if(id===2){for(let i=0;i<6;i++){box(c,-2,-21,4,21,'#99eaff');box(c,-6,-16,12,3,'#fff');c.rotate(Math.PI/3)}}
    else{tile(c,-16,-19,32,38,7,'#9d54ec');tile(c,-12,-15,24,31,5,ink);gem(c,0,0,11,'#ff8bfc')}
  }
  c.restore();
}
