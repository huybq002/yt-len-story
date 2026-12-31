import test from 'node:test';
import assert from 'node:assert/strict';
import {pose,ACTIONS,HOLD,hugSpacing} from '../engine/actions.js';
test('hug keeps neutral visible arms, without leaning into second actor',()=>{
 const p=pose(); ACTIONS.hug(p,2,1);
 assert.equal(p.hug,1); assert.equal(p.lean,0);
 assert.ok(p.arm.every(a=>a[1]>=.4)); assert.deepEqual(p.elbow,[0,0]);
});
test('spacing prevents overlapping bodies and respects distant or inactive actors',()=>{
 const a={x:-.37,z:0}, b={x:.37,z:0};
 const q=hugSpacing(a,b,1.05,1);
 assert.ok(Math.abs(b.x+q.x-(a.x-q.x)-1.05)<1e-9);
 assert.equal(hugSpacing(a,{x:3,z:0},1.05,1),null);
 assert.equal(hugSpacing(a,b,1.05,0),null);
 assert.deepEqual(hugSpacing(a,a,1,1),{x:.5,z:0});
});
test('one-hand hold maintains outward grip',()=>{
 const p=pose();ACTIONS.talk(p,1,1);HOLD.one(p,1,1);
 assert.ok(p.arm[0][1]>0);assert.equal(p.elbow[0],.5);
});
