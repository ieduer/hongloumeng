/* =============================================================
   紅樓夢 · 整本書閱讀與北京卷真題
   前端重寫 2026-09-09
   ============================================================= */
'use strict';

const SITE_KEY = 'hlm';
const V = 'v=2026122902';


let detailedSession='';
let detailedGeneration=0;
const detailedPending=new Map();
function detailedContext(resourceKey=location.hash||'home') {
 detailedSession ||= window.BdfzLearningRecords?.id() || `hlm-session-${Date.now()}`;
 const captureScope=window.BdfzLearningRecords?.scope||null;
 const context={sessionKey:detailedSession,resourceKey,resourceVersion:'git-tree-sha1:c79b7229f408698998292fe046ddaca3f962a6b2',captureScope,generation:detailedGeneration,chapterId:resourceKey,chapterTitle:document.title||'紅樓夢',sourceContext:{route:location.hash}};
 context.pointerKey=captureScope?`hlm-learning-parent-v1:${captureScope}:${resourceKey}`:null;
 try{context.parentOperationId=context.pointerKey?localStorage.getItem(context.pointerKey)||'':'';}catch{context.parentOperationId='';}
 return context;
}
function detailedCurrent(context){return context.generation===detailedGeneration&&(window.BdfzLearningRecords?.scope||null)===context.captureScope;}
// The content, version, time and operation id are fixed when the action happens; only the owner may resolve later.
// At page load and right after a window focus the recorder is still being prepared, so a capture without an owner
// waits for it (bounded) instead of storing a row no one owns. A scope other than the one this page last recorded
// under (an account switch) is not adopted: that capture stays unattributed. The owner found is written into the
// context (with its parent pointer), so an ask and its request and reply stay on one owner.
let lastDetailedScope=null,detailedScopeWait=null;
function detailedOwner(context) {
 const previous=lastDetailedScope;
 // Captures waiting together share one wait and are recorded in the order they happened.
 detailedScopeWait ||= readyCaptureScope().catch(()=>null).finally(()=>{detailedScopeWait=null;});
 return detailedScopeWait.then(scope=>{
  context.ownerChecked=true;
  if(scope&&!context.captureScope&&(!previous||scope===previous)&&context.generation===detailedGeneration){
   context.captureScope=scope;context.pointerKey=`hlm-learning-parent-v1:${scope}:${context.resourceKey}`;
   if(!context.parentOperationId){try{context.parentOperationId=localStorage.getItem(context.pointerKey)||'';}catch{}}
  }
  return context.captureScope;
 });
}
function detailedCapture(action,content,options={},context=detailedContext()) {
 const service=window.BdfzLearningRecords;if(!service)return null;
 const fixed={...options,operationId:options.operationId||service.id(),occurredAt:options.occurredAt||new Date().toISOString()};
 // A draft revises the owner's last draft or submission on this resource.
 const build=()=>service.build(action,content,context,{parentOperationId:context.parentOperationId||'',...(action==='draft.edit'?{revisesOperationId:context.parentOperationId||''}:{}),...fixed,assessment:{scoringEligibility:'record_only',...options.assessment}});
 const returned=build();let operation=returned;
 const saved=(async()=>{
  // A late reply kept on its request's earlier owner does not count as this page's current owner.
  if(context.captureScope){if(context.captureScope===service.scope)lastDetailedScope=context.captureScope;}
  else if(!context.ownerChecked&&await detailedOwner(context)){lastDetailedScope=context.captureScope;operation=build();}
  // Pending (and retried) only in its final form, so a retry during the wait cannot store an ownerless copy.
  detailedPending.set(operation.operationId,{service,operation,context});
  await service.record(operation);detailedPending.delete(operation.operationId);if(['draft.edit','question.submit','answer.submit'].includes(action)&&context.pointerKey){try{localStorage.setItem(context.pointerKey,operation.operationId);}catch{}}
 })();
 saved.catch(()=>{context.storageFailure=true;const node=document.getElementById('learning-record-status');if(node)node.textContent='記錄尚未完整保存，請保留此頁並重試保存';recordFailure=true;syncRecordBar();});return{operation:returned,saved};
}
function detailedDraft(text,resourceKey) {
 detailedCapture('draft.edit',{text},{},detailedContext(resourceKey));
}
// The recorder's scope exists only after prepare() has resolved; a focus event re-identifies the recorder. Wait for
// it, bounded; a signed-out reader stays unattributed without a long wait.
async function readyCaptureScope(timeoutMs=4000) {
 const service=window.BdfzLearningRecords;
 if(!service)return null;
 if(service.scope)return service.scope;
 const deadline=Date.now()+timeoutMs;
 while(Date.now()<deadline){
  try{
   const remaining=Math.max(0,deadline-Date.now());
   const recorder=await Promise.race([service.prepare(),new Promise(resolve=>setTimeout(()=>resolve(null),remaining))]);
   return recorder?.scope||service.scope||null;
  }catch(error){
   if(error?.code==='LEARNING_LOGIN_REQUIRED')return null;
   await new Promise(resolve=>setTimeout(resolve,250));
  }
 }
 return service.scope||null;
}
async function retryDetailedStorage(){
 for(const [id,item]of [...detailedPending]){await item.service.record(item.operation);detailedPending.delete(id);item.context.storageFailure=false;if(['draft.edit','question.submit','answer.submit'].includes(item.operation.action)&&item.context.pointerKey){try{localStorage.setItem(item.context.pointerKey,item.operation.operationId);}catch{}}}
 return window.BdfzLearningRecords.retry();
}
let recordState='',recordCode='',recordFailure=false;
// 底部記錄條平時隱藏；只有保存失敗、待處理或仍有未保存項目時才顯示（可重試）。
// 未登入（LEARNING_LOGIN_REQUIRED）不是待處理：沒有東西等著保存，內容照常只存本機，所以不顯示。
const recordAlarm=()=>['needs_attention','storage_error'].includes(recordState)&&!(recordState==='needs_attention'&&recordCode==='LEARNING_LOGIN_REQUIRED');
function syncRecordBar(){const bar=document.getElementById('learning-record-bar');if(!bar)return;bar.hidden=!(recordFailure||detailedPending.size>0||recordAlarm());document.body.classList.toggle('lr-open',!bar.hidden);}
function initDetailedCapture() {
 const service=window.BdfzLearningRecords;if(!service)return;
 service.onState(s=>{recordState=s.status;recordCode=s.code||'';const node=document.getElementById('learning-record-status');if(node)node.textContent=s.status==='unattributed'?'記錄已保存在本機；身份未確認時的內容不會自動歸屬':s.status==='saved'?'學習記錄已同步':recordCode==='LEARNING_LOGIN_REQUIRED'?'尚未登入：學習記錄只保存在本機':['needs_attention','storage_error'].includes(s.status)?'學習記錄待處理，請保留此頁並重試':'學習記錄已在本機保存';syncRecordBar();});
 void service.prepare().catch(()=>{});
 document.getElementById('learning-record-retry')?.addEventListener('click',()=>retryDetailedStorage().then(()=>{recordFailure=false;},()=>{}).finally(syncRecordBar));
 window.addEventListener('bdfz:session-invalidated',()=>{detailedGeneration++;detailedSession='';chatDrafts.clear();clearDialog(true);});
}
/* ---------------- 小工具 ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');
const CN = '零一二三四五六七八九';
function cn(n) {
  if (n <= 10) return n === 10 ? '十' : CN[n];
  if (n < 20) return '十' + CN[n % 10];
  if (n < 100) return CN[Math.floor(n / 10)] + '十' + (n % 10 ? CN[n % 10] : '');
  const h = Math.floor(n / 100), r = n % 100;
  let s = CN[h] + '百';
  if (!r) return s;
  if (r < 10) return s + '零' + CN[r];
  return s + (r < 20 ? '十' + (r % 10 ? CN[r % 10] : '') : cn(r));
}
const chLabel = (n) => '第' + cn(n) + '回';

const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } },
};

const cache = {};
async function getJSON(path) {
  if (cache[path]) return cache[path];
  cache[path] = fetch(path + (path.includes('?') ? '&' : '?') + V)
    .then(r => { if (!r.ok) throw new Error(path + ' ' + r.status); return r.json(); })
    .catch(e => { delete cache[path]; throw e; });
  return cache[path];
}
const D = {
  chapters: () => getJSON('data/study/chapters.json'),
  exams: () => getJSON('data/study/exams.json'),
  people: () => getJSON('data/study/people.json'),
  poems: () => getJSON('data/study/poems.json'),
  plans: () => getJSON('data/study/plans.json'),
  method: () => getJSON('data/authored/method.json'),
  text: (n) => getJSON('data/text/ch' + String(n).padStart(3, '0') + '.json'),
  full: () => getJSON('data/hongloumeng.json'),
  research: () => getJSON('data/authored/research.json'),
  atlas: () => getJSON('data/study/atlas.json'),
};

/* ---------------- 進度（沿用舊版 itemKey 契約） ---------------- */
let readSet = new Set(store.get('hlm_read_progress', []));
const itemKey = (n) => 'chapter-第' + n + '章';
const isRead = (n) => readSet.has(itemKey(n));
function setRead(n, on) {
  const k = itemKey(n);
  if (on) readSet.add(k); else readSet.delete(k);
  store.set('hlm_read_progress', [...readSet]);
  detailedCapture('reading.marker',{chapterId:n,markedRead:on},{status:'succeeded'},detailedContext('chapter:'+n));
  syncProgress(n, on);
}
const identity = () => window.BdfzIdentity || null;
function syncProgress(n, done) {
  // A manual reading marker is a self-report, separate from server completion.
  identity()?.getSession?.().then(session => {
    if (!session?.authenticated) return;
    return fetch('https://my.bdfz.net/api/data-records', {
      method: 'PUT', credentials: 'include', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ siteKey: SITE_KEY, recordKind: 'event', recordKey: 'hlm:reading-marker:' + n,
        title: chLabel(n) + ' 閱讀標記', itemGroup: '紅樓夢', itemType: 'reading_self_report',
        contentFormat: 'hlm-reading-marker-v1', sourceUrl: location.href,
        payload: { chapterId: String(n), markedRead: done, scoringEligible: false } }),
    });
  })?.catch?.(() => {});
}

async function hydrateProgress() {
  const id = identity();
  if (!id || typeof id.api !== 'function') return;
  try {
    const payload = await id.api('/api/progress?site=' + encodeURIComponent(SITE_KEY));
    const items = Array.isArray(payload?.items) ? payload.items : [];
    let changed = false;
    items.forEach(it => {
      const k = String(it?.itemKey || '');
      if (!k.startsWith('chapter-')) return;
      if ((it.state === 'done' || Number(it.progressPercent) >= 100) && !readSet.has(k)) {
        readSet.add(k); changed = true;
      }
    });
    if (changed) { store.set('hlm_read_progress', [...readSet]); render(); }
  } catch (e) { /* 未登入或無資料，靜默 */ }
}

/* ---------------- 全域狀態 ---------------- */
const state = { chapters: null, route: null, peopleNames: null, renderId: 0 };
const prefs = Object.assign({ size: 19, lh: 2.05, width: 34 }, store.get('hlm_reader_prefs', {}));
function applyPrefs() {
  const r = document.documentElement.style;
  r.setProperty('--read-size', prefs.size + 'px');
  r.setProperty('--read-lh', prefs.lh);
  r.setProperty('--read-width', prefs.width + 'em');
  store.set('hlm_reader_prefs', prefs);
}

/* ---------------- 導覽（與 ly.bdfz.net 同一套：圖示主分區＋分區內第二列） ---------------- */
const icon = (name, size) => window.HLMIcon ? window.HLMIcon(name, size) : '';
const TABS = [
  { id: 'home', href: '#/', label: '今日', icon: 'house', match: h => h === '#/' || h === '' || h === '#' },
  { id: 'read', href: '#/read', label: '通讀', icon: 'book' },
  { id: 'exam', href: '#/exam', label: '真題', icon: 'cap' },
  { id: 'people', href: '#/people', label: '人物', icon: 'users' },
  { id: 'poems', href: '#/poems', label: '詩詞', icon: 'feather' },
  { id: 'atlas', href: '#/atlas', label: '圖譜', icon: 'compass' },
  { id: 'study', href: '#/plan', label: '修業', icon: 'chart', match: h => /^#\/(plan|method|research)/.test(h) },
  { id: 'play', href: '/play/', label: '石頭收服', icon: 'gem', external: true },
];
const SUBNAV = {
  atlas: [
    ['#/atlas/plot', '脈絡', 'activity'], ['#/atlas/fates', '命運', 'hourglass'], ['#/atlas/relations', '關係', 'waypoints'],
    ['#/atlas/family', '世系', 'tree'], ['#/atlas/map', '地圖', 'map'], ['#/atlas/time', '時序', 'clock'], ['#/atlas/frontier', '研究前沿', 'bulb'],
  ],
  study: [['#/plan', '進度', 'checks'], ['#/method', '讀法', 'notebook'], ['#/research', '論文導讀', 'file']],
};
function currentTab(cur) {
  return TABS.find(t => !t.external && (t.match ? t.match(cur) : cur.startsWith(t.href))) || null;
}
function renderTabs() {
  const cur = location.hash || '#/';
  const tab = currentTab(cur);
  $('#tabs').innerHTML = TABS.map(t => {
    const on = tab && tab.id === t.id;
    return `<a href="${t.href}" class="${on ? 'on' : ''}"${on ? ' aria-current="page"' : ''}>${icon(t.icon, 18)}<span>${t.label}</span></a>`;
  }).join('');
  const sub = tab && SUBNAV[tab.id], el = $('#subnav');
  if (!el) return;
  el.hidden = !sub;
  if (!sub) { el.innerHTML = ''; document.body.classList.remove('has-subnav'); return; }
  document.body.classList.add('has-subnav');
  const path = cur.split('?')[0];
  const active = sub.find(([h]) => path === h || path.startsWith(h + '/')) || (tab.id === 'atlas' ? sub[0] : null);
  el.innerHTML = '<div class="subnav-in">' + sub.map(([h, t, ic]) =>
    `<a href="${h}"${active && active[0] === h ? ' aria-current="page"' : ''}>${icon(ic, 16)}<span>${t}</span></a>`).join('') + '</div>';
}

/* =============================================================
   路由
   ============================================================= */
function parseRoute() {
  const h = (location.hash || '#/').slice(1);
  const [pathPart, queryPart] = h.split('?');
  const seg = pathPart.split('/').filter(Boolean);
  const q = new URLSearchParams(queryPart || '');
  return { seg, q, raw: h };
}

async function render() {
  window.ReaderCompletion.detach();
  const renderId = ++state.renderId;
  const r = parseRoute();
  state.route = r;
  renderTabs();
  const view = $('#view');
  view.className = 'wrap';
  window.scrollTo({ top: 0 });
  const page = r.seg[0] || '';
  try {
    if (!page) await viewHome(view);
    else if (page === 'read') await viewRead(view, r);
    else if (page === 'exam') await viewExam(view, r);
    else if (page === 'people') await viewPeople(view, r);
    else if (page === 'poems') await viewPoems(view, r);
    else if (page === 'plan') await viewPlan(view, r);
    else if (page === 'method') await viewMethod(view);
    else if (page === 'search') await viewSearch(view, r);
    else if (page === 'research') await viewResearch(view, r);
    else if (page === 'atlas') await viewAtlas(view, r);
    else view.innerHTML = '<p class="muted">找不到這一頁。<a href="#/">回首頁</a></p>';
  } catch (e) {
    if (renderId !== state.renderId) return;
    console.error(e);
    view.innerHTML = `<div class="card pad"><h3>載入失敗</h3><p class="muted small">${esc(e.message || e)}</p>
      <p><button class="btn" onclick="location.reload()">重新載入</button></p></div>`;
  }
  if (renderId === state.renderId) updateAIContext();
}

function skeleton(view, n = 6) {
  view.innerHTML = '<div class="card pad">' +
    Array.from({ length: n }, (_, i) => `<div class="skel" style="width:${90 - i * 7}%"></div>`).join('') +
    '</div>';
}

/* =============================================================
   今日
   ============================================================= */
function planState() {
  return Object.assign({ paceId: null, start: null }, store.get('hlm_plan', {}));
}
function localDate(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}
function planDayNumber(ps, today = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ps.start || '')) return null;
  const start = Date.parse(ps.start + 'T00:00:00Z');
  if (!Number.isFinite(start)) return null;
  const now = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.floor((now - start) / 86400000) + 1;
}

async function viewHome(view) {
  const renderId = state.renderId;
  skeleton(view, 5);
  const [chs, plans, poems, exams] = await Promise.all([D.chapters(), D.plans(), D.poems(), D.exams()]);
  if (renderId !== state.renderId) return;
  state.chapters = chs;
  const done = chs.items.filter(c => isRead(c.n)).length;
  const pct = Math.round(done / 120 * 100);
  const ps = planState();
  const plan = plans.plans.find(p => p.id === ps.paceId);
  const dayNo = planDayNumber(ps);
  const day = plan && dayNo ? plan.days[Math.min(Math.max(dayNo, 1), plan.total) - 1] : null;
  const doneDays = new Set(store.get('hlm_plan_done_' + (ps.paceId || 'x'), []));
  const last = store.get('hlm_last', null);

  const pool = poems.items.filter(p => p.lines.length >= 2 && p.explanation);
  const pick = pool[Math.floor(Math.random() * pool.length)];

  const R = 34, C = 2 * Math.PI * R;
  view.innerHTML = `
  <section class="hero">
    <div class="card pad today">
      ${day ? `
        <div class="d">${plan.name} · 第 ${dayNo > plan.total ? plan.total : dayNo} 天 / ${plan.total}${dayNo > plan.total ? '（已超出計畫期，可重新開始）' : ''}</div>
        <h2>${day.chapters.map(chLabel).join('、')}　${esc(day.titles.join(' ／ '))}</h2>
        <ul class="tasklist" id="today-tasks">
          ${day.tasks.map((t, i) => {
    const k = 'hlm_task_' + ps.paceId + '_' + day.d + '_' + i;
    const dn = store.get(k, false);
    return `<li class="${dn ? 'done' : ''}" data-k="${k}"><span class="k">${dn ? '✓' : ''}</span><span class="t">${esc(t)}</span></li>`;
  }).join('')}
        </ul>
        ${day.note ? `<p class="plan-note">◆ ${esc(day.note)}</p>` : ''}
        ${day.weekly ? `<p class="plan-note">◇ 本週回顧：${esc(day.weekly)}</p>` : ''}
        <p style="margin:16px 0 0"><a class="btn primary" href="#/read/${day.chapters[0]}">開始今天的閱讀</a>
          <a class="btn" href="#/plan">看完整計畫</a></p>
      ` : `
        <div class="d">尚未選擇進度計畫</div>
        <h2>先挑一個節奏，再開始讀</h2>
        <p class="muted small" style="margin:8px 0 14px">一百二十回不必硬啃。選一個能堅持下來的速度，每天的任務會自動排好——讀哪幾回、記哪幾首詩、練哪一道真題。</p>
        <div class="grid g3">
          ${plans.plans.map(p => `<button class="btn" data-pace="${p.id}">${esc(p.name)}</button>`).join('')}
        </div>
        <p class="muted tiny" style="margin-top:10px">也可以先<a href="#/read/1">直接從第一回讀起</a>。</p>
      `}
    </div>

    <div class="card pad">
      <div class="ring">
        <svg width="86" height="86" viewBox="0 0 86 86">
          <circle cx="43" cy="43" r="${R}" fill="none" stroke="var(--line)" stroke-width="7" />
          <circle cx="43" cy="43" r="${R}" fill="none" stroke="var(--zhu)" stroke-width="7"
            stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - done / 120)}"
            transform="rotate(-90 43 43)" />
        </svg>
        <div>
          <div class="n">${done}<span class="muted" style="font-size:15px"> / 120 回</span></div>
          <div class="muted small">已讀 ${pct}%${done ? '' : '　·　從第一回開始'}</div>
        </div>
      </div>
      ${last ? `<p style="margin:14px 0 0"><a class="btn" href="#/read/${last.n}">接著讀 ${chLabel(last.n)}</a></p>` : ''}
      <div style="margin-top:14px;padding-top:14px;border-top:1px dashed var(--line)" class="small muted">
        北京卷《紅樓夢》真題 <b class="zhu">${exams.items.length}</b> 道 ·
        詩詞判詞 <b class="zhu">${poems.items.length}</b> 篇 ·
        人物檔案 <b class="zhu">44</b> 位
      </div>
      <p style="margin:14px 0 0"><a class="btn primary" href="/play/">石頭收服</a>
        <span class="small muted">把判詞、人物、情節與北京卷、指考真題收成石靈</span></p>
    </div>
  </section>

  ${pick ? `
  <div class="poem-card" style="margin-bottom:18px">
    <div class="tiny muted" style="letter-spacing:.14em">偶隨書頁翻　拾得片語詩箋</div>
    <h3 style="margin-top:6px">${esc(pick.title)}${pick.chapters.length ? `<span class="muted" style="font-size:13px;font-family:var(--sans);margin-left:8px">${pick.chapters.map(chLabel).join('、')}</span>` : ''}</h3>
    <div class="lines">${esc(pick.lines.join('\n'))}</div>
    <p class="small muted" style="margin:0">${esc((pick.explanation || '').slice(0, 130))}${(pick.explanation || '').length > 130 ? '…' : ''}
      <a href="#/poems?q=${encodeURIComponent(pick.title)}">全文與註釋</a></p>
    ${pick.qualityNote ? `<p class="tiny muted">${esc(pick.qualityNote)}</p>` : ''}
  </div>` : ''}

  <section class="card pad home-atlas" id="home-atlas" aria-label="全書脈絡"><div class="skel"></div><div class="skel" style="width:70%"></div></section>

  <div class="grid g4">
    <a class="entry" href="#/exam"><div class="num">${exams.items.length}</div><h3>北京卷真題全編</h3>
      <p>2005—2026 年北京卷中全部涉及《紅樓夢》的試題，含原題、材料、答案要點與詳解。</p></a>
    <a class="entry" href="#/people"><div class="num">44</div><h3>人物分析</h3>
      <p>判詞歸屬、關鍵情節、名稱分布、易錯點，以及每個人對應哪一年的真題。</p></a>
    <a class="entry" href="#/poems"><div class="num">${poems.items.length}</div><h3>詩詞與判詞</h3>
      <p>依回目、人物、類別（判詞／十二支曲／詩社／燈謎／對聯）交叉檢索。</p></a>
    <a class="entry" href="#/method"><div class="num">七</div><h3>日常閱讀方法</h3>
      <p>日常閱讀、證據組織與十項自查，附論文導讀考點卡。</p></a>
  </div>`;
  D.atlas().then(atlas => {
    const box = $('#home-atlas');
    if (renderId !== state.renderId || !box) return;
    box.innerHTML = window.HLMAtlas.homeCard(atlas, { chLabel, esc, icon });
  }).catch(() => { const box = $('#home-atlas'); if (box) box.remove(); });

  $$('[data-pace]', view).forEach(b => b.onclick = () => {
    const today = new Date();
    store.set('hlm_plan', { paceId: b.dataset.pace, start: localDate(today) });
    render();
  });
  $$('#today-tasks li', view).forEach(li => li.onclick = () => {
    const k = li.dataset.k, now = !store.get(k, false);
    store.set(k, now);
    li.classList.toggle('done', now);
    $('.k', li).textContent = now ? '✓' : '';
  });
}

/* =============================================================
   通讀
   ============================================================= */
function tocHTML(chs, cur, filter) {
  const f = (filter || '').trim();
  let html = '', part = '';
  chs.items.forEach(c => {
    if (f && !(c.title.includes(f) || String(c.n) === f || (c.focus || '').includes(f))) return;
    if (!f && c.part !== part) {
      part = c.part;
      const p = chs.parts.find(x => x.name === part);
      html += `<div class="toc-part">${esc(part)}　${p ? p.from + '–' + p.to : ''}</div>`;
    }
    html += `<button class="toc-item ${c.n === cur ? 'on' : ''} ${isRead(c.n) ? 'read' : ''} ${c.exams.length ? 'has-exam' : ''}"
      data-n="${c.n}"><span class="n">${c.n}</span><span class="dot"></span><span>${esc(c.title)}</span></button>`;
  });
  return html || '<p class="muted small" style="padding:8px">沒有符合的回目。</p>';
}

async function viewRead(view, r) {
  const renderId = state.renderId;
  const chs = await D.chapters();
  if (renderId !== state.renderId) return;
  state.chapters = chs;
  const n = Math.min(120, Math.max(1, parseInt(r.seg[1] || (store.get('hlm_last', {}).n) || 1, 10) || 1));
  const meta = chs.items[n - 1];

  view.innerHTML = `
  <div class="reader-layout">
    <aside class="toc" id="toc">
      <button class="chip toc-toggle" id="toc-toggle">目錄 ▾</button>
      <input class="toc-search" id="toc-q" type="search" placeholder="搜回目（輸入字詞或回數）" />
      <div class="toc-list" id="toc-list">${tocHTML(chs, n, '')}</div>
      <p class="tiny muted toc-hint" style="margin:8px 2px 0">紅點＝該回有北京卷真題　·　數字後小點＝已讀</p>
    </aside>
    <section class="reader">
      <div class="reader-bar">
        <span class="chip">${esc(meta.part)}</span>
        <span class="chip qing">${meta.words} 字</span>
        ${meta.exams.length ? `<span class="chip gold">真題 ${meta.exams.length}</span>` : ''}
        <span class="spacer"></span>
        <button class="chip" id="mk-mode" title="開啟後點擊段落即可畫記">劃記</button>
        <button class="chip" id="fs-dec">A−</button>
        <button class="chip" id="fs-inc">A+</button>
        <button class="chip" id="lh-tog">行距</button>
        <button class="chip ${isRead(n) ? 'on' : ''}" id="mark-read">${isRead(n) ? '✓ 已讀' : '標記已讀'}</button>
      </div>
      <div class="ch-strip" id="ch-strip" aria-label="本回在全書中的位置"></div>
      <div class="reader-cols">
        <div>
          <h1 class="chapter-title">${chLabel(n)}　${esc(meta.title)}</h1>
          <div class="chapter-sub">${meta.focus ? esc(meta.focus) : '&nbsp;'}</div>
          <div class="chapter-body" id="body">${Array.from({ length: 8 }, () => '<div class="skel"></div>').join('')}</div>
          <div class="pager">
            ${n > 1 ? `<a class="btn" href="#/read/${n - 1}">← ${chLabel(n - 1)}</a>` : '<span></span>'}
            ${n < 120 ? `<a class="btn primary" href="#/read/${n + 1}">${chLabel(n + 1)} →</a>` : '<span class="muted small">全書終</span>'}
          </div>
        </div>
        <aside class="reader-side" id="side"></aside>
      </div>
    </section>
  </div>`;

  // 目錄
  $('#toc-q').oninput = (e) => { $('#toc-list').innerHTML = tocHTML(chs, n, e.target.value); bindToc(); };
  const bindToc = () => $$('#toc-list .toc-item').forEach(b => b.onclick = () => { location.hash = '#/read/' + b.dataset.n; });
  bindToc();
  const toc = $('#toc');
  if (matchMedia('(max-width:760px)').matches) toc.classList.add('collapsed');
  $('#toc-toggle').onclick = () => {
    const c = toc.classList.toggle('collapsed');
    $('#toc-toggle').textContent = c ? '目錄 ▾' : '目錄 ▴';
  };
  const onEl = $('#toc-list .toc-item.on');
  if (onEl && !toc.classList.contains('collapsed')) onEl.scrollIntoView({ block: 'center' });

  // 排版控制
  $('#fs-inc').onclick = () => { prefs.size = Math.min(26, prefs.size + 1); applyPrefs(); };
  $('#fs-dec').onclick = () => { prefs.size = Math.max(15, prefs.size - 1); applyPrefs(); };
  $('#lh-tog').onclick = () => { prefs.lh = prefs.lh >= 2.3 ? 1.75 : Math.round((prefs.lh + 0.25) * 100) / 100; applyPrefs(); };
  $('#mark-read').onclick = (e) => {
    const now = !isRead(n);
    setRead(n, now);
    e.target.classList.toggle('on', now);
    e.target.textContent = now ? '✓ 已讀' : '標記已讀';
    $$('#toc-list .toc-item').forEach(b => { if (+b.dataset.n === n) b.classList.toggle('read', now); });
  };

  // 側欄
  D.atlas().then(atlas => {
    const strip = $('#ch-strip');
    if (renderId !== state.renderId || !strip) return;
    strip.innerHTML = window.HLMAtlas.chapterStrip(atlas, n, { chLabel, esc, icon });
  }).catch(() => { const strip = $('#ch-strip'); if (strip) strip.remove(); });
  const [poems, exams, people, research] = await Promise.all([D.poems(), D.exams(), D.people(), D.research()]);
  if (renderId !== state.renderId) return;
  const sideParts = [];
  if (meta.exams.length) {
    sideParts.push(`<div class="card pad side-box"><h4>本回真題</h4><ul>${meta.exams.map(id => {
      const it = exams.items.find(x => x.id === id);
      return it ? `<li><a href="#/exam/${it.id}">${it.year} 年 · ${esc(it.topic)}</a></li>` : '';
    }).join('')}</ul></div>`);
  }
  if (meta.poems.length) {
    sideParts.push(`<div class="card pad side-box"><h4>本回詩詞</h4><ul>${meta.poems.map(id => {
      const p = poems.items.find(x => x.id === id);
      return p ? `<li><a href="#/poems?q=${encodeURIComponent(p.title)}">${esc(p.title)}</a></li>` : '';
    }).join('')}</ul></div>`);
  }
  if (meta.people.length) {
    sideParts.push(`<div class="card pad side-box"><h4>本回主要人物</h4><ul>${meta.people.map(p => {
      const has = people.items.some(x => x.name === p.name);
      return `<li>${has ? `<a href="#/people/${encodeURIComponent(p.name)}">${esc(p.name)}</a>` : esc(p.name)}
        <span class="muted tiny">${p.n}</span></li>`;
    }).join('')}</ul></div>`);
  }
  sideParts.push(`<div class="card pad side-box"><h4>助讀</h4>
    <p class="tiny muted" style="margin:0 0 8px">讀完寫三行：本回發生了什麼／誰變了／埋了什麼。</p>
    <button class="btn" id="ai-chapter" style="width:100%">請 AI 解讀本回</button></div>`);
  sideParts.push(researchLinks(research, 'chapters', n));
  $('#side').innerHTML = sideParts.join('');
  $('#ai-chapter').onclick = e => { openAI(e.currentTarget); askChapter(n, meta.title); };

  // 正文
  const doc = await D.text(n);
  if (renderId !== state.renderId) return;
  const marks = new Set(store.get('hlm_marks_' + n, []));
  const paras = doc.content.split(/\n+/).map(s => s.trim()).filter(Boolean);
  $('#body').innerHTML = paras.map((p, i) =>
    `<p data-i="${i}" data-seg="hlm:chapter:${n}:paragraph:${i}" class="${marks.has(i) ? 'mark' : ''}">${esc(p.replace(/^　+/, ''))}</p>`).join('');

  let markMode = false;
  $('#mk-mode').onclick = (e) => { markMode = !markMode; e.target.classList.toggle('on', markMode); };
  $('#body').onclick = (e) => {
    if (!markMode) return;
    const p = e.target.closest('p[data-i]');
    if (!p) return;
    const i = +p.dataset.i;
    if (marks.has(i)) { marks.delete(i); p.classList.remove('mark'); }
    else { marks.add(i); p.classList.add('mark'); }
    store.set('hlm_marks_' + n, [...marks]);
  };

  store.set('hlm_last', { n });
  window.ReaderCompletion.mount($('#body'), String(n), "p[data-seg]", "data-seg");
  window.scrollTo({ top: 0 });
}

/* =============================================================
   真題
   ============================================================= */
const TIER_LABEL = { core: '名著閱讀', micro: '微寫作', edge: '外圍' };

function examCardHTML(it, open) {
  return `<article class="card exam-item" id="ex-${it.id}">
    <button class="exam-head" data-id="${it.id}">
      <span class="exam-year">${it.year}</span>
      <span class="meta">
        <h3>${esc(it.topic)}</h3>
        <span class="sub">
          <span class="chip ${it.tier === 'core' ? 'on' : it.tier === 'micro' ? 'qing' : ''}">${TIER_LABEL[it.tier]}</span>
          <span>${/^[0-9]+[①-⑳]?$/.test(it.qNumber) ? '第 ' + esc(it.qNumber) + ' 題' : esc(it.qNumber)} · ${esc(it.type)}${it.score ? ' · ' + it.score + ' 分' : ''}</span>
          ${it.chapters.length ? `<span>涉及 ${it.chapters.slice(0, 4).map(chLabel).join('、')}${it.chapters.length > 4 ? '等' : ''}</span>` : ''}
        </span>
      </span>
      <span class="muted exam-toggle">${open ? '收合 ▴' : '展開 ▾'}</span>
    </button>
    ${open ? examBodyHTML(it) : ''}
  </article>`;
}

function examBodyHTML(it) {
  const ansKey = 'hlm_ans_' + it.id;
  return `<div class="exam-body">
    ${it.material ? `<div class="material"><span class="src">材料 · ${esc(it.material.source)}</span>${esc(it.material.text)}${it.material.footnote ? `\n\n<span class="src" style="margin:0">${esc(it.material.footnote)}</span>` : ''}</div>` : ''}
    <div class="qbox">${esc(it.stem)}</div>
    ${it.options ? `<ul class="opts">${it.options.map(o => `<li><b>${o.key}</b>${esc(o.text)}</li>`).join('')}</ul>` : ''}

    <div style="margin:14px 0">
      <div class="tiny muted" style="margin-bottom:6px">先自己寫一遍（只存在本機瀏覽器）</div>
      <textarea class="selfbox" data-ans="${ansKey}" placeholder="在此作答…">${esc(store.get(ansKey, ''))}</textarea>
    </div>

    <details class="anno">
      <summary>顯示答案與解析</summary>
      <div class="ans">
        <h4>答案</h4>
        <div class="body">${esc(it.answer)}</div>
        <p class="tiny muted" style="margin:8px 0 0">來源：${esc(it.answerSource)}${it.authorityNote ? '　·　' + esc(it.authorityNote) : ''}</p>
      </div>
      <div class="ans">
        <h4>解析</h4>
        <div class="body">${esc(it.analysis)}</div>
      </div>
      ${it.tips ? `<div class="ans"><h4>備考提示</h4><div class="body">${esc(it.tips)}</div></div>` : ''}
    </details>
    ${researchLinks(state.research, 'examIds', it.id)}

    <div class="filters" style="margin:14px 0 0">
      ${it.points.map(p => `<span class="chip">${esc(p)}</span>`).join('')}
      ${it.chapters.map(c => `<a class="chip qing" href="#/read/${c}">${chLabel(c)}</a>`).join('')}
      ${(it.people || []).map(p => state.peopleNames && state.peopleNames.has(p)
        ? `<a class="chip" href="#/people/${encodeURIComponent(p)}">${esc(p)}</a>`
        : `<span class="chip">${esc(p)}</span>`).join('')}
      <button class="chip gold" data-ai-exam="${it.id}">請 AI 批改我的作答</button>
    </div>
  </div>`;
}

async function viewExam(view, r) {
  const renderId = state.renderId;
  const [exams, people, research] = await Promise.all([D.exams(), D.people(), D.research()]);
  if (renderId !== state.renderId) return;
  state.peopleNames = new Set(people.items.map(x => x.name));
  state.research = research;
  const single = r.seg[1];
  if (single) {
    const it = exams.items.find(x => x.id === single);
    if (!it) { view.innerHTML = '<p class="muted">沒有這一題。<a href="#/exam">回真題列表</a></p>'; return; }
    view.className = 'wrap narrow';
    view.innerHTML = `<div class="page-head"><a class="small" href="#/exam">← 全部真題</a></div>` + examCardHTML(it, true);
    bindExam(view, exams);
    return;
  }

  const f = r.q.get('tier') || 'all';
  const TR = { core: 0, micro: 1, edge: 2 };
  const items = exams.items
    .filter(x => f === 'all' || x.tier === f)
    .sort((a, b) => (TR[a.tier] - TR[b.tier]) || (b.year - a.year));
  const byYear = {};
  exams.items.forEach(x => { byYear[x.tier] = (byYear[x.tier] || 0) + 1; });

  view.innerHTML = `
  <div class="page-head">
    <h1>北京卷《紅樓夢》真題全編</h1>
    <p>${esc(exams.meta.scope)}（${esc(exams.meta.years)}）。共 ${exams.items.length} 道：名著閱讀 ${byYear.core || 0} 道、微寫作 ${byYear.micro || 0} 道、外圍 ${byYear.edge || 0} 道。${esc(exams.meta.note)}</p>
  </div>
  <div class="card pad" style="margin-bottom:16px">
    <div class="small" style="line-height:1.9">
      <b>二十年一條線。</b>2005、2009 年只是題面出現書名；2014 年考一句詩對一個人；2017 年進入文學類文本末題與微寫作；
      2020 年以來，名著閱讀更重視材料分析與全書聯繫，具體題型、設問和分值以各年題面為準。
      備考要兼顧<b class="zhu">材料細讀與全書情節印證</b>；先看題幹要求，再決定使用哪些證據，不能預設每題都有相同的兩問結構。
    </div>
  </div>
  <div class="filters">
    ${[['all', '全部'], ['core', '名著閱讀（核心）'], ['micro', '微寫作'], ['edge', '外圍']].map(([k, t]) =>
    `<a class="chip ${f === k ? 'on' : ''}" href="#/exam?tier=${k}">${t}</a>`).join('')}
  </div>
  <div id="exam-list">${items.map(it => examCardHTML(it, false)).join('')}</div>`;
  bindExam(view, exams);
}

function bindExam(root, exams) {
  $$('.exam-head', root).forEach(h => h.onclick = () => {
    const art = h.parentElement;
    const it = exams.items.find(x => x.id === h.dataset.id);
    const isOpen = !!$('.exam-body', art);
    if (isOpen) { $('.exam-body', art).remove(); $('.exam-toggle', h).textContent = '展開 ▾'; }
    else {
      art.insertAdjacentHTML('beforeend', examBodyHTML(it));
      $('.exam-toggle', h).textContent = '收合 ▴';
      bindExamBody(art, it);
    }
  });
  $$('.exam-item', root).forEach(art => {
    const it = exams.items.find(x => 'ex-' + x.id === art.id);
    if (it && $('.exam-body', art)) bindExamBody(art, it);
  });
}
function bindExamBody(art, it) {
  const ta = $('textarea[data-ans]', art);
  if (ta) ta.oninput = () => { detailedDraft(ta.value,'exam:'+it.id);store.set(ta.dataset.ans, ta.value); };
  const btn = $('[data-ai-exam]', art);
  if (btn) btn.onclick = e => { openAI(e.currentTarget); askExam(it, ta ? ta.value : ''); };
}

/* =============================================================
   人物
   ============================================================= */
async function viewPeople(view, r) {
  const renderId = state.renderId;
  const [people, exams, poems, research] = await Promise.all([D.people(), D.exams(), D.poems(), D.research()]);
  if (renderId !== state.renderId) return;
  const name = r.seg[1] ? decodeURIComponent(r.seg[1]) : null;

  if (name) {
    const p = people.items.find(x => x.name === name);
    if (!p) { view.innerHTML = '<p class="muted">查無此人。<a href="#/people">回人物列表</a></p>'; return; }
    view.className = 'wrap narrow';
    const max = Math.max(...p.dist, 1);
    view.innerHTML = `
    <div class="page-head"><a class="small" href="#/people">← 全部人物</a></div>
    <div class="card pad" style="margin-bottom:14px">
      <div class="person-head">
        <h1>${esc(p.name)}</h1>
        <span class="chip">${esc(p.group)}</span>
        ${p.aliases.length ? `<span class="muted small">又稱 ${p.aliases.map(esc).join('、')}</span>` : ''}
      </div>
      <p style="margin:10px 0 0;font-size:15px">${esc(p.tagline)}</p>
      <div class="filters" style="margin-top:12px">
        <a class="chip qing" href="#/read/${p.firstChapter}">導讀 ${chLabel(p.firstChapter)}</a>
        <span class="chip">名稱匹配 ${p.mentions} 次</span>
        ${p.peakChapters.slice(0, 4).map(c => `<a class="chip" href="#/read/${c}">重場 ${chLabel(c)}</a>`).join('')}
      </div>
      <div style="margin-top:14px">
        <div class="tiny muted" style="margin-bottom:4px">名稱在正文的匹配分布（第 1 – 120 回）</div>
        <div class="spark" style="height:40px">${p.dist.map((v, i) =>
      `<i style="height:${Math.max(1, v / max * 100)}%" title="${chLabel(i + 1)}：${v}"></i>`).join('')}</div>
      </div>
    </div>

    <div id="p-fate"></div>

    ${p.poems.length ? `<div class="card pad" style="margin-bottom:14px">
      <h3 style="font-size:17px">判詞與曲</h3>
      ${p.poems.map(id => {
        const q = poems.items.find(x => x.id === id);
        if (!q) return '';
        return `<div style="margin-top:12px">
          <div class="small" style="color:var(--zhu)">${esc(q.title)}</div>
          <div class="lines" style="font-family:var(--serif);font-size:16px;line-height:2;white-space:pre-line;margin:6px 0">${esc(q.lines.join('\n'))}</div>
          ${q.explanation ? `<p class="small muted" style="margin:0">${esc(q.explanation.slice(0, 160))}${q.explanation.length > 160 ? '…' : ''} <a href="#/poems?q=${encodeURIComponent(q.title)}">全文</a></p>` : ''}
          ${q.qualityNote ? `<p class="tiny muted">${esc(q.qualityNote)}</p>` : ''}
        </div>`;
      }).join('')}
    </div>` : ''}

    <div class="card pad" style="margin-bottom:14px">
      <h3 style="font-size:17px">形象要點</h3>
      <ul class="bullet" style="margin-top:10px">${p.traits.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
    </div>

    <div class="card pad" style="margin-bottom:14px">
      <h3 style="font-size:17px">關鍵情節</h3>
      <p class="tiny muted" style="margin:4px 0 10px">依題目要求選擇情節並回讀原文，說清言行如何支持判斷，不機械套用例子。</p>
      ${p.keyScenes.map(s => `<div class="scene"><a class="ch" href="#/read/${s.ch}">${chLabel(s.ch)}</a><span>${esc(s.text)}</span></div>`).join('')}
    </div>

    <div class="card pad" style="margin-bottom:14px">
      <h3 style="font-size:17px">易錯與常考角度</h3>
      <ul class="bullet" style="margin-top:10px">${p.pitfalls.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
    </div>

    ${researchLinks(research, 'people', p.name)}
    ${p.examIds.length ? `<div class="card pad">
      <h3 style="font-size:17px">關聯真題</h3>
      <ul class="bullet" style="margin-top:10px">${p.examIds.map(id => {
      const it = exams.items.find(x => x.id === id);
      return it ? `<li><a href="#/exam/${it.id}">${it.year} 年北京卷 · ${esc(it.topic)}</a><span class="muted tiny">（${TIER_LABEL[it.tier]}${it.score ? '，' + it.score + ' 分' : ''}）</span></li>` : '';
    }).join('')}</ul>
    </div>` : ''}
    <p style="margin-top:16px"><button class="btn" id="ai-person">請 AI 就這個人物出一道模擬題</button></p>`;
    $('#ai-person').onclick = e => { openAI(e.currentTarget); askPerson(p); };
    D.atlas().then(atlas => {
      const box = $('#p-fate');
      if (renderId !== state.renderId || !box) return;
      box.innerHTML = window.HLMAtlas.personCard(atlas, p.name, { chLabel, esc, icon });
    }).catch(() => {});
    window.scrollTo({ top: 0 });
    return;
  }

  const groups = people.groups.filter(g => people.items.some(p => p.group === g));
  view.innerHTML = `
  <div class="page-head">
    <h1>人物分析</h1>
    <p>44 位人物：判詞歸屬、形象要點、可直接引用的關鍵情節（含回目）、易錯點，以及該人物對應哪一年的北京卷真題。柱狀圖按姓名與別名在正文的字面匹配統計，供定位閱讀；共用稱謂或同名詞可能誤計，不等於實際出場次數。</p>
    <p class="filters" style="margin-top:12px"><a class="chip" href="#/atlas/fates">${icon('hourglass', 14)} 命運時間線</a><a class="chip" href="#/atlas/relations">${icon('waypoints', 14)} 人物關係網</a><a class="chip" href="#/atlas/family">${icon('tree', 14)} 賈府世系</a></p>
  </div>
  ${groups.map(g => `
    <h2 style="font-size:18px;margin:22px 0 10px;letter-spacing:.06em">${esc(g)}</h2>
    <div class="people-grid">
      ${people.items.filter(p => p.group === g).map(p => {
    const max = Math.max(...p.dist, 1);
    return `<a class="p-card" href="#/people/${encodeURIComponent(p.name)}">
          <h3>${esc(p.name)}${p.examIds.length ? `<span class="chip gold" style="margin-left:7px;font-size:11px">真題 ${p.examIds.length}</span>` : ''}</h3>
          <div class="tl">${esc(p.tagline)}</div>
          <div class="spark">${p.dist.map(v => `<i style="height:${Math.max(1, v / max * 100)}%"></i>`).join('')}</div>
        </a>`;
  }).join('')}
    </div>`).join('')}`;
}

/* =============================================================
   詩詞
   ============================================================= */
async function viewPoems(view, r) {
  const renderId = state.renderId;
  const [poems, chs, people] = await Promise.all([D.poems(), D.chapters(), D.people()]);
  if (renderId !== state.renderId) return;
  state.peopleNames = new Set(people.items.map(x => x.name));
  const kind = (r.q.get('kind') || 'all').replace('判詞', '判词');
  const q = (r.q.get('q') || '').trim();
  const kinds = ['判词', '红楼梦十二支曲', '诗词', '对联匾额', '灯谜谶语', '诔赋', '歌谣曲词'];
  let items = poems.items.filter(p => kind === 'all' || p.kind === kind);
  if (q) items = items.filter(p => p.title.includes(q) || p.lines.join('').includes(q)
    || [p.explanation, p.annotations, p.appreciation].some(t => (t || '').includes(q)) || p.people.some(n => n.includes(q)));

  view.innerHTML = `
  <div class="page-head">
    <h1>詩詞與判詞</h1>
    <p>現收 ${poems.items.length} 篇詩詞曲賦、判詞、對聯與燈謎，附原註與鑑賞，並標明所在回目與歸屬人物。
      第五回的判詞與《紅樓夢》十二支曲是全書的「壓縮檔案」，也是北京卷 2020 年真題的直接出處。</p>
  </div>
  ${kind === '判词' ? `<p class="plan-note">${esc(poems.meta.verdictNote)}</p><p class="small"><a href="#/research/method-8">怎樣讀判詞：圖像、字詞、人物與後文互證</a></p>` : ''}
  <div class="filters">
    <a class="chip ${kind === 'all' ? 'on' : ''}" href="#/poems">全部 ${poems.items.length}</a>
    ${kinds.map(k => {
    const n = poems.items.filter(p => p.kind === k).length;
    return n ? `<a class="chip ${kind === k ? 'on' : ''}" href="#/poems?kind=${encodeURIComponent(k)}">${esc(k)} ${n}</a>` : '';
  }).join('')}
  </div>
  <div class="card pad" style="margin-bottom:16px">
    <input class="toc-search" id="pq" type="search" aria-label="搜尋詩詞與判詞" placeholder="搜詩題、詩句、人物或註解…" value="${esc(q)}" />
  </div>
  <div>${items.length ? items.map(p => `
    <article class="card poem-item">
      <h3>${esc(p.title)}${p.kind === '判词' ? ' · ' + p.people.map(esc).join('、') : ''}</h3>
      <div class="filters" style="margin:6px 0 0">
        <span class="chip">${esc(p.kind)}</span>
        ${p.chapters.map(c => `<a class="chip qing" href="#/read/${c}">${chLabel(c)}</a>`).join('')}
        ${p.people.map(n => state.peopleNames && state.peopleNames.has(n)
          ? `<a class="chip gold" href="#/people/${encodeURIComponent(n)}">${esc(n)}</a>`
          : `<span class="chip gold">${esc(n)}</span>`).join('')}
      </div>
      ${p.lines.length ? `<div class="lines">${esc(p.lines.join('\n'))}</div>` : ''}
      ${p.painting ? `<p class="note"><b>【畫面】</b>${esc(p.painting)}</p>` : ''}
      ${p.text ? `<details class="anno"><summary>原資料全文</summary><p class="note">${esc(p.text)}</p></details>` : ''}
      ${p.explanation ? `<p class="note"><b>【說明】</b>${esc(p.explanation)}</p>` : ''}
      ${p.appreciation ? `<details class="anno"><summary>鑑賞</summary><p class="note">${esc(p.appreciation)}</p></details>` : ''}
      ${p.sourceNote ? `<p class="note">${esc(p.sourceNote)}</p>` : ''}
      ${p.qualityNote ? `<p class="tiny muted">${esc(p.qualityNote)}</p>` : ''}
      ${p.source && /^https?:\/\//.test(p.source) ? `<p class="tiny"><a href="${esc(p.source)}" target="_blank" rel="noopener noreferrer">詩詞來源</a></p>` : ''}
      ${p.annotations ? `<details class="anno"><summary>註釋</summary><p class="note">${esc(p.annotations)}</p></details>` : ''}
    </article>`).join('') : '<p class="muted">沒有符合的詩詞。</p>'}</div>`;

  const pq = $('#pq');
  pq.onkeydown = (e) => { if (e.key === 'Enter') location.hash = '#/poems?' + (kind !== 'all' ? 'kind=' + encodeURIComponent(kind) + '&' : '') + 'q=' + encodeURIComponent(pq.value.trim()); };
}

/* =============================================================
   進度
   ============================================================= */
async function viewPlan(view, r) {
  const renderId = state.renderId;
  const [plans, chs] = await Promise.all([D.plans(), D.chapters()]);
  if (renderId !== state.renderId) return;
  state.chapters = chs;
  const ps = planState();
  const pid = r.q.get('pace') || ps.paceId || 'steady60';
  const plan = plans.plans.find(p => p.id === pid) || plans.plans[1];
  const dayNo = ps.paceId === plan.id ? planDayNumber(ps) : null;
  const doneKey = 'hlm_plan_done_' + plan.id;
  const doneDays = new Set(store.get(doneKey, []));

  view.innerHTML = `
  <div class="page-head">
    <h1>每日進度建議</h1>
    <p>三種節奏，任選其一。每天的任務由回目自動排定：讀哪幾回、想什麼、誦哪幾首詩、練哪一道真題，
      再加一條固定動作——寫三行筆記。每七天有一次回顧，重要節點附有停頓建議。</p>
  </div>

  <div class="grid g3" style="margin-bottom:18px">
    ${plans.plans.map(p => `
      <div class="card pad ${p.id === plan.id ? '' : ''}" style="${p.id === plan.id ? 'border-color:var(--zhu)' : ''}">
        <h3 style="font-size:17px">${esc(p.name)}</h3>
        <p class="small muted" style="margin:6px 0 12px;min-height:3.4em">${esc(p.desc)}</p>
        <a class="btn ${p.id === plan.id ? 'primary' : ''}" href="#/plan?pace=${p.id}">查看</a>
        <button class="btn" data-start="${p.id}">${ps.paceId === p.id ? '重設起始日' : '選這個'}</button>
      </div>`).join('')}
  </div>

  <div class="card pad" style="margin-bottom:16px">
    ${ps.paceId === plan.id && ps.start
      ? `<div class="small">起始日 <b>${esc(ps.start)}</b>　·　今天是第 <b class="zhu">${dayNo}</b> 天　·　已完成 <b>${doneDays.size}</b> / ${plan.total} 天
         <button class="btn" style="margin-left:10px" id="reset-plan">重新開始</button></div>`
      : `<div class="small muted">尚未把這個節奏設為進行中的計畫。點上方「選這個」即可從今天算起。</div>`}
  </div>

  <div class="card pad">
    ${plan.days.map(d => `
      <div class="plan-day ${dayNo === d.d ? 'today' : ''} ${doneDays.has(d.d) ? 'done' : ''}" data-d="${d.d}">
        <div class="dn">${d.d}</div>
        <div>
          <h4>${d.chapters.map(chLabel).join('、')}　<span class="muted" style="font-weight:400">${esc(d.titles.join(' ／ '))}</span></h4>
          <ul>${d.tasks.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
          ${d.note ? `<p class="plan-note">◆ ${esc(d.note)}</p>` : ''}
          ${d.weekly ? `<p class="plan-note">◇ 週回顧：${esc(d.weekly)}</p>` : ''}
          <p style="margin:8px 0 0">
            <a class="chip qing" href="#/read/${d.chapters[0]}">開始讀</a>
            <button class="chip ${doneDays.has(d.d) ? 'on' : ''}" data-done="${d.d}">${doneDays.has(d.d) ? '✓ 完成' : '標記完成'}</button>
          </p>
        </div>
      </div>`).join('')}
  </div>`;

  $$('[data-start]', view).forEach(b => b.onclick = () => {
    store.set('hlm_plan', { paceId: b.dataset.start, start: localDate() });
    location.hash = '#/plan?pace=' + b.dataset.start;
    render();
  });
  const rp = $('#reset-plan');
  if (rp) rp.onclick = () => { store.set('hlm_plan', { paceId: plan.id, start: localDate() }); render(); };
  $$('[data-done]', view).forEach(b => b.onclick = () => {
    const d = +b.dataset.done;
    if (doneDays.has(d)) doneDays.delete(d); else doneDays.add(d);
    store.set(doneKey, [...doneDays]);
    b.classList.toggle('on', doneDays.has(d));
    b.textContent = doneDays.has(d) ? '✓ 完成' : '標記完成';
    b.closest('.plan-day').classList.toggle('done', doneDays.has(d));
  });
  const t = $('.plan-day.today', view);
  if (t) t.scrollIntoView({ block: 'center' });
}

/* =============================================================
   讀法
   ============================================================= */
async function viewMethod(view) {
  const renderId = state.renderId;
  const [m, research] = await Promise.all([D.method(), D.research()]);
  if (renderId !== state.renderId) return;
  view.className = 'wrap narrow';
  view.innerHTML = `
  <div class="page-head"><h1>${esc(m.meta.title)}</h1><p>${esc(m.meta.lead)}</p></div>
  ${m.sections.map(s => `
    <section class="method-sec">
      <h2>${esc(s.title)}</h2>
      ${s.blocks.map(b => `<div class="card pad method-block">
        ${b.h ? `<h4>${esc(b.h)}</h4>` : ''}
        <p>${esc(b.p)}</p>
      </div>`).join('')}
    </section>`).join('')}
  <div class="card pad">
    <h3 style="font-size:17px">論文導讀：十項閱讀自查</h3>
    <p class="small muted">依漆永祥「十宜十忌」整理，逐項附論文頁碼、閱讀任務與自查問題。</p>
    ${research.items.filter(x => x.sourceId === 'qi-method-2025').map(x => `<p class="small"><a href="#/research/${x.id}">${esc(x.title)}</a></p>`).join('')}
    <p><a class="btn" href="#/research">閱讀兩篇論文的全部考點卡</a></p>
    <h3 style="font-size:17px">接下來</h3>
    <p class="small muted" style="margin:8px 0 12px">方法要落到具體的一天上才有用。</p>
    <a class="btn primary" href="#/plan">挑一個進度計畫</a>
    <a class="btn" href="#/exam">看歷年真題怎麼考</a>
  </div>`;
}

/* =============================================================
   搜尋
   ============================================================= */
function hl(text, q) {
  const i = text.indexOf(q);
  if (i < 0) return esc(text.slice(0, 90));
  const a = Math.max(0, i - 32);
  return (a ? '…' : '') + esc(text.slice(a, i)) + '<mark>' + esc(q) + '</mark>' + esc(text.slice(i + q.length, i + q.length + 60)) + '…';
}

async function viewSearch(view, r) {
  const renderId = state.renderId;
  const q = (r.q.get('q') || '').trim();
  const withText = r.q.get('t') === '1';
  view.className = 'wrap narrow';
  view.innerHTML = `
  <div class="page-head"><h1>搜尋</h1></div>
  <div class="card pad" style="margin-bottom:16px">
    <input class="toc-search" id="sq" type="search" placeholder="搜回目、真題、人物、詩詞…" value="${esc(q)}" autofocus />
    <p class="tiny muted" style="margin:8px 0 0">按 Enter 搜尋。${q ? `<a href="#/search?q=${encodeURIComponent(q)}&t=${withText ? '0' : '1'}">${withText ? '不搜正文（較快）' : '同時搜一百二十回正文（約 2.5MB）'}</a>` : ''}</p>
  </div>
  <div id="sr">${q ? '<div class="skel"></div><div class="skel"></div>' : '<p class="muted small">輸入關鍵詞開始。</p>'}</div>`;

  const sq = $('#sq');
  sq.onkeydown = (e) => {
    if (e.isComposing || e.keyCode === 229) return;
    if (e.key === 'Enter' && sq.value.trim()) location.hash = '#/search?q=' + encodeURIComponent(sq.value.trim()) + (withText ? '&t=1' : '');
  };
  if (!q) return;

  const [chs, exams, people, poems, research] = await Promise.all([D.chapters(), D.exams(), D.people(), D.poems(), D.research()]);
  if (renderId !== state.renderId) return;
  const out = [];
  chs.items.forEach(c => {
    const s = c.title + ' ' + (c.focus || '');
    if (s.includes(q)) out.push(`<a class="card hit" href="#/read/${c.n}"><div class="where">回目 · ${chLabel(c.n)}</div><div class="txt">${hl(s, q)}</div></a>`);
  });
  people.items.forEach(p => {
    const s = [p.name, p.tagline, p.aliases.join('、'), p.traits.join(' '), p.keyScenes.map(x => x.text).join(' ')].join(' ');
    if (s.includes(q)) out.push(`<a class="card hit" href="#/people/${encodeURIComponent(p.name)}"><div class="where">人物 · ${esc(p.name)}</div><div class="txt">${hl(s, q)}</div></a>`);
  });
  exams.items.forEach(it => {
    const s = [it.topic, it.stem, it.answer, it.analysis, it.material ? it.material.text : ''].join(' ');
    if (s.includes(q)) out.push(`<a class="card hit" href="#/exam/${it.id}"><div class="where">真題 · ${it.year} 年北京卷</div><div class="txt">${hl(s, q)}</div></a>`);
  });
  poems.items.forEach(p => {
    const s = [p.title, p.lines.join(''), p.explanation || '', p.text || ''].join(' ');
    if (s.includes(q)) out.push(`<a class="card hit" href="#/poems?q=${encodeURIComponent(p.title)}"><div class="where">詩詞 · ${esc(p.title)}</div><div class="txt">${hl(s, q)}</div></a>`);
  });

  research.items.forEach(it => {
    const text = [it.title, it.summary, it.task, it.question].join(' ');
    if (text.includes(q)) out.push(`<a class="card hit" href="#/research/${it.id}"><div class="where">論文導讀 · ${esc(it.title)}</div><div class="txt">${hl(text, q)}</div></a>`);
  });

  if (withText) {
    const full = await D.full();
    if (renderId !== state.renderId) return;
    full.chapters.forEach((c, i) => {
      const t = c.content;
      let from = 0, hits = 0;
      while (hits < 3) {
        const k = t.indexOf(q, from);
        if (k < 0) break;
        out.push(`<a class="card hit" href="#/read/${i + 1}"><div class="where">正文 · ${chLabel(i + 1)} ${esc(c.title)}</div><div class="txt">${hl(t.slice(Math.max(0, k - 40)), q)}</div></a>`);
        from = k + q.length; hits++;
      }
    });
  }

  $('#sr').innerHTML = out.length
    ? `<p class="small muted">共 ${out.length} 條${withText ? '（含正文）' : ''}</p>` + out.join('')
    : `<p class="muted">沒有找到「${esc(q)}」。${withText ? '' : `試試 <a href="#/search?q=${encodeURIComponent(q)}&t=1">同時搜正文</a>。`}`;
}

/* ---------------- 論文導讀：與真題答案分層 ---------------- */
function researchLinks(research, key, value) {
  const items = (research?.items || []).filter(x => (x[key] || []).includes(value));
  if (!items.length) return '';
  return `<section class="card pad research-links" style="margin:14px 0"><h3>論文延伸與練習</h3>
    <p class="tiny muted">學術觀點與本站練習，非真題答案。</p>
    <ul class="bullet">${items.map(x => `<li><a href="#/research/${x.id}">${esc(x.title)}</a></li>`).join('')}</ul></section>`;
}

async function viewResearch(view, r) {
  const renderId = state.renderId;
  const research = await D.research();
  if (renderId !== state.renderId) return;
  const items = r.seg[1] ? research.items.filter(x => x.id === r.seg[1]) : research.items;
  view.className = 'wrap narrow';
  view.innerHTML = `<div class="page-head"><h1>${esc(research.meta.title)}</h1><p>${esc(research.meta.note)}</p></div>
    <p><a href="#/method">← 日常讀法</a> · <a href="#/research">全部 ${research.items.length} 張考點卡</a></p>
    ${items.length ? items.map(x => {
      const source = research.sources.find(s => s.id === x.sourceId);
      return `<article class="card pad research-item" style="margin:16px 0">
        <h2>${esc(x.title)}</h2>
        <p class="tiny muted">${esc(source.author)}〈${esc(source.title)}〉，${esc(source.publication)}，第 ${esc(x.pages)} 頁。</p>
        <p><b>論文觀點（轉述）</b></p><p>${esc(x.summary)}</p>
        <p><b>回到原著</b></p><p>${esc(x.task)}</p>
        <div class="filters">${x.chapters.map(n => `<a class="chip qing" href="#/read/${n}">${chLabel(n)}</a>`).join('')}
          ${x.people.map(n => `<a class="chip" href="#/people/${encodeURIComponent(n)}">${esc(n)}</a>`).join('')}</div>
        <details class="anno"><summary>本站練習與自查（非高考原題）</summary>
          <p>${esc(x.question)}</p><ul class="bullet">${x.checks.map(c => `<li>${esc(c)}</li>`).join('')}</ul></details>
        ${x.caveat ? `<p class="plan-note">使用限度：${esc(x.caveat)}</p>` : ''}
        ${x.examIds.length ? `<p class="small">可遷移到：${x.examIds.map(id => `<a href="#/exam/${id}">${esc(id.replace('bj', '北京卷 '))}</a>`).join(' · ')}（依各題要求選用）</p>` : ''}
      </article>`;
    }).join('') : '<p class="muted">找不到這張考點卡。</p>'}
    <section class="card pad"><h2>論文來源</h2>${research.sources.map(s => `<p class="small">${esc(s.author)}：〈${esc(s.title)}〉，${esc(s.publication)}，第 ${esc(s.pages)} 頁。${s.doi ? ` DOI：<a href="https://doi.org/${esc(s.doi)}">${esc(s.doi)}</a>` : ''}</p>`).join('')}
    <p class="tiny muted">引用按原刊頁碼標註。本站提供教學轉述；原文、作者推論與練習請分開使用。</p></section>`;
}

/* =============================================================
   圖譜（脈絡／命運／關係／世系／地圖／時序／研究前沿）
   ============================================================= */
async function viewAtlas(view, r) {
  const renderId = state.renderId;
  skeleton(view, 6);
  const [atlas, chs, people, poems] = await Promise.all([D.atlas(), D.chapters(), D.people(), D.poems()]);
  if (renderId !== state.renderId) return;
  state.chapters = chs;
  view.className = 'wrap wide';
  window.HLMAtlas.render(view, { section: r.seg[1] || 'plot', sub: r.seg[2] ? decodeURIComponent(r.seg[2]) : null, q: r.q },
    { atlas, chapters: chs, people, poems, chLabel, esc, icon, isRead, current: () => renderId === state.renderId });
}

/* =============================================================
   我的：一張由上到下的面板（與 ly.bdfz.net 同一做法）
   ============================================================= */
function meHTML(session) {
  const ap = window.HLMAppearance.state();
  const done = [...readSet].filter(k => /^chapter-第\d+章$/.test(k)).length;
  const signed = !!session?.authenticated;
  const slug = signed ? (session.user?.slug || '已登入') : '';
  const loginUrl = identity()?.buildAuthUrl?.('login', location.href) || 'https://my.bdfz.net/';
  const R = 26, C = 2 * Math.PI * R;
  return `
  <section class="me-identity-box">
    <div class="me-identity">
      <span class="me-avatar">${icon('user', 24)}</span>
      <div class="me-who"><strong>${signed ? esc(slug) : '尚未登入'}</strong>
        <p data-state="${signed ? 'in' : 'out'}">${signed ? '統一帳號已連接，閱讀標記會同步到「我的」主頁' : session === undefined ? '正在確認帳號…' : '登入後，閱讀標記與學習記錄可跨裝置保存'}</p></div>
      ${signed ? `<a class="me-primary" href="https://my.bdfz.net/" target="_blank" rel="noopener">我的主頁</a>` : `<a class="me-primary" href="${esc(loginUrl)}">登入</a>`}
    </div>
  </section>
  <section>
    <h3>閱讀進度</h3>
    <div class="me-progress">
      <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="${R}" fill="none" stroke="var(--ui-border)" stroke-width="6"/>
        <circle cx="32" cy="32" r="${R}" fill="none" stroke="var(--ui-accent-text)" stroke-width="6" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - done / 120)}" transform="rotate(-90 32 32)"/></svg>
      <div><strong>${done}<small> / 120 回</small></strong><p>已讀 ${Math.round(done / 120 * 100)}%（本機記錄）</p></div>
    </div>
    <div class="me-shortcuts">
      <a href="#/plan">${icon('checks', 20)}<span>進度計畫</span><small>每日任務</small></a>
      <a href="#/atlas">${icon('compass', 20)}<span>圖譜</span><small>脈絡、命運、地圖</small></a>
      <a href="/play/">${icon('gem', 20)}<span>石頭收服</span><small>真題與判詞</small></a>
    </div>
  </section>
  <section class="me-appearance">
    <h3>外觀</h3>
    <div class="me-cycle">
      <button type="button" id="me-palette" aria-label="色系：${esc(ap.name)}，第 ${ap.index + 1} 種，共 ${ap.total} 種。按一下換下一種">
        <span class="me-swatch" style="background:${ap.swatch}" aria-hidden="true"><i style="background:${ap.accent}"></i></span>
        <span><small>色系 ${ap.index + 1}/${ap.total}</small><strong>${esc(ap.name)}</strong></span>${icon('palette', 17)}
      </button>
      <button type="button" id="me-mode" aria-label="明暗：${esc(ap.modeName)}。按一下切換">
        <span class="me-swatch me-swatch-mode" data-mode="${ap.mode}" aria-hidden="true"></span>
        <span><small>明暗</small><strong>${esc(ap.modeName)}</strong></span>${icon('sunmoon', 17)}
      </button>
    </div>
    <p class="me-hint">按一下換下一種，只存在這台裝置。</p>
  </section>
  <section class="me-reading">
    <h3>閱讀</h3>
    <div class="me-row"><span>正文字號<small>${prefs.size}px</small></span>
      <span class="me-segment"><button type="button" data-fs="-1" aria-label="縮小字號">A−</button><button type="button" data-fs="1" aria-label="放大字號">A+</button></span></div>
    <div class="me-row"><span>行距<small>${prefs.lh}</small></span>
      <span class="me-segment">${[1.75, 2.05, 2.3].map(v => `<button type="button" data-lh="${v}" aria-pressed="${prefs.lh === v}">${v === 1.75 ? '緊' : v === 2.05 ? '中' : '鬆'}</button>`).join('')}</span></div>
  </section>
  <section class="me-data">
    <h3>更多</h3>
    <a class="me-line" href="#/search">${icon('search', 18)}<span>全站搜尋<small>回目、真題、人物、詩詞與正文</small></span>${icon('chevron', 16)}</a>
    <a class="me-line" href="#/method">${icon('notebook', 18)}<span>日常讀法<small>十項自查與論文導讀</small></span>${icon('chevron', 16)}</a>
    <a class="me-line" href="#/atlas/frontier">${icon('bulb', 18)}<span>研究前沿<small>2022—2026 年紅學動態</small></span>${icon('chevron', 16)}</a>
  </section>`;
}
let meSession;
function renderMe(focusSelector) {
  const panel = $('#me-panel');
  if (!panel) return;
  panel.innerHTML = meHTML(meSession);
  $('#me-palette').onclick = () => { window.HLMAppearance.nextPalette(); renderMe('#me-palette'); };
  $('#me-mode').onclick = () => { window.HLMAppearance.nextMode(); renderMe('#me-mode'); };
  $$('[data-fs]', panel).forEach(b => b.onclick = () => {
    prefs.size = Math.min(26, Math.max(15, prefs.size + Number(b.dataset.fs))); applyPrefs(); renderMe('[data-fs="' + b.dataset.fs + '"]');
  });
  $$('[data-lh]', panel).forEach(b => b.onclick = () => { prefs.lh = Number(b.dataset.lh); applyPrefs(); renderMe('[data-lh="' + b.dataset.lh + '"]'); });
  $$('a', panel).forEach(a => a.addEventListener('click', () => { if ((a.getAttribute('href') || '').startsWith('#')) $('#me').close(); }));
  if (focusSelector) { const el = panel.querySelector(focusSelector); if (el) el.focus(); }
}
function openMe() {
  const dialog = $('#me');
  renderMe();
  dialog.showModal();
  $('#me-close').focus();
  identity()?.getSession?.().then(s => { meSession = s || null; if (dialog.open) renderMe(); }).catch(() => { meSession = null; if (dialog.open) renderMe(); });
}

/* =============================================================
   AI 助讀
   ============================================================= */
let aiBusy = false;
const aiLog = () => $('#ai-log');
let aiOpener;
function openAI(opener) {
  const panel = $('#ai-panel');
  aiOpener = opener;
  panel.inert = false;
  panel.classList.add('open');
  $('#scrim').classList.add('on');
  $('#ai-close').focus({ preventScroll: true });
}
function closeAI() {
  const panel = $('#ai-panel');
  if (panel.inert) return;
  panel.inert = true;
  panel.classList.remove('open');
  $('#scrim').classList.remove('on');
  (aiOpener?.isConnected ? aiOpener : $('#btn-ai')).focus({ preventScroll: true });
  aiOpener = null;
}

function bubble(role, html) {
  const d = document.createElement('div');
  d.className = 'bubble ' + (role === 'me' ? 'me' : 'ai');
  d.innerHTML = html;
  aiLog().appendChild(d);
  aiLog().scrollTop = aiLog().scrollHeight;
  return d;
}
function md(t) {
  let e = esc(String(t || '').trim());
  e = e.replace(/^###\s+(.*)$/gm, '<h4>$1</h4>')
    .replace(/^##\s+(.*)$/gm, '<h3>$1</h3>')
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  e = e.replace(/(?:^[-*]\s+.*(?:\n|$))+/gm, m =>
    '<ul>' + m.trim().split('\n').map(l => '<li>' + l.replace(/^[-*]\s+/, '') + '</li>').join('') + '</ul>');
  return e.split(/\n{2,}/).map(b => /^<(h\d|ul|ol)/.test(b) ? b : '<p>' + b.replace(/\n/g, '<br>') + '</p>').join('');
}

async function callAI(prompt,captureContext=detailedContext(),attemptNumber=1) {
  if(!detailedCurrent(captureContext))throw new Error('學習帳號已變更');
  const request=detailedCapture('ai.request',{prompt,attemptNumber},{actor:'system',status:'pending',contentOrigin:'request_context'},captureContext);
  if(!request)throw new Error('學習記錄服務尚未就緒');
  await request.saved;
  if(!detailedCurrent(captureContext))throw new Error('學習帳號已變更');
  if (captureContext.confirmDialog) await captureContext.confirmDialog();
  if (captureContext.currentDialog && !captureContext.currentDialog()) throw Error('已離開本頁');
  captureContext.requestAt ||= request.operation.occurredAt;
  let raw,j,a;
  try {
    // Same-origin AI route (functions/api/ai.js, 2026-11-18): the site's own function calls the shared gateway as a verified caller
    // (Claude first, then OpenAI, then Gemini) and waits 65 s for it; the page waits 70 s.
    // The captured request operation id travels with the call so the gateway and ledger correlate the same logical ask.
    const res=await fetch('/api/ai',{signal:AbortSignal.timeout(70000),method:'POST',headers:{'Content-Type':'application/json','X-Request-ID':String(request.operation.operationId)},body:JSON.stringify({prompt,history:captureContext.history || []})});
    raw=await res.text();
    if(!res.ok){const error=new Error('AI 服務暫時無法回應（HTTP '+res.status+'）');error.status=res.status;
      // APIS 2026-10-15: PAYLOAD_TOO_LARGE / UPSTREAM_OUTPUT_TOO_LARGE (also as an older 503) and retryable:false are final for this request.
      let body=null;try{body=JSON.parse(raw);}catch{}
      error.code=typeof body?.error_code==='string'?body.error_code:'';
      error.terminal=['PAYLOAD_TOO_LARGE','UPSTREAM_OUTPUT_TOO_LARGE'].includes(error.code)||body?.retryable===false;
      // APIS reports how many provider attempts it made; only an explicit 0 proves nothing reached a model.
      error.providerAttemptCount=Number.isSafeInteger(body?.provider_attempt_count)?body.provider_attempt_count:null;
      throw error;}
    try{j=JSON.parse(raw);}catch{throw new Error('回應格式異常');}
    a=typeof j?.answer==='string'?j.answer.trim():'';
    if(!a)throw new Error('空回應');
  }catch(error){
    const failed=detailedCapture('ai.failure',{httpStatus:error.status||null,errorClass:error.name||'Error',attemptNumber,responseBody:typeof raw==='string'?raw:null},{actor:'system',status:'failed',parentOperationId:request.operation.operationId,contentOrigin:'transport_result'},captureContext);
    if(failed){await failed.saved;captureContext.parentOperationId=failed.operation.operationId;}
    throw error;
  }
  const reply=detailedCapture('assistant.reply',{text:j.answer,response:j},{actor:'assistant',status:'succeeded',parentOperationId:request.operation.operationId,contentOrigin:'ai_reply',assessment:{reportedModel:typeof j.model==='string'?j.model:null,reportedModelVersion:typeof j.modelVersion==='string'?j.modelVersion:null,modelProvenance:typeof j.model==='string'?'response_declared':'not_reported'}},captureContext);
  if(!reply)throw new Error('學習記錄服務尚未就緒');
  captureContext.replyAt=reply.operation.occurredAt;await reply.saved;captureContext.parentOperationId=reply.operation.operationId;
  return a;
}

async function ask(prompt,label,captureContext=detailedContext(),submitted=null) {
  if(aiBusy)return;
  if (captureContext.sourceContext && !captureContext.currentDialog) {
    if (historyPaused) return;
    const generation = ++chatGeneration, route = location.hash;
    captureContext.currentDialog = () => generation === chatGeneration && location.hash === route;
  }
  aiBusy=true;$('#ai-send').disabled=true;
  const b=bubble('ai','<p class="muted">'+esc(label||'想一想…')+'</p>');
  try{
    if(submitted){await submitted.saved;captureContext.parentOperationId=submitted.operation.operationId;}
    if(detailedPending.size)throw new Error('尚有記錄待保存');
    let answer;
    try{answer=await callAI(prompt,captureContext,1);}
    catch(first){
      // One automatic second attempt only after a typed APIS refusal that proves zero provider dispatch. A timeout,
      // abort or network failure leaves the first call's outcome unknown: no silent second model call.
      if(!detailedCurrent(captureContext)||captureContext.storageFailure||first.terminal||first.providerAttemptCount!==0||!(first.status===429||first.status>=500))throw first;
      b.innerHTML='<p class="muted">再試一次…</p>';answer=await callAI(prompt,captureContext,2);
    }
    if(!detailedCurrent(captureContext))return;
    if (captureContext.currentDialog && !captureContext.currentDialog()) return;
    b.innerHTML=md(answer);
    if (captureContext.question && captureContext.retryDraft && $('#ai-input').value === captureContext.question) {
      $('#ai-input').value = '';
      chatDrafts.delete(location.hash);
    }
    await archive(prompt,answer,captureContext);
  }catch(e){
    if(!detailedCurrent(captureContext))return;
    if (captureContext.currentDialog && !captureContext.currentDialog()) return;
    if (captureContext.question && !$('#ai-input').value) {
      captureContext.retryDraft = true;
      $('#ai-input').value = captureContext.question;
      chatDrafts.set(location.hash,{scope:captureContext.captureScope,value:captureContext.question});
    }
    if(captureContext.storageFailure||detailedPending.size){b.innerHTML='<p>記錄尚未完整保存，請使用「重試保存學習記錄」。不會自動重新呼叫模型。</p>';return;}
    if(e.code==='PAYLOAD_TOO_LARGE'||e.status===413){b.innerHTML='<p>這次的內容超過 AI 服務上限，請縮短後再問。</p>';return;}
    const uncertain=['TypeError','TimeoutError','AbortError'].includes(e.name)||(e.status&&e.providerAttemptCount!==0&&!e.terminal);
    b.innerHTML=(e.code==='UPSTREAM_OUTPUT_TOO_LARGE'?'<p>這次的回答異常過長，已停止自動重試。</p>':uncertain?'<p>這次沒有收到回答，結果未確認；沒有自動重問。</p>':'<p>這次沒答上來，上游暫時不可用。</p>')+'<p><button class="btn" data-retry="1">'+(uncertain?'再問一次（會重新呼叫模型）':'重試')+'</button></p>';
    const r=b.querySelector('[data-retry]');if(r)r.onclick=()=>{if(!detailedCurrent(captureContext))return;b.remove();ask(prompt,label,captureContext);};
  }finally{aiBusy=false;$('#ai-send').disabled=false;aiLog().scrollTop=aiLog().scrollHeight;}
}

let sessionKey = '';
const convo = [];
let chatGeneration = 0;
let historyPaused = false;
let autoRestore = true;
let dialogScope = null;
const chatDrafts = new Map();
function historyNote(text) { $('#ai-history-status').textContent = text; }
function maskDialog(hidden) {
  historyPaused = hidden;
  for (const node of [aiLog(), $('#ai-input')]) {
    node.style.visibility = hidden ? 'hidden' : '';
    node.inert = hidden;
  }
}
function clearDialog(auto = false, keepDraft = false) {
  chatGeneration++;
  autoRestore = auto;
  dialogScope = keepDraft && $('#ai-input').value ? dialogScope : null;
  convo.length = 0;
  sessionKey = '';
  aiLog()?.replaceChildren();
  if (!keepDraft) $('#ai-input').value = '';
  historyNote('');
  maskDialog(false);
}
function changeDialogPage() {
  clearDialog(true);
  const scope = window.BdfzLearningRecords?.scope;
  const draft = chatDrafts.get(location.hash);
  if (draft && draft.scope === scope) {
    $('#ai-input').value = draft.value;
    dialogScope = scope;
  }
  if ($('#ai-panel').classList.contains('open')) void restoreDialog();
}
async function dialogOwner(scope) {
  const id = identity();
  if (!scope || !id?.api) return '';
  const session = await id.api('/api/session',{signal:AbortSignal.timeout(8000)});
  if (!session?.authenticated || !session.user?.slug) return '';
  const context = await id.api('/api/learning-operations?context=1',{signal:AbortSignal.timeout(8000)});
  return context?.scope === scope && window.BdfzLearningRecords?.scope === scope ? session.user.slug : '';
}
function savedDialog(records,route,scope) {
  const record = records.find(row => !row.readOnly && row.siteKey === SITE_KEY &&
    row.recordKind === 'conversation' && row.payload?.meta?.route === route && row.title === '紅樓夢助讀');
  if (!record) return [];
  const {messages,meta} = record.payload;
  const exact = meta.hlmText;
  if (!Array.isArray(messages) || !messages.length || messages.length%2 || messages.length>12 ||
      (exact !== undefined && (!Array.isArray(exact) || exact.length !== messages.length))) throw Error('incomplete');
  return messages.map((m,i) => {
    const row = exact ? exact[i] : m;
    if (typeof row?.content !== 'string' || !row.content.trim() || m.role !== row.role ||
        (i%2 ? row.role !== 'assistant' : !['system','user'].includes(row.role))) throw Error('incomplete');
    let question = row.content, content = row.content;
    if (exact && i%2 === 0) question = row.question;
    if (!exact && row.role === 'system') {
      // Older free-form turns carried a fixed prompt and an optional chapter
      // prefix. Do not show a grading prompt or guess a chapter from its body.
      const match = /^#\/read\/(\d+)(?:\/|$)/.exec(route);
      const chapter = match ? '（讀者目前在讀'+chLabel(+match[1])+'）' : '';
      const prefix = BASE+'\n'+chapter+'讀者的問題：';
      if (!content.startsWith(prefix)) throw Error('unknown context');
      question = content = content.slice(prefix.length);
    }
    if (typeof question !== 'string' || !question.trim()) throw Error('empty');
    return {scope,route,id:m.id,createdAt:m.createdAt,role:i%2?'assistant':'user',content,question};
  });
}
async function restoreDialog(manual = false) {
  const input = $('#ai-input');
  if (aiBusy || historyPaused || convo.length || input.value || aiLog().childElementCount) {
    if (manual) historyNote('本頁已有內容，未覆蓋。請先保留草稿，再另開對話。');
    return;
  }
  if (!manual && !autoRestore) return;
  const generation = ++chatGeneration, route = location.hash;
  const current = () => generation === chatGeneration && location.hash === route && !aiBusy &&
    !historyPaused && !convo.length && !input.value && !aiLog().childElementCount;
  try {
    const service = window.BdfzLearningRecords;
    await service?.prepare();
    const scope = service?.scope;
    const owner = await dialogOwner(scope);
    if (!current()) return;
    if (!owner) { if (manual) historyNote('請登入後恢復本頁問答。'); return; }
    const data = await identity().api('/api/data-records?site=hlm&kind=conversation&limit=40',
      {signal:AbortSignal.timeout(10000)});
    if (!current() || await dialogOwner(scope) !== owner || !current()) return;
    const saved = savedDialog(data.records,route,scope);
    if (!saved.length) { if (manual) historyNote('最近 40 次問答中沒有本頁記錄。'); return; }
    convo.push(...saved);
    dialogScope = scope;
    sessionKey = ''; // Follow-ups fork the snapshot rather than overwriting a newer tab.
    for (const row of convo) {
      if (row.role === 'assistant') bubble('ai',md(row.content));
      else bubble('me',esc(row.content));
    }
    historyNote('已恢復本頁問答，可接續提問。');
  } catch {
    if (current()) historyNote('未能核對本頁記錄。請核對登入，或到用戶中心查看原對話。');
  }
}
async function resumeDialog() {
  if (!historyPaused || document.hidden) return;
  const generation = chatGeneration;
  try {
    await window.BdfzLearningRecords.prepare();
    const owner = await dialogOwner(dialogScope);
    if (generation !== chatGeneration || document.hidden) return;
    if (!owner) { chatDrafts.clear(); clearDialog(true); return; }
    maskDialog(false);
  } catch (error) {
    if (generation !== chatGeneration) return;
    if (error.code === 'LEARNING_LOGIN_REQUIRED' || [401,403].includes(error.status)) {
      chatDrafts.clear(); clearDialog(true); return;
    }
    historyNote('問答已隱藏，連線恢復後再核對登入。');
  }
}

async function archive(q, a,captureContext) {
  if (!captureContext?.captureScope || !detailedCurrent(captureContext)) return;
  const route = captureContext.sourceContext?.route ?? location.hash;
  const scope = captureContext.captureScope, generation = chatGeneration;
  if (route !== location.hash || convo.some(m => m.scope !== scope || m.route !== route)) return;
  dialogScope = scope;
  const question = captureContext.question || q;
  const shown = captureContext.question || captureContext.label || '本頁助讀';
  convo.push({route,question,id:window.BdfzLearningRecords.id(),createdAt:captureContext.requestAt,scope,role:'user',content:shown},
    {route,id:window.BdfzLearningRecords.id(),createdAt:captureContext.replyAt,scope,role:'assistant',content:a});
  if (!identity()?.api) { historyNote('未能核對帳號，問答未同步。'); return; }
  try {
    const owner = await dialogOwner(scope);
    if (generation !== chatGeneration) return;
    if (!owner) { chatDrafts.clear(); clearDialog(true); return; }
    if (!sessionKey) sessionKey = identity().createSessionKey(SITE_KEY+'-chat');
    const recordKey = sessionKey;
    const messages = convo.map(({id,role,content,createdAt}) => ({id,role,content,createdAt}));
    const hlmText = convo.map(({role,content,question}) => ({role,content,question}));
    const result = await identity().api('/api/data-records',{method:'PUT',signal:AbortSignal.timeout(12000),
      body:{siteKey:SITE_KEY,recordKind:'conversation',expectedOwner:owner,recordKey,sessionKey,
        title:'紅樓夢助讀',summary:a.slice(0,120),sourceUrl:location.href,messages,meta:{route,hlmText}}});
    if (generation !== chatGeneration) return;
    if (!result.ok || result.record?.recordKey !== recordKey ||
        JSON.stringify(result.record?.payload?.meta?.hlmText) !== JSON.stringify(hlmText)) throw Error('unconfirmed');
    historyNote('本頁問答已保存。');
  } catch (error) {
    if (generation !== chatGeneration) return;
    if ([401,403,409].includes(error.status)) { chatDrafts.clear(); clearDialog(true); }
    historyNote('本頁問答保存未確認，請保留此頁。不會自動重問。');
  }
}

const BASE = '你是一位既熟讀《紅樓夢》原著、又長期研究北京市高考語文命題的教師。回答用繁體中文，樸實準確，引原著時要說出回目，不編造情節與引文。若涉及後四十回，須說明那是通行本續書部分。依原著情節提出可核對的理由，不把人物簡化成善惡標籤，不臆測諧音密碼或佚稿結局。區分原文事實、論文作者觀點與本站推論；學術解讀不是官方評分標準。';

function askChapter(n, title) {
  if (aiBusy) return;
  $('#ai-title').textContent = chLabel(n) + ' 助讀';
  bubble('me', esc('請解讀 ' + chLabel(n) + '「' + title + '」'));
  ask(`${BASE}
請解讀《紅樓夢》${chLabel(n)}「${title}」，依序回答四點，總長不超過 900 字：
一、本回梗概（3 句以內），以及它在全書結構中的位置。
二、本回出場的 3–4 位人物各自的表現與心理，指出誰的處境或態度發生了變化。
三、本回的敘事技巧：伏筆、對照、讖語或細節見人，各舉一例。
四、若北京卷要用本回出題，最可能怎麼問？給一道兩問的模擬題並附答案要點。`, '正在讀這一回…', {...detailedContext(),label:'請解讀 '+chLabel(n)+'「'+title+'」'});
}

function askExam(it, myAnswer) {
  if (aiBusy) return;
  const captureContext=detailedContext('exam:'+it.id);
  captureContext.label = myAnswer ? '請批改我的作答' : '請講講這道題';
  const submitted=myAnswer?detailedCapture('answer.submit',{text:myAnswer,question:it},{actor:'student',status:'succeeded'},captureContext):null;
  $('#ai-title').textContent = it.year + ' 年真題批改';
  bubble('me', esc(myAnswer ? '請批改我的作答' : '請講講這道題'));
  ask(`${BASE}
以下是 ${it.year} 年北京卷《紅樓夢》試題。
${it.material ? '【材料】' + it.material.source + '\n' + it.material.text + '\n' : ''}
【題目】${it.stem}
【參考答案】${it.answer}
【答案來源與使用限度】${it.answerSource || '本站參考'}${it.authorityNote ? '\n' + it.authorityNote : ''}
請按上述來源表述答案權威性，不把本站分析或估分說成官方評分。

${myAnswer ? `【學生作答】\n${myAnswer}\n\n請按北京卷評分習慣批改：先按得分點逐條說明拿到了哪些、漏了哪些，再給一個估分（滿分 ${it.score} 分），最後給出兩條具體的修改建議。不要重寫整份答案。`
      : `請講解這道題：命題意圖是什麼、答題應分哪幾步、最常見的失分點是什麼。不超過 600 字。`}`,
    myAnswer ? '正在批改…' : '正在講解…',captureContext,submitted);
}

function askPerson(p) {
  if (aiBusy) return;
  $('#ai-title').textContent = p.name + ' · 模擬命題';
  bubble('me', esc('就「' + p.name + '」出一道模擬題'));
  ask(`${BASE}
請仿照北京卷近年的名著閱讀題型（給一段原著材料 ＋ 兩問，共 10 分），就《紅樓夢》人物「${p.name}」命一道模擬題。
要求：
1. 材料須註明回目，內容必須是原著確有的情節（若你不能確定原文字句，就用準確的情節概述代替，並註明是概述）。
2. 第一問就材料分析人物，第二問要求結合原著其他情節印證。
3. 附答案要點與評分說明。`, '正在命題…', {...detailedContext(),label:'就「'+p.name+'」出一道模擬題'});
}

function updateAIContext() {
  const quick = $('#ai-quick');
  const r = state.route || { seg: [] };
  let items = [];
  if (r.seg[0] === 'read' && r.seg[1]) {
    const n = +r.seg[1];
    items = [['本回考點', `${BASE}\n《紅樓夢》${chLabel(n)}若入北京卷，可能考哪些角度？列 3 條，每條說明問法與答題要點。`],
    ['本回人物', `${BASE}\n《紅樓夢》${chLabel(n)}中主要人物各自的表現與性格體現，分點說明，每人不超過 80 字。`]];
    $('#ai-title').textContent = chLabel(n) + ' 助讀';
  } else if (r.seg[0] === 'exam') {
    items = [['近年命題趨勢', `${BASE}\n北京卷《紅樓夢》名著閱讀題 2020—2026 年的命題結構與趨勢是什麼？考生應如何準備？不超過 600 字。`]];
    $('#ai-title').textContent = '真題助讀';
  } else {
    items = [['從哪讀起', `${BASE}\n一個高中生第一次讀《紅樓夢》，前五回讀不下去，該怎麼辦？給具體可執行的建議，不超過 500 字。`],
    ['判詞速記', `${BASE}\n請把《紅樓夢》第五回金陵十二釵正冊判詞逐首列出，正冊共十一首，釵黛合判；每首後面點明所指人物，用後文情節印證，並標出仍有爭議之處。`]];
    $('#ai-title').textContent = '問一問';
  }
  quick.innerHTML = items.map((x, i) => `<button class="chip" data-q="${i}">${esc(x[0])}</button>`).join('');
  $$('[data-q]', quick).forEach(b => b.onclick = () => {
    if (aiBusy) return;
    const [label, prompt] = items[+b.dataset.q];
    bubble('me', esc(label));
    ask(prompt, '想一想…', {...detailedContext(),label});
  });
}

/* =============================================================
   啟動
   ============================================================= */
function boot() {
  initDetailedCapture();
  applyPrefs();
  $('#btn-search').innerHTML = icon('search', 18);
  $('#btn-ai').innerHTML = icon('message', 18) + '<span>問</span>';
  $('#me-ava').innerHTML = icon('user', 16);
  $('#me-close').innerHTML = icon('x', 18);
  $('#ai-close').innerHTML = icon('x', 18);
  $('#btn-search').onclick = () => { location.hash = '#/search'; };
  $('#btn-ai').onclick = e => { openAI(e.currentTarget); void restoreDialog(); };
  $('#ai-restore').onclick = () => restoreDialog(true);
  const conceal = () => { if (dialogScope) maskDialog(true); };
  window.addEventListener('blur',conceal);
  window.addEventListener('focus',resumeDialog);
  window.addEventListener('online',resumeDialog);
  window.addEventListener('pagehide',() => { chatDrafts.clear(); clearDialog(true); });
  document.addEventListener('visibilitychange',() => document.hidden ? conceal() : resumeDialog());
  $('#btn-me').onclick = openMe;
  const me = $('#me');
  $('#me-close').onclick = () => me.close();
  me.addEventListener('close', () => $('#btn-me').focus());
  me.addEventListener('click', e => { if (e.target === me) me.close(); });
  $('#ai-panel').addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const controls = [...e.currentTarget.querySelectorAll('button, input, a[href], [tabindex="0"]')]
      .filter(el => !el.disabled && !el.closest('[inert]') && el.getClientRects().length);
    const first = controls[0], last = controls.at(-1);
    if (e.target === (e.shiftKey ? first : last)) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    }
  });
  $('#ai-close').onclick = closeAI;
  $('#scrim').onclick = closeAI;
  $('#ai-clear').onclick = () => { if (!aiBusy && !historyPaused) clearDialog(false,true); };
  const send = () => {
    if (aiBusy || historyPaused) return;
    const v = $('#ai-input').value;
    if (!v.trim()) return;
    const captureContext=detailedContext('chat:'+location.hash);
    if (dialogScope && dialogScope !== captureContext.captureScope) {
      historyNote('請等候帳號核對，未送出問題。'); return;
    }
    const route = location.hash, generation = ++chatGeneration;
    autoRestore = false;
    dialogScope = captureContext.captureScope;
    captureContext.currentDialog = () => generation === chatGeneration && location.hash === route;
    captureContext.confirmDialog = async () => {
      if ((captureContext.captureScope && !(await dialogOwner(captureContext.captureScope))) ||
          !captureContext.currentDialog() || historyPaused) throw Error('問答頁面或帳號已變更');
    };
    const prior=convo.filter(m=>m.scope===captureContext.captureScope && m.route===location.hash);
    if(prior.length>=12 || prior.reduce((n,m)=>n+(m.question || m.content).length,0)>24000){
      bubble('ai','對話過長，請按 ↺ 開啟新對話。');return;
    }
    captureContext.question=v;
    captureContext.history=[];
    for(let i=0;i<prior.length;i+=2){
      captureContext.history.push({question:prior[i].question,answer:prior[i+1].content});
    }
    const submitted=detailedCapture('question.submit',{text:v},{actor:'student',status:'succeeded'},captureContext);
    chatDrafts.delete(location.hash);
    $('#ai-input').value = '';
    bubble('me', esc(v));
    const r = state.route || { seg: [] };
    const ctx = r.seg[0] === 'read' && r.seg[1] ? `（讀者目前在讀${chLabel(+r.seg[1])}）` : '';
    ask(`${BASE}\n${ctx}讀者的問題：${v}`, '想一想…',captureContext,submitted);
  };
  $('#ai-send').onclick = send;
  $('#ai-input').oninput = e => {
    dialogScope ||= window.BdfzLearningRecords?.scope || null;
    if (e.target.value) chatDrafts.set(location.hash,{scope:dialogScope,value:e.target.value});
    else chatDrafts.delete(location.hash);
    detailedDraft(e.target.value,'chat:'+location.hash);
  };
  $('#ai-input').onkeydown = (e) => { if (e.key === 'Enter') send(); };

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAI();
    if (e.target.matches('input,textarea')) return;
    if (e.key === '/') { e.preventDefault(); location.hash = '#/search'; }
    const r = state.route || { seg: [] };
    if (r.seg[0] === 'read' && r.seg[1]) {
      const n = +r.seg[1];
      if (e.key === 'ArrowLeft' && n > 1) location.hash = '#/read/' + (n - 1);
      if (e.key === 'ArrowRight' && n < 120) location.hash = '#/read/' + (n + 1);
    }
  });

  D.people().then(p => { state.peopleNames = new Set(p.items.map(x => x.name)); }).catch(() => { });
  identity()?.mount?.({ siteKey: SITE_KEY });
  window.addEventListener('hashchange', () => { changeDialogPage(); void render(); });
  render().then(hydrateProgress);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
