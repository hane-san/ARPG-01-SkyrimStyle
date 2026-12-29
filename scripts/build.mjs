import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import './sync-display-name.mjs';
import {ISLANDS,SHARED_FILES} from '../dist/islands.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),dist=path.join(root,'dist');
const read=name=>readFile(path.join(dist,name),'utf8');
// The modules of the first island, in the order they need one another; island.js comes last.
const FIRST=['feel.js','islands.js','sight.js','pace.js','answers.js','voices.js','watari.js','northland.js','terrain.js','movement.js','journey.js','chart.js','grid.js','regions.js','music.js','watari-scenery.js','byways.js','northways.js','northlight.js','island.js'];
// Between the last two of them: what keeps names of its own, each in a small function with its own scope (D050).
const SCOPED=['spots.js','homeside.js','farside.js'];
const [html,css,...sources]=await Promise.all(['index.html','style.css',...FIRST].map(read));
const cssBlock=/<script>\s*window\.nagiBoot=[\s\S]*?<\/script>/;
const loaderBlock=/<script type="module">[\s\S]*?<\/script>/;
if(!cssBlock.test(html)||!loaderBlock.test(html))throw new Error('Missing expected game bootstrap');
const flat=source=>source.split('\n').map(line=>{const from=/^const \{.*\}=await import\('\.\/([\w-]+\.js)'/.exec(line)?.[1];return !from?line:SCOPED.includes(from)?line.replace(/=await import\(.*$/,'=farParts['+JSON.stringify(from)+'];'):null;}).filter(line=>line!==null).join('\n').replace(/^export /gm,'');
// The far islands (D029 to D031) are fetched only when a ferry, a bus or a sail leaves. In the single file each of their modules
// becomes a small function with its own scope, run in the same order at that moment; what they share is run once.
// Which files belong to which island is in the register, dist/islands.js. The tuning panel (D032) waits in the same way.
const islandLoader=/^const loadIsland=id=>import\(.*$/m,tuneLoader=/^const loadTune=\(\)=>import\(.*$/m;
// Already there when the first of them is built: the numbers they all share, where the walker's head passes, and what answers the walker.
const GIVEN=['feel.js','grid.js','pace.js','answers.js'];
const sections=async(list,ready)=>(await Promise.all(list.map(async(name,at)=>{
 const source=await read(name),names=exportedNames(source),before=[...ready,...list.slice(0,at)];
 return ' bay['+JSON.stringify(name)+']=(()=>{\n'+source.replace(/await import\('\.\/([\w-]+\.js)'\+new URL\(import\.meta\.url\)\.search\)/g,(_,from)=>{if(!before.includes(from))throw new Error(name+' needs '+from+' first');return 'bay['+JSON.stringify(from)+']';}).replace(/^export /gm,'')+'\nreturn {'+names.join(',')+'};\n })();';
}))).join('\n');
const scoped='const farParts={"feel.js":{FEEL,FEEL_TABLE,FEEL_KNOBS,setFeel,resetFeel,feelText},"grid.js":{createLanes},"pace.js":{createPace},"answers.js":{createAnswers,softly}};\n{\n const bay=farParts;\n'+await sections(SCOPED,GIVEN)+'\n}';
const inline=[...sources.slice(0,-1).map(flat),scoped,flat(sources.at(-1))].join('\n');
GIVEN.push(...SCOPED);
for(const loader of [islandLoader,tuneLoader])if(!loader.test(inline))throw new Error('Missing a loader: '+loader);
const sharedParts='function sharedParts(){\n const bay=farParts;if(bay["stage.js"])return bay;\n'+await sections(SHARED_FILES,GIVEN)+'\n return bay;\n}\n';
const farLoader=async({id,files})=>' '+id+':async()=>{\n const bay=sharedParts();if(bay['+JSON.stringify(id+'.js')+'])return bay['+JSON.stringify(id+'.js')+'];\n'+await sections(files,[...GIVEN,...SHARED_FILES])+'\n return bay['+JSON.stringify(id+'.js')+'];\n }';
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
const islandCode=sharedParts+'const farIslands={\n'+(await Promise.all(ISLANDS.map(farLoader))).join(',\n')+'\n};\nconst loadIsland=id=>farIslands[id]();';
const tuneCode='const loadTune=async()=>{\n const bay=farParts;\n'+await sections(['tune.js'],GIVEN)+'\n return bay["tune.js"];\n};';
const bundled=inline.replace(islandLoader,()=>islandCode).replace(tuneLoader,()=>tuneCode);
const standalone=html.replace(cssBlock,'<style>\n'+css+'\n</style>').replace(loaderBlock,()=>'<script type="module">\n'+bundled+'\n</script>');
await writeFile(path.join(dist,'nagi-standalone.html'),standalone);
await mkdir(path.join(dist,'assets'),{recursive:true});
await copyFile(path.join(root,'assets/nagi-icon-120.png'),path.join(dist,'assets/nagi-icon-120.png'));
const manifest=JSON.parse(await readFile(path.join(root,'manifest.webmanifest'),'utf8'));
manifest.start_url='./index.html';manifest.scope='./';
await writeFile(path.join(dist,'manifest.webmanifest'),JSON.stringify(manifest,null,2)+'\n');
await writeFile(path.join(root,'.nojekyll'),'');
console.log('Built standalone game, app manifest and existing icon. GitHub Pages entry remains index.html → dist/index.html.');
