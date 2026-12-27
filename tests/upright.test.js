import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {WIDEST} from './weigh.js';
const read=name=>readFile(new URL('../'+name,import.meta.url),'utf8');
test('one upright picture: the style sheet, the game and the scales agree on its shape (D034)',async()=>{
 const [css,island,single,...manifests]=await Promise.all(['dist/style.css','dist/island.js','dist/nagi-standalone.html','manifest.webmanifest','dist/manifest.webmanifest'].map(read));
 const [,w,h]=/const FRAME=(\d+)\/(\d+);/.exec(island).map(Number);assert.equal(w/h,WIDEST);
 assert.ok(css.includes(`@media(min-aspect-ratio:${w}/${h}){`)&&css.includes(`body{width:${100*w/h}dvh;`));
 assert.ok(css.includes('--vw:'+String(w/h).replace(/^0/,'')+'dvh'));
 // Widths are measured on the picture, never on the window.
 assert.deepEqual(css.match(/[\d.]+vw/g),['1vw']);
 // The page that asks for the phone to stand, and the rest behind it, answer to one and the same query.
 const query="(orientation:landscape) and (max-height:479px)";assert.ok(css.includes('@media'+query)&&island.includes("matchMedia('"+query+"')"));
 assert.equal(css.match(/landscape/g).length,1,'no layout of its own for a phone on its side');
 for(const text of manifests)assert.equal(JSON.parse(text).orientation,'portrait');
 assert.ok(single.includes('id="upright"'));
});
