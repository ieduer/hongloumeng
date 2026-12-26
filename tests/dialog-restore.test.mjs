import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const app=readFileSync(new URL('../assets/js/app.js',import.meta.url),'utf8');
const record=(route,messages)=>({siteKey:'hlm',title:'紅樓夢助讀',recordKind:'conversation',recordKey:'first',payload:{meta:{route},messages}});
const pair=[{role:'user',content:'第一問'},{role:'assistant',content:'第一答'}];
function reader() {
  const elements=new Map(), calls=[], saves=[];
  const db={owner:'one',scope:'one',records:[record('#/read/2',pair),record('#/read/1',pair)]};
  function element() {
    return {children:[],value:'',textContent:'',classList:{add(){},remove(){},contains(){return false;}},style:{},
      appendChild(child){this.children.push(child);},replaceChildren(){this.children=[];},
      get childElementCount(){return this.children.length;},querySelector(){return null;}};
  }
  function get(selector) {if(!elements.has(selector))elements.set(selector,element());return elements.get(selector);}
  const service={scope:'one',id:()=>crypto.randomUUID(),async prepare(){this.scope=db.scope;}};
  const identity={createSessionKey:()=>crypto.randomUUID(),async api(path,options){
    calls.push(path);
    if(path==='/api/session')return {authenticated:!!db.owner,user:{slug:db.owner}};
    if(path.includes('context=1'))return {scope:db.scope};
    if(options.method==='PUT'){
      const body=structuredClone(options.body);
      assert.equal(body.expectedOwner,db.owner);
      saves.push(body);
      return {ok:true,record:{recordKey:body.recordKey,payload:{meta:body.meta}}};
    }
    if(db.onList)db.onList();
    return {records:db.records};
  }};
  const ctx=vm.createContext({
    window:{BdfzIdentity:identity,BdfzLearningRecords:service},AbortSignal,URLSearchParams,
    location:{hash:'#/read/1',href:'https://hlm.bdfz.net/#/read/1'},
    document:{readyState:'loading',querySelector:get,addEventListener(){},createElement:element},
    localStorage:{getItem:()=>null},
  });
  const run=script=>vm.runInContext(script,ctx);
  run(app);
  run("detailedCapture=()=>({saved:Promise.resolve(),operation:{operationId:'fixture'}});");
  const start=app.indexOf("  $('#ai-clear').onclick");
  run('(()=>{'+app.slice(start,app.indexOf("  document.addEventListener('keydown'",start))+'})();');
  return {run,db,ctx,get,calls,saves};
}

test('same page loads before continuation, carries the exact prior pair, and forks the saved snapshot',async()=>{
  const {run,ctx,get,calls,saves}=reader();
  await ctx.restoreDialog();
  assert.equal(get('#ai-log').children.length,2);
  assert.ok(calls.every(path=>path.startsWith('/api/')));
  assert.equal(saves.length,0);
  let turn;
  ctx.ask=(_prompt,_label,context)=>{turn=context;};
  get('#ai-input').value='第二問';
  get('#ai-send').onclick();
  assert.deepEqual(structuredClone(turn.history),[{question:'第一問',answer:'第一答'}]);
  await turn.confirmDialog();
  await ctx.archive('internal context','第二答',turn);
  assert.equal(saves.length,1);
  assert.notEqual(saves[0].recordKey,'first');
  assert.deepEqual(saves[0].messages.map(m=>m.content),['第一問','第一答','第二問','第二答']);
  get('#ai-clear').onclick();
  await ctx.restoreDialog();
  assert.equal(run('convo.length'),0);
  await ctx.restoreDialog(true);
  assert.equal(run('convo.length'),2);
});
test('legacy chapter prompts only restore the reader question, render safely and reject foreign contexts',async()=>{
  const {db,run,ctx,get}=reader();
  const prefix=run("BASE + String.fromCharCode(10) + '（讀者目前在讀第一回）讀者的問題：'");
  const row=db.records[1].payload.messages=[{role:'system',content:prefix+'<b>甲</b>'},{role:'assistant',content:'答'}];
  await ctx.restoreDialog();
  assert.equal(run('convo.length'),2);
  assert.equal(get('#ai-log').children[0].innerHTML,'&lt;b&gt;甲&lt;/b&gt;');
  ctx.clearDialog(true);
  row[0].content=prefix.replace('第一回','第二回')+'乙';
  await ctx.restoreDialog();
  assert.equal(run('convo.length'),0);
});
test('no history overwrite after typing, new chat, navigation, incomplete record or account change',async()=>{
  for (const change of [
    r=>{r.get('#ai-input').value='草稿';},r=>r.ctx.clearDialog(),r=>{r.ctx.location.hash='#/read/2';},
    r=>{r.db.records[1].payload.messages=[pair[0]];},r=>{r.db.owner='two';r.db.scope='two';},
  ]) {
    const r=reader();
    r.db.onList=()=>change(r);
    await r.ctx.restoreDialog();
    assert.equal(r.run('convo.length'),0);
    assert.equal(r.saves.length,0);
  }
});
test('hidden dialog stays concealed until verification and old turns disappear on account change',async()=>{
  const r=reader();
  await r.ctx.restoreDialog();
  r.ctx.maskDialog(true);
  assert.equal(r.get('#ai-log').inert,true);
  r.db.scope=r.db.owner='two';
  await r.ctx.resumeDialog();
  assert.equal(r.run('convo.length'),0);
  assert.equal(r.get('#ai-log').childElementCount,0);
});
