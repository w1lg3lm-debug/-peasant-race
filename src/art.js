"use strict";
const $ = id => document.getElementById(id);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const TAU = Math.PI * 2;
const canvas = (w,h) => {
  const page = document.createElement('canvas');
  page.width=w; page.height=h;
  return page;
};
const icons = {
  shield:'<path fill="#9ef8ff" d="M1 4L12 1L23 4V12L20 18L12 24L4 18L1 12Z"/><path fill="#2467cf" d="M4 6L12 4L20 6V12L18 16L12 20L6 16L4 12Z"/><path fill="#52bff2" d="M4 6L12 4V20L6 16L4 12Z"/><path fill="white" d="M12 5L13 10L17 11L13 12L12 16L11 12L7 11L11 10Z"/>',
  left:'<path fill="#210f29" d="M9 0H19V5H17V7H15V9H13V11H11V13H13V15H15V17H17V19H19V24H9V22H7V20H5V18H3V16H1V8H3V6H5V4H7V2H9Z"/><path fill="#c4602e" d="M10 2H17V4L9 12L17 20V22H10L3 15V9Z"/><path fill="#ffda60" d="M10 2H17V3H15V5H13V7H11V9H9V11H8V13H10V15H12V17H14V19H16V20H10V18H8V16H6V14H4V12H3V9H5V7H7V5H9Z"/><path fill="#fffbc2" d="M10 2H17V4H11V6H9V8H7V10H5V13H3V9H5V7H7V5H10Z"/>',
  cup:'<path fill="#d87922" d="M2 3H5V1H19V3H23V10H21V12H17V14H14V18H18V20H20V23H4V20H6V18H10V14H7V12H3V10H1V3ZM3 5V9H6V5ZM18 5V9H21V5Z" fill-rule="evenodd"/><path fill="#ffcb32" d="M5 1H19V9H17V12H15V14H13V18H16V20H8V18H11V14H9V12H7V9H5ZM5 20H19V22H5ZM1 3H5V5H3V9H1ZM19 3H23V8H21V5H19Z"/><path fill="#fff99c" d="M5 1H19V3H5ZM7 4H9V9H7ZM6 20H12V21H6Z"/><path fill="#e58a23" d="M12 4L13 6H16L14 8L15 11L12 9L10 11L10 8L8 6H11Z"/>',
  help:'<path d="M5 3H7V1H17V3H20V10H18V12H15V14H13V16H9V12H11V10H14V8H16V5H9V8H5ZM9 19H13V23H9Z"/>',
  sound:'<path d="M1 8H5V6H7V4H9V2H12V22H9V20H7V18H5V16H1ZM14 8H16V10H18V14H16V16H14ZM17 4H19V6H21V8H23V16H21V18H19V20H17V17H19V7H17Z"/>',
  mute:'<path d="M1 8H5V6H7V4H9V2H12V22H9V20H7V18H5V16H1ZM14 8H17V10H20V8H23V11H21V13H23V16H20V14H17V16H14V13H16V11H14Z"/>',
  pause:'<path d="M4 3H10V21H4ZM14 3H20V21H14Z"/>',
  play:'<path d="M3 1H7V3H11V5H14V7H17V9H21V11H23V13H21V15H17V17H14V19H11V21H7V23H3Z"/>',
  cross:'<path d="M2 5V2H5L12 9L19 2H22V5L15 12L22 19V22H19L12 15L5 22H2V19L9 12Z"/>',
  pencil:'<path d="M2 15L12 5L19 12L9 22H2ZM14 3L17 0L24 7L21 10Z"/><path fill="#ff9d38" d="M6 17L15 8L18 11L9 20Z"/><path fill="#392340" d="M4 16L8 20H4Z"/>',
  dice:'<path d="M7 1H17V3H21V5H23V19H21V21H17V23H7V21H3V19H1V5H3V3H7Z" fill="#db853a"/><path d="M7 1H17V3H21V5H23V17H21V19H17V21H7V19H3V17H1V5H3V3H7Z" fill="#ffdb85"/><g fill="#402239"><path d="M5 5H8V8H5ZM16 5H19V8H16ZM10 10H14V13H10ZM5 15H8V18H5ZM16 15H19V18H16Z"/></g>',
  shirt:'<path fill="#a66431" d="M0 5H3V3H6V2H9V5H15V2H18V3H21V5H24V13H19V23H5V13H0Z"/><path fill="#ffcf64" d="M1 6H4V4H7V3H9V6H15V3H17V4H20V6H23V11H18V21H6V11H1Z"/><path fill="#fff1aa" d="M1 6H4V4H7V3H9V6H6V8H4V10H1ZM15 3H17V5H15Z"/><path fill="#673450" d="M8 3H10V5H14V3H16V7H14V8H10V7H8Z"/><path fill="#cd7536" d="M12 10L13 13L16 14L13 15L12 18L11 15L8 14L11 13Z"/>',
  coin:'<path fill="#ee8227" d="M7 1H17V3H20V6H23V18H20V21H17V23H7V21H4V18H1V6H4V3H7Z"/><path fill="#ffdc3c" d="M7 1H17V3H20V6H22V16H19V19H16V21H7V19H4V16H2V6H4V3H7Z"/><path fill="#e88a27" d="M10 5H14V8H16V15H14V18H10V15H8V8H10Z"/><path fill="#fffbb3" d="M7 2H16V4H8V6H5V11H3V6H5V4H7ZM10 8H12V15H10Z"/>',
  heart:'<path fill="#8d2943" d="M3 2H9V4H11V6H13V4H15V2H21V4H24V12H22V15H19V18H16V21H14V23H10V21H8V18H5V15H2V12H0V4H3Z"/><path fill="#ff4356" d="M3 2H9V4H11V6H13V4H15V2H21V4H23V11H20V14H17V17H14V20H10V18H8V15H5V12H2V11H1V4H3Z"/><path fill="#ffb28c" d="M4 4H8V7H5V10H3V6H4Z"/>'
};
icons.d20='<g fill="#4a2464" stroke="#ffe190" stroke-width="1.25" stroke-linejoin="round"><path d="M12 1L22 6V18L12 23L2 18V6Z"/><path fill="#8f4eab" d="M12 1L6 8L2 18L12 16L22 18L18 8Z"/><path fill="#ffcd69" d="M6 8H18L12 16Z"/><path d="M2 6L6 8M18 8L22 6M12 16V23"/></g>';
icons.right='<g transform="translate(24 0) scale(-1 1)">'+icons.left+'</g>';
const svg = key => '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" shape-rendering="crispEdges">'+icons[key]+'</svg>';
document.querySelectorAll('i[data-icon]').forEach(i=>i.innerHTML=svg(i.dataset.icon));

// Hand-lettered logo. Each row is a bit mask, the relief is painted in passes.
function drawLogo(){
  const font={
    П:[127,127,99,99,99,99,99,99,99,99],
    У:[99,99,99,99,99,127,63,3,127,126],
    М:[99,119,127,127,107,99,99,99,99,99],
    С:[62,127,99,96,96,96,96,99,127,62],
    Т:[127,127,28,28,28,28,28,28,28,28],
    Ь:[96,96,96,96,126,127,99,99,127,126],
    Я:[63,127,99,99,127,63,27,51,99,99],
    Д:[126,126,102,102,102,102,198,198,511,511,387],
    Р:[126,127,99,99,127,126,96,96,96,96],
    А:[62,127,99,99,99,127,127,99,99,99],
    К:[99,99,102,108,120,124,110,103,99,99],
    О:[62,127,99,99,99,99,99,99,127,62],
    Н:[99,99,99,99,127,127,99,99,99,99],
    И:[99,99,103,103,111,123,115,115,99,99],
    Й:[54,28,0,99,99,103,103,111,123,115,115,99,99],
    З:[62,127,99,3,30,31,3,99,127,62],
    Б:[127,127,96,96,126,127,99,99,127,126],
    Е:[127,127,96,96,124,124,96,96,127,127],
    Г:[127,127,96,96,96,96,96,96,96,96]
  };
  let x=5, points=[];
  for(const letter of 'ПУТЬ К ЗАМКУ'){
    if(letter===' '){x+=7; continue}
    const width=letter==='Д'?9:7;
    font[letter].forEach((row,y)=>{
      for(let j=0;j<width;j++) if(row & (1<<(width-j-1)))
        points.push([x+j*2,(letter==='Й'?3:9)+y*2]);
    });
    x+=width*2+3;
  }
  const logo=$('logo');logo.width=x+3;logo.height=37;
  const c=logo.getContext('2d');
  for(const [color,inset,dy] of [['#210e2b',3,2],['#2c1025',2,3],['#842e20',1,3],['#b5551d',0,3],['#77351d',0,2]]){
    c.fillStyle=color;
    for(const [px,py] of points)c.fillRect(px-inset,py+dy-inset,2+2*inset,2+2*inset);
  }
  for(const [px,py] of points){
    c.fillStyle=py<13?'#fffbd3':py<17?'#ffeeb1':py<19?'#ffe286':py<23?'#ffcd56':py<27?'#ffb330':'#ff9226';
    c.fillRect(px,py,2,2);
  }
  const pixels=c.getImageData(0,0,x+3,37).data;
  for(const [px,py] of points){
    if(pixels[((py-1)*logo.width+px)*4]!==255){
      c.fillStyle='#fffde1';c.fillRect(px,py,2,1);
    }
    if(pixels[((py+2)*logo.width+px)*4]!==255){
      c.fillStyle='#e7751a';c.fillRect(px,py+1,2,1);
    }
  }
}
function drawDais(){
  const c=$('dais').getContext('2d');
  const oval=(w,h,y,color)=>{
    c.fillStyle=color;
    for(let i=-h;i<=h;i++){
      const r=Math.round(w*Math.sqrt(1-i*i/(h+.35)**2));
      c.fillRect(86-r,y+i,r*2,1);
    }
  };
  oval(86,12,33,'#21102995');
  for(let i=0;i<2;i++){
    const w=83-i*6, y=19-i*5;
    oval(w+1,15,y+9,'#23122f');
    for(let dy=7;dy>=0;dy--)
      oval(w,15,y+dy,dy>5?'#38203e':dy===5?'#ac624d':dy===4?'#df9f64':dy===3?'#5c394e':'#63405e');
    for(let j=0;j<14;j++){
      const a=j*Math.PI/14, x=Math.round(85-w*Math.cos(a)), v=y+Math.round(15*Math.sin(a));
      c.fillStyle='#261534';c.fillRect(x,v,2,8);
      c.fillStyle='#ab696b';c.fillRect(x+2,v,1,6);
    }
    oval(w,15,y,'#fdb872');oval(w-1,14,y,'#71445d');
    oval(w-3,13,y,'#35213d');oval(w-5,12,y,'#b07571');
    oval(w-8,11,y,'#67476a');oval(w-13,10,y,'#9b6674');oval(w-15,9,y,'#694569');
    for(let j=0;j<18;j++){
      const a=j*TAU/18;
      c.strokeStyle='#49304a';c.lineWidth=1.2;c.beginPath();
      c.moveTo(86+(w-13)*Math.cos(a),y+10*Math.sin(a));c.lineTo(86+w*Math.cos(a),y+15*Math.sin(a));c.stroke();
    }
  }
  oval(48,6,16,'#412344');oval(37,5,16,'#2c1939');
}

// Only the cloth and trim are dyed. Lightness comes from the original textile.
const colors=['#ed233b','#ec7e18','#28ae6d','#19c5da','#345bf1','#a456ed','#f969aa'];
const trim=['#ffbf35','#c2e1ff','#f5804e','#85ffd9','#dfa0ff'];
const auras=['#554460','#ffca49','#9dff78','#5ce8ff','#cb8aff','#ff6071'];
function rgb(h){return [1,3,5].map(i=>parseInt(h.slice(i,i+2),16))}
function tint(h,s){
  return rgb(h).map(v=>Math.round(s>1?v+(255-v)*Math.min(s-1,1):v*s));
}
function portrait(el,id,look){
  paintPortrait(el,id,look);
  const c=el.getContext('2d');
  c.save();c.scale(el.width/144,el.height/144);
  frontGear(c,id,look);
  c.restore();
}
function paintPortrait(el,id,look){
  const c=el.getContext('2d',{willReadFrequently:true});
  const w=el.width,src=$(id<3?'portraits':id<6?'company':id<9?'guild':'order');
  // Pixel coordinates leave neighbouring heroes out, even with wide capes.
  const cells=[
    [0,0,724,724],[724,0,724,724],[1448,0,724,724],
    [0,0,676,724],[694,0,754,724],[1448,0,724,724],
    [0,0,675,724],[683,0,725,724],[1448,0,724,724],
    [0,0,627,619],[627,0,627,619],[0,621,609,633],[610,621,644,633]
  ];
  const [x,y,sw,sh]=cells[id];
  c.clearRect(0,0,w,w);
  c.drawImage(src,x,y,sw,sh,0,0,w*sw/sh,w);
  if(look.cloth===initialColors[id] && look.metal===0)return;
  const pixels=c.getImageData(0,0,w,w), d=pixels.data;
  for(let i=0;i<d.length;i+=4){
    const r=d[i],g=d[i+1],b=d[i+2];
    if(d[i+3]<25)continue;
    const u=i/4%w/w,v=i/4/w/w;
    const cloth=id===6||id===11?r>g*1.35&&b>g*1.28&&b>r*.7&&(u<.44||v>.34||id===6):
      id===7||id===12?b>r*1.45&&b>g*1.3:id===8?r>g*1.9&&r>b*1.75&&g<b*1.2:
      id===9?g>r*1.07&&g>b*1.55:id===10?r>g*1.34&&g>b*2.7&&v>.28&&u>.2&&u<.75:
      id===3?r>g*1.94&&r>b*1.75&&g>b*.91&&((i/4%w)<w*.36||i/4/w<w*.49&&i/4/w>w*.367&&i/4%w<w*.62):
      id===4?g>r*1.55&&b>r*1.45:id===5?r>g*1.55&&b>r*1.07:id===0?r>g*1.6&&r>b*1.3&&g<b+14:id===1?g>r*1.25&&g>b*1.18:b>g*1.5&&b>r*1.6;
    const exposed=id>=6&&((v<.35&&u>.32&&u<.74&&g<r*.8)||(v>.4&&v<.68&&(u>.72||u<.45)&&g<r*.79));
    const gold=!exposed&&r>g*1.01&&g>b*1.65&&g>r*.57&&r>120&&g>85;
    let color;
    if(cloth && look.cloth!==initialColors[id]) color=tint(colors[look.cloth],Math.min(1.7,(Math.max(r,g,b)+Math.min(r,g,b)*.6)/(id===1||id===4?156:235)));
    else if(gold && look.metal)color=tint(trim[look.metal],(r+g+b*.65)/430);
    if(color)d.set(color,i);
  }
  c.putImageData(pixels,0,0);
}
function sparkle(t,look) {
  const el=$('sparks'),c=el.getContext('2d');
  const w=el.width,h=el.height;
  c.clearRect(0,0,w,h);
  c.globalCompositeOperation='lighter';
  function glint(x,y,r,color,glow) {
    c.fillStyle=color;c.fillRect(x-r*.5,y-r*.5,r,r);
    if(glow){c.fillRect(x-1,y-r*1.6,2,r*3.2);c.fillRect(x-r*1.6,y-1,r*3.2,2)}
  }
  for(let i=1;i<=95;i++){
    if(user.festive){
      const size=i%4+1,phase=(i*.279+t*(.034+.012*size))%1;
      c.globalAlpha=.76*Math.sin(Math.PI*phase);
      glint((i*.618%1)*w+Math.sin(2*i+t)*16,h*phase,size,'#cdf4ff',i%9===0);
      continue;
    }
    const phase=(t*.15+i*.39)%1;
    const x=(i*395.5%w)+Math.sin(i+t*2)*8,y=h*(1.02-phase*.57);
    c.globalAlpha=Math.sin(phase*Math.PI)*.74;
    glint(x,y,i%3+1,'#ff9943',i%11===0);
  }
  if(look.aura){
    const rect=$('hero').getBoundingClientRect(),color=auras[look.aura];
    for(let i=1;i<=22;i++){
      const a=i*30+t*.7,b=(i*.382+t*.42)%1;
      c.globalAlpha=.8*Math.sin(b*Math.PI);
      glint(w*.5+Math.cos(a)*rect.width*(.5-b*.23),rect.bottom-b*rect.height,3+i%3,color,true);
    }
  }
  c.globalAlpha=1;c.globalCompositeOperation='source-over';
}
drawLogo();drawDais();
