import {test} from 'node:test';
import assert from 'node:assert/strict';
import {FIGHTERS} from '../src/lib/fighters';
import {symbols} from '../src/lib/signatures';

test('each selectable fighter has all three special control icons',()=>{
 for(const fighter of FIGHTERS){
  const paths=symbols[fighter.id];
  assert.equal(paths?.length,3,fighter.name);
  assert.ok(paths.every(path=>path.startsWith('M')),fighter.name);
 }
});
