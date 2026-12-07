import assert from 'node:assert/strict';
import * as THREE from '../dist/three.module.js';
import {createFireflyModel} from '../dist/firefly-model.js';
const male=createFireflyModel(),female=createFireflyModel({female:true});
for(const model of[male,female]){
 model.root.updateMatrixWorld(true);
 const size=new THREE.Box3().setFromObject(model.root).getSize(new THREE.Vector3());
 assert(size.z>1.3,'body and legs have real depth');
 for(const side of['left','right'])for(const segment of['green','lime']){
  const eye=model.root.getObjectByName(`${side}-eye-${segment}`);
  const box=new THREE.Box3().setFromObject(eye);
  assert(box.min.x>.94,'eyes sit on the forward rounded end, rather than the side of the body');
 }
 assert.equal(model.wings.length,2);
 const left=model.wings[0].pivot.geometry,right=model.wings[1].pivot.geometry;
 const a=left.attributes.position,b=right.attributes.position;
 for(let i=0;i<a.count;i++){
  assert(Math.abs(a.getX(i)-b.getX(i))<1e-6);
  assert(Math.abs(a.getY(i)-b.getY(i))<1e-6);
  assert(Math.abs(a.getZ(i)+b.getZ(i))<1e-6,'covers mirror across the back seam');
 }
 for(const geometry of[left,right]){
  const edges=new Map(),idx=geometry.index.array;
  for(let i=0;i<idx.length;i+=3)for(const [u,v]of[[idx[i],idx[i+1]],[idx[i+1],idx[i+2]],[idx[i+2],idx[i]]]){const key=u<v?`${u},${v}`:`${v},${u}`;edges.set(key,(edges.get(key)||0)+1);}
  assert([...edges.values()].every(n=>n===2),'each wing is a closed solid, including its edges');
 }
 const before=model.wings.map(w=>w.pivot.matrix.toArray());model.animate(1,1.5);model.root.updateMatrixWorld(true);
 assert.deepEqual(model.wings.map(w=>w.pivot.matrix.toArray()),before,'animation does not pull the closed wing covers apart');
 const legs=model.root.children.filter(o=>o.name.startsWith('leg-'));assert.equal(legs.length,6);
 model.root.traverse(o=>{if(o.isMesh)for(const v of o.geometry.attributes.position.array)assert(Number.isFinite(v));});
}
assert(!male.root.getObjectByName('female-red-marker'));
assert(female.root.getObjectByName('female-red-marker'));
console.log('PASS: face at head end, volumetric closed wing shells, joined seam, six legs, female marker and finite geometry');
