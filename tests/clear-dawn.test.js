import {staysClear} from './clear.js';
// Every thread found, so that every way is open and the walk goes everywhere it ever can.
staysClear('dawn',{ready:map=>map.dawnHold(...map.dawnGoals.map(goal=>goal.id)),state:{amount:()=>1,next:()=>null}});
