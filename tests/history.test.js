import {test} from 'node:test';
import assert from 'node:assert/strict';
import {addSearch,readHistory} from '../src/services/history.js';
test('newest first, no duplicates',()=>assert.deepEqual(addSearch(['a','Bluepeak'],' bluepeak '),['bluepeak','a']));
test('ignores empty queries',()=>assert.deepEqual(addSearch(['a'],'   '),['a']));
test('keeps 10',()=>{let l=[];for(let i=0;i<15;i++)l=addSearch(l,'q'+i);assert.equal(l.length,10);assert.equal(l[0],'q14')});
test('survives missing storage',()=>assert.deepEqual(readHistory(),[]));
