// npm run check: the quick checks, without a browser. Every file is looked up rather than listed, so a new module or a
// new test is checked from the day it is added. Prints how long each of the slow tests took.
//   npm run check               everything
//   npm run check -- dawn       only the test files whose name has "dawn" in it
import {spawn} from 'node:child_process';
import {readdir} from 'node:fs/promises';
import {availableParallelism} from 'node:os';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),started=performance.now(),only=process.argv.slice(2);
const list=async(folder,ending)=>(await readdir(path.join(root,folder))).filter(name=>name.endsWith(ending)).sort().map(name=>folder+'/'+name);
const node=(args,quiet)=>new Promise(done=>{
 const child=spawn(process.execPath,args,{cwd:root,stdio:quiet?['ignore','pipe','pipe']:'inherit'});let said='';
 child.stdout?.on('data',d=>said+=d);child.stderr?.on('data',d=>said+=d);child.on('close',code=>done({code:code??1,said}));
});
const fail=message=>{console.error(message);process.exit(1);};
if((await node(['scripts/sync-display-name.mjs','--check'])).code)fail('The display name is out of step: npm run build');
// Syntax, a few files at a time.
const sources=[...await list('dist','.js'),...await list('scripts','.mjs'),...await list('tests','.js')],waiting=[...sources],broken=[];
await Promise.all(Array.from({length:Math.min(8,availableParallelism()*2)},async()=>{for(let file;(file=waiting.shift());){const {code,said}=await node(['--check',file],true);if(code)broken.push(file+'\n'+said);}}));
if(broken.length)fail(broken.join('\n'));
console.log('syntax: '+sources.length+' files');
const tests=(await list('tests','.test.js')).filter(file=>!only.length||only.some(word=>file.includes(word)));
if(!tests.length)fail('No test file has that in its name: '+only.join(' '));
const {code}=await node(['--test',...tests]);
console.log(`checked ${tests.length} test files in ${((performance.now()-started)/1000).toFixed(0)} s`);process.exit(code);
