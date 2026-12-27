// npm run tune -- "<link or text from the tuning panel>": writes those values into dist/feel.js as the new shipped ones,
// then builds. Only the first number of the lines named in the link changes; everything else in the file stays as it is.
import {readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {FEEL,FEEL_KNOBS,readFeel,resetFeel,feelText} from '../dist/feel.js';

// "https://…/?tune=turn.quarter:0.8,look.fov:52" or just "turn.quarter:0.8,look.fov:52".
export function tuneText(given){
 const text=String(given||'').trim();if(!/^https?:/.test(text))return text.replace(/^\??tune=/,'');
 return new URL(text).searchParams.get('tune')||'';
}
// The source of feel.js with the values of the text in it, and what changed.
export function applyTune(source,text){
 resetFeel();readFeel(text);const wanted=feelText(),changes=[];
 for(const knob of FEEL_KNOBS){
  const value=FEEL[knob.group][knob.name];if(value===knob.value)continue;
  const from=source.indexOf('\n '+knob.group+':{'),to=source.indexOf('\n }}',from),at=source.indexOf('\n  '+knob.name+':[',from),start=at+('\n  '+knob.name+':[').length;
  if(from<0||to<0||at<0||at>to)throw new Error('Cannot find '+knob.id+' in dist/feel.js');
  source=source.slice(0,start)+String(value).replace(/^0\./,'.')+source.slice(source.indexOf(',',start));
  changes.push({id:knob.id,label:knob.title+'／'+knob.label,from:knob.value,to:value,unit:knob.unit});
 }
 resetFeel();return {source,changes,wanted};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const file=new URL('../dist/feel.js',import.meta.url),{source,changes}=applyTune(await readFile(file,'utf8'),tuneText(process.argv.slice(2).join(' ')));
 if(!changes.length){console.log('変わる値はありません。使い方：npm run tune -- "調整の画面でコピーしたリンク"');process.exitCode=1;}
 else{
  await writeFile(file,source);for(const c of changes)console.log(`${c.label}（${c.id}）： ${c.from} → ${c.to} ${c.unit}`);
  await import('./build.mjs');console.log('dist/feel.js を書き換えました。次は npm run check を。');
 }
}
