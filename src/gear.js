"use strict";
// Equipment is layered over the six portraits, the back-facing runner and item icons.
const sun=['#5b2630','#c66222','#ffb627','#ffdf61','#fff8c0'];
const frost=['#282342','#4c5687','#96afd9','#d5edff','#ffffff'];
const scaleMail=['#1b142c','#392549','#643864','#a34a62','#f87b59'];
const gemColors=['#87f7ff','#fce557','#ff335d','#eaffff'];
function gem(c,x,y,size,color){
  const poly=(w,col)=>shape(c,col,x,y-w,x+w*.79,y,x,y+w,x-w*.79,y);
  poly(size+1.5,ink);poly(size+.6,sun[2]);poly(size-.5,color);
  shape(c,'#fff9',x-size*.6,y,x,y-size*.8,x,y+size*.5);
  box(c,x-1,y-size/2,1.4,1.4,'#fff');
}
function pauldron(c,x,y,s,key,side){
  const p=key===3?iceMetal:key===1?sun:scaleMail;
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
  if(key===3){
    for(let i=0;i<5;i++){
      const x=-9+5*i,y=-10+Math.abs(i-2)*2;
      tile(c,x,y,7,6,2,frost[2]);tile(c,x,y,6,4,1,'#fff');
      shape(c,i%2?iceMetal[3]:iceMetal[4],x,9,x+5,9,x+2,14+(i%3)*2);
    }
  }
  gem(c,-5,2,4,gemColors[key]);c.restore();
}
function helm(c,key,wave=0){
  if(key===3)return furCap(c,wave);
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
  const p=key===3?iceMetal:key===1?sun:scaleMail;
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
  gem(c,0,0,5,key===3?'#abffff':key===1?'#4ed2fe':'#fa2454');
}
function weaponArt(c,id,key){
  if(key===3)return iceWeapon(c,[0,1,2,3,4,5,0,4,5,2,3,5,0][id]);
  if(id>=6&&key===0&&id!==12)return classWeapon(c,id);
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
  }else if([2,5,9,11].includes(id)){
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
  if(l.helm===3&&id>=6){
    c.save();c.globalCompositeOperation='destination-out';
    if(id===8||id===12)shape(c,'black',0,0,100,0,94,18,53,20,37,35,0,38);
    if(id===9||id===11||id===6)shape(c,'black',40,0,105,0,99,20,49,20);
    c.restore();
  }
  if(l.helm===3){
    // Replace the plume, pointed hood and straw brim underneath the fur cap.
    c.save();c.globalCompositeOperation='destination-out';
    if(id===0)shape(c,'black',0,0,101,0,99,23,54,30,49,47,37,52,0,52);
    if(id===2)shape(c,'black',0,0,99,0,102,24,44,31,34,41,0,41);
    if(id===3)shape(c,'black',27,0,101,0,97,22,44,26,34,43,22,39);
    c.restore();
  }
  if(l.weapon){
    // Cut out only the original weapon, retaining each portrait's grip and hand.
    const areas=[
      [100,109,116,88,144,82,144,144,111,144],
      [104,18,144,18,144,137,111,137,104,121,96,129,96,118,104,104,104,94,116,91,117,78,104,74],
      [111,0,144,0,144,72,116,72,116,55,110,46],
      [110,3,144,3,144,63,105,63,105,44,100,39],
      [109,0,144,0,144,65,112,64,114,42,109,36],
      [111,0,144,0,144,60,114,64,114,51,109,33],
      [103,0,144,0,144,63,109,63,106,56,99,54,99,45,103,41],
      [104,0,144,0,144,63,115,63,114,36,103,30],
      [101,0,144,0,144,69,106,69,100,64,100,40,107,34],
      [105,0,144,0,144,62,113,62,107,47,105,36],
      [101,0,144,0,144,61,106,61,104,50],
      [97,0,144,0,144,62,110,62,110,54,99,46,99,28],
      [97,0,144,0,144,63,101,63,98,57,99,46,105,45]
    ];
    c.save();c.globalCompositeOperation='destination-out';shape(c,'black',...areas[id]);c.restore();
    const [x,y,a,s]=[[104,94,2.38,1.18],[111,83,.09,1.45],[118,74,.07,1.54],[110,66,.21,1.26],[116,68,.13,1.24],[118,68,.08,1.46],
      [112,67,0,1.32],[119,67,0,1.42],[116,73,0,1.4],[118,67,.03,1.42],
      [109,67,0,1.42],[114,66,0,1.47],[115,68,0,1.42]][id];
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
    const [x,y,xs,ys,xe,ye]=[[82,69,51,58,98,61],[76,68,54,61,92,60],[82,71,57,65,96,66],[77,74,53,64,92,67],[87,68,61,57,103,60],[86,69,64,62,99,63],
      [84,67,62,59,96,59],[87,65,64,57,101,58],[80,69,55,61,94,59],
      [89,63,66,57,102,57],[73,61,49,56,89,55],[79,65,53,57,95,57],[83,79,47,56,96,59]][id];
    c.save();c.translate(x,y);c.scale(.98,.89);cuirass(c,l.armor);c.restore();
    pauldron(c,xe,ye,.71,l.armor,1);pauldron(c,xs,ys,.96,l.armor,-1);
  }
  if(l.crest!=null){
    const [cx,cy]=[[82,69],[76,68],[82,71],[77,74],[87,68],[86,69],[84,67],[87,65],[80,69],[89,63],[73,61],[79,65],[35,87]][id];
    const tone=trim[l.metal]||sun[2];
    c.save();c.translate(cx,cy);c.scale(.81,.81);
    shape(c,ink,-10,-9,10,-9,10,5,0,12,-10,5);
    shape(c,tone,-9,-8,9,-8,9,4,0,10,-9,4);
    shape(c,'#301238',-7,-6,7,-6,7,3,0,8,-7,3);
    stampCrest(c,l.crest,0,0,11,tone);c.restore();
  }
  if(l.helm){
    const [x,y,k]=[[77,31,.94],[76,27,.88],[79,31,.98],[74,25,.81],[82,25,.82],[81,25,.85],[72,24,.9],[80,22,.86],[76,22,.82],
      [79,23,.87],[70,20,.78],[70,22,.92],[68,23,.89]][id];
    c.save();c.translate(x,y);c.scale(k,l.helm===3?Math.min(k,(y-1)/26):k);helm(c,l.helm);c.restore();
  }
}
function extraHead(c,id,l,wave){
  if(id>=6)return partyHead(c,id,l,wave);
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
function runnerGear(c,id,l,wave,cast=0){
  if(l.armor)for(const side of [-1,1])pauldron(c,side*14,31,.49,l.armor,side);
  if(l.helm){
    c.save();c.translate(0,17);c.scale(.61,.55);helm(c,l.helm,wave);c.restore();
  }
  c.save();
  c.translate(18+Math.round(wave*1.7)-cast*5,42+wave*4-cast*11);
  const tilt=[-.95,.12,-.45,-.58,-1.06,-.32,-1.24,-.9,-.51,-.42,-1.12,-.35,-1.03][id];
  c.rotate(.14+wave*.13+cast*tilt);c.scale(.56,.71+cast*.13);
  weaponArt(c,id,l.weapon);c.restore();
}
function itemIcon(el,type,key,id){
  const c=el.getContext('2d');const n=el.width;
  c.save();c.clearRect(0,0,n,n);c.scale(n/56,n/56);c.translate(28,28);
  if(type==='crest'){
    shape(c,ink,-21,-23,21,-23,20,10,0,25,-20,10);
    shape(c,sun[3],-19,-21,19,-21,18,8,0,22,-18,8);
    shape(c,'#a4213b',-16,-18,16,-18,15,6,0,18,-15,6);
    stampCrest(c,key,0,-2,25,'#ffdf67');
  }else if(type==='helm'&&!key&&id!==0){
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
    if(id>=6){
      if(id===12){c.translate(-22,-22);c.scale(1.84,1.84);pathShield(c)}
      else{c.rotate(.42);c.translate(0,12);weaponArt(c,id,0)}
    }else if(id===3)drawBarrel(c,0);
    else if(id===0){shape(c,'#ffac34',-20,-18,1,-22,20,-18,16,9,0,23,-17,9);gem(c,0,-3,12,'#ff473b')}
    else if(id===4){for(const side of [-1,1]){c.save();c.rotate(side*.74);c.translate(0,13);c.scale(.75,.85);weaponArt(c,4,0);c.restore()}}
    else if(id===1){for(const x of [-12,0,12]){box(c,x-2,-13,4,34,'#80fea9');shape(c,shine,x,-23,x+7,-7,x,-11,x-7,-7)}}
    else if(id===2){for(let i=0;i<6;i++){box(c,-2,-21,4,21,'#99eaff');box(c,-6,-16,12,3,'#fff');c.rotate(Math.PI/3)}}
    else{tile(c,-16,-19,32,38,7,'#9d54ec');tile(c,-12,-15,24,31,5,ink);gem(c,0,0,11,'#ff8bfc')}
  }
  c.restore();
}

// A small, reusable heraldic pattern appears on the portrait and back of the cloak.
const heraldry=[
  ['....#....','....#....','...###...','..#####..','#########','..#####..','...###...','....#....','....#....'],
  ['.........','.###.###.','#########','#########','#########','.#######.','..#####..','...###...','....#....'],
  ['....#....','#..###..#','##..#..##','###.#.###','#########','.#######.','.#######.','.........','.#######.'],
  ['..#.#.#..','...###...','#...#...#','.#..#..#.','#########','.#..#..#.','#...#...#','...###...','..#.#.#..']
];
function stampCrest(c,index,x,y,sz,tone){
  const pattern=heraldry[index]||heraldry[0];
  c.save();c.translate(x,y);c.scale(sz/9,sz/9);
  for(let i=0;i<9;i++)for(let j=0;j<9;j++)if(pattern[i][j]==='#'){
    c.fillStyle=i<3?'#fffbdc':tone;c.fillRect(j-4.5,i-4.5,1.08,1.08);
  }
  c.restore();
}
const iceMetal=['#112244','#25456f','#2282b1','#6fe6f5','#edffff'];
function furCap(c,wave){
  const d=wave*2;
  shape(c,ink,-29,0,-25,-14,-13,-23,-2,-26,13,-24,23,-14,27,-3,25,4,-28,4);
  shape(c,'#801632',-27,-2,-21,-15,-6,-24,12,-22,21,-13,25,-2,19,1);
  shape(c,'#cc1f37',-25,-3,-19,-17,-8,-24,7,-22,14,-16,19,-6);
  shape(c,'#ff5250',-21,-9,-18,-17,-7,-22,6,-21,-7,-17,-6,-13);
  shape(c,ink,-16,-23,-27,-20,-34+d,-9,-38+d,-2,-27+d,-3,-16,-15,-5,-19);
  shape(c,'#f5313a',-12,-22,-25,-18,-33+d,-5,-24,-11,-13,-17);
  for(const [x,y,w] of [[-33+d,-3,6],[-29,-4,4],[-30+d,1,4]]){
    tile(c,x-w-1,y-w-1,2*w+2,2*w+2,3,ink);
    tile(c,x-w+1,y-w+1,2*w-2,2*w-2,2,'#dbe6f8');
    box(c,x-w+2,y-w+2,w,3,'#fff');
  }
  tile(c,-28,-8,56,13,3,ink);
  for(let i=0;i<7;i++){
    const x=-26+i*7,y=-7+Math.sin(i*1.6);
    tile(c,x,y,10,10,2,'#96afd6');tile(c,x,y,9,8,2,'#edfaff');
    box(c,x+2,y,4,3,'white');
  }
  shape(c,'#12494b',10,-4,3,-12,9,-11,11,-14,15,-8,22,-11,19,-4);
  shape(c,'#52d670',9,-7,7,-10,11,-10,13,-6,19,-9,17,-6);
  tile(c,11,-7,7,7,1,'#a71838');box(c,12,-7,3,3,'#ff6656');
}
function iceWeapon(c,id){
  const blade=(x,y,w,h,angle=0)=>{
    c.save();c.translate(x,y);c.rotate(angle);
    shape(c,ink,-w-1,1,-w-1,-h*.67,0,-h-2,w+1,-h*.67,w+1,1);
    shape(c,'#2fb3e7',-w,0,-w,-h*.6,0,-h,w,-h*.6,w,0);
    shape(c,'#b3fcff',-w,0,-w,-h*.6,0,-h,0,-h*.18);
    shape(c,'white',-w,-h*.42,-w,-h*.6,0,-h);
    c.restore();
  };
  box(c,-2,-15,5,21,ink);box(c,-1,-15,3,21,iceMetal[2]);box(c,0,-12,1,18,'#aeffff');
  if(id===0){
    blade(0,-11,5,24);
    for(const dir of [-1,1])blade(dir*4,-9,2,7,dir*.87);
  }else if(id===1){
    for(const dir of [-1,1]){
      c.save();c.scale(1,dir);
      shape(c,ink,-3,-3,2,-20,-4,-34,5,-29,10,-16,6,-2);
      shape(c,iceMetal[2],-1,-4,4,-19,0,-30,4,-27,8,-17,4,-5);
      shape(c,iceMetal[4],2,-5,6,-16,2,-29,7,-23,7,-15);
      shape(c,iceMetal[4],-3,-31,-8,0,-7,0);
      blade(5,-14,2,8,.95);
      c.restore();
    }
  }else if(id===2){
    for(const dir of [-1,1])blade(2*dir,-14,2.4,11,.42*dir);
    blade(0,-14,4,19);
  }else if(id===3){
    for(const j of [-1,0,1])blade(6*j,-15,2,j?13:18,.08*j);
    box(c,-9,-15,18,4,ink);box(c,-8,-15,16,2,iceMetal[3]);
  }else if(id===4){
    for(const dir of [-1,1]){
      c.save();c.scale(dir,1);
      shape(c,ink,0,-24,9,-33,17,-28,13,-22,18,-16,8,-12,0,-17);
      shape(c,iceMetal[2],0,-23,10,-31,15,-27,11,-21,15,-17,9,-15,0,-19);
      shape(c,iceMetal[4],2,-23,10,-31,15,-27,10,-28,9,-24);
      shape(c,iceMetal[3],7,-21,13,-17,10,-15,0,-19);
      c.restore();
    }
  }else{
    c.save();c.translate(0,-23);
    for(let i=0;i<6;i++){
      blade(0,-1,1.5,10);
      shape(c,iceMetal[4],-5,-8,0,-5,5,-8,0,-2);c.rotate(TAU/6);
    }
    c.restore();
  }
  gem(c,0,id===4?-21:id===5?-23:-10,4,'#28bfff');
}

// Class silhouettes remain recognizable while sprinting on a small screen.
function partyHead(c,id,l,wave){
  const dye=colors[l.cloth??initialColors[id]],dark=shade(dye,.46),light=shade(dye,1.34);
  const hair=['#cdc7de','#ffedc8','#5f3029','#e75e1d','#db8757','#dbccfd','#7893b7'][id-6];
  const lean=Math.round(2*wave);
  tile(c,-16,6,32,25,6,ink);tile(c,-14,8,28,21,5,shade(hair,.63));
  tile(c,-12,8,23,14,4,hair);box(c,-8,10,12,3,shade(hair,1.45));
  if(id===6){
    shape(c,ink,-17,27,-15,11,-4,2,12,8,17,26,4,33);
    shape(c,dark,-15,26,-13,12,-4,4,10,9,15,25,4,31);
    shape(c,dye,-12,19,-9,11,-3,6,8,10,5,12,-6,12);
    box(c,-10,24,17,2,light);
  }
  if(id===7||id===9||id===11){
    for(let i=0;i<6;i++)for(const side of [-1,1]){
      const x=side*(11+Math.cos(i)*2)+i*wave*.65;
      const y=13+i*(id===11?2:4);
      tile(c,x-4,y,9,8,2,ink);tile(c,x-3,y+1,7,6,1,hair);
      box(c,x-2,y+2,4,2,shade(hair,1.45));
    }
    box(c,-13,14,26,3,sun[2]);gem(c,0,15,3,id===9?'#79f979':'#ffe77c');
    if(!l.helm&&id!==7)for(const d of [-1,1]){
      c.save();c.scale(d,1);
      const horn=id===9?'#e7a14c':'#9772af';
      shape(c,ink,4,10,13,6,15,0,21,4,19,12,8,17);
      shape(c,horn,6,11,15,7,16,3,19,5,17,11,8,15);
      if(id===9)shape(c,horn,12,11,9,2,15,8,23,5,18,12);
      c.restore();
    }
  }
  if(id===8&&!l.helm){
    tile(c,-18,4,33,14,4,ink);tile(c,-16,6,29,10,3,dye);
    box(c,-13,7,17,3,light);box(c,-13,15,27,2,sun[2]);
    shape(c,ink,7,15,-9,0,-22,4,-28,14+lean,-13,8);
    shape(c,sun[3],6,13,-10,2,-21,6,-25,11+lean,-13,6);
  }
  if(id===10){
    box(c,-14,14,28,5,ink);box(c,-14,15,28,3,'#ec2f35');
    for(const dy of [0,6])shape(c,'#d3213d',-9,15,-18,18+dy,-29,15+dy+lean,-19,23+dy,-8,18);
    for(let i=-2;i<=2;i++)tile(c,i*5-2,26-Math.abs(i),5,5,1,'#441e16');
  }
  if(id===12){
    box(c,-14,19,28,4,ink);box(c,-14,19,28,2,frost[3]);
    box(c,-3,8,6,19,frost[1]);box(c,-2,8,2,17,frost[3]);
    if(!l.helm){
      shape(c,ink,5,11,-3,2,-15,0,-23,10,-22,17+lean,-12,9);
      shape(c,dye,3,9,-4,4,-14,2,-21,10,-21,14+lean,-12,7);
      box(c,-13,4,7,2,light);
    }
  }
}
function classWeapon(c,id){
  const color=skills[id].color;
  box(c,-2,-23,5,31,ink);box(c,-1,-21,3,28,'#985533');box(c,0,-20,1,26,sun[3]);
  if(id===6){
    shape(c,ink,-5,-6,-5,-17,0,-31,5,-17,5,-6);
    shape(c,frost[3],-3,-7,-3,-17,0,-27,3,-17,3,-7);
    shape(c,'white',0,-27,3,-17,3,-7,0,-8);
    box(c,-8,-8,16,3,sun[2]);gem(c,0,-6,3,color);
  }else if(id===7){
    for(let i=0;i<10;i++){
      c.save();c.translate(0,-21);c.rotate(i*TAU/10);
      shape(c,sun[2],-4,-6,0,-14,4,-6);c.restore();
    }
    tile(c,-8,-29,16,16,3,sun[3]);gem(c,0,-21,7,'#fff6b8');
  }else if(id===8){
    tile(c,-10,-21,21,18,5,ink);tile(c,-8,-20,17,15,4,'#e18933');
    tile(c,-5,-17,11,10,3,sun[3]);tile(c,-3,-16,7,7,2,ink);
    box(c,-4,-31,9,6,sun[2]);
    for(const x of [-2,0,2])box(c,x,-27,1,19,shine);
  }else if(id===9){
    for(const d of [-1,1]){
      c.save();c.scale(d,1);
      shape(c,'#70b530',1,-18,3,-27,12,-29,8,-20);
      shape(c,'#c7fd5e',2,-18,10,-28,8,-21);c.restore();
    }
    gem(c,0,-24,7,color);
  }else if(id===10){
    box(c,-2,-32,5,47,ink);box(c,-1,-31,3,45,'#e79732');
    for(let i=-30;i<14;i+=8)box(c,-2,i,5,2,shine);
    box(c,-2,-24,5,6,'#ef4236');
  }else{
    for(const d of [-1,1]){
      c.save();c.scale(d,1);
      shape(c,ink,0,-7,13,-22,8,-33,6,-23,0,-18);
      shape(c,'#9260b4',0,-10,10,-22,8,-28,8,-20,0,-17);c.restore();
    }
    gem(c,0,-21,8,'#baff46');box(c,-1,-26,2,10,ink);
  }
}
function pathShield(c){
  shape(c,ink,0,4,12,0,24,4,22,16,12,24,2,16);
  shape(c,'#8bdcff',2,5,12,2,22,5,20,15,12,22,4,15);
  shape(c,'#2957b6',5,7,12,4,19,7,18,14,12,19,6,14);
  gem(c,12,11,5,'#fff28d');
}
