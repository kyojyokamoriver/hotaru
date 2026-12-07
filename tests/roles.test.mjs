import assert from 'node:assert/strict';
import {callMate,nearbyMate,COURTSHIP_STOPS} from '../dist/roles.js';
import {freshJourney,restoreJourney,eligibleToFinish} from '../dist/journey.js';
const followers=[];assert.equal(callMate(60,followers),0);assert.equal(callMate(60,followers),-1,'same encounter cannot recruit twice');assert.equal(callMate(205,followers),1);assert.equal(nearbyMate(2100,followers),13);assert.equal(COURTSHIP_STOPS.length,14);
let s=freshJourney();s.distance=2100;assert(!eligibleToFinish(s,false));s.followers=[0];assert(eligibleToFinish(s,false));assert(!eligibleToFinish(s,true));assert.deepEqual(restoreJourney(s).followers,[0]);assert.deepEqual(restoreJourney({...s,followers:[0,0,-1,99]}).followers,[0]);
console.log('PASS: unique recruitment, companion persistence and walking gate');
