import assert from 'node:assert/strict';
import test from 'node:test';
import {formatFriendCode,parseFriendLookup,validAccountId} from '../src/lib/social-types';

const sample='8c469f27-5bc0-402a-a54b-496f5ab4ff48';
test('friend codes can be copied, typed case-insensitively and round-trip',()=>{
 assert.equal(formatFriendCode(sample),'TM-8C46-9F27-5BC0-402A');
 assert.deepEqual(parseFriendLookup(formatFriendCode(sample).toLowerCase()),{code:'8c469f275bc0402a'});
 assert.deepEqual(parseFriendLookup(' TM-8c46 9f27 5bc0 402a '),{code:'8c469f275bc0402a'});
});
test('exact username is normalized; incomplete queries and invalid account IDs are rejected',()=>{
 assert.deepEqual(parseFriendLookup(' Florian_1 '),{username:'florian_1'});
 assert.equal(parseFriendLookup('Florian*'),null);
 assert.equal(parseFriendLookup('TM-8c46'),null);
 assert.equal(parseFriendLookup('a'.repeat(61)),null);
 assert.equal(parseFriendLookup({username:'florian'}),null);
 assert.ok(validAccountId(sample));
 assert.equal(validAccountId(sample+'x'),false);
});
