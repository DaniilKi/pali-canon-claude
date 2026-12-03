// Own copied policy modules + synthetic metadata only; no project/runtime imports.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as old from './baseline-policy.mjs';
import * as next from './proposed-policy.mjs';
const input=JSON.parse(readFileSync(new URL('./INPUTS.json',import.meta.url)));
const priorTags=JSON.parse(readFileSync(new URL('./PRESERVED_TAGS.json',import.meta.url)));
const VRI='2d134ff9ef60f70a1eb03c9370580228811a3070';
const INDEX='apadana-thera-boundary29-v1', PIN=VRI+'-'+INDEX;
// Literal independent-oracle membership, not enumerated from proposed registry.
const NEW=Object.freeze(['tha-ap160','tha-ap161','tha-ap381','tha-ap382','tha-ap462','tha-ap463',
 'tha-ap467','tha-ap468','tha-ap484','tha-ap485','tha-ap494','tha-ap495','tha-ap500','tha-ap501',
 'tha-ap504','tha-ap505','tha-ap508','tha-ap509','tha-ap510','tha-ap511','tha-ap521','tha-ap522',
 'tha-ap531','tha-ap532','tha-ap546','tha-ap547','tha-ap550','tha-ap551','tha-ap552']);
const PAIR=VRI+'-apadana-thera105-106-v1',FOUR=VRI+'-apadana-thera333-336-v1';
const SIX=VRI+'-apadana-thera340-341-343-344-346-347-v1',TEN=VRI+'-apadana-thera-next10-v1',FRUIT=VRI+'-apadana-thera389-390-v1';
const PREVIOUS=Object.freeze({
 'tha-ap107':PAIR,'tha-ap108':PAIR,'tha-ap333':FOUR,'tha-ap334':FOUR,'tha-ap335':FOUR,'tha-ap336':FOUR,
 'tha-ap340':SIX,'tha-ap341':SIX,'tha-ap343':SIX,'tha-ap344':SIX,'tha-ap346':SIX,'tha-ap347':SIX,
 'tha-ap348':TEN,'tha-ap349':TEN,'tha-ap374':TEN,'tha-ap375':TEN,'tha-ap423':TEN,'tha-ap424':TEN,
 'tha-ap426':TEN,'tha-ap427':TEN,'tha-ap428':TEN,'tha-ap429':TEN,'tha-ap389':FRUIT,'tha-ap390':FRUIT,
});
const EXPECTED=Object.freeze({...PREVIOUS,...Object.fromEntries(NEW.map(id=>[id,PIN]))});
const held=['tha-ap535','tha-ap536','tha-ap538','tha-ap539','tha-ap540','tha-ap541','tha-ap542',
 'tha-ap556','tha-ap557','tha-ap558','tha-ap559','tha-ap560','tha-ap561','tha-ap562','tha-ap563'];
const route=id=>'#read?uid='+id;
const changed=id=>e=>e?.code==='READING_SOURCE_CHANGED'&&e.reopen===route(id);
const ambiguous=id=>e=>e?.code==='READING_LOCATOR_AMBIGUOUS'&&e.reopen===route(id);
const outcome=fn=>{try{return {returned:fn()};}catch(e){return {name:e.name,message:e.message,code:e.code,reopen:e.reopen};}};

test('frozen source/oracle pins and exact source-only delta',()=>{
 const sha=b=>createHash('sha256').update(b).digest('hex');
 const b=readFileSync(new URL('./baseline-policy.mjs',import.meta.url)),p=readFileSync(new URL('./proposed-policy.mjs',import.meta.url));
 assert.equal(sha(b),'c363c1633ce2092a39b5e5a86ccc5204e58fd77701c91f09780146e893ccf271');
 assert.equal(sha(p),input.proposed_policy.sha256);
 assert.equal(input.frozen_oracle.sha256,'07c3db24d8472416b68d1a1dc26f3785a5446aa6ef755dc9165404b04fae59c2');
 assert.deepEqual(input.new_UIDs,NEW);assert.equal(input.index_revision,INDEX);assert.equal(input.locator_revision,PIN);
 assert.equal(p.toString().replace(input.inserted_constants,'').replace(input.inserted_registration,''),b.toString());
 assert.equal(next.APADANA_BOUNDARY29_INDEX_REVISION,INDEX);assert.equal(next.APADANA_BOUNDARY29_LOCATOR_REVISION,PIN);
 assert.ok(INDEX.length<=40&&PIN.length<=100);
});

test('closed immutable53-entry registry preserves all24 prior bindings and exact order',()=>{
 assert.equal(Object.keys(PREVIOUS).length,24);assert.equal(NEW.length,29);
 assert.deepEqual(old.REPAIRED_CANONICAL_LOCATORS,PREVIOUS);
 assert.deepEqual(next.REPAIRED_CANONICAL_LOCATORS,EXPECTED);
 assert.deepEqual(Object.keys(next.REPAIRED_CANONICAL_LOCATORS),Object.keys(EXPECTED));
 assert.equal(Object.isFrozen(next.REPAIRED_CANONICAL_LOCATORS),true);
 assert.throws(()=>{next.REPAIRED_CANONICAL_LOCATORS['tha-ap159']=PIN;},TypeError);
});

for(const [id,pin] of Object.entries(EXPECTED))test('exact source/position gates '+id,()=>{
 assert.equal(next.requiredCanonicalRevision(id),pin);assert.equal(next.isRepairedCanonical(id,pin),true);
 assert.doesNotThrow(()=>next.assertCanonicalLocator(id,pin)); // fresh whole-unit read establishes current source
 assert.doesNotThrow(()=>next.assertCanonicalLocator(id,pin,{expected:pin,positional:true}));
 assert.throws(()=>next.assertCanonicalLocator(id,pin,{positional:true}),ambiguous(id));
 const invalidObserved=[undefined,null,false,0,NaN,{},[],new String(pin),Symbol('revision'),'',VRI,'bad',
  '0'.repeat(40)+'-'+pin.slice(41),pin+'x',pin.toUpperCase(),...Object.values(EXPECTED).filter(v=>v!==pin)];
 for(const revision of invalidObserved){
  assert.equal(next.isRepairedCanonical(id,revision),false);
  assert.throws(()=>next.assertCanonicalLocator(id,revision),changed(id));
  assert.throws(()=>next.assertCanonicalLocator(id,revision,{expected:pin,positional:true}),changed(id));
 }
 for(const expected of [null,false,0,{},[],new String(pin),Symbol('expected'),'',VRI,'bad',pin+'x'])
  assert.throws(()=>next.assertCanonicalLocator(id,pin,{expected,positional:true}),changed(id));
 assert.equal(next.canonicalReopenRoute({offset:9,source:'stale',ref:id+'/99999'},id),route(id));
 assert.equal(next.isCanonicalReopenRoute(route(id)),true);
 for(const extra of ['&offset=0','&ref='+id+'/1','&source='+pin,'#x','&uid='+id])
  assert.equal(next.isCanonicalReopenRoute(route(id)+extra),false);
});

test('all prior registered behavior is unchanged, including errors and pair helpers',()=>{
 for(const [id,pin] of Object.entries(PREVIOUS)){
  for(const revision of [undefined,VRI,pin,'bad',null])for(const options of [{},{positional:true},{expected:pin,positional:true},{expected:VRI}])
   assert.deepEqual(outcome(()=>next.assertCanonicalLocator(id,revision,options)),outcome(()=>old.assertCanonicalLocator(id,revision,options)));
  assert.equal(next.isApadanaPair(id),old.isApadanaPair(id));
  assert.equal(next.pairedReopenRoute({},id),old.pairedReopenRoute({},id));
 }
 for(const id of NEW){assert.equal(next.isApadanaPair(id),false);assert.equal(next.pairedReopenRoute({},id),null);}
});

test('outsiders, held owners, similar IDs and arbitrary namespaces get no new registration',()=>{
 const outsiders=[...held,'tha-ap159','tha-ap162','tha-ap380','tha-ap383','tha-ap461','tha-ap464','tha-ap466','tha-ap469',
  'tha-ap483','tha-ap486','tha-ap493','tha-ap496','tha-ap499','tha-ap502','tha-ap503','tha-ap506','tha-ap507',
  'tha-ap512','tha-ap520','tha-ap523','tha-ap530','tha-ap533','tha-ap545','tha-ap548','tha-ap549','tha-ap553',
  'tha-ap1600','tha-ap0160','tha-ap160/1','tha-ap160:1','thi-ap160','THA-AP160',' tha-ap160','tha-ap160 ',
  'mn10','constructor','__proto__','toString'];
 for(const id of outsiders){
  assert.equal(next.requiredCanonicalRevision(id),null);assert.equal(next.isRepairedCanonical(id,PIN),false);
  assert.equal(next.canonicalReopenRoute(null,id),null);assert.equal(next.isCanonicalReopenRoute(route(id)),false);
  assert.deepEqual(outcome(()=>next.assertCanonicalLocator(id,'synthetic-unregistered-revision',{positional:true})),
                   outcome(()=>old.assertCanonicalLocator(id,'synthetic-unregistered-revision',{positional:true})));
 }
 // This helper is not a general ID/namespace grammar validator. Preserve its
 // existing unregistered behavior; callers validate IDs and source grammar.
 assert.doesNotThrow(()=>next.assertCanonicalLocator('mn10','arbitrary',{expected:'arbitrary',positional:true}));
});

test('malformed ID behavior is documented precisely; no new generic type validator',()=>{
 for(const id of [undefined,null,false,0,NaN,{},[],['mn10'],Symbol('id')]){
  assert.equal(next.requiredCanonicalRevision(id),null);assert.equal(next.isRepairedCanonical(id,PIN),false);
  assert.equal(next.canonicalReopenRoute(null,id),null);assert.equal(next.isCanonicalReopenRoute(id),false);
 }
 for(const id of Object.keys(EXPECTED))for(const coercible of [new String(id),[id],{toString:()=>id}])
  assert.equal(next.requiredCanonicalRevision(coercible),EXPECTED[id],'Existing Object.hasOwn key coercion is retained, not advertised as type rejection');
 assert.throws(()=>next.requiredCanonicalRevision(Object.create(null)),TypeError);
 assert.throws(()=>old.requiredCanonicalRevision(Object.create(null)),TypeError);
 assert.doesNotThrow(()=>next.assertCanonicalLocator(null,VRI,{expected:VRI}),'Existing source-book null ID remains valid here');
});

test('44 prior AP tags and seven other tags retain existing finite-policy classification',()=>{
 assert.equal(priorTags.Apadana44.length,44);assert.equal(priorTags.other7.length,7);
 const rows=[...priorTags.Apadana44,...priorTags.other7],before=JSON.stringify(rows);
 assert.equal(priorTags.Apadana44.filter(r=>Object.hasOwn(PREVIOUS,r.id)).length,24);
 for(const row of rows){const revision=VRI+'-'+row.index_revision;
  assert.equal(next.requiredCanonicalRevision(row.id),old.requiredCanonicalRevision(row.id));
  for(const opts of [{},{positional:true},{expected:revision,positional:true},{expected:VRI}])
   assert.deepEqual(outcome(()=>next.assertCanonicalLocator(row.id,revision,opts)),outcome(()=>old.assertCanonicalLocator(row.id,revision,opts)));
 }
 assert.equal(JSON.stringify(rows),before,'Synthetic source-tag metadata is not rewritten');
});

test('finite expected inventory rejects omission, substitution and wrong namespace at equal counts',()=>{
 const requireExact=registry=>assert.deepEqual(registry,EXPECTED);
 for(const id of NEW){
  const missing={...EXPECTED};delete missing[id];assert.throws(()=>requireExact(missing));
  const substitute={...EXPECTED};delete substitute[id];substitute['tha-ap9999']=PIN;assert.throws(()=>requireExact(substitute));
  assert.throws(()=>requireExact({...EXPECTED,[id]:VRI+'-arbitrary-v1'}));
 }
});

test('policy-before-lookup contract refuses stale/missing pins before a synthetic vanished ref',()=>{
 for(const id of NEW)for(const expected of [undefined,VRI,PAIR,FOUR,SIX,TEN,FRUIT]){
  let lookedUp=0;
  const call=()=>{next.assertCanonicalLocator(id,PIN,{expected,positional:true});lookedUp++;throw Error('Synthetic vanished-ref lookup');};
  assert.throws(call,expected===undefined?ambiguous(id):changed(id));assert.equal(lookedUp,0);
 }
});

test('separate analyse ordering proposal defers synthetic canonical text materialization until after guard',()=>{
 function oldOrder(id,expected,segments){const segs=segments();next.assertCanonicalLocator(id,PIN,{expected,positional:true});return segs;}
 function proposedOrder(id,expected,segments){next.assertCanonicalLocator(id,PIN,{expected,positional:true});return segments();}
 for(const id of NEW)for(const expected of [undefined,VRI]){
  let oldReads=0,newReads=0;const predicate=expected===undefined?ambiguous(id):changed(id);
  assert.throws(()=>oldOrder(id,expected,()=>{oldReads++;return ['synthetic'];}),predicate);
  assert.throws(()=>proposedOrder(id,expected,()=>{newReads++;return ['synthetic'];}),predicate);
  assert.equal(oldReads,1);assert.equal(newReads,0);
  assert.deepEqual(proposedOrder(id,PIN,()=>['synthetic']),['synthetic']);
 }
});

test('synthetic saved notes/bookmarks/drafts/export bytes remain unchanged after refusals',()=>{
 for(const id of NEW){
  const saved={uid:id,ref:id+'/99999',offset:99998,source_commit:VRI,note:'Synthetic private local note'};
  const draft=new Map([[id+'/99999','Synthetic unsaved local draft']]);
  const before=JSON.stringify({saved:[saved],draft:[...draft]});
  assert.throws(()=>next.assertCanonicalLocator(id,PIN,{expected:saved.source_commit,positional:true}),changed(id));
  assert.equal(JSON.stringify({saved:[saved],draft:[...draft]}),before);
 }
});
