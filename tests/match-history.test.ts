import {test} from 'node:test';
import assert from 'node:assert/strict';
import {settledRounds} from '../src/lib/match-history';

test('only completed valid rounds count in online history',()=>{
 const frame=(a:unknown,b:unknown,phase='over')=>({phase,players:[{wins:a},{wins:b}]});
 assert.deepEqual(settledRounds(frame(3,2)),[3,2]);
 assert.deepEqual(settledRounds(frame(0,3)),[0,3]);
 assert.deepEqual(settledRounds(frame(3,3)),[3,3]);
 for(const x of [null,{}, {phase:'over',players:[null,{}]},frame(2,2),frame(4,3),frame(3,-1),frame(3,'1'),frame(3,2.1),frame(3,0,'fight')])assert.equal(settledRounds(x),null);
});
