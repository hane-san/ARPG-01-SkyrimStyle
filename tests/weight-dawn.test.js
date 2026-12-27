import {holds} from './weigh.js';
// Before the first thread is found, and with every way open.
holds('dawn',{'as one arrives':map=>map.dawnForget(),'with every way open':map=>map.dawnHold(...map.dawnGoals.map(goal=>goal.id))});
