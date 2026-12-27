import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {ISLANDS} from '../dist/islands.js';
import {createSight} from '../dist/sight.js';
test('sight: what stands ahead is drawn, what stands behind or too far away is not',()=>{
 const sight=createSight(68),at=(x,z,r=1)=>({x,z,r});sight.face({x:0,z:0,yaw:0},1);
 assert.ok(sight.visible(at(0,-50)));assert.ok(!sight.visible(at(0,50)));assert.ok(sight.visible(at(0,50,60)),'the batch one stands in');
 assert.ok(sight.visible(at(30,-50)));assert.ok(!sight.visible(at(60,-50)),'outside the wedge');assert.ok(!sight.visible(at(0,-50),40),'out of range');
 sight.face({x:0,z:0,yaw:0},2);assert.ok(sight.visible(at(60,-50)),'a wider picture sees further to the side');
 sight.face({x:0,z:0,yaw:Math.PI/2},1);assert.ok(sight.visible(at(-50,0))&&!sight.visible(at(50,0)),'yaw turns to the left, as the walker does');
});
test('weight: every far island in the register has its scales (tests/weight-<island>.test.js)',async()=>{
 for(const {id} of ISLANDS)assert.match(await readFile(new URL(`./weight-${id}.test.js`,import.meta.url),'utf8'),new RegExp(`holds\\('${id}'`),id);
});
