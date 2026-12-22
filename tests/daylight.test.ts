import {test} from 'node:test';
import assert from 'node:assert/strict';
import {daylight} from '../src/lib/daylight';
test('Local story lighting blends through dawn and dusk with stable midnight',()=>{
 const at=(hour:number,minute=0)=>daylight(new Date(2026,1,1,hour,minute));
 assert.deepEqual(at(23,59),at(0));
 assert.deepEqual(at(12),Array(3).fill('rgba(0,0,0,0)'));
 assert.notDeepEqual(at(6),at(6,30));
 assert.notDeepEqual(at(19),at(6,30));
 assert.deepEqual(at(22),at(4));
});
