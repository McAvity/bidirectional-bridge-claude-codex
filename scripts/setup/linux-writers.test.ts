import { afterEach, describe, expect, it } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, symlinkSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
// @ts-expect-error standalone installer
import { findActiveUse } from './processes.mjs';
const roots:string[]=[];
afterEach(()=>{for(const p of roots.splice(0))rmSync(p,{recursive:true,force:true});});
const ok=(stdout:string)=>({status:0,stdout,stderr:''});
const tid='11111111-2222-3333-4444-555555555555';
function fixture(){
 const dir=mkdtempSync(join(tmpdir(),'linux-writers-'));roots.push(dir);
 const root=join(dir,'target'),home=join(dir,'codex'),proc=join(dir,'proc'),base=join(proc,'901');
 for(const p of [root,home,join(base,'fd')])mkdirSync(p,{recursive:true});
 writeFileSync(join(base,'comm'),'codex');writeFileSync(join(base,'cmdline'),'codex\0app-server\0');
 const stat=(start:string)=>`901 (codex with ) parens) S ${Array(18).fill('0').join(' ')} ${start}`;
 writeFileSync(join(base,'stat'),stat('123'));
 symlinkSync(home,join(base,'cwd'));symlinkSync(join(home,'thread-writer-locks',tid+'.lock'),join(base,'fd/3'));
 return {root,home,proc,base,stat};
}
describe('Linux shared writer attribution',()=>{
 it('allows unrelated live workspaces and sends bounded metadata only to the user reader',()=>{
  const f=fixture();const calls:any[]=[];
  const result=findActiveUse(f.root,{env:{},proc:f.proc,selfPid:100,execute:(command:string,args:string[],options:any)=>{
   calls.push({command,args,input:JSON.parse(options.input)});return ok(JSON.stringify({supported:true,active:false}));}});
  expect(result).toMatchObject({supported:true,entries:[]});expect(calls).toHaveLength(1);
  expect(calls[0]).toMatchObject({command:'python3',input:{pid:901,home:f.home,root:f.root,writer_ids:[tid]}});
  expect(JSON.stringify(result)).not.toContain(tid);
 });
 it('blocks target conversations and retains independently observed state holders',()=>{
  const f=fixture();symlinkSync(join(f.root,'.bridge/db'),join(f.base,'fd/4'));
  for(const active of [true,false]){
   const r=findActiveUse(f.root,{env:{},proc:f.proc,execute:()=>ok(JSON.stringify({supported:true,active}))});
   expect(r.supported).toBe(true);expect(r.entries[0].kinds).toContain('state-open');
   expect(r.entries[0].kinds.includes('client')).toBe(active);
  }
 });
 it('refuses unsupported metadata, mixed homes and a PID reused during the probe',()=>{
  const f=fixture();
  for(const report of [{supported:false},{supported:true},{supported:true,active:'false'}])
   expect(findActiveUse(f.root,{env:{},proc:f.proc,execute:()=>ok(JSON.stringify(report))}).code).toBe('CLIENT_WORKSPACE_UNKNOWN');
  expect(findActiveUse(f.root,{env:{},proc:f.proc,execute:()=>{writeFileSync(join(f.base,'stat'),f.stat('456'));return ok(JSON.stringify({supported:true,active:false}));}}).code).toBe('CLIENT_WORKSPACE_UNKNOWN');
  symlinkSync(join(f.root,'thread-writer-locks',tid+'.lock'),join(f.base,'fd/5'));
  expect(findActiveUse(f.root,{env:{},proc:f.proc,execute:()=>{throw Error('must not probe mixed homes');}}).code).toBe('CLIENT_WORKSPACE_UNKNOWN');
 });
 it('preserves observation failures instead of hiding them behind writer uncertainty',()=>{
  const f=fixture();mkdirSync(join(f.proc,'902'));mkdirSync(join(f.proc,'902/cmdline'));
  const r=findActiveUse(f.root,{env:{},proc:f.proc,execute:()=>{throw Error('must resolve procfs first');}});
  expect(r.supported).toBe(false);expect(r.code).not.toBe('CLIENT_WORKSPACE_UNKNOWN');expect(r.unreadable).toBeGreaterThan(0);
 });
 it('can inspect state without consulting client writers',()=>{
  const f=fixture();expect(findActiveUse(f.root,{env:{},proc:f.proc,inspectClientWriters:false,execute:()=>{throw Error('not needed');}})).toMatchObject({supported:true,entries:[]});
 });
 it.skipIf(process.platform!=='linux'||process.getuid?.()===0)('resolves privileged scan writers as the ordinary user and strips private metadata',()=>{
  const f=fixture();const pid=process.pid;const raw=readFileSync(`/proc/${pid}/stat`,'utf8');const start=raw.slice(raw.lastIndexOf(')')+2).split(/\s+/)[19];
  for(const active of [false,true]){
   const calls:string[]=[];
   const r=findActiveUse(f.root,{env:{CLAUDE_CODEX_BRIDGE_PROCESS_INSPECTION:'sudo'},selfPid:100,execute:(cmd:string,args:string[])=>{
    calls.push(cmd);if(cmd==='python3')return ok(JSON.stringify({supported:true,active}));
    const [uid,installer,root,nonce]=args.slice(-4);
    return ok(JSON.stringify({format:'bridge-process-observation/v1',observer_euid:0,uid:Number(uid),installer_pid:Number(installer),root,nonce,supported:true,entries:[],unreadable:0,client_workspace_unknown:true,client_writers:[{pid,home:f.home,writer_ids:[tid],start_time:start}]}));
   }});
   expect(calls).toEqual(['/usr/bin/sudo','python3']);expect(r.supported).toBe(true);expect(r.entries.length).toBe(active?1:0);expect(JSON.stringify(r)).not.toContain(tid);
  }
 });
});
