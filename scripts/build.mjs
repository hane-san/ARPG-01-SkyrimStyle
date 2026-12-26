import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import './sync-display-name.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),dist=path.join(root,'dist');
const read=name=>readFile(path.join(dist,name),'utf8');
const [html,css,watari,terrain,movement,journey,grid,regions,music,watariScenery,island]=await Promise.all(['index.html','style.css','watari.js','terrain.js','movement.js','journey.js','grid.js','regions.js','music.js','watari-scenery.js','island.js'].map(read));
const cssBlock=/<script>\s*window\.nagiBoot=[\s\S]*?<\/script>/;
const loaderBlock=/<script type="module">[\s\S]*?<\/script>/;
if(!cssBlock.test(html)||!loaderBlock.test(html))throw new Error('Missing expected game bootstrap');
const moduleBody=island.split('\n').filter(line=>!/^const \{.*\}=await import\(/.test(line)).join('\n');
const inline=[watari,terrain,movement,journey,grid,regions,music,watariScenery].map(source=>source.split('\n').filter(line=>!/^const \{.*\}=await import\(/.test(line)).join('\n').replace(/export /g,'')).join('\n')+'\n'+moduleBody;
// The second island (D029) is fetched only when a ferry leaves. In the single file each of its modules becomes a small
// function with its own scope, run in the same order at that moment.
const bayModules=['bay-map.js','bay-mesh.js','bay-landmarks.js','bay-scenery.js','bay-render.js','bay-signs.js','bay-music.js','bay.js'];
const bayLoader=/^const loadBay=\(\)=>import\(.*$/m;
if(!bayLoader.test(inline))throw new Error('Missing the second island loader');
const baySections=await Promise.all(bayModules.map(async name=>{
 const source=await read(name),names=exportedNames(source);
 return ' bay['+JSON.stringify(name)+']=(()=>{\n'+source.replace(/await import\('\.\/(bay[\w-]*\.js)'\+new URL\(import\.meta\.url\)\.search\)/g,(_,from)=>{if(!bayModules.slice(0,bayModules.indexOf(name)).includes(from))throw new Error(name+' needs '+from+' first');return 'bay['+JSON.stringify(from)+']';}).replace(/^export /gm,'')+'\nreturn {'+names.join(',')+'};\n })();';
}));
function exportedNames(source){
 const found=[];
 for(const line of source.split('\n')){
  const single=/^export (?:class|function) ([\w$]+)/.exec(line);if(single){found.push(single[1]);continue;}
  if(!/^export const /.test(line))continue;
  // Names declared together on one line: those that sit outside every bracket, string and arrow body.
  let depth=0,quote=null,expect=true,word='';
  for(const c of line.slice(13)){
   if(quote){if(c===quote)quote=null;continue;}
   if(c==="'"||c==='"'||c==='`'){quote=c;continue;}
   if('([{'.includes(c))depth++;else if(')]}'.includes(c))depth--;
   if(depth)continue;
   if(expect){if(c==='='){found.push(word.trim());word='';expect=false;}else word+=c;}
   else if(c===','){expect=true;word='';}
  }
 }
 return found;
}
const bundled=inline.replace(bayLoader,()=>'const loadBay=async()=>{\n const bay={};\n'+baySections.join('\n')+"\n return bay['bay.js'];\n};");
const standalone=html.replace(cssBlock,'<style>\n'+css+'\n</style>').replace(loaderBlock,()=>'<script type="module">\n'+bundled+'\n</script>');
await writeFile(path.join(dist,'nagi-standalone.html'),standalone);
await mkdir(path.join(dist,'assets'),{recursive:true});
await copyFile(path.join(root,'assets/nagi-icon-120.png'),path.join(dist,'assets/nagi-icon-120.png'));
const manifest=JSON.parse(await readFile(path.join(root,'manifest.webmanifest'),'utf8'));
manifest.start_url='./index.html';manifest.scope='./';
await writeFile(path.join(dist,'manifest.webmanifest'),JSON.stringify(manifest,null,2)+'\n');
await writeFile(path.join(root,'.nojekyll'),'');
console.log('Built standalone game, app manifest and existing icon. GitHub Pages entry remains index.html → dist/index.html.');
