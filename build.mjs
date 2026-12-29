// Bundle local assets so file:// works without a web server or cross-origin image reads.
import { readFileSync as file, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
const target=resolve(process.argv[2]||'path-to-castle.html');
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const read=path=>file(path,'utf8');
let html=read('index.html').replace(/\?v=\d+(?=")/g,'').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css')+'</style>')
 .replace(/<script src="(src\/[^"]+)"><\/script>/g,(_,p)=>'<script>'+read(p)+'</script>')
 .replace(/assets\/[\w.-]+\.(?:webp|woff2|mp3)/g,p=>'data:'+(p.endsWith('webp')?'image/webp':p.endsWith('mp3')?'audio/mpeg':'font/woff2')+';base64,'+file(p).toString('base64'));
html=html.replace('</head>',()=>'<!--\n'+['pixelify-sans','russo-one'].map(f=>read('assets/'+f+'-LICENSE.txt')).join('\n')+'\n-->\n</head>');
writeFileSync(target,html);
