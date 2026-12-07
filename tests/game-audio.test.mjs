import assert from 'node:assert/strict';
import {GameAudio} from '../dist/game-audio.js';
const audio=new GameAudio(),notes=[];audio.context={state:'running',currentTime:0};audio.playMidi=(...args)=>notes.push(args);
audio.beat();assert.equal(audio.theme,'normal');const normalTempo=audio.nextBeat;
for(const id of ['leaf','snail','shade']){
 audio.cardUsed(id);audio.setEffects({[id]:true});assert.equal(audio.theme,id);notes.length=0;audio.beat();assert(notes.length>0);assert.notEqual(audio.nextBeat,normalTempo,`${id} changes the music tempo`);
 audio.setEffects({});assert.equal(audio.theme,'normal','expired effects restore the ordinary track');
}
audio.cardUsed('snail');audio.setEffects({snail:true});audio.cardUsed('shade');audio.setEffects({snail:true,shade:true});assert.equal(audio.theme,'shade','the newest active card gets its own track');audio.setEffects({snail:true});assert.equal(audio.theme,'snail','an older effect resumes after the newer one expires');audio.setEffects({});assert.equal(audio.theme,'normal');
audio.context.currentTime=10;notes.length=0;audio.enabled=false;audio.beat();assert.equal(notes.length,0,'sound off stays silent through theme changes');audio.enabled=true;audio.setActive(false);audio.beat();assert.equal(notes.length,0,'paused playback stays silent');audio.setActive(true);audio.beat();assert(notes.length>0,'active playback resumes');const n=notes.length;audio.beat();assert.equal(notes.length,n,'repeated frame checks do not duplicate scheduled notes');
console.log('PASS: card music themes, tempo changes, overlap priority, expiry, sound off, pause and beat scheduling');
