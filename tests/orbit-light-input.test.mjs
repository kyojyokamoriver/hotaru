import assert from 'node:assert/strict';
import * as THREE from '../dist/three.module.js';
import {orbitPose,createOrbitControls} from '../dist/orbit-controls.js';
import {gameCamera} from '../dist/chase-view.js';
import {createFireflyModel} from '../dist/firefly-model.js';
import {attachFireflyGlow} from '../dist/firefly-glow.js';
import {bindPressAction} from '../dist/action-input.js';
import {Pursuit} from '../dist/chase.js';
const base=gameCamera(0,30),front=orbitPose(base),full=orbitPose(base,Math.PI*2);
for(let i=0;i<3;i++)assert(Math.abs(base.position[i]-front.position[i])<1e-9&&Math.abs(front.position[i]-full.position[i])<1e-9,'full orbit returns to the same chase view');
assert(orbitPose(base,Math.PI).position[2]<base.look[2],'the camera can look back from the other side of the player');
assert.deepEqual(orbitPose(base,2).look,base.look,'rotating the camera never steers the player');
class Control{constructor(){this.handlers={};}addEventListener(type,f){(this.handlers[type]??=[]).push(f);}setPointerCapture(){}emit(type,e){for(const f of this.handlers[type]||[])f({button:0,pointerType:'touch',preventDefault(){},...e});}}
globalThis.window={addEventListener(){}};
const canvas=new Control(),orbit=createOrbitControls(canvas);canvas.emit('pointerdown',{pointerId:1,clientX:0,clientY:0});canvas.emit('pointermove',{pointerId:1,clientX:720,clientY:0});assert(orbit.yaw>Math.PI*2,'one long drag can rotate through a full 360 degrees');canvas.emit('pointercancel',{pointerId:1});const stopped=orbit.yaw;canvas.emit('pointermove',{pointerId:1,clientX:900,clientY:0});assert.equal(orbit.yaw,stopped,'a cancelled finger cannot keep rotating the view');
const button=new Control();let signals=0;bindPressAction(button,()=>signals++);button.emit('pointerdown',{pointerId:2,isPrimary:false});assert.equal(signals,1,'a second finger can flash while the movement finger remains down');button.onclick({detail:1});assert.equal(signals,1,'compatibility click does not cause a second flash');button.onclick({detail:0});assert.equal(signals,2,'keyboard and accessibility activation still work');
const model=createFireflyModel({detail:.4}),texture=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1),glow=attachFireflyGlow(model,texture);model.animate(0,0);const normal=model.tail.material.emissiveIntensity,normalLight=glow.light.intensity;assert.equal(normal,0,'abdomen is not emissive when flash is off');assert.equal(normalLight,0);assert(!glow.halo.visible);model.animate(0,2);assert(model.tail.material.emissiveIntensity>normal&&glow.light.intensity>normalLight,'flashing strengthens the abdomen and its nearby illumination');assert(glow.halo.userData.glow&&glow.halo.parent===model.root,'the halo follows the actual abdomen mesh');
const chase=new Pursuit();chase.active=true;chase.grace=0;chase.update(10);assert(Math.abs(chase.gap-6.8)<1e-6,'the camera-mode pursuer now closes 9.2 meters in ten seconds');
console.log('PASS: full orbit, cancellation, simultaneous non-primary flash, keyboard activation, stronger abdomen glow and faster pursuit');
