// Diagnostic branch only. Real Windows children with a deliberately stubbed
// owned taskkill executable; never a release or original-source acceptance gate.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync, spawnSync} from 'node:child_process';
import {copyFile, lstat, mkdir, mkdtemp, readFile, readdir, realpath, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {basename, delimiter, join, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {performance} from 'node:perf_hooks';

const BASE='e0a8b0a47657627b96961b47d3ed6c3ede8596b1';
const BEFORE='31b57009d667c0d88dfd73b849f0e9506e39ae9e26ab11b27b01cf0a3f9066f3';
const FIXTURE='497a0a682c563c0152667be174ee6c9959e64a7ee6a3bd478b3ed258c27df4da';
const sha=raw=>createHash('sha256').update(raw).digest('hex');
const report={schema:'owned-taskkill255-controlled-diagnostic-v1',status:'RUNNING',
 actual_platform:process.platform,node:process.versions.node,
 scope:{actual_engine_and_children:true,tool_executable_is_controlled_stub:true,
  actual_system_taskkill_behavior:false,platform_spoofed:false,
  original_python_tests_or_source_approval:false,release_or_all75_approval:false,
  target_signals_from_stub:false,descendant_tree_proof:false},results:[]};
const started=performance.now();
const initialCwd=process.cwd();
let activeAbort=null,owned=null;
const deadline=setTimeout(()=>activeAbort?.abort(),90000);
const saved=new Map();
function setEnv(key,value){if(!saved.has(key))saved.set(key,process.env[key]);process.env[key]=value;}
function restoreEnv(){for(const [key,value] of saved){if(value===undefined)delete process.env[key];else process.env[key]=value;}saved.clear();}
function absent(pid){try{process.kill(pid,0);return false;}catch(error){assert.equal(error.code,'ESRCH');return true;}}
const SHIM=String.raw`'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const sha=x=>require('node:crypto').createHash('sha256').update(x).digest('hex');
// This preload is inherited only by owned diagnostic descendants. It must
// synchronously exit before Node tries to load its /PID "script" argument.
assert.equal(process.platform,'win32');
// Native canonicalization handles the runner's RUNNER~1 versus RunnerAdmin
// spelling consistently; exact owned-path and physical-file checks still apply.
const exe=fs.realpathSync.native(process.execPath),expected=fs.realpathSync.native(process.env.PALI_DIAG_STUB_EXE);
assert.equal(exe.toLowerCase(),expected.toLowerCase());
const actualFile=fs.statSync(exe,{bigint:true}),expectedFile=fs.statSync(expected,{bigint:true});
assert.equal(actualFile.dev,expectedFile.dev);assert.equal(actualFile.ino,expectedFile.ino);
assert.equal(path.basename(exe).toLowerCase(),'taskkill.exe');
assert.equal(sha(fs.readFileSync(exe)),process.env.PALI_DIAG_STUB_SHA);
const root=fs.realpathSync.native(process.env.PALI_DIAG_CASE_ROOT);
const stat=fs.lstatSync(root);assert.ok(stat.isDirectory()&&!stat.isSymbolicLink());
const args=process.argv.slice(1);
fs.writeFileSync(path.join(root,'owned-tool-'+process.pid+'-probe.json'),JSON.stringify({
 schema:'owned-taskkill-stub-argv-probe-v1',tool_pid:process.pid,
 argv_count:args.length,selector_form:args[0]==='/PID'?'literal':args[0]===path.resolve('/PID')?'node-normalized-fixed-root':'unknown',
 pid_argument_is_positive_integer:/^[1-9][0-9]*$/.test(args[1]||''),
 tree_flag_exact:args[2]==='/T',force_flag_exact:args[3]==='/F'}),{flag:'wx'});
assert.equal(args.length,4);
assert.ok(args[0]==='/PID'||args[0]===path.resolve('/PID'));
assert.match(args[1],/^[1-9][0-9]*$/);assert.equal(args[2],'/T');assert.equal(args[3],'/F');
const pid=Number(args[1]);
let target=null;
for(const part of ['heavy','remaining']){
 const file=path.join(root,'ci-fixture-'+part+'.json');
 if(!fs.existsSync(file))continue;
 const s=fs.lstatSync(file);assert.ok(s.isFile()&&!s.isSymbolicLink());
 const row=JSON.parse(fs.readFileSync(file,'utf8'));
 assert.deepEqual(Object.keys(row),['pid','part','case','platform']);
 assert.equal(row.part,part);assert.equal(row.case,process.env.PALI_DIAG_FIXTURE_CASE);assert.equal(row.platform,'win32');
 if(row.pid===pid){assert.equal(target,null);target=row;}
}
assert.ok(target,'tool target must match this fresh fixture ownership marker');
const code=Number(process.env.PALI_DIAG_STUB_CODE);assert.ok([128,255,254].includes(code));
fs.writeFileSync(path.join(root,'owned-tool-'+process.pid+'.json'),JSON.stringify({
 schema:'owned-taskkill-stub-v1',tool_pid:process.pid,target_pid:pid,part:target.part,
 code,argv_pid_form:args[0]==='/PID'?'literal':'node-normalized-fixed-root',
 actual_platform:process.platform,executable_sha256:process.env.PALI_DIAG_STUB_SHA,
 target_signal_sent:false}),{flag:'wx'});
Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,150);
process.exit(code);
`;

async function main(){
 assert.equal(process.platform,'win32','native Windows required; do not spoof process.platform');
 assert.equal(process.argv.length,2);
 assert.ok(!process.env.NODE_OPTIONS,'diagnostic starts without inherited Node preloads');
 const pathKeys=Object.keys(process.env).filter(k=>k.toLowerCase()==='path');
 assert.equal(pathKeys.length,1,'one Windows case-insensitive path key required');
 const before=execFileSync('git',['show',BASE+':tests/helpers/partitioned-python.mjs'],
  {timeout:10000,maxBuffer:65536});assert.equal(sha(before),BEFORE);
 const current=await readFile('tests/helpers/partitioned-python.mjs');
 assert.notEqual(sha(current),BEFORE);
 const checker=await readFile('scripts/check-python-partitions.mjs','utf8');
 const match=checker.match(/^const FIXTURE_SOURCE=("(?:[^"\\]|\\.)*");$/m);
 assert.ok(match);const fixture=Buffer.from(JSON.parse(match[1]));assert.equal(sha(fixture),FIXTURE);
 owned=await mkdtemp(join(tmpdir(),'pali-taskkill255-owned-'));
 const bin=join(owned,'bin');await mkdir(bin);
 const exe=join(bin,'taskkill.exe'),shim=join(owned,'taskkill-shim.cjs');
 await copyFile(process.execPath,exe);await writeFile(shim,SHIM,{flag:'wx'});
 const executableSha=sha(await readFile(process.execPath));assert.equal(sha(await readFile(exe)),executableSha);
 const baseline=join(owned,'before.mjs');await writeFile(baseline,before,{flag:'wx'});
 const modules={before:await import(pathToFileURL(baseline).href),
  after:await import(pathToFileURL(resolve('tests/helpers/partitioned-python.mjs')).href)};
 report.before_helper_sha256=BEFORE;report.after_helper_sha256=sha(current);
 report.fixture_sha256=FIXTURE;report.copied_native_node_sha256=executableSha;
 setEnv(pathKeys[0],bin+delimiter+process.env[pathKeys[0]]);
 setEnv('NODE_OPTIONS','--require='+JSON.stringify(shim.replaceAll('\\','/')));
 setEnv('PALI_DIAG_STUB_EXE',await realpath(exe));setEnv('PALI_DIAG_STUB_SHA',executableSha);
 // A PATH entry alone did not establish which bare executable Windows used.
 // First launch ONLY the absolute owned executable; it never signals its PID.
 const startup=join(owned,'startup');await mkdir(startup);
 await writeFile(join(startup,'ci-fixture-heavy.json'),JSON.stringify({pid:process.pid,
  part:'heavy',case:'selected-missing',platform:'win32'}),{flag:'wx'});
 setEnv('PALI_DIAG_CASE_ROOT',startup);setEnv('PALI_DIAG_FIXTURE_CASE','selected-missing');setEnv('PALI_DIAG_STUB_CODE','255');
 const probe=spawnSync(exe,['/PID',String(process.pid),'/T','/F'],
  {cwd:bin,env:process.env,encoding:'utf8',timeout:3000,maxBuffer:4096,windowsHide:true});
 report.absolute_owned_startup={status:probe.status,signal:probe.signal,error_code:probe.error?.code??null,
  stdout_utf8:String(probe.stdout??'').slice(0,4096),stderr_utf8:String(probe.stderr??'').slice(0,4096)};
 assert.equal(probe.error,undefined);assert.equal(probe.status,255);assert.equal(probe.signal,null);
 const startupRecord=JSON.parse(await readFile(join(startup,'owned-tool-'+probe.pid+'.json'),'utf8'));
 assert.equal(startupRecord.target_pid,process.pid);assert.equal(startupRecord.code,255);
 assert.equal(startupRecord.target_signal_sent,false);assert.ok(absent(probe.pid));
 report.absolute_owned_startup.stub_record=startupRecord;
 // The engine keeps its exact bare taskkill command. This diagnostic-only cwd
 // contains the owned executable; each Python fixture still has explicit cwd.
 process.chdir(bin);assert.equal((await realpath(process.cwd())).toLowerCase(),(await realpath(bin)).toLowerCase());
 const specs=[['before',255,'selected-missing'],['after',128,'selected-missing'],
  ['after',255,'selected-missing'],['after',254,'selected-missing'],['after',255,'peer-failure']];
 let number=0;
 for(const suite of ['six-history','six-operation-scope'])for(const [version,code,caseKey] of specs){
  assert.ok(performance.now()-started<85000,'fixed diagnostic budget exhausted');
  report.current_case={suite,version,tool_exit:code,case:caseKey};
  const root=join(owned,'case-'+number++);await mkdir(root);await writeFile(join(root,'ci-python-partition-conformance.py'),fixture,{flag:'wx'});
  setEnv('PALI_DIAG_CASE_ROOT',root);setEnv('PALI_DIAG_FIXTURE_CASE',caseKey);setEnv('PALI_DIAG_STUB_CODE',String(code));
  activeAbort=new AbortController();let error=null;
  try{await modules[version].runPythonPartitionConformance({root,suiteKey:suite,caseKey,signal:activeAbort.signal});}
  catch(failure){error=failure;}finally{activeAbort=null;}
  assert.equal(error?.code,'ERR_PYTHON_PARTITIONS','original bad fixture must remain a failure');
  const d=error.diagnostics;assert.equal(d.status,'FAIL');assert.equal(d.platform,'win32');
  report.latest_controller={status:d.status,original_error_reason:error.message,children:d.children.map(c=>({part:c.part,
   pid:c.pid,terminal_observed:c.terminal_observed,closed:c.closed,exit:c.exit,signal:c.signal,
   protocol_error:c.protocol_error,cleanup_requested:c.cleanup_requested,
   cleanup_verified:c.cleanup_verified,cleanup_basis:c.cleanup_basis,
   cleanup_tool:c.cleanup_tool,cleanup_error:c.cleanup_error,cleanup_proof:c.cleanup_proof}))};
  assert.equal(d.child_timeout_ms,3000);assert.equal(d.global_outer_ms,5000);assert.equal(d.effective_cleanup_deadline_ms,4750);
  assert.equal(d.all_owned_children_closed,true);assert.equal(d.cleanup_tools_closed,true);
  for(const child of d.children){assert.equal(child.closed,true);assert.ok(absent(child.pid));}
  const files=(await readdir(root)).filter(n=>/^owned-tool-[1-9][0-9]*\.json$/.test(n));
  assert.ok(files.length>0,'controlled tool branch must actually execute');
  const tools=[];
  for(const file of files){const row=JSON.parse(await readFile(join(root,file),'utf8'));
   assert.equal(row.code,code);assert.equal(row.target_signal_sent,false);assert.ok(absent(row.tool_pid));
   assert.ok(d.children.some(c=>c.pid===row.target_pid&&c.part===row.part));tools.push(row);}
  const heavy=d.children.find(c=>c.part==='heavy'),remaining=d.children.find(c=>c.part==='remaining');
  if(caseKey==='selected-missing'){
   assert.equal(error.message,'Python partitions failed: Complete/selected unittest inventory drift');
   assert.equal(heavy.protocol_error,'Complete/selected unittest inventory drift');
   assert.equal(heavy.last_phase,'discovery');assert.equal(heavy.cleanup_requested,true);
   assert.equal(heavy.cleanup_tool.exit,code);
   if(version==='after'&&[128,255].includes(code)){
    assert.equal(heavy.cleanup_verified,true);assert.equal(heavy.cleanup_basis,'owned-exit-pid-absence');
    assert.deepEqual(heavy.cleanup_proof,{schema:'owned-child-exit-pid-absence-proof-v1',kind:'owned-exit-pid-absence',
     pid:heavy.pid,owned_process_identity:true,terminal_observed_at_tool_close:true,
     close_observed:true,exit:heavy.exit,signal:heavy.signal,tool_close_observed:true,
     tool_exit:code,tool_signal:null,tool_error:null,tool_deadline:false,within_deadline:true,
     pid_probe:{signal:0,outcome:'absent',error_code:'ESRCH'},descendants_verified:false});
   }else{assert.equal(heavy.cleanup_verified,false);assert.equal(heavy.cleanup_basis,'unverified');assert.equal(heavy.cleanup_proof,null);}
  }else{
   assert.deepEqual(remaining.cleanup_tool,{exit:255,signal:null,error:null});
   assert.ok(tools.some(row=>row.part==='remaining'&&row.target_pid===remaining.pid&&row.code===255),
    'the remaining live-child refusal must follow its actual controlled255 tool close');
   const target=suite==='six-history'
    ?'ci_partition_six_history.SixHistoryControls.test_02_cached_positive_does_not_hide_any_current_data_mutation'
    :'ci_partition_six_operation_scope.SixOperationScopeControls.test_04_new_public_calls_recheck_actual_data_despite_same_size_and_mtime';
   const terminals=[{test_id:target,outcome:'failure'}];
   assert.equal(heavy.last_phase,'runner_returned');assert.deepEqual(heavy.terminal_results,terminals);
   assert.deepEqual(JSON.parse(await readFile(join(root,'ci-fixture-heavy-finished.json'),'utf8')),
    {pid:heavy.pid,cleanup_done:true,tests_run:1,started_ids:[target],stopped_ids:[target],terminal_results:terminals});
   assert.ok(['Python partitions failed: Unsuccessful unittest result: failures',
    'Python partitions failed: Python heavy did not complete successfully'].includes(error.message),
   'the first controller reason must remain the genuine heavy unittest failure');
   assert.equal(remaining.cleanup_requested,true);assert.equal(remaining.cleanup_verified,false);
   assert.equal(remaining.cleanup_basis,'unverified');assert.equal(remaining.cleanup_proof,null);
   assert.ok(remaining.cleanup_fallback_history.some(x=>x.attempted&&x.operation==='owned-ChildProcess.kill'));
  }
  report.results.push({suite,version,tool_exit:code,case:caseKey,passed:true,original_error_reason:error.message,
   original_refusal_retained:true,actual_children_closed_and_absent:true,actual_tools_closed_and_absent:true,
   heavy_cleanup_basis:heavy.cleanup_basis,remaining_cleanup_basis:remaining.cleanup_basis,
   heavy_proof:heavy.cleanup_proof,controlled_tool_records:tools});
  await rm(root,{recursive:true,force:false});
 }
 assert.equal(report.results.length,10);report.status='PASS';
}
try{await main();}
catch(error){report.status='FAIL';report.failure={name:error.name,code:error.code??null,message:String(error.message).slice(0,4000)};process.exitCode=1;}
finally{
 clearTimeout(deadline);activeAbort?.abort();restoreEnv();
 try{process.chdir(initialCwd);}catch(error){report.status='FAIL';process.exitCode=1;
  report.cwd_restore_error={name:error.name,code:error.code??null};}
 report.seconds=(performance.now()-started)/1000;
 if(owned){
  try{
   const probes=[];
   for(const name of (await readdir(owned)).filter(n=>/^case-[0-9]+$/.test(n))){
    const root=join(owned,name);
    for(const file of (await readdir(root)).filter(n=>/^owned-tool-[1-9][0-9]*-probe\.json$/.test(n))){
     const raw=await readFile(join(root,file));assert.ok(raw.length<=1024);
     assert.ok(probes.length<40);probes.push({case_directory:name,...JSON.parse(raw)});
    }
   }
   report.controlled_tool_argv_probes=probes;
  }catch(error){
   report.probe_collection_error={name:error.name,code:error.code??null,message:String(error.message).slice(0,400)};
   report.status='FAIL';process.exitCode=1;
  }
 }
 // Remove only the unique tree after a complete positive ownership check.
 if(report.status==='PASS'&&owned){try{
   report.owned_tree_cleanup_retry_limit=3;report.owned_tree_cleanup_retry_delay_ms=100;
   await rm(owned,{recursive:true,force:false,maxRetries:3,retryDelay:100});}
  catch(error){report.status='FAIL';process.exitCode=1;report.owned_tree_cleanup_error={name:error.name,code:error.code??null};}}
 report.seconds=(performance.now()-started)/1000;
 report.owned_tree_retained_on_failure=report.status==='FAIL'&&owned!==null;
 console.log('TASKKILL255_DIAGNOSTIC:'+JSON.stringify(report));
}
