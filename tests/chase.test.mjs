import assert from 'node:assert/strict';
import {Pursuit,cluesAt} from '../dist/chase.js';
const advance=(p,seconds,metersPerSecond=0,preview=false)=>{for(let i=0;i<Math.round(seconds*20);i++){p.advance(metersPerSecond*.05,preview);p.update(.05);}};
for(const preview of[false,true]){const stopped=new Pursuit();stopped.start(preview);advance(stopped,25);assert(stopped.caught,'a stopped run is caught even before its first movement sample');}
for(const frameSeconds of[.05,.2,.5,1]){const stopped=new Pursuit();stopped.start();advance(stopped,1);for(let seconds=1;seconds<24;seconds+=frameSeconds)stopped.update(frameSeconds);assert(stopped.caught,'low frame rates must still reach capture');}
const resumed=new Pursuit();resumed.start();advance(resumed,10);const gapBeforeResume=resumed.gap;resumed.start();assert.equal(resumed.gap,gapBeforeResume,'resuming cannot reset the pursuit gap');
let p=new Pursuit();advance(p,100);assert.equal(p.gap,16,'no countdown before player starts');p.advance(.7);advance(p,15);assert(p.gap<16,'stopping lets the rear pursuer close in');
p=new Pursuit();advance(p,120,1);assert(!p.caught,'ordinary walking can sustain the chase');assert(p.gap<16,'normal walking has less spare distance');
p=new Pursuit();advance(p,25,80,true);assert(p.gap>0&&p.gap<6&&!p.caught,'continuous hand movement only narrowly survives the course');
p=new Pursuit();p.advance(.1);advance(p,80);assert(p.caught,'stopping eventually allows capture');const frozen=p.gap;advance(p,3,20);assert.equal(p.gap,frozen,'capture cannot keep changing');p.retry();assert(!p.caught&&p.active&&p.gap===16);
p=new Pursuit();p.advance(1);advance(p,12);p.credit=0;const before=p.gap;p.shelter();advance(p,7);assert(p.gap>=before,'retreat suspends the pursuit for its duration');
p=new Pursuit();p.advance(1);p.gap=36;p.credit=0;p.shelter();assert.equal(p.gap,42,'leaf adds the full six meters even at the normal gap limit');advance(p,1);assert.equal(p.gap,42,'shelter keeps the added gap while hidden');
const normal=new Pursuit(),slow=new Pursuit();normal.advance(.1);slow.advance(.1);slow.observe();advance(normal,12);advance(slow,12);assert(slow.gap>normal.gap,'observation slows closing speed');
p=new Pursuit();p.advance(1);p.finished=true;advance(p,100);assert.equal(p.gap,16,'arrival stops capture timer');
const retreating=new Pursuit();retreating.start(true);retreating.advance(80,true);const beforeRetreat=retreating.gap;retreating.advance(-20,true);assert(retreating.gap<beforeRetreat&&retreating.credit===0,'backtracking closes the gap and clears banked forward credit');retreating.advance(-40,true);assert(retreating.update(.05),'backtracking into the pursuer causes capture');const oldRun=retreating.run;retreating.retry();assert.notEqual(retreating.run,oldRun,'retry resets the independent world tracker');
assert.deepEqual([0,549,550,1100,1650,2100].map(cluesAt),[0,0,1,2,3,3]);
console.log('PASS: rear pursuit, walking/preview separation, stop/capture, retry, timed cards, arrival and clues');
