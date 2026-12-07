import assert from 'node:assert/strict';
import * as THREE from '../dist/three.module.js';
import {stickVector} from '../dist/joystick.js';
import {riverCenter,riverZ,flightX,flightYaw,RIVER_HALF_WIDTH} from '../dist/river-layout.js';
import {CanvasMeshRenderer} from '../dist/software-renderer.js';
assert.deepEqual(stickVector(0,0),{x:0,y:0});assert.deepEqual(stickVector(2,-2),{x:0,y:0});
assert.deepEqual(stickVector(0,-68),{x:0,y:1});
const diagonal=stickVector(500,-500);assert(Math.abs(Math.hypot(diagonal.x,diagonal.y)-1)<1e-9);assert(diagonal.x>0&&diagonal.y>0);
for(let meters=0;meters<=2100;meters+=10)for(const lateral of[-99,-3.4,0,3.4,99]){const z=riverZ(meters);assert(Math.abs(flightX(z,lateral)-riverCenter(z))+.9<RIVER_HALF_WIDTH,'the whole player stays over water even at maximum steering');}
const forward=new THREE.Vector3(1,0,0).applyAxisAngle(new THREE.Vector3(0,1,0),flightYaw());assert(forward.z<-.99&&Math.abs(forward.x)<.001,'the model faces upstream, with its back to the camera');
let output;const ctx={setTransform(){},fillRect(){},createImageData(w,h){return{width:w,height:h,data:new Uint8ClampedArray(w*h*4)};},putImageData(p){output=p;}};
const canvas={getContext:()=>ctx,style:{}};
const renderer=new CanvasMeshRenderer(canvas,THREE);renderer.setSize(32,32);
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(50,1,.1,20);camera.position.z=4;camera.lookAt(0,0,0);
const triangle=z=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,z,1,-1,z,0,1,z],3));return g;};
scene.add(new THREE.Mesh(triangle(.5),new THREE.MeshBasicMaterial({color:0x00ff00})));
scene.add(new THREE.Mesh(triangle(0),new THREE.MeshBasicMaterial({color:0xff0000})));
renderer.render(scene,camera);const center=(16*32+16)*4;assert(output.data[center+1]>240&&output.data[center]<10,'the 3D depth buffer hides a rear triangle even if it is submitted last');
console.log('PASS: analog dead zone and diagonals, full river corridor, upstream facing and 3D depth occlusion');
