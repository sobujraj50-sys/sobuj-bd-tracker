/* =====================================================================
   SOBUJ BD TRACKER v2 — Adobe Stock keyword & portfolio research
   Data: Apify actor kawsar/adobe-stock-scraper (user's own Apify key)
   ===================================================================== */
'use strict';
const APP_VERSION = '2.0.0';
const ACTOR = 'kawsar~adobe-stock-scraper';
const API = 'https://api.apify.com/v2';
const SIZES = [24, 48, 100, 200];
const PRICE_PER_ITEM = 0.0003;      // actor price: ~$0.30 / 1,000 results
const RUN_OVERHEAD = 0.004;         // rough compute cost per run (refined from your own history)
const EXAMPLE_ID = '200792199';

/* ---------- License (for selling). Set to true to require a license key. ---------- */
const LICENSE_REQUIRED = false;
const LICENSE_PUBLIC_KEY = {"kty":"EC","crv":"P-256","x":"HQ5SrhujxZb_rjkg3mlxLBIkwLrzj-R7h2kwGmv4D_c","y":"wdUF9UDl1T2EUyZATZ3jRPrpgQtuOjREaH-PQVnEJzY","ext":true,"key_ops":["verify"]};

const TYPES = [
  {id:'all', label:'All types', bn:'সব ধরন', icon:'i-circle', color:'var(--sky)'},
  {id:'photo', label:'Photos', bn:'ফটো', icon:'i-image', color:'var(--sky)'},
  {id:'illustration', label:'Illustrations', bn:'ইলাস্ট্রেশন', icon:'i-palette', color:'var(--violet)'},
  {id:'vector', label:'Vectors', bn:'ভেক্টর', icon:'i-pen', color:'var(--orange)'},
  {id:'video', label:'Videos', bn:'ভিডিও', icon:'i-video', color:'var(--pink)'},
];
const MEDIA = {1:'Photo',2:'Illustration',3:'Vector',4:'Video',6:'3D',7:'Template',8:'Audio'};
const MEDIA_COLOR = {Photo:'#0ea5e9',Illustration:'#a855f7',Vector:'#f97316',Video:'#e11d48','3D':'#eab308',Template:'#22c55e',Audio:'#64748b'};
const ADOBE_CATEGORIES = ['Animals','Buildings and Architecture','Business','Drinks','The Environment','States of Mind','Food','Graphic Resources','Hobbies and Leisure','Industry','Landscape','Lifestyle','People','Plants and Flowers','Culture and Religion','Science','Social Issues','Sports','Technology','Transport','Travel'];
const STOP = new Set('a an the and or of in on at to for with by from as is are be this that these those its it into over under up down out off near background concept design illustration vector photo image isolated white set copy space view'.split(' '));

/* ---------- Seasonal calendar (Islamic/lunar dates are approximate) ---------- */
const EVENTS = [
  {n:'New Year', bn:'নতুন বছর', d:'01-01', kw:['new year','fireworks','celebration','countdown','party']},
  {n:'Chinese New Year', bn:'চাইনিজ নববর্ষ', dates:{2027:'2027-02-06',2028:'2028-01-26'}, kw:['chinese new year','lunar new year','red lantern','dragon']},
  {n:"Valentine's Day", bn:'ভ্যালেন্টাইন্স ডে', d:'02-14', kw:['valentine','love','heart','romantic','couple']},
  {n:"Women's Day", bn:'নারী দিবস', d:'03-08', kw:['womens day','women empowerment','8 march','female']},
  {n:'Ramadan', bn:'রমজান', dates:{2027:'2027-02-08',2028:'2028-01-28'}, approx:true, kw:['ramadan','ramadan kareem','iftar','crescent moon','lantern']},
  {n:'Eid al-Fitr', bn:'ঈদুল ফিতর', dates:{2027:'2027-03-10',2028:'2028-02-27'}, approx:true, kw:['eid mubarak','eid al fitr','islamic','mosque']},
  {n:'Easter', bn:'ইস্টার', dates:{2027:'2027-03-28',2028:'2028-04-16'}, kw:['easter','easter egg','bunny','spring']},
  {n:'Pohela Boishakh', bn:'পহেলা বৈশাখ', d:'04-14', kw:['pohela boishakh','bengali new year','bangladesh','festival']},
  {n:'Earth Day', bn:'ধরিত্রী দিবস', d:'04-22', kw:['earth day','environment','eco','green planet']},
  {n:"Mother's Day", bn:'মা দিবস', dates:{2027:'2027-05-09',2028:'2028-05-14'}, kw:['mothers day','mother','family','flowers']},
  {n:'Eid al-Adha', bn:'ঈদুল আজহা', dates:{2027:'2027-05-17',2028:'2028-05-05'}, approx:true, kw:['eid al adha','eid mubarak','qurbani','sheep','goat']},
  {n:"Father's Day", bn:'বাবা দিবস', dates:{2027:'2027-06-20',2028:'2028-06-18'}, kw:['fathers day','father','dad','family']},
  {n:'Summer', bn:'গ্রীষ্ম', d:'06-21', kw:['summer','beach','vacation','tropical']},
  {n:'Back to School', bn:'স্কুল খোলা', d:'08-15', kw:['back to school','education','students','school supplies']},
  {n:'Autumn', bn:'শরৎ', d:'09-22', kw:['autumn','fall','leaves','cozy']},
  {n:'Halloween', bn:'হ্যালোইন', d:'10-31', kw:['halloween','pumpkin','spooky','ghost']},
  {n:'Diwali', bn:'দীপাবলি', dates:{2027:'2027-10-29',2028:'2028-10-17'}, approx:true, kw:['diwali','diya','festival of lights','rangoli']},
  {n:'Thanksgiving', bn:'থ্যাংকসগিভিং', dates:{2026:'2026-11-26',2027:'2027-11-25',2028:'2028-11-23'}, kw:['thanksgiving','turkey','harvest','family dinner']},
  {n:'Black Friday', bn:'ব্ল্যাক ফ্রাইডে', dates:{2026:'2026-11-27',2027:'2027-11-26',2028:'2028-11-24'}, kw:['black friday','sale','shopping','discount']},
  {n:'Winter', bn:'শীত', d:'12-21', kw:['winter','snow','cold','cozy winter']},
  {n:'Christmas', bn:'ক্রিসমাস', d:'12-25', kw:['christmas','xmas','santa','christmas tree','gift']},
];

/* ---------- i18n: t(key, english) — Bengali where available ---------- */
const BN = {
  'mode':'মোড','keywords':'কিওয়ার্ড','portfolio':'পোর্টফোলিও','builder':'বিল্ডার','compare':'তুলনা','calendar':'ক্যালেন্ডার','history':'হিস্ট্রি','saved':'সেভড','settings':'সেটিংস',
  'scanOptions':'স্ক্যান অপশন','order':'ক্রম','perScan':'প্রতি স্ক্যানে asset','hideAI':'AI asset লুকাও','light':'লাইট থিম','recent':'সাম্প্রতিক','noSearches':'এখনো কোনো সার্চ নেই।',
  'assetType':'Asset-এর ধরন','kwTitle':'কিওয়ার্ড রিসার্চ','kwSub':'যেকোনো কিওয়ার্ড দিয়ে Adobe Stock স্ক্যান করো, দেখো কোনগুলো আসলে বিক্রি হয়।','kwPh':'কিওয়ার্ড, ফ্রেজ বা contributor ID',
  'scan':'স্ক্যান','track':'ট্র্যাক','pfTitle':'পোর্টফোলিও ট্র্যাকার','pfSub':'যেকোনো contributor ট্র্যাক করো: বেস্ট সেলার, কনটেন্ট মিক্স আর কিওয়ার্ড।','pfPh':'Contributor ID, যেমন ',
  'estCost':'আনুমানিক খরচ','left':'এই মাসে বাকি','scanning':'Adobe Stock স্ক্যান হচ্ছে…','found':'পাওয়া গেছে','cancel':'বাতিল','cancelling':'বাতিল হচ্ছে…',
  'overview':'ওভারভিউ','assets':'Asset','assetsScanned':'স্ক্যান করা asset','totalDl':'মোট ডাউনলোড','avgDl':'গড় ডাউনলোড / asset','withSales':'বিক্রি হওয়া asset','aiShare':'AI-তৈরি',
  'topKeywords':'টপ কিওয়ার্ড','opportunities':'কিওয়ার্ড সুযোগ','contentMix':'কনটেন্ট মিক্স','topCats':'টপ ক্যাটাগরি','rising':'উঠতি asset (শেষ ৬ মাস)','aiVs':'AI বনাম সাধারণ কনটেন্ট',
  'titleAnalysis':'টাইটেল বিশ্লেষণ','topContrib':'এই নিশের টপ contributor','byYear':'বছর অনুযায়ী আপলোড','dlDist':'ডাউনলোড বণ্টন','growth':'অগ্রগতি','typePerf':'ধরন অনুযায়ী গড় বিক্রি',
  'export':'এক্সপোর্ট','prompts':'AI প্রম্পট','watch':'ওয়াচ','watching':'ওয়াচিং','saveContrib':'Contributor সেভ','savedC':'সেভড','compareWith':'তুলনা করো',
  'downloads':'ডাউনলোড','uploaded':'আপলোড','views':'ভিউ','perMonth':'ডাউনলোড / মাস','category':'ক্যাটাগরি','size':'সাইজ','assetId':'Asset ID','contributor':'Contributor',
  'copy':'কপি','bookmark':'বুকমার্ক','bookmarked':'বুকমার্ক করা','viewAdobe':'Adobe Stock-এ দেখো','addBuilder':'বিল্ডারে যোগ করো','collection':'কালেকশন','note':'নোট',
  'clickFilter':'ক্লিক: ফিল্টার','clickAdd':'ক্লিক: বিল্ডারে যোগ','filterTitle':'টাইটেল দিয়ে ফিল্টার…','shown':'দেখানো হচ্ছে','of':'এর মধ্যে','showMore':'আরো দেখো',
  'cached':'সেভ করা ফলাফল','rescan':'আবার স্ক্যান','scannedOn':'স্ক্যান হয়েছিল',
  'bTitle':'কিওয়ার্ড বিল্ডার','bSub':'Adobe Stock-এর জন্য ৪৯টা কিওয়ার্ড সাজাও। প্রথম ১০টার গুরুত্ব সবচেয়ে বেশি।','bAdd':'কিওয়ার্ড লিখে Enter চাপো (কমা দিয়ে একাধিক)',
  'bTitleLbl':'টাইটেল','suggestions':'সাজেশন','clear':'মুছে ফেলো','saveSet':'সেট সেভ','savedSets':'সেভ করা সেট','adobeCsv':'Adobe CSV','filename':'ফাইলের নাম',
  'cTitle':'তুলনা','cSub':'হিস্ট্রি থেকে দুটো স্ক্যান বেছে নাও।','shared':'দুটোতেই আছে','onlyIn':'শুধু এতে',
  'calTitle':'সিজনাল ক্যালেন্ডার','calSub':'Adobe Stock-এ ইভেন্টের ২–৩ মাস আগে আপলোড করলে সবচেয়ে ভালো বিক্রি হয়।','uploadNow':'এখন আপলোড করো','soon':'শীঘ্রই','late':'দেরি হয়ে যাচ্ছে','later':'পরে','window':'আপলোডের সেরা সময়','daysLeft':'দিন বাকি',
  'hTitle':'স্ক্যান হিস্ট্রি','hSub':'আগের স্ক্যান আবার খোলো — কোনো খরচ ছাড়াই।','open':'খোলো','noHistory':'এখনো কোনো স্ক্যান নেই।',
  'sTitle':'কন্ট্রিবিউটর আর বুকমার্ক','watchlist':'ওয়াচলিস্ট','rescanAll':'সব আবার স্ক্যান','all':'সব','noColl':'কালেকশন ছাড়া',
  'account':'তোমার অ্যাকাউন্ট','language':'ভাষা','appearance':'থিম','defaultSize':'ডিফল্ট স্ক্যান সাইজ','localData':'লোকাল ডেটা','backup':'ব্যাকআপ','import':'ইমপোর্ট','clearRecent':'সাম্প্রতিক মুছো','clearAll':'সব মুছে ফেলো',
  'showKey':'সেভ করা key দেখাও','hideKey':'key লুকাও','saveKey':'Key সেভ','remove':'রিমুভ','keyGuide':'Apify key কীভাবে পাবে?','license':'লাইসেন্স','help':'সাহায্য','welcome':'স্বাগতম',
  'next':'পরবর্তী','back':'আগে','skip':'বাদ দাও','start':'শুরু করো','tryDemo':'ডেমো দেখো','offline':'তুমি অফলাইনে। সেভ করা জিনিস চলবে; স্ক্যানের জন্য ইন্টারনেট লাগবে।','update':'আপডেট','newVersion':'নতুন ভার্সন রেডি।',
  'install':'অ্যাপ ইনস্টল','nothingSaved':'এখনো কিছু সেভ করা নেই','gemini':'Gemini (AI প্রম্পট)','drive':'Google Drive ব্যাকআপ'
};
let LANG = 'en';
const t = (k, en) => (LANG === 'bn' && BN[k]) || en;

/* ---------- storage ---------- */
const LS = {
  get(k, d){ try{ const v = localStorage.getItem('sbt_'+k); return v === null ? d : JSON.parse(v); }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem('sbt_'+k, JSON.stringify(v)); }catch(e){ toast('Storage full — clear some history'); } },
  del(k){ try{ localStorage.removeItem('sbt_'+k); }catch(e){} }
};
const IDB = (() => {
  let dbp = null;
  const open = () => dbp || (dbp = new Promise((res, rej) => {
    const r = indexedDB.open('sobuj-bd-tracker', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('scans', {keyPath:'id'});
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  }));
  const tx = async (mode, fn) => { const db = await open(); return new Promise((res, rej) => { const x = db.transaction('scans', mode); const st = x.objectStore('scans'); const out = fn(st); x.oncomplete = () => res(out && out.result !== undefined ? out.result : out); x.onerror = () => rej(x.error); }); };
  return {
    put: rec => tx('readwrite', st => st.put(rec)),
    get: id => tx('readonly', st => st.get(id)),
    del: id => tx('readwrite', st => st.delete(id)),
    clear: () => tx('readwrite', st => st.clear()),
    all: () => tx('readonly', st => st.getAll()),
  };
})();

const state = {
  mode: LS.get('mode','keywords'), type:'all', order: LS.get('order','relevance'), sizeIdx: LS.get('sizeIdx',2),
  hideAI: LS.get('hideAI',false), light: LS.get('light',false), lang: LS.get('lang','en'),
  key: LS.get('key',''), account: LS.get('account',null), usage:null,
  recent: LS.get('recent',[]), savedAssets: LS.get('savedAssets',[]), savedCreators: LS.get('savedCreators',[]),
  watch: LS.get('watch',[]), builder: LS.get('builder',{title:'',kws:[],file:'',cat:''}), builderSets: LS.get('builderSets',[]),
  geminiKey: LS.get('geminiKey',''), geminiModel: LS.get('geminiModel','gemini-3.5-flash'), driveClientId: LS.get('driveClientId',''),
  license: LS.get('license',''), licenseInfo:null,
  history: LS.get('historyIndex',[]),
  results:null, loading:false, error:'', run:null, batch:null,
  tab:'overview', kwClick:'filter', kwFilter:new Set(), textFilter:'', sortBy:'rank', shown:60,
  collFilter:'__all', cmpA: '', cmpB: '', cmpData:null, showKey:false, onbStep:0
};
LANG = state.lang;

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = n => (Math.round(n ?? 0)).toLocaleString('en-US');
const usd = n => '$' + (n < 0.1 ? n.toFixed(3) : n.toFixed(2));
const ic = (id, style='') => `<svg class="i" style="${style}"><use href="#${id}"/></svg>`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,7);
function toast(msg){ const el=$('#toast'); el.textContent=msg; el.classList.add('show'); clearTimeout(el._h); el._h=setTimeout(()=>el.classList.remove('show'),2400); }
function copy(text, msg='Copied'){ (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(()=>toast(msg)).catch(()=>{ const ta=document.createElement('textarea'); ta.value=text; document.body.appendChild(ta); ta.select(); try{document.execCommand('copy'); toast(msg);}catch(e){toast('Copy failed');} ta.remove(); }); }
function maskKey(k){ return k ? k.slice(0,10)+'…'+k.slice(-4) : ''; }
const parseDate = d => { const x = new Date(String(d||'').replace(' ','T')); return isNaN(x) ? null : x; };
function ago(d){
  const x = parseDate(d); if(!x) return d || '—';
  const days = Math.floor((Date.now()-x)/864e5);
  if(days < 1) return LANG==='bn' ? 'আজ' : 'today';
  if(days < 2) return LANG==='bn' ? 'গতকাল' : 'yesterday';
  if(days < 30) return LANG==='bn' ? `${days} দিন আগে` : `${days} days ago`;
  const m = Math.floor(days/30.44); if(m < 12) return LANG==='bn' ? `${m} মাস আগে` : `${m} ${m===1?'month':'months'} ago`;
  const y = Math.floor(days/365.25); return LANG==='bn' ? `${y} বছর আগে` : `${y} ${y===1?'year':'years'} ago`;
}
const shortAgo = d => ago(d).replace(/ years?/,'y').replace(/ months?/,'mo').replace(/ days?/,'d');
const monthsSince = d => { const x = parseDate(d); return x ? Math.max((Date.now()-x)/(864e5*30.44), 1) : null; };
const perMonth = a => { const m = monthsSince(a.createdFull||a.created); return m ? a.downloads/m : 0; };
const longDate = d => { const x = parseDate(d); return x ? x.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}) : (d||'—'); };
const typeLabel = id => { const x = TYPES.find(t=>t.id===id); return x ? (LANG==='bn'?x.bn:x.label) : id; };
function download(name, blob){ const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),3000); }
const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'') || 'scan';

/* ---------- Apify ---------- */
async function apify(path, opts={}, key=state.key){
  const url = API + path + (path.includes('?') ? '&' : '?') + 'token=' + encodeURIComponent(key);
  const res = await fetch(url, opts);
  let body = null; try{ body = await res.json(); }catch(e){}
  if(!res.ok) throw new Error(`Apify ${res.status}: ${body?.error?.message || res.statusText || 'Request failed'}`);
  return body;
}
async function verifyKey(key){ const me = await apify('/users/me', {}, key); return {username: me.data.username, email: me.data.email||'', plan: me.data.plan?.id||''}; }
async function refreshUsage(){
  if(!state.key){ state.usage=null; return renderUsage(); }
  if(!navigator.onLine) return renderUsage();
  try{
    const r = await apify('/users/me/limits');
    state.usage = { used: r.data?.current?.monthlyUsageUsd ?? 0, max: r.data?.limits?.maxMonthlyUsageUsd ?? null, end: r.data?.monthlyUsageCycle?.endAt };
  }catch(e){ state.usage = null; }
  renderUsage();
}
function renderUsage(){
  const pill=$('#usagePill'), txt=$('#usagePillTxt'), u=state.usage;
  if(!state.key){ pill.classList.add('off'); txt.innerHTML='<span class="t">No key</span>'; $('#ccBig').textContent='—'; $('#ccDot').className='dot'; $('#ccStatus').textContent='Apify not connected'; $('#ccCycle').textContent='This month'; return; }
  $('#ccDot').className='dot ok'; $('#ccStatus').textContent='Apify connected';
  if(!u){ pill.classList.add('off'); txt.textContent='Usage n/a'; return; }
  pill.classList.remove('off');
  const s = '$' + u.used.toFixed(2) + (u.max ? ' / $' + u.max.toFixed(0) : '');
  txt.innerHTML = `${s} <span class="t">used</span>`; $('#ccBig').textContent = s;
  if(u.end) $('#ccCycle').textContent = 'Until ' + new Date(u.end).toLocaleDateString('en-GB',{day:'numeric',month:'short'});
  const su = $('#setUsage'); if(su) su.textContent = s;
}
function costPerItem(){
  const h = state.history.filter(x => x.cost > 0 && x.n > 0);
  if(h.length < 2) return null;
  return h.reduce((s,x)=>s+x.cost,0) / h.reduce((s,x)=>s+x.n,0);
}
function estimateCost(n = SIZES[state.sizeIdx]){ const c = costPerItem(); return c ? n*c : n*PRICE_PER_ITEM + RUN_OVERHEAD; }
function costHint(){
  if(!state.key) return '';
  const est = estimateCost(); const u = state.usage;
  const left = u && u.max ? Math.max(u.max - u.used, 0) : null;
  return `<div class="cost-hint">${ic('i-bolt','width:14px')} ${t('estCost','Estimated cost')}: <b>≈ ${usd(est)}</b> ${left!==null?`· ${t('left','left this month')}: <b>${usd(left)}</b> (~${fmt(left/est)} scans)`:''}</div>`;
}

const TERMINAL = ['SUCCEEDED','FAILED','ABORTED','TIMED-OUT'];
async function runScan(input, onProgress){
  const r = await apify(`/acts/${ACTOR}/runs?timeout=600`, {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(input)});
  const run = {id:r.data.id, ds:r.data.defaultDatasetId, status:r.data.status, count:0, cost:0, started:Date.now(), cancel:false, max:input.maxItems};
  state.run = run; onProgress && onProgress(run);
  while(!TERMINAL.includes(run.status)){
    await sleep(2500);
    if(run.cancel && !run.abortSent){ run.abortSent = true; try{ await apify(`/actor-runs/${run.id}/abort`, {method:'POST'}); }catch(e){} }
    try{
      const [rr, dd] = await Promise.all([apify(`/actor-runs/${run.id}`), apify(`/datasets/${run.ds}`)]);
      run.status = rr.data.status; run.cost = rr.data.usageTotalUsd || run.cost; run.count = dd.data.itemCount || run.count;
    }catch(e){ if(!navigator.onLine) throw new Error('Connection lost during scan.'); }
    onProgress && onProgress(run);
    if(Date.now() - run.started > 11*60*1000) break;
  }
  const items = await apify(`/datasets/${run.ds}/items?clean=true&format=json&limit=1000`);
  try{ const rr = await apify(`/actor-runs/${run.id}`); run.cost = rr.data.usageTotalUsd || run.cost; }catch(e){}
  if(run.status === 'FAILED' && !items.length) throw new Error('The Apify run failed. Open console.apify.com → Runs to see the log.');
  if(run.status === 'TIMED-OUT' && !items.length) throw new Error('The scan timed out. Try a smaller scan size.');
  return {items, run};
}

/* ---------- Gemini ---------- */
async function gemini(prompt){
  if(!state.geminiKey) throw new Error('Add your Gemini API key in Settings first.');
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(state.geminiModel)}:generateContent?key=${encodeURIComponent(state.geminiKey)}`;
  const res = await fetch(url, {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({contents:[{parts:[{text:prompt}]}], generationConfig:{responseMimeType:'application/json', temperature:0.9}})});
  const body = await res.json().catch(()=>null);
  if(!res.ok) throw new Error('Gemini: ' + (body?.error?.message || res.statusText));
  const txt = body?.candidates?.[0]?.content?.parts?.map(p=>p.text).join('') || '';
  try{ return JSON.parse(txt.replace(/^```(json)?|```$/g,'').trim()); }catch(e){ return [txt]; }
}
const PROMPT_RULES = `Rules: write ORIGINAL prompts inspired by what sells, never copies. 40-80 words each. Describe subject, setting, composition, lighting, colour palette, camera/style, and copy space when useful. No brand names, logos, trademarks, real people, celebrities or readable text. Commercially useful for Adobe Stock buyers. Return ONLY a JSON array of strings.`;
async function promptsForAsset(a){
  return gemini(`You are an Adobe Stock content strategist. A best-selling ${a.type} on Adobe Stock:\nTitle: ${a.title}\nCategory: ${a.category}\nDownloads: ${a.downloads}\nKeywords: ${a.keywords.slice(0,25).join(', ')}\n\nWrite 3 AI image generation prompts for new, original assets in this same niche that would sell well. ${PROMPT_RULES}`);
}
async function promptsForResults(R){
  const top = [...R.items].sort((a,b)=>b.downloads-a.downloads).slice(0,10);
  const kws = R.stats.kwArr.slice(0,30).map(k=>k.k).join(', ');
  return gemini(`You are an Adobe Stock content strategist. Search: "${R.value}". The 10 best-selling assets:\n${top.map((a,i)=>`${i+1}. [${a.type}, ${a.downloads} downloads] ${a.title}`).join('\n')}\nMost used keywords: ${kws}\n\nFind the gaps and patterns, then write 6 AI image generation prompts for new, original assets likely to sell in this niche. Mix photo-realistic and vector/illustration styles. ${PROMPT_RULES}`);
}

/* ---------- normalize & analyze ---------- */
function norm(it){
  const kws = (it.keywordList || it.keywords || []).map(k => (typeof k === 'string' ? k : k.name || '').toLowerCase().trim()).filter(Boolean);
  const type = MEDIA[it.mediaTypeId] || (String(it.contentType||'').startsWith('video') ? 'Video' : 'Photo');
  return {
    id: it.assetId || it.stockId || it.id, title: it.assetTitle || it.title || '',
    creatorId: it.creatorId, creatorName: it.creatorName || '', country: it.countryName || '',
    w: it.pixelWidth, h: it.pixelHeight, type, category: it.categoryInfo?.name || '—', keywords: kws,
    created: it.createdAt ? String(it.createdAt).slice(0,10) : '', createdFull: it.createdAt || '',
    thumb: it.thumb500Url || it.thumbUrl || it.thumb1000Url || '', big: it.thumb1000Url || it.compUrl || it.thumb500Url || it.thumbUrl || '',
    downloads: Number(it.downloadCount) || 0, views: Number(it.viewCount) || 0, ai: !!it.isGenerativeAi,
    url: it.detailsUrl || (it.assetId ? `https://stock.adobe.com/${it.assetId}` : '#')
  };
}
function grp(items, keyFn){
  const m = new Map();
  items.forEach(a => { const g = keyFn(a) || '—'; const e = m.get(g) || {name:g, count:0, dl:0}; e.count++; e.dl += a.downloads; m.set(g, e); });
  return [...m.values()].map(e => ({...e, avg: e.count ? e.dl/e.count : 0})).sort((a,b)=>b.count-a.count);
}
function analyze(items){
  const n = items.length, totalDl = items.reduce((s,a)=>s+a.downloads,0);
  const kw = new Map();
  items.forEach(a => a.keywords.forEach((k,pos) => { const e = kw.get(k) || {k, count:0, dl:0, top:0}; e.count++; e.dl += a.downloads; if(pos<10) e.top++; kw.set(k,e); }));
  const kwArr = [...kw.values()].map(e => ({...e, avg: e.count ? e.dl/e.count : 0, score: e.count * (1 + Math.log10(1 + e.dl))})).sort((a,b)=>b.score-a.score);
  const creators = (() => { const m = new Map(); items.forEach(a => { if(!a.creatorId) return; const e = m.get(a.creatorId) || {id:a.creatorId, name:a.creatorName, count:0, dl:0}; e.count++; e.dl += a.downloads; m.set(a.creatorId, e); }); return [...m.values()].sort((a,b)=>b.dl-a.dl||b.count-a.count); })();
  const years = grp(items, a => (a.created||'').slice(0,4)).sort((a,b)=>a.name.localeCompare(b.name));
  const side = arr => ({count:arr.length, dl:arr.reduce((s,a)=>s+a.downloads,0), avg: arr.length ? arr.reduce((s,a)=>s+a.downloads,0)/arr.length : 0, sold: arr.filter(a=>a.downloads>0).length});
  const aiVs = {ai: side(items.filter(a=>a.ai)), non: side(items.filter(a=>!a.ai))};
  const rising = items.filter(a => { const m = monthsSince(a.createdFull||a.created); return m && m <= 6 && a.downloads > 0; }).sort((a,b)=>perMonth(b)-perMonth(a)).slice(0,8);
  const buckets = [['0',0,0],['1–9',1,9],['10–49',10,49],['50–199',50,199],['200–999',200,999],['1000+',1000,1e12]].map(([label,lo,hi]) => ({label, value: items.filter(a=>a.downloads>=lo && a.downloads<=hi).length}));
  const titleStats = arr => { if(!arr.length) return {words:0, chars:0, kws:0}; return { words: arr.reduce((s,a)=>s+a.title.split(/\s+/).filter(Boolean).length,0)/arr.length, chars: arr.reduce((s,a)=>s+a.title.length,0)/arr.length, kws: arr.reduce((s,a)=>s+a.keywords.length,0)/arr.length }; };
  const best = [...items].sort((a,b)=>b.downloads-a.downloads).slice(0, Math.max(5, Math.round(n*0.2)));
  const tw = new Map(); best.forEach(a => new Set(a.title.toLowerCase().replace(/[^a-z0-9\s-]/g,' ').split(/\s+/).filter(w => w.length>2 && !STOP.has(w))).forEach(w => tw.set(w, (tw.get(w)||0)+1)));
  const titleWords = [...tw.entries()].sort((a,b)=>b[1]-a[1]).slice(0,24);
  return { n, totalDl, avgDl: n ? totalDl/n : 0, withDl: items.filter(a=>a.downloads>0).length, ai: aiVs.ai.count, kwArr, types: grp(items, a=>a.type), cats: grp(items, a=>a.category), creators, years, aiVs, rising, buckets, title:{all:titleStats(items), best:titleStats(best), bestN: best.length}, titleWords };
}

/* ---------- history ---------- */
function saveHistoryIndex(){ LS.set('historyIndex', state.history); }
async function addHistory(rec){
  await IDB.put(rec);
  state.history = [{id:rec.id, kind:rec.kind, value:rec.value, label:rec.label, type:rec.type, order:rec.order, at:rec.at, n:rec.items.length, cost:rec.cost||0, totalDl:rec.items.reduce((s,a)=>s+a.downloads,0)}, ...state.history.filter(h=>h.id!==rec.id)];
  while(state.history.length > 150){ const old = state.history.pop(); IDB.del(old.id).catch(()=>{}); }
  saveHistoryIndex();
}
async function deleteHistory(id){ await IDB.del(id).catch(()=>{}); state.history = state.history.filter(h=>h.id!==id); saveHistoryIndex(); }
const latestHistory = (kind, value, exceptId) => state.history.find(h => h.kind===kind && String(h.value).toLowerCase()===String(value).toLowerCase() && h.id!==exceptId);
async function openHistory(id){
  const rec = await IDB.get(id);
  if(!rec){ toast('Saved scan not found'); return deleteHistory(id).then(render); }
  state.mode = rec.kind === 'creator' ? 'portfolio' : 'keywords'; LS.set('mode', state.mode);
  await showResults(rec, true);
}
async function showResults(rec, cached=false){
  const items = rec.items;
  const R = {id:rec.id, kind:rec.kind, value:rec.value, label:rec.label, type:rec.type, order:rec.order, at:rec.at, cost:rec.cost, demo:rec.demo, cached, items, stats:analyze(items), growth:null};
  if(rec.kind === 'creator'){
    const prevMeta = state.history.find(h => h.kind==='creator' && String(h.value)===String(rec.value) && h.id!==rec.id && h.at < rec.at);
    if(prevMeta){ const prev = await IDB.get(prevMeta.id).catch(()=>null); if(prev) R.growth = growthOf(prev, rec); }
  }
  Object.assign(state, {results:R, error:'', loading:false, tab:'overview', kwFilter:new Set(), textFilter:'', shown:60});
  render(); window.scrollTo({top:0, behavior:'smooth'});
}
function growthOf(prev, cur){
  const old = new Map(prev.items.map(a => [String(a.id), a.downloads]));
  const deltas = cur.items.filter(a => old.has(String(a.id))).map(a => ({a, d: a.downloads - old.get(String(a.id))})).sort((x,y)=>y.d-x.d);
  const prevTotal = prev.items.reduce((s,a)=>s+a.downloads,0), curTotal = cur.items.reduce((s,a)=>s+a.downloads,0);
  const days = Math.max((new Date(cur.at) - new Date(prev.at))/864e5, 0.01);
  return { since: prev.at, days, prevTotal, curTotal, delta: deltas.reduce((s,x)=>s+x.d,0), newAssets: cur.items.filter(a=>!old.has(String(a.id))).length, gainers: deltas.filter(x=>x.d>0).slice(0,8), matched: deltas.length };
}

/* ---------- recent / saved / watch ---------- */
function addRecent(e){ state.recent = [e, ...state.recent.filter(r => !(r.kind===e.kind && r.value===e.value))].slice(0,12); LS.set('recent', state.recent); renderRecent(); }
function renderRecent(){
  const el = $('#recentList'); $('#recentH').textContent = t('recent','RECENT').toUpperCase();
  if(!state.recent.length){ el.innerHTML = `<div class="small">${t('noSearches','No searches yet.')}</div>`; return; }
  el.innerHTML = state.recent.map((r,i) => `<button class="recent-item" data-recent="${i}">${ic(r.kind==='creator'?'i-user':'i-search')}<span>${esc(r.label||r.value)}</span>${latestHistory(r.kind,r.value)?ic('i-history','margin-left:auto;width:13px;opacity:.5'):''}</button>`).join('');
}
const isSavedAsset = id => state.savedAssets.some(a => String(a.id)===String(id));
function toggleSaveAsset(a){
  if(isSavedAsset(a.id)){ state.savedAssets = state.savedAssets.filter(x=>String(x.id)!==String(a.id)); toast('Bookmark removed'); }
  else { state.savedAssets.unshift({...a, coll: state.collFilter && !state.collFilter.startsWith('__') ? state.collFilter : '', note:'', savedAt:new Date().toISOString()}); toast('Bookmarked'); }
  LS.set('savedAssets', state.savedAssets);
}
const isSavedCreator = id => state.savedCreators.some(c => String(c.id)===String(id));
function toggleSaveCreator(c){
  if(isSavedCreator(c.id)){ state.savedCreators = state.savedCreators.filter(x=>String(x.id)!==String(c.id)); toast('Contributor removed'); }
  else { state.savedCreators.unshift({...c, saved:new Date().toLocaleDateString('en-GB')}); toast('Contributor saved'); }
  LS.set('savedCreators', state.savedCreators);
}
const isWatched = (kind, value) => state.watch.some(w => w.kind===kind && String(w.value).toLowerCase()===String(value).toLowerCase());
function toggleWatch(kind, value, label){
  if(isWatched(kind,value)){ state.watch = state.watch.filter(w => !(w.kind===kind && String(w.value).toLowerCase()===String(value).toLowerCase())); toast('Removed from watchlist'); }
  else { state.watch.push({kind, value, label}); toast('Added to watchlist'); }
  LS.set('watch', state.watch);
}
const collections = () => [...new Set(state.savedAssets.map(a=>a.coll).filter(Boolean))].sort();

/* ---------- builder ---------- */
function saveBuilder(){ LS.set('builder', state.builder); }
function builderAdd(words){
  const list = (Array.isArray(words) ? words : String(words).split(',')).map(w=>w.toLowerCase().trim()).filter(Boolean);
  let added = 0;
  for(const w of list){ if(state.builder.kws.length >= 49) { toast('Adobe Stock allows max 49 keywords'); break; } if(!state.builder.kws.includes(w)){ state.builder.kws.push(w); added++; } }
  saveBuilder(); return added;
}

/* ---------- charts (SVG) ---------- */
function barChart(data, {color='#22c55e', fmtv=v=>fmt(v)}={}){
  if(!data.length) return '<div class="small">No data</div>';
  const max = Math.max(...data.map(d=>d.value), 1);
  return `<div class="hchart">${data.map(d=>`<div class="hcol" title="${esc(d.label)}: ${fmtv(d.value)}"><span class="hv">${fmtv(d.value)}</span><div class="hbar" style="height:${Math.max(d.value/max*100, d.value?2:0)}%;background:${d.color||color}"></div><span class="hl">${esc(d.label)}</span></div>`).join('')}</div>`;
}

/* ---------- top bar & sidebar ---------- */
const MODES = [['keywords','i-trend','Keywords'],['portfolio','i-user','Portfolio'],['builder','i-list','Builder'],['compare','i-columns','Compare'],['calendar','i-calendar','Calendar'],['history','i-history','History'],['saved','i-bookmark','Saved'],['settings','i-gear','Settings']];
function renderChrome(){
  document.documentElement.lang = LANG;
  $('#modeGrid').innerHTML = MODES.map(([m,i,l]) => `<button class="mode-btn ${state.mode===m?'active':''}" data-mode="${m}">${ic(i)}${t(m,l)}</button>`).join('');
  $('#lblMode').textContent = t('mode','Mode Selection'); $('#lblScan').textContent = t('scanOptions','Scan Options'); $('#lblOrder').textContent = t('order','Order');
  $('#lblPer').textContent = t('perScan','Assets per scan'); $('#lblHide').textContent = t('hideAI','Hide AI assets'); $('#lblLight').textContent = t('light','Light theme');
  $('#lblSet').textContent = t('settings','Settings'); $('#offlineTxt').textContent = t('offline',"You're offline. Saved items work; scans need internet.");
  $('#langBtn').textContent = LANG==='bn' ? 'EN' : 'বাং';
  const acc = state.account; $('#userName').textContent = acc ? acc.username : 'Guest'; $('#avatar').textContent = acc ? acc.username[0].toUpperCase() : '?';
  document.querySelectorAll('[data-setting]').forEach(b => b.classList.toggle('on', !!state[b.dataset.setting]));
  $('#orderSel').value = state.order; $('#sizeRange').value = state.sizeIdx; $('#sizeChip').textContent = SIZES[state.sizeIdx];
  [...$('#ticks').children].forEach((s,i) => s.classList.toggle('on', i===+state.sizeIdx));
  $('#secScan').style.display = (state.mode==='keywords'||state.mode==='portfolio') ? '' : 'none';
  $('#themeBtn').innerHTML = ic(state.light?'i-moon':'i-sun');
  renderRecent();
}
function applyTheme(){ document.documentElement.dataset.theme = state.light ? 'light' : 'dark'; document.querySelector('meta[name=theme-color]').content = state.light ? '#ffffff' : '#0f172a'; }

/* ---------- views ---------- */
function typeTabs(){ return `<div class="eyebrow">${t('assetType','Asset type')}</div><div class="types">${TYPES.map(x=>`<button class="type-btn ${state.type===x.id?'active':''}" data-type="${x.id}"><svg class="i" style="color:${x.color}"><use href="#${x.icon}"/></svg>${LANG==='bn'?x.bn:x.label}</button>`).join('')}</div>`; }
function keyNotice(){
  return state.key ? `${ic('i-lock','width:14px')} Scans run on your own Apify account. Press <kbd>/</kbd> to search.`
    : `${ic('i-key','width:14px')} Add your Apify API key in <a href="#" data-go="settings">Settings</a> to start scanning, or <a href="#" data-act="demo">try demo data</a>.`;
}
function viewKeywords(){
  return typeTabs() + `<div class="hero"><div class="hero-icon">${ic('i-trend')}</div><h2>${t('kwTitle','Keyword Research')}</h2><p class="sub">${t('kwSub','Scan Adobe Stock for any keyword and see what actually sells.')}</p>
    <form class="search-row" id="scanForm"><label class="search-box">${ic('i-search','color:var(--muted)')}<input id="q" placeholder="${t('kwPh','Keyword, phrase, or contributor ID')}" autocomplete="off" ${state.loading?'disabled':''}></label>
    <button class="btn primary round" type="submit" ${state.loading?'disabled':''}>${ic('i-scan')}${t('scan','Scan')}</button></form>${costHint()}<div class="hint">${keyNotice()}</div></div>` + resultsBlock();
}
function viewPortfolio(){
  const recentC = state.recent.filter(r=>r.kind==='creator').slice(0,6);
  return typeTabs() + `<div class="hero"><div class="hero-icon">${ic('i-user')}</div><h2>${t('pfTitle','Portfolio Tracker')}</h2><p class="sub">${t('pfSub','Track any Adobe Stock contributor: best sellers, content mix and keywords.')}</p>
    <form class="search-row" id="trackForm"><label class="search-box">${ic('i-user','color:var(--muted)')}<input id="cid" placeholder="${t('pfPh','Contributor ID, e.g. ')}${EXAMPLE_ID}" autocomplete="off" ${state.loading?'disabled':''}></label>
    <button class="btn primary round" type="submit" ${state.loading?'disabled':''}>${ic('i-scan')}${t('track','Track')}</button></form>${costHint()}
    <div class="hint">${ic('i-info','width:14px')} The number after <code class="mono">creator_id=</code> in a contributor's Adobe Stock URL — or paste the whole URL.</div></div>` +
    (state.results || state.loading || state.error ? resultsBlock() : `
    <div class="chips-h">EXAMPLE</div><div class="chips"><button class="chip" data-track="${EXAMPLE_ID}">${ic('i-arrow','width:14px')}${EXAMPLE_ID}</button></div>
    ${recentC.length?`<div class="chips-h">${t('recent','RECENT').toUpperCase()}</div><div class="chips">${recentC.map(r=>`<button class="chip" data-recent-v="${esc(r.value)}" data-recent-k="creator">${ic('i-clock','width:14px')}${esc(r.label)}</button>`).join('')}</div>`:''}
    ${state.savedCreators.length?`<div class="chips-h">${t('savedC','SAVED').toUpperCase()}</div><div class="chips">${state.savedCreators.map(c=>`<button class="chip" data-track="${esc(c.id)}">${ic('i-star','width:14px;color:var(--yellow)')}${esc(c.name||c.id)}</button>`).join('')}</div>`:''}`);
}

/* ----- scanning progress ----- */
function scanProgress(){
  const r = state.run, n = SIZES[state.sizeIdx];
  const pct = r && r.count ? Math.min(r.count / (r.max||n) * 100, 99) : 0;
  const secs = r ? Math.round((Date.now()-r.started)/1000) : 0;
  return `<div class="scan-box" id="scanBox"><div class="spin" style="margin-bottom:10px"></div><b>${state.batch?`Watchlist ${state.batch.i+1}/${state.batch.total}: ${esc(state.batch.label)}`:t('scanning','Scanning Adobe Stock…')}</b>
    <div class="prog ${pct?'':'ind'}"><i style="width:${pct}%"></i></div>
    <div class="small" id="scanStat">${r ? `${t('found','Found')} ${fmt(r.count)} / ${r.max||n} · ${secs}s · ${esc(r.status||'')}${r.cost?` · ${usd(r.cost)}`:''}` : 'Starting run…'}</div>
    <button class="btn" style="margin-top:14px" data-act="cancel-scan" ${r&&r.cancel?'disabled':''}>${ic('i-stop')}${r&&r.cancel?t('cancelling','Cancelling…'):t('cancel','Cancel')}</button></div>
    <div class="skel-grid">${'<div class="skel"></div>'.repeat(8)}</div>`;
}
function updateProgress(){ const el = $('#scanBox'); if(el) el.outerHTML = scanProgress().split('<div class="skel-grid">')[0]; }

/* ----- results ----- */
function resultsBlock(){
  if(state.loading) return scanProgress();
  if(state.error) return `<div class="err"><b>Scan failed.</b> ${esc(state.error)}</div>`;
  const R = state.results; if(!R) return '';
  const A = R.stats, isC = R.kind==='creator', items = filteredItems();
  const c0 = R.items[0] || {};
  const tabs = [['overview','i-chart',t('overview','Overview')],['keywords','i-trend',t('keywords','Keywords'),A.kwArr.length],['assets','i-image',t('assets','Assets'),items.length]];
  return `<div class="res-wrap" id="results">
    <div class="print-only"><h1 style="font-size:22px">SOBUJ BD TRACKER — ${isC?'Contributor':'Keyword'} report</h1><p>${esc(R.label||R.value)} · ${esc(longDate(R.at))}</p><hr style="margin:10px 0"></div>
    ${R.cached?`<div class="card no-print" style="padding:10px 16px;margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;border-color:var(--sky)"><span class="small" style="font-size:13px">${ic('i-history','width:14px;vertical-align:-2px')} ${t('cached','Saved result')} · ${t('scannedOn','scanned')} ${esc(ago(R.at))} (${esc(longDate(R.at))}) — no cost</span><button class="btn" data-act="rescan">${ic('i-refresh')}${t('rescan','Rescan')} ≈ ${usd(estimateCost())}</button></div>`:''}
    ${isC?(()=>{ const yrs = A.years.map(y=>y.name).filter(y=>y!=='—'); return `<div class="creator-card"><div class="cav">${esc((c0.creatorName||'?')[0].toUpperCase())}</div><div style="flex:1"><div style="font-size:18px;font-weight:700">${esc(c0.creatorName||R.value)}</div><div class="cmeta"><span class="mono">#${esc(R.value)}</span>${c0.country?`<span>${ic('i-globe','width:14px')}${esc(c0.country)}</span>`:''}${yrs.length?`<span>${ic('i-clock','width:14px')}Active ${esc(yrs[yrs.length-1])}</span><span>Since ${esc(yrs[0])}</span>`:''}</div></div></div>`; })():''}
    <div class="res-head">
      <div><h2>${isC?esc(c0.creatorName||R.value):'“'+esc(R.value)+'”'} ${R.demo?'<span class="badge" style="color:var(--yellow);border-color:var(--yellow);background:none">DEMO</span>':''}</h2>
        <p>${fmt(A.n)} assets · ${esc(typeLabel(R.type))} · ${esc(R.order)} · ${esc(longDate(R.at))}${R.cost?` · cost ${usd(R.cost)}`:''}</p></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        ${isC?`<button class="btn" data-act="save-creator">${ic('i-star', isSavedCreator(R.value)?'color:var(--yellow);fill:currentColor':'')}${isSavedCreator(R.value)?t('savedC','Saved'):t('saveContrib','Save contributor')}</button><a class="btn" href="https://stock.adobe.com/contributor/${esc(R.value)}" target="_blank" rel="noopener">${ic('i-ext')}Adobe</a>`
          :`<button class="btn" data-act="watch">${ic('i-eye', isWatched('keyword',R.value)?'color:var(--accent2)':'')}${isWatched('keyword',R.value)?t('watching','Watching'):t('watch','Watch')}</button>`}
        ${!R.cached&&!R.demo?`<button class="btn" data-act="rescan" title="${t('rescan','Rescan')} ≈ ${usd(estimateCost())}">${ic('i-refresh')}</button>`:''}
        <button class="btn" data-act="compare-this">${ic('i-columns')}${t('compareWith','Compare')}</button>
        <button class="btn" data-act="prompts-results">${ic('i-sparkle','color:var(--violet)')}${t('prompts','AI prompts')}</button>
        <button class="btn" data-act="export" title="CSV">${ic('i-down')}CSV</button>
        <button class="btn" data-act="export-xlsx" title="Excel">${ic('i-table')}Excel</button>
        <button class="btn" data-act="print" title="PDF report">${ic('i-printer')}PDF</button>
        <button class="btn" data-act="close-results">${ic('i-x')}</button>
      </div>
    </div>
    <div class="tabs">${tabs.map(([id,i,l,c])=>`<button class="tab ${state.tab===id?'on':''}" data-tab="${id}">${ic(i)}${l}${c!==undefined?` <span class="cnt">${fmt(c)}</span>`:''}</button>`).join('')}</div>
    <div class="tab-pane" style="display:${state.tab==='overview'?'block':'none'}">${paneOverview(R)}</div>
    <div class="tab-pane" style="display:${state.tab==='keywords'?'block':'none'}">${paneKeywords(R)}</div>
    <div class="tab-pane" style="display:${state.tab==='assets'?'block':'none'}">${paneAssets(R, items)}</div>
  </div>`;
}
function paneOverview(R){
  const A = R.stats, isC = R.kind==='creator', g = R.growth;
  const avgMax = Math.max(...A.types.map(x=>x.avg), 1);
  const aiWin = A.aiVs.ai.count && A.aiVs.non.count ? (A.aiVs.ai.avg > A.aiVs.non.avg ? 'ai' : 'non') : '';
  return `
  <div class="stats">
    <div class="stat"><div class="k">${ic('i-image','width:14px')}${t('assetsScanned','Assets scanned')}</div><div class="v">${fmt(A.n)}</div></div>
    <div class="stat"><div class="k">${ic('i-down','width:14px')}${t('totalDl','Total downloads')}</div><div class="v" style="color:var(--accent2)">${fmt(A.totalDl)}</div></div>
    <div class="stat"><div class="k">${ic('i-trend','width:14px')}${t('avgDl','Avg downloads / asset')}</div><div class="v">${A.avgDl.toFixed(1)}</div></div>
    <div class="stat"><div class="k">${ic('i-bolt','width:14px')}${t('withSales','Assets with sales')}</div><div class="v">${A.n?Math.round(A.withDl/A.n*100):0}%</div></div>
    <div class="stat"><div class="k">${ic('i-palette','width:14px')}${t('aiShare','AI-generated')}</div><div class="v" style="color:var(--violet)">${A.n?Math.round(A.ai/A.n*100):0}%</div></div>
  </div>
  ${isC ? (g ? `<div class="card" style="margin-bottom:16px"><h3><span>${ic('i-trend','color:var(--accent2);vertical-align:-2px')} ${t('growth','Growth')}</span> <span class="small">since ${esc(longDate(g.since))} (${Math.round(g.days)} days, ${g.matched} assets matched)</span></h3>
      <div class="growth">
        <div class="stat"><div class="k">Downloads gained</div><div class="v ${g.delta>=0?'up-v':'dn-v'}">${g.delta>=0?'+':''}${fmt(g.delta)}</div></div>
        <div class="stat"><div class="k">Per day</div><div class="v">${(g.delta/Math.max(g.days,1)).toFixed(1)}</div></div>
        <div class="stat"><div class="k">New assets seen</div><div class="v">${fmt(g.newAssets)}</div></div>
        <div class="stat"><div class="k">Total then → now</div><div class="v" style="font-size:17px">${fmt(g.prevTotal)} → ${fmt(g.curTotal)}</div></div>
      </div>
      ${g.gainers.length?`<div class="small" style="margin-bottom:8px">Top gainers</div><div class="mini-assets">${g.gainers.map(x=>miniCard(x.a, `+${fmt(x.d)}`)).join('')}</div>`:'<div class="small">No download changes yet — rescan in a few days.</div>'}</div>`
    : `<div class="card no-print" style="margin-bottom:16px;padding:14px 18px"><span class="small" style="font-size:13px">${ic('i-info','width:14px;vertical-align:-2px')} Track this contributor again in a few days to see download growth here.</span></div>`) : ''}
  <div class="grid2">
    <div class="card"><h3><span>${ic('i-fire','color:var(--orange);vertical-align:-2px')} ${t('rising','Rising assets (last 6 months)')}</span> <span class="small">by downloads / month</span></h3>
      ${A.rising.length ? `<div class="mini-assets">${A.rising.map(a=>miniCard(a, `${perMonth(a).toFixed(1)}/mo`)).join('')}</div>` : '<div class="small">No assets uploaded in the last 6 months have sales yet. That can mean an open opportunity — or a slow niche.</div>'}
    </div>
    <div class="card"><h3>${t('aiVs','AI vs regular content')}</h3>
      <div class="vs">
        <div class="box"><div class="small">${ic('i-palette','width:13px;color:var(--violet)')} Generative AI · ${fmt(A.aiVs.ai.count)} assets</div><div class="v" style="color:var(--violet)">${A.aiVs.ai.avg.toFixed(1)}</div><div class="small">avg downloads · ${A.aiVs.ai.count?Math.round(A.aiVs.ai.sold/A.aiVs.ai.count*100):0}% sold</div>${aiWin==='ai'?'<div class="winner">▲ sells better here</div>':''}</div>
        <div class="box"><div class="small">${ic('i-image','width:13px;color:var(--sky)')} Regular · ${fmt(A.aiVs.non.count)} assets</div><div class="v" style="color:var(--sky)">${A.aiVs.non.avg.toFixed(1)}</div><div class="small">avg downloads · ${A.aiVs.non.count?Math.round(A.aiVs.non.sold/A.aiVs.non.count*100):0}% sold</div>${aiWin==='non'?'<div class="winner">▲ sells better here</div>':''}</div>
      </div>
      <h3 style="margin-top:18px">${t('typePerf','Average sales by type')}</h3>
      ${A.types.map(x=>`<div class="bar-row"><span>${esc(x.name)} <span class="small">(${x.count})</span></span><div class="bar"><i style="width:${x.avg/avgMax*100}%;background:${MEDIA_COLOR[x.name]||'var(--accent2)'}"></i></div><span class="small" style="text-align:right">${x.avg.toFixed(1)}</span></div>`).join('')}
    </div>
  </div>
  <div class="grid2">
    <div class="card"><h3>${t('dlDist','Download distribution')} <span class="small">assets per download range</span></h3>${barChart(A.buckets.map((b,i)=>({...b, color:['#475569','#0ea5e9','#22c55e','#eab308','#f97316','#e11d48'][i]})))}</div>
    <div class="card"><h3>${t('byYear','Uploads by year')}</h3>${barChart(A.years.slice(-8).map(y=>({label:y.name, value:y.count, color:'#0ea5e9'})))}</div>
  </div>
  <div class="grid2">
    <div class="card"><h3>${t('topCats','Top categories')}</h3>${(()=>{ const mx = Math.max(...A.cats.slice(0,8).map(c=>c.count),1); return A.cats.slice(0,8).map(c=>`<div class="bar-row"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(c.name)}</span><div class="bar"><i style="width:${c.count/mx*100}%;background:var(--accent2)"></i></div><span class="small" style="text-align:right">${c.count}</span></div>`).join(''); })()}</div>
    <div class="card">${isC ? `<h3>${t('contentMix','Content mix')}</h3>${barChart(A.types.map(x=>({label:x.name, value:x.count, color:MEDIA_COLOR[x.name]})))}`
      : `<h3>${t('topContrib','Top contributors in this niche')}</h3><table class="tbl"><tr><th>Contributor</th><th>Assets</th><th>Downloads</th><th></th></tr>${A.creators.slice(0,8).map(c=>`<tr><td><b>${esc(c.name||c.id)}</b></td><td>${c.count}</td><td>${fmt(c.dl)}</td><td style="text-align:right"><button class="btn" style="padding:5px 9px" data-track="${esc(c.id)}" title="Track portfolio">${ic('i-user')}</button></td></tr>`).join('')}</table>`}</div>
  </div>`;
}
function miniCard(a, badge){ const ref = refFor(a); return `<div class="mini" data-open="${ref}"><div class="th" style="background-image:url('${esc(a.thumb)}')"></div><div class="mb2"><span class="dl">${ic('i-down','width:12px')}${fmt(a.downloads)}</span><span class="small">${esc(badge)}</span></div></div>`; }
function paneKeywords(R){
  const A = R.stats, topKw = A.kwArr.slice(0,100), T = A.title;
  return `<div class="grid2">
    <div class="card"><h3><span>${t('topKeywords','Top keywords')} <span class="small">frequency × downloads</span></span>
      <span style="display:flex;gap:6px;flex-wrap:wrap"><span class="seg no-print"><button class="${state.kwClick==='filter'?'on':''}" data-kwclick="filter">${t('clickFilter','Click: filter')}</button><button class="${state.kwClick==='add'?'on':''}" data-kwclick="add">${t('clickAdd','Click: add to Builder')}</button></span>
      <button class="btn" data-act="copy-kw">${ic('i-copy')}Top 49</button><button class="btn" data-act="kw-to-builder">${ic('i-list')}→ ${t('builder','Builder')}</button></span></h3>
      ${state.kwFilter.size?`<div class="small" style="margin-bottom:8px">Filtering assets by: ${[...state.kwFilter].map(esc).join(', ')} · <a href="#" data-act="clear-kw">clear</a></div>`:''}
      <div class="kw-cloud" style="max-height:380px">${topKw.map(k=>`<span class="kw ${state.kwFilter.has(k.k)||(state.kwClick==='add'&&state.builder.kws.includes(k.k))?'sel':''}" data-kw="${esc(k.k)}" title="${k.count} assets · ${fmt(k.dl)} downloads · avg ${k.avg.toFixed(1)}">${esc(k.k)}<b>${k.count}</b></span>`).join('') || '<span class="small">No keywords in results.</span>'}</div>
    </div>
    <div class="card"><h3>${t('opportunities','Keyword opportunities')} <span class="small">avg downloads · min 3 assets</span></h3>
      <table class="tbl"><tr><th>Keyword</th><th>Assets</th><th>DL</th><th>Avg</th><th></th></tr>
      ${A.kwArr.filter(k=>k.count>=3).sort((a,b)=>b.avg-a.avg).slice(0,14).map(k=>`<tr><td>${esc(k.k)}</td><td>${k.count}</td><td>${fmt(k.dl)}</td><td class="better">${k.avg.toFixed(1)}</td><td style="text-align:right"><button class="icon-btn" data-addkw="${esc(k.k)}" title="Add to Builder">${ic('i-plus')}</button></td></tr>`).join('') || '<tr><td colspan="5" class="small">Not enough data.</td></tr>'}</table>
    </div>
  </div>
  <div class="grid2">
    <div class="card"><h3>${t('titleAnalysis','Title analysis')} <span class="small">best ${T.bestN} sellers vs all</span></h3>
      <table class="tbl"><tr><th></th><th>Best sellers</th><th>All assets</th></tr>
        <tr><td>Words in title</td><td class="better">${T.best.words.toFixed(1)}</td><td>${T.all.words.toFixed(1)}</td></tr>
        <tr><td>Characters in title</td><td class="better">${Math.round(T.best.chars)}</td><td>${Math.round(T.all.chars)}</td></tr>
        <tr><td>Keywords per asset</td><td class="better">${T.best.kws.toFixed(1)}</td><td>${T.all.kws.toFixed(1)}</td></tr>
      </table>
      <div class="small" style="margin:14px 0 8px">Most used words in best-seller titles</div>
      <div class="kw-cloud">${A.titleWords.map(([w,c])=>`<span class="kw" data-addkw="${esc(w)}" title="Add to Builder">${esc(w)}<b>${c}</b></span>`).join('')}</div>
    </div>
    <div class="card">${R.kind==='creator' ? `<h3>${t('byYear','Uploads by year')}</h3>${barChart(R.stats.years.slice(-8).map(y=>({label:y.name, value:y.dl, color:'#22c55e'})), {})}<div class="small">Downloads earned by assets uploaded in each year</div>`
      : `<h3>Keywords in the top 10 positions</h3><div class="small" style="margin-bottom:10px">How often a keyword appears among an asset's first 10 keywords (they carry the most weight in Adobe search).</div>
      <table class="tbl"><tr><th>Keyword</th><th>In top 10</th><th>Total</th></tr>${[...A.kwArr].sort((a,b)=>b.top-a.top).slice(0,10).map(k=>`<tr><td>${esc(k.k)}</td><td class="better">${k.top}</td><td>${k.count}</td></tr>`).join('')}</table>`}</div>
  </div>`;
}
function paneAssets(R, items){
  return `<div class="card">
    <div class="list-head"><span class="c"><b>${fmt(Math.min(items.length,state.shown))}</b> ${t('of','of')} ${fmt(items.length)} ${t('shown','shown')}</span></div>
    ${state.kwFilter.size?`<div class="small" style="margin-bottom:10px">Filtered by: ${[...state.kwFilter].map(esc).join(', ')} · <a href="#" data-act="clear-kw">clear</a></div>`:''}
    <div class="toolbar"><label class="field">${ic('i-search','color:var(--muted)')}<input id="tf" placeholder="${t('filterTitle','Filter by title…')}" value="${esc(state.textFilter)}"></label>
      <select class="select" style="width:auto" id="sortSel">${[['rank','Scan order'],['downloads','Most downloads'],['permonth','Downloads / month'],['newest','Newest'],['oldest','Oldest']].map(([v,l])=>`<option value="${v}" ${state.sortBy===v?'selected':''}>${l}</option>`).join('')}</select></div>
    <div class="assets">${items.slice(0,state.shown).map((a,i)=>assetCard(a,`res:${i}`)).join('')}</div>
    ${items.length>state.shown?`<div class="pager"><button class="btn" data-act="more">${t('showMore','Show more')} (${items.length-state.shown})</button></div>`:''}
  </div>`;
}
function filteredItems(){
  const R = state.results; if(!R) return [];
  let arr = R.items.map((a,i)=>({...a,_rank:i+1}));
  if(state.hideAI) arr = arr.filter(a=>!a.ai);
  if(state.kwFilter.size) arr = arr.filter(a=>[...state.kwFilter].every(k=>a.keywords.includes(k)));
  if(state.textFilter){ const q = state.textFilter.toLowerCase(); arr = arr.filter(a=>a.title.toLowerCase().includes(q)); }
  const s = state.sortBy;
  arr.sort((a,b)=> s==='downloads' ? b.downloads-a.downloads : s==='permonth' ? perMonth(b)-perMonth(a) : s==='newest' ? (b.createdFull>a.createdFull?1:-1) : s==='oldest' ? (a.createdFull>b.createdFull?1:-1) : a._rank-b._rank);
  return arr;
}
const refPool = new Map();
function refFor(a){ const k = 'a' + refPool.size; refPool.set(k, a); return k; }
function assetCard(a){
  const ref = refFor(a);
  return `<div class="asset" data-open="${ref}">
    <div class="thumb" style="background-image:url('${esc(a.thumb)}')"><span class="tag">${esc(a.type)}</span>${a.ai?'<span class="tag ai">AI</span>':''}</div>
    <div class="body"><div class="title" title="${esc(a.title)}">${esc(a.title)}</div>
      <div class="cstat dl"><span class="k">${ic('i-down')}${t('downloads','Downloads').toUpperCase()}</span><span class="v">${fmt(a.downloads)}</span></div>
      <div class="cstat up" title="${esc(longDate(a.createdFull||a.created))}"><span class="k">${ic('i-clock')}${t('uploaded','Uploaded').toUpperCase()}</span><span class="v">${esc(ago(a.createdFull||a.created))}</span></div>
      <div class="cfoot"><span>${ic('i-user','width:14px')}${esc(a.creatorName||'—')}</span><span class="mono" style="font-size:11.5px">${a.coll?`<span class="badge" style="font-size:9.5px;margin-right:4px">${esc(a.coll)}</span>`:''}${esc(a.id)}</span></div></div></div>`;
}

/* ----- builder ----- */
function viewBuilder(){
  const B = state.builder, sugg = (state.results?.stats.kwArr || []).filter(k=>!B.kws.includes(k.k)).slice(0,60);
  return `<div class="eyebrow">${t('builder','Builder')}</div><div class="page-title" style="margin-bottom:6px">${t('bTitle','Keyword Builder')}</div><p class="small" style="text-align:center;margin-bottom:22px;font-size:13.5px">${t('bSub','Arrange up to 49 keywords for Adobe Stock. The first 10 carry the most weight.')}</p>
  <div class="builder">
    <div class="card">
      <h3>${t('keywords','Keywords')} <span class="badge ${B.kws.length>49?'':''}" style="${B.kws.length>=45?'color:var(--orange);border-color:var(--orange)':''}">${B.kws.length} / 49</span></h3>
      <form id="bkForm" style="display:flex;gap:8px;margin-bottom:12px"><input class="inp" id="bkIn" placeholder="${t('bAdd','Type a keyword and press Enter (commas for many)')}"><button class="btn primary">${ic('i-plus')}</button></form>
      <div class="bk-list" id="bkList">${B.kws.map((k,i)=>`<div class="bk ${i<10?'top':''}" draggable="true" data-bk="${i}"><span class="grip">${ic('i-grip')}</span><span class="n">${i+1}</span><span class="w">${esc(k)}</span><button class="icon-btn" data-bkmove="${i}:-1" title="Up">${ic('i-up')}</button><button class="icon-btn" data-bkmove="${i}:1" title="Down">${ic('i-dn')}</button><button class="icon-btn" data-bkdel="${i}" title="Remove">${ic('i-x')}</button></div>`).join('') || '<div class="small" style="padding:20px;text-align:center">No keywords yet. Add from a scan (Keywords tab → “Click: add to Builder”) or type them above.</div>'}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">
        <button class="btn primary" data-act="b-copy">${ic('i-copy')}${t('copy','Copy')} keywords</button>
        <button class="btn" data-act="b-sort">${ic('i-trend')}Sort by sales data</button>
        <button class="btn danger" data-act="b-clear">${ic('i-trash')}${t('clear','Clear')}</button>
      </div>
    </div>
    <div class="stack">
      <div class="card"><h3>${t('bTitleLbl','Title')}</h3>
        <textarea class="textarea" id="bTitle" maxlength="200" placeholder="Short, descriptive title. Put the main subject first.">${esc(B.title)}</textarea>
        <div class="counter ${B.title.length>70?'bad':''}" id="bTitleCnt">${B.title.length} / 200 · ${B.title.length>70?'over 70 characters — consider shortening':'good length'}</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px">
          <div><div class="small" style="margin-bottom:4px">${t('filename','File name')}</div><input class="inp" id="bFile" value="${esc(B.file)}" placeholder="image-001.jpg"></div>
          <div><div class="small" style="margin-bottom:4px">${t('category','Category')}</div><select class="select" id="bCat"><option value="">—</option>${ADOBE_CATEGORIES.map((c,i)=>`<option value="${i+1}" ${String(B.cat)===String(i+1)?'selected':''}>${i+1}. ${c}</option>`).join('')}</select></div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn" data-act="b-copy-title">${ic('i-copy')}${t('copy','Copy')} title</button><button class="btn" data-act="b-csv">${ic('i-file')}${t('adobeCsv','Adobe CSV')}</button><button class="btn" data-act="b-save">${ic('i-bookmark')}${t('saveSet','Save set')}</button></div>
      </div>
      <div class="card"><h3>${t('suggestions','Suggestions')} <span class="small">${state.results?'from “'+esc(state.results.label||state.results.value)+'”':'run a scan first'}</span></h3>
        <div class="kw-cloud">${sugg.map(k=>`<span class="kw" data-addkw="${esc(k.k)}">${ic('i-plus','width:11px')}${esc(k.k)}<b>${k.count}</b></span>`).join('') || '<span class="small">Open a scan from History to get suggestions.</span>'}</div>
      </div>
      ${state.builderSets.length?`<div class="card"><h3>${t('savedSets','Saved sets')}</h3>${state.builderSets.map((s,i)=>`<div class="set-row" style="padding:10px 0"><div><h4 style="font-size:14px">${esc(s.title||s.file||'Untitled')}</h4><p>${s.kws.length} keywords · ${esc(longDate(s.at))}</p></div><div style="display:flex;gap:6px"><button class="btn" data-bset-load="${i}">${t('open','Open')}</button><button class="icon-btn" data-bset-del="${i}">${ic('i-trash')}</button></div></div>`).join('')}</div>`:''}
    </div>
  </div>`;
}

/* ----- compare ----- */
function viewCompare(){
  const H = state.history;
  const opt = sel => `<option value="">— choose a scan —</option>` + H.map(h=>`<option value="${h.id}" ${sel===h.id?'selected':''}>${h.kind==='creator'?'👤':'🔍'} ${esc(h.label||h.value)} · ${h.n} · ${esc(longDate(h.at))}</option>`).join('');
  let body = '';
  const D = state.cmpData;
  if(!H.length) body = `<div class="card narrow empty"><p class="small" style="font-size:14px">${t('noHistory','No scans yet.')} Run two scans, then compare them here.</p></div>`;
  else if(D){
    const [a,b] = D, sa = a.stats, sb = b.stats;
    const row = (label, va, vb, f=v=>fmt(v), higher=true) => `<tr><td>${label}</td><td class="${(higher?va>vb:va<vb)?'better':''}">${f(va)}</td><td class="${(higher?vb>va:vb<va)?'better':''}">${f(vb)}</td></tr>`;
    const ka = new Set(sa.kwArr.slice(0,60).map(k=>k.k)), kb = new Set(sb.kwArr.slice(0,60).map(k=>k.k));
    const shared = [...ka].filter(k=>kb.has(k)), onlyA = [...ka].filter(k=>!kb.has(k)).slice(0,30), onlyB = [...kb].filter(k=>!ka.has(k)).slice(0,30);
    body = `<div class="card cmp-table"><table class="tbl"><tr><th></th><th>${esc(a.label||a.value)}</th><th>${esc(b.label||b.value)}</th></tr>
      ${row('Assets', sa.n, sb.n)}${row('Total downloads', sa.totalDl, sb.totalDl)}${row('Avg downloads / asset', sa.avgDl, sb.avgDl, v=>v.toFixed(1))}
      ${row('Assets with sales', sa.n?sa.withDl/sa.n*100:0, sb.n?sb.withDl/sb.n*100:0, v=>Math.round(v)+'%')}${row('AI share (lower = less AI competition)', sa.n?sa.ai/sa.n*100:0, sb.n?sb.ai/sb.n*100:0, v=>Math.round(v)+'%', false)}
      ${row('Rising assets (6 mo)', sa.rising.length, sb.rising.length)}${row('AI avg downloads', sa.aiVs.ai.avg, sb.aiVs.ai.avg, v=>v.toFixed(1))}${row('Regular avg downloads', sa.aiVs.non.avg, sb.aiVs.non.avg, v=>v.toFixed(1))}
      ${row('Best-seller title words', sa.title.best.words, sb.title.best.words, v=>v.toFixed(1), false)}
      <tr><td>Top type</td><td>${esc(sa.types[0]?.name||'—')}</td><td>${esc(sb.types[0]?.name||'—')}</td></tr>
      <tr><td>Top category</td><td>${esc(sa.cats[0]?.name||'—')}</td><td>${esc(sb.cats[0]?.name||'—')}</td></tr></table></div>
      <div class="cmp" style="margin-top:16px">
        <div class="card"><h3>${t('onlyIn','Only in')} “${esc(a.label||a.value)}”</h3><div class="kw-cloud">${onlyA.map(k=>`<span class="kw" data-addkw="${esc(k)}">${esc(k)}</span>`).join('')||'<span class="small">—</span>'}</div></div>
        <div class="card"><h3>${t('onlyIn','Only in')} “${esc(b.label||b.value)}”</h3><div class="kw-cloud">${onlyB.map(k=>`<span class="kw" data-addkw="${esc(k)}">${esc(k)}</span>`).join('')||'<span class="small">—</span>'}</div></div>
      </div>
      <div class="card cmp-table"><h3>${t('shared','In both')} <span class="small">${shared.length} keywords</span></h3><div class="kw-cloud">${shared.map(k=>`<span class="kw" data-addkw="${esc(k)}">${esc(k)}</span>`).join('')||'<span class="small">No shared keywords</span>'}</div></div>`;
  }
  return `<div class="eyebrow">${t('compare','Compare')}</div><div class="page-title" style="margin-bottom:6px">${t('cTitle','Compare scans')}</div><p class="small" style="text-align:center;margin-bottom:20px;font-size:13.5px">${t('cSub','Pick two scans from your history — keywords or contributors.')}</p>
    ${H.length?`<div class="cmp" style="margin-bottom:16px"><select class="select" id="cmpA">${opt(state.cmpA)}</select><select class="select" id="cmpB">${opt(state.cmpB)}</select></div>`:''}${body}`;
}
async function loadCompare(){
  if(!state.cmpA || !state.cmpB){ state.cmpData = null; return render(); }
  const [a,b] = await Promise.all([IDB.get(state.cmpA), IDB.get(state.cmpB)]);
  state.cmpData = a && b ? [{...a, stats:analyze(a.items)}, {...b, stats:analyze(b.items)}] : null; render();
}

/* ----- calendar ----- */
function nextDate(ev){
  const now = new Date(); now.setHours(0,0,0,0);
  const cands = [];
  for(const y of [now.getFullYear(), now.getFullYear()+1, now.getFullYear()+2]){
    const s = ev.d ? `${y}-${ev.d}` : ev.dates?.[y]; if(s) cands.push(new Date(s+'T00:00:00'));
  }
  return cands.find(d => d >= now) || null;
}
function viewCalendar(){
  const now = new Date(); now.setHours(0,0,0,0);
  const list = EVENTS.map(ev => { const d = nextDate(ev); if(!d) return null;
    const days = Math.round((d-now)/864e5), wStart = new Date(d - 90*864e5), wEnd = new Date(d - 30*864e5);
    const status = now >= wStart && now <= wEnd ? 'now' : now < wStart ? (wStart - now < 30*864e5 ? 'soon' : 'later') : 'late';
    return {ev, d, days, wStart, wEnd, status}; }).filter(Boolean).sort((a,b)=>a.d-b.d);
  const f = d => d.toLocaleDateString('en-GB',{day:'numeric',month:'short'});
  const label = {now:t('uploadNow','Upload now'), soon:t('soon','Coming soon'), late:t('late','Late — upload ASAP'), later:t('later','Later')};
  return `<div class="eyebrow">${t('calendar','Calendar')}</div><div class="page-title" style="margin-bottom:6px">${t('calTitle','Seasonal calendar')}</div><p class="small" style="text-align:center;margin-bottom:22px;font-size:13.5px">${t('calSub','On Adobe Stock, uploading 2–3 months before an event usually sells best.')}</p>
  <div class="cal">${list.map(x=>`<div class="ev ${x.status==='now'?'now':x.status==='soon'?'soon':''}">
    <h4><span>${esc(LANG==='bn'?x.ev.bn:x.ev.n)}</span><span class="st ${x.status}">${label[x.status]}</span></h4>
    <div class="small" style="font-size:13px">${ic('i-calendar','width:13px;vertical-align:-2px')} ${x.d.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})}${x.ev.approx?' (approx.)':''} · <b style="color:var(--text)">${x.days}</b> ${t('daysLeft','days left')}</div>
    <div class="small">${t('window','Best upload window')}: <b style="color:var(--text)">${f(x.wStart)} – ${f(x.wEnd)}</b></div>
    <div class="kw-cloud">${x.ev.kw.map(k=>`<span class="kw" data-calscan="${esc(k)}" title="Scan this keyword">${ic('i-search','width:11px')}${esc(k)}</span>`).join('')}</div>
    <div style="display:flex;gap:8px;margin-top:4px"><button class="btn" data-calscan="${esc(x.ev.kw[0])}">${ic('i-scan')}${t('scan','Scan')}</button><button class="btn" data-addkw="${esc(x.ev.kw.join(','))}">${ic('i-list')}→ ${t('builder','Builder')}</button></div>
  </div>`).join('')}</div>`;
}

/* ----- history ----- */
function viewHistory(){
  const H = state.history;
  return `<div class="eyebrow">${t('history','History')}</div><div class="page-title" style="margin-bottom:6px">${t('hTitle','Scan history')}</div><p class="small" style="text-align:center;margin-bottom:22px;font-size:13.5px">${t('hSub','Re-open any past scan — no Apify cost.')}${H.length?` · ${H.length} scans · total spent ${usd(H.reduce((s,h)=>s+(h.cost||0),0))}`:''}</p>
  <div class="card narrow" style="max-width:900px">${H.length ? H.map(h=>`<div class="hist-row"><div class="hist-ic">${ic(h.kind==='creator'?'i-user':'i-search')}</div>
    <div><b>${esc(h.label||h.value)}</b><div class="small">${h.kind==='creator'?'Contributor #'+esc(h.value)+' · ':''}${esc(typeLabel(h.type))} · ${fmt(h.n)} assets · ${fmt(h.totalDl)} downloads · ${esc(longDate(h.at))} (${esc(ago(h.at))})${h.cost?` · ${usd(h.cost)}`:''}</div></div>
    <button class="btn" data-hist-open="${h.id}">${ic('i-arrow')}${t('open','Open')}</button><button class="icon-btn" data-hist-del="${h.id}" title="Delete">${ic('i-trash')}</button></div>`).join('')
    : `<div class="empty"><p class="small" style="font-size:14px">${t('noHistory','No scans yet.')}</p></div>`}</div>`;
}

/* ----- saved ----- */
function viewSaved(){
  const has = state.savedAssets.length || state.savedCreators.length || state.watch.length;
  let html = `<div class="eyebrow">${t('saved','Saved')}</div><div class="page-title">${t('sTitle','Contributors & bookmarks')}</div>`;
  if(!has) return html + `<div class="card narrow empty"><div class="hero-icon" style="width:56px;height:56px">${ic('i-bookmark','color:var(--accent2)')}</div><h3 style="justify-content:center;font-size:17px">${t('nothingSaved','Nothing saved yet')}</h3>
      <p class="small" style="font-size:13.5px;margin:6px auto 18px;max-width:420px">Bookmark assets from any scan, save contributors from the Portfolio tracker, or watch keywords.</p>
      <div style="display:flex;gap:10px;justify-content:center"><button class="btn primary" data-go="keywords">Search keywords</button><button class="btn" data-go="portfolio">Track a contributor</button></div></div>`;
  html += `<div class="res-wrap">`;
  if(state.batch) html += scanProgress().split('<div class="skel-grid">')[0];
  if(state.watch.length){
    const est = state.watch.length * estimateCost();
    html += `<div class="card" style="margin-bottom:16px"><h3><span>${ic('i-eye','color:var(--accent2);vertical-align:-2px')} ${t('watchlist','Watchlist')}</span> <span style="display:flex;gap:8px"><button class="btn primary" data-act="rescan-all" ${state.loading||state.batch?'disabled':''}>${ic('i-refresh')}${t('rescanAll','Rescan all')} ≈ ${usd(est)}</button></span></h3>
      <table class="tbl"><tr><th>Item</th><th>Last scan</th><th></th></tr>${state.watch.map((w,i)=>{ const h = latestHistory(w.kind, w.value); return `<tr><td>${ic(w.kind==='creator'?'i-user':'i-search','width:13px;vertical-align:-2px')} <b>${esc(w.label||w.value)}</b></td><td class="small">${h?`${esc(ago(h.at))} · ${fmt(h.totalDl)} DL`:'never'}</td><td style="text-align:right;white-space:nowrap">${h?`<button class="btn" data-hist-open="${h.id}">${t('open','Open')}</button>`:''} <button class="icon-btn" data-unwatch="${i}">${ic('i-x')}</button></td></tr>`; }).join('')}</table></div>`;
  }
  if(state.savedCreators.length){
    html += `<div class="card" style="margin-bottom:16px"><h3>Saved contributors <span class="small">${state.savedCreators.length}</span></h3>
    <table class="tbl"><tr><th>Name</th><th>ID</th><th>Saved</th><th></th></tr>${state.savedCreators.map(c=>`<tr><td><b>${esc(c.name||'—')}</b></td><td class="mono">${esc(c.id)}</td><td class="small">${esc(c.saved||'')}</td><td style="text-align:right;white-space:nowrap"><button class="btn" data-track="${esc(c.id)}">${ic('i-scan')}${t('track','Track')}</button> <button class="btn" data-watch-c="${esc(c.id)}" data-watch-l="${esc(c.name||c.id)}">${ic('i-eye', isWatched('creator',c.id)?'color:var(--accent2)':'')}</button> <button class="btn danger" data-unsave-c="${esc(c.id)}">${ic('i-trash')}</button></td></tr>`).join('')}</table></div>`;
  }
  if(state.savedAssets.length){
    const cols = collections(), f = state.collFilter;
    const list = state.savedAssets.filter(a => f==='__all' || (f==='__none' ? !a.coll : a.coll===f));
    html += `<div class="card"><h3>Bookmarked assets <span class="small">${list.length}</span><span style="display:flex;gap:8px"><button class="btn" data-act="export-saved">${ic('i-down')}CSV</button></span></h3>
      <div class="coll-chips"><button class="chip ${f==='__all'?'on':''}" data-coll="__all">${t('all','All')} (${state.savedAssets.length})</button>${cols.map(c=>`<button class="chip ${f===c?'on':''}" data-coll="${esc(c)}">${ic('i-folder','width:13px')}${esc(c)} (${state.savedAssets.filter(a=>a.coll===c).length})</button>`).join('')}${state.savedAssets.some(a=>!a.coll)&&cols.length?`<button class="chip ${f==='__none'?'on':''}" data-coll="__none">${t('noColl','No collection')}</button>`:''}</div>
      <div class="assets">${list.map(a=>assetCard(a)).join('')}</div></div>`;
  }
  return html + `</div>`;
}

/* ----- settings ----- */
function viewSettings(){
  const acc = state.account, L = state.licenseInfo;
  return `<div class="eyebrow">${t('settings','Settings')}</div><div class="page-title">${t('account','Your account')}</div>
  <div class="narrow stack">
    <div class="card">
      <div class="set-row"><div><h4>Workspace</h4><p>${acc?`Connected as <b>${esc(acc.username)}</b>${acc.email?' · '+esc(acc.email):''}${acc.plan?' · '+esc(acc.plan)+' plan':''}`:'No Apify account connected yet. Everything is stored in this browser only.'}</p></div></div>
      <div class="set-row"><div><h4>Apify usage</h4><p>Your Apify account pays for scans (about $0.30 per 1,000 results). Free plan renews monthly.</p></div><div class="pill" style="background:var(--accent-soft);color:var(--accent2)">${ic('i-bolt')}<span id="setUsage">${$('#ccBig').textContent}</span></div></div>
    </div>
    <div class="card">
      <div class="set-row" style="flex-wrap:wrap"><div><h4>Apify API key</h4><p>Scans run on your own Apify account. <a href="https://console.apify.com/settings/integrations" target="_blank" rel="noopener">Get your API key</a></p></div>
        <div class="small" style="display:flex;gap:6px;align-items:center"><span class="dot ${state.key?'ok':''}"></span>${state.key?'Connected as '+esc(acc?.username||'—'):'Not connected'}</div></div>
      <div style="display:flex;gap:10px;align-items:center;margin-top:4px;flex-wrap:wrap">
        <label class="field">${ic('i-key','color:var(--muted)')}<input id="keyInput" type="password" class="mono" placeholder="${state.key?'Paste a new key to replace the saved one':'apify_api_xxxxxxxxxxxx'}"><button type="button" data-eye="keyInput" class="icon-btn">${ic('i-eye')}</button></label>
        <button class="btn primary" id="saveKey">${t('saveKey','Save key')}</button>${state.key?`<button class="btn danger" id="removeKey">${t('remove','Remove')}</button>`:''}
      </div>
      ${state.key?`<div style="display:flex;gap:8px;align-items:center;margin-top:12px;flex-wrap:wrap"><span class="small">Saved key:</span><code class="mono small" style="word-break:break-all;color:var(--text)">${esc(state.showKey?state.key:maskKey(state.key))}</code>
        <button class="btn" style="padding:5px 10px" data-act="toggle-key">${ic(state.showKey?'i-eyeoff':'i-eye')}${state.showKey?t('hideKey','Hide'):t('showKey','Show saved key')}</button><button class="btn" style="padding:5px 10px" data-act="copy-key">${ic('i-copy')}${t('copy','Copy')}</button></div>`:''}
      <p class="small" style="margin-top:10px">Your key is checked with Apify and stored only in this browser. It is sent only to api.apify.com.</p>
      <details style="margin-top:12px"><summary style="cursor:pointer;color:var(--accent2);font-weight:600">${ic('i-help','width:14px;vertical-align:-2px')} ${t('keyGuide','How do I get an Apify key?')}</summary>
        <div class="steps">${['Create a free account at <a href="https://console.apify.com/sign-up" target="_blank" rel="noopener">console.apify.com</a> (no card needed — $5 free usage every month).','In Apify Console, open <b>Settings → API &amp; Integrations</b>.','Under <b>Personal API tokens</b>, copy your token (starts with <span class="mono">apify_api_</span>).','Paste it above and click <b>Save key</b>. Your Apify username appears when it works.'].map((s,i)=>`<div class="stepi"><span class="num">${i+1}</span><div class="small" style="font-size:13.5px;color:var(--text)">${s}</div></div>`).join('')}</div></details>
    </div>
    <div class="card">
      <div class="set-row"><h4>${t('language','Language')}</h4><div class="seg"><button data-lang-set="en" class="${LANG==='en'?'on':''}">English</button><button data-lang-set="bn" class="${LANG==='bn'?'on':''}">বাংলা</button></div></div>
      <div class="set-row"><h4>${t('appearance','Appearance')}</h4><div class="seg"><button data-theme-set="dark" class="${!state.light?'on':''}">${ic('i-moon')}Dark</button><button data-theme-set="light" class="${state.light?'on':''}">${ic('i-sun')}Light</button></div></div>
      <div class="set-row"><div><h4>${t('defaultSize','Default scan size')}</h4><p>Assets per scan · est. ${usd(estimateCost())} per scan${costPerItem()?' (from your history)':''}.</p></div><select class="select" style="width:auto" id="sizeSel">${SIZES.map((s,i)=>`<option value="${i}" ${i===state.sizeIdx?'selected':''}>${s} assets</option>`).join('')}</select></div>
      <div class="set-row"><div><h4>${t('hideAI','Hide AI assets')}</h4><p>Leave AI-generated assets out of results.</p></div><button class="switch ${state.hideAI?'on':''}" data-setting="hideAI"></button></div>
    </div>
    <div class="card">
      <div class="set-row" style="flex-wrap:wrap"><div><h4>${ic('i-sparkle','color:var(--violet);vertical-align:-2px')} ${t('gemini','Gemini (AI prompts)')}</h4><p>Turns best sellers into new, original image prompts. <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Get a free Gemini key</a></p></div><span class="small"><span class="dot ${state.geminiKey?'ok':''}"></span> ${state.geminiKey?'Key saved':'Not set'}</span></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:4px"><label class="field">${ic('i-key','color:var(--muted)')}<input id="gemKey" type="password" class="mono" placeholder="${state.geminiKey?maskKey(state.geminiKey):'AIza…'}"><button type="button" data-eye="gemKey" class="icon-btn">${ic('i-eye')}</button></label>
        <input class="inp mono" id="gemModel" style="max-width:190px" value="${esc(state.geminiModel)}" title="Model name"><button class="btn primary" id="saveGem">${t('saveKey','Save')}</button>${state.geminiKey?`<button class="btn danger" id="removeGem">${t('remove','Remove')}</button>`:''}</div>
    </div>
    <div class="card">
      <div class="set-row" style="flex-wrap:wrap"><div><h4>${ic('i-cloud','color:var(--sky);vertical-align:-2px')} ${t('drive','Google Drive backup')}</h4><p>Back up bookmarks, history, builder sets and watchlist to a hidden app folder in your Google Drive. Needs a Google OAuth Client ID (same setup as NoteNest, scope <span class="mono">drive.appdata</span>).</p></div></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap"><input class="inp mono" id="driveId" value="${esc(state.driveClientId)}" placeholder="xxxxxxxx.apps.googleusercontent.com" style="flex:1;min-width:240px"><button class="btn" id="saveDrive">Save</button></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn primary" data-act="drive-backup" ${state.driveClientId?'':'disabled'}>${ic('i-upload')}Back up to Drive</button><button class="btn" data-act="drive-restore" ${state.driveClientId?'':'disabled'}>${ic('i-down')}Restore from Drive</button>${LS.get('lastDrive','')?`<span class="small" style="align-self:center">Last backup: ${esc(ago(LS.get('lastDrive','')))}</span>`:''}</div>
    </div>
    <div class="card">
      <div class="set-row"><div><h4>${ic('i-shield','color:var(--accent2);vertical-align:-2px')} ${t('license','License')}</h4><p>${L&&L.valid?`Licensed to <b>${esc(L.n)}</b>${L.e?' · '+esc(L.e):''} · ${L.x?'valid until '+esc(L.x):'lifetime'}`:LICENSE_REQUIRED?'A license key is required.':'Personal edition — no license needed.'}</p></div>${L&&L.valid?'<span class="badge">ACTIVE</span>':''}</div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:6px"><input class="inp mono" id="licIn" placeholder="Paste license key" style="flex:1;min-width:240px"><button class="btn" id="saveLic">Activate</button></div>
    </div>
    <div class="card">
      <div class="set-row"><div><h4>${t('localData','Local data')}</h4><p>Recent searches, history, bookmarks, contributors, builder sets and watchlist are kept in this browser.</p></div></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" data-act="export-backup">${ic('i-down')}${t('backup','Backup')}</button><button class="btn" data-act="import-backup">${ic('i-upload')}${t('import','Import')}</button><button class="btn" data-act="clear-recent">${t('clearRecent','Clear recent')}</button><button class="btn" data-act="clear-history">${ic('i-history')}Clear history</button><button class="btn danger" data-act="clear-all">${ic('i-trash')}${t('clearAll','Clear everything')}</button></div>
      <input type="file" id="importFile" accept="application/json,.json" hidden>
    </div>
    <div class="card"><div class="set-row"><div><h4>${t('help','Help')}</h4><p>SOBUJ BD TRACKER v${APP_VERSION}</p></div><button class="btn" data-act="onboarding">${ic('i-help')}Show welcome tour</button></div></div>
  </div>`;
}

function render(){
  refPool.clear(); renderChrome();
  const views = {keywords:viewKeywords, portfolio:viewPortfolio, builder:viewBuilder, compare:viewCompare, calendar:viewCalendar, history:viewHistory, saved:viewSaved, settings:viewSettings};
  $('#main').innerHTML = (views[state.mode] || viewKeywords)();
  if(state.mode === 'builder') wireBuilderDnD();
}

/* ---------- drawer ---------- */
function openDrawer(a){
  const d = a.createdFull || a.created, saved = state.savedAssets.find(x=>String(x.id)===String(a.id));
  $('#drawer').innerHTML = `
    <div style="display:flex;justify-content:flex-end;margin:-6px -6px 8px"><button class="icon-btn" data-act="close-drawer">${ic('i-x')}</button></div>
    <img class="dimg" src="${esc(a.big||a.thumb)}" alt="">
    <div class="dtitle"><b>${esc(a.title)}</b><button class="icon-btn" data-act="d-copy-title" title="Copy title">${ic('i-copy')}</button></div>
    <div class="tiles">
      <div class="tile"><div class="v" style="color:#22b8e8">${fmt(a.downloads)}</div><div class="k">${t('downloads','Downloads')}</div></div>
      <div class="tile"><div class="v">${perMonth(a).toFixed(1)}</div><div class="k">${t('perMonth','Downloads / month')}</div></div>
      <div class="tile"><div class="v">${a.views?fmt(a.views):'—'}</div><div class="k">${t('views','Views')}</div></div>
    </div>
    <div class="drows">
      <span class="k">${t('uploaded','Uploaded')}</span><span class="v">${esc(longDate(d))} <span class="small" style="font-size:13px">(${esc(shortAgo(d))})</span></span>
      <span class="k">${t('category','Category')}</span><span class="v">${esc(a.category)}</span>
      <span class="k">${t('size','Size')}</span><span class="v">${a.w&&a.h?a.w+' × '+a.h+' px':'—'}</span>
      <span class="k">${t('assetId','Asset ID')}</span><span class="v mono" style="font-size:13px">${esc(a.id)}</span>
      <span class="k">${t('contributor','Contributor')}</span><span class="v"><a href="#" data-track="${esc(a.creatorId)}" style="color:#22b8e8">${esc(a.creatorName||a.creatorId)}</a>${a.country?' <span class="small" style="font-size:13px">· '+esc(a.country)+'</span>':''}</span>
      ${a.ai?'<span class="k">Type</span><span class="v" style="color:var(--violet)">Generative AI</span>':''}
    </div>
    ${saved?`<div class="card" style="padding:14px;margin-bottom:18px"><div style="display:grid;grid-template-columns:1fr;gap:8px">
      <div class="small">${t('collection','Collection')}</div><input class="inp" id="dColl" list="collList" value="${esc(saved.coll||'')}" placeholder="e.g. Christmas ideas"><datalist id="collList">${collections().map(c=>`<option value="${esc(c)}">`).join('')}</datalist>
      <div class="small">${t('note','Note')}</div><textarea class="textarea" id="dNote" placeholder="Your idea for this asset…">${esc(saved.note||'')}</textarea></div></div>`:''}
    <div class="dkw-h"><span class="t">${t('keywords','Keywords')} <span class="cnt">${a.keywords.length}</span></span><span style="display:flex;gap:4px"><button class="btn" style="border:none;background:none" data-act="d-to-builder">${ic('i-list')}${t('addBuilder','Add to Builder')}</button><button class="btn" style="border:none;background:none" data-act="d-copy-kws">${ic('i-copy')}${t('copy','Copy')}</button></span></div>
    <div style="display:flex;flex-wrap:wrap;gap:8px">${a.keywords.map((k,i)=>`<span class="pk ${i<10?'top':''}" data-copy-one="${esc(k)}" title="${i<10?'Top-10 keyword · ':''}click to copy">${esc(k)}</span>`).join('')}</div>
    <button class="btn" style="margin-top:16px;width:100%;justify-content:center" data-act="d-prompts">${ic('i-sparkle','color:var(--violet)')}${t('prompts','AI prompts')} — new ideas from this best seller</button>
    <div class="dbtns">
      <a class="btn sky" href="${esc(a.url)}" target="_blank" rel="noopener">${ic('i-ext')}${t('viewAdobe','View on Adobe Stock')}</a>
      <button class="btn" data-act="d-bookmark">${ic('i-bookmark', saved?'fill:currentColor;color:var(--yellow)':'')}${saved?t('bookmarked','Bookmarked'):t('bookmark','Bookmark')}</button>
    </div>`;
  $('#drawer')._asset = a;
  $('#drawer').classList.add('open'); $('#drawerBg').classList.add('open');
}
function closeDrawer(){ $('#drawer').classList.remove('open'); $('#drawerBg').classList.remove('open'); }

/* ---------- dialogs ---------- */
function dialog(html){ $('#dialog').innerHTML = html; $('#overlay').classList.add('open'); }
function closeDialog(){ $('#overlay').classList.remove('open'); }
async function showPrompts(fn, title){
  if(!state.geminiKey){ toast('Add your Gemini key in Settings'); return go('settings'); }
  dialog(`<h2>${ic('i-sparkle','color:var(--violet);width:20px;height:20px;vertical-align:-3px')} ${esc(title)}</h2><div class="loader" style="padding:30px"><div class="spin"></div>Asking Gemini…</div>`);
  try{
    const list = (await fn()).filter(Boolean).map(String);
    dialog(`<h2>${ic('i-sparkle','color:var(--violet);width:20px;height:20px;vertical-align:-3px')} ${esc(title)}</h2><p class="small" style="margin-bottom:14px">Original prompts inspired by what sells. Review before use.</p>
      ${list.map((p,i)=>`<div class="prompt-box">${esc(p)}<button class="icon-btn" data-copy-one="${esc(p)}" title="Copy">${ic('i-copy')}</button></div>`).join('')}
      <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:6px"><button class="btn" data-copy-one="${esc(list.join('\n\n'))}">${ic('i-copy')}Copy all</button><button class="btn primary" data-act="close-dialog">Done</button></div>`);
  }catch(e){
    dialog(`<h2>AI prompts</h2><div class="err" style="margin:14px 0">${esc(e.message)}</div><div style="text-align:right"><button class="btn" data-act="close-dialog">Close</button></div>`);
  }
}
const ONB = [
  {icon:'i-trend', title:'Welcome to SOBUJ BD TRACKER', bn:'SOBUJ BD TRACKER-এ স্বাগতম', body:'Research what actually sells on Adobe Stock: scan any keyword or contributor and see downloads, rising assets, keyword opportunities and more.'},
  {icon:'i-key', title:'Connect your Apify account', bn:'Apify অ্যাকাউন্ট যুক্ত করো', body:'Scans run on your own free Apify account ($5 free usage every month, no card). Create an account, copy your API token from <b>Settings → API &amp; Integrations</b>, and paste it in this app\'s Settings.'},
  {icon:'i-history', title:'Save money, work faster', bn:'খরচ বাঁচাও, দ্রুত কাজ করো', body:'Every scan is saved in <b>History</b> — reopen it free. Use 24–48 assets for quick checks, build your 49 keywords in <b>Builder</b>, and plan uploads with the <b>Calendar</b>.'},
];
function showOnboarding(step=0){
  state.onbStep = step; const s = ONB[step];
  dialog(`<div style="text-align:center"><div class="hero-icon" style="margin-bottom:14px">${ic(s.icon,'color:var(--accent2)')}</div><h2>${esc(LANG==='bn'?s.bn:s.title)}</h2><p class="small" style="font-size:14.5px;line-height:1.6;color:var(--text);opacity:.85;margin-top:10px">${s.body}</p></div>
    <div class="dots">${ONB.map((_,i)=>`<i class="${i===step?'on':''}"></i>`).join('')}</div>
    <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><button class="btn" data-act="onb-skip">${t('skip','Skip')}</button>
      <span style="display:flex;gap:8px">${step>0?`<button class="btn" data-onb="${step-1}">${t('back','Back')}</button>`:''}${step<ONB.length-1?`<button class="btn primary" data-onb="${step+1}">${t('next','Next')}</button>`:`<button class="btn" data-act="onb-demo">${t('tryDemo','Try demo')}</button><button class="btn primary" data-act="onb-done">${state.key?t('start','Start'):'Open Settings'}</button>`}</span></div>`);
}

/* ---------- exports ---------- */
function csvOf(rows){ return '﻿' + rows.map(r=>r.map(v=>`"${String(v??'').replace(/"/g,'""')}"`).join(',')).join('\n'); }
const assetRows = items => [['rank','asset_id','title','type','category','creator','creator_id','downloads','downloads_per_month','uploaded','ai','width','height','keywords','url'], ...items.map((a,i)=>[i+1,a.id,a.title,a.type,a.category,a.creatorName,a.creatorId,a.downloads,perMonth(a).toFixed(2),a.created,a.ai,a.w,a.h,a.keywords.join(', '),a.url])];
function loadScript(src){ return new Promise((res, rej) => { if(document.querySelector(`script[src="${src}"]`)) return res(); const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Could not load ' + src)); document.head.appendChild(s); }); }
async function exportXlsx(){
  const R = state.results; if(!R) return;
  try{
    toast('Preparing Excel…');
    await loadScript('https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js');
    const X = window.XLSX, wb = X.utils.book_new(), A = R.stats;
    X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([['SOBUJ BD TRACKER report'],[R.kind==='creator'?'Contributor':'Keyword', R.label||R.value],['Scanned', longDate(R.at)],['Asset type', typeLabel(R.type)],[],['Assets', A.n],['Total downloads', A.totalDl],['Avg downloads / asset', +A.avgDl.toFixed(2)],['Assets with sales %', A.n?Math.round(A.withDl/A.n*100):0],['AI share %', A.n?Math.round(A.ai/A.n*100):0],['AI avg downloads', +A.aiVs.ai.avg.toFixed(2)],['Regular avg downloads', +A.aiVs.non.avg.toFixed(2)]]), 'Summary');
    X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet(assetRows(filteredItems())), 'Assets');
    X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([['keyword','assets','downloads','avg downloads','in top 10'], ...A.kwArr.map(k=>[k.k,k.count,k.dl,+k.avg.toFixed(2),k.top])]), 'Keywords');
    X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([['type','assets','downloads','avg'], ...A.types.map(x=>[x.name,x.count,x.dl,+x.avg.toFixed(2)]), [], ['category','assets','downloads','avg'], ...A.cats.map(x=>[x.name,x.count,x.dl,+x.avg.toFixed(2)])]), 'Mix');
    X.writeFile(wb, `sobuj-bd-${slug(R.label||R.value)}.xlsx`);
  }catch(e){ toast('Excel failed — downloading CSV instead'); download(`sobuj-bd-${slug(R.value)}.csv`, new Blob([csvOf(assetRows(filteredItems()))],{type:'text/csv'})); }
}
async function exportData(){
  const scans = await IDB.all().catch(()=>[]);
  return {app:'sobuj-bd-tracker', version:APP_VERSION, exported:new Date().toISOString(), recent:state.recent, savedAssets:state.savedAssets, savedCreators:state.savedCreators, watch:state.watch, builder:state.builder, builderSets:state.builderSets, history:state.history, scans};
}
async function importData(data, mode='merge'){
  if(!data || data.app !== 'sobuj-bd-tracker') throw new Error('This is not a SOBUJ BD TRACKER backup file.');
  const mergeBy = (a=[], b=[], key) => { const m = new Map(a.map(x=>[String(key(x)),x])); b.forEach(x=>{ if(!m.has(String(key(x)))) m.set(String(key(x)), x); }); return [...m.values()]; };
  state.savedAssets = mergeBy(state.savedAssets, data.savedAssets, x=>x.id);
  state.savedCreators = mergeBy(state.savedCreators, data.savedCreators, x=>x.id);
  state.watch = mergeBy(state.watch, data.watch, x=>x.kind+':'+String(x.value).toLowerCase());
  state.builderSets = mergeBy(state.builderSets, data.builderSets, x=>x.at);
  state.recent = mergeBy(state.recent, data.recent, x=>x.kind+':'+x.value).slice(0,12);
  if(!state.builder.kws.length && data.builder) state.builder = data.builder;
  for(const s of (data.scans||[])) await IDB.put(s).catch(()=>{});
  state.history = mergeBy(state.history, data.history, x=>x.id).sort((a,b)=>String(b.at).localeCompare(String(a.at)));
  ['savedAssets','savedCreators','watch','builderSets','recent','builder'].forEach(k=>LS.set(k, state[k])); saveHistoryIndex();
}

/* ---------- Google Drive (appDataFolder) ---------- */
const DRIVE_FILE = 'sobuj-bd-tracker-backup.json';
async function driveToken(){
  await loadScript('https://accounts.google.com/gsi/client');
  return new Promise((res, rej) => {
    const c = google.accounts.oauth2.initTokenClient({client_id: state.driveClientId, scope:'https://www.googleapis.com/auth/drive.appdata', callback: r => r.error ? rej(new Error(r.error)) : res(r.access_token)});
    c.requestAccessToken({prompt:''});
  });
}
async function driveFind(tok){
  const r = await fetch(`https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=${encodeURIComponent(`name='${DRIVE_FILE}'`)}&fields=files(id,modifiedTime)`, {headers:{Authorization:'Bearer '+tok}});
  if(!r.ok) throw new Error('Drive: ' + r.status); return (await r.json()).files?.[0] || null;
}
async function driveBackup(){
  const tok = await driveToken(), f = await driveFind(tok), body = JSON.stringify(await exportData());
  let r;
  if(f) r = await fetch(`https://www.googleapis.com/upload/drive/v3/files/${f.id}?uploadType=media`, {method:'PATCH', headers:{Authorization:'Bearer '+tok,'Content-Type':'application/json'}, body});
  else { const fd = new FormData(); fd.append('metadata', new Blob([JSON.stringify({name:DRIVE_FILE, parents:['appDataFolder']})],{type:'application/json'})); fd.append('file', new Blob([body],{type:'application/json'})); r = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {method:'POST', headers:{Authorization:'Bearer '+tok}, body:fd}); }
  if(!r.ok) throw new Error('Drive upload failed: ' + r.status);
  LS.set('lastDrive', new Date().toISOString());
}
async function driveRestore(){
  const tok = await driveToken(), f = await driveFind(tok);
  if(!f) throw new Error('No backup found in your Drive yet.');
  const r = await fetch(`https://www.googleapis.com/drive/v3/files/${f.id}?alt=media`, {headers:{Authorization:'Bearer '+tok}});
  if(!r.ok) throw new Error('Drive download failed: ' + r.status);
  await importData(await r.json());
}

/* ---------- license ---------- */
const b64u = s => Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/') + '==='.slice((s.length+3)%4)), c=>c.charCodeAt(0));
async function verifyLicense(lic){
  try{
    const [p, s] = String(lic).trim().split('.'); if(!p || !s) return {valid:false};
    const key = await crypto.subtle.importKey('jwk', LICENSE_PUBLIC_KEY, {name:'ECDSA', namedCurve:'P-256'}, false, ['verify']);
    const ok = await crypto.subtle.verify({name:'ECDSA', hash:'SHA-256'}, key, b64u(s), new TextEncoder().encode(p));
    if(!ok) return {valid:false};
    const info = JSON.parse(new TextDecoder().decode(b64u(p)));
    if(info.x && new Date(info.x+'T23:59:59') < new Date()) return {...info, valid:false, expired:true};
    return {...info, valid:true};
  }catch(e){ return {valid:false}; }
}
async function checkLicense(){
  state.licenseInfo = state.license ? await verifyLicense(state.license) : null;
  const locked = LICENSE_REQUIRED && !(state.licenseInfo && state.licenseInfo.valid);
  $('#lock').classList.toggle('open', locked);
  if(locked) $('#lockMsg').textContent = state.licenseInfo?.expired ? 'Your license has expired.' : 'Enter your license key to activate SOBUJ BD TRACKER.';
}
async function activateLicense(v){
  const info = await verifyLicense(v);
  if(!info.valid){ toast(info.expired ? 'License expired' : 'Invalid license key'); return false; }
  state.license = v.trim(); LS.set('license', state.license); await checkLicense(); toast('License activated for ' + info.n); return true;
}

/* ---------- demo data ---------- */
function demoItems(term){
  const words = ['christmas','holiday','winter','gift','celebration','festive','decoration','background','red','snow','tree','light','xmas','december','season','greeting','card','gold','ornament','star','family','happy','new year','santa','bokeh','banner','copy space','bauble','sparkle','cozy'];
  const titles = ['Christmas background with gifts and lights','Festive winter banner with copy space','Golden ornaments on red background','Cozy family holiday celebration','Snowy Christmas tree at night','Santa hat on wooden table','Xmas greeting card design','Sparkling bokeh holiday lights'];
  const names = [['Hendri',201001],['HN Works',201002],['Zffoto',201003],['vpanteon',201004],['Vector Stock',201005]];
  const out = []; let seed = 7; const rnd = () => (seed = (seed*9301+49297)%233280)/233280;
  for(let i=0;i<60;i++){
    const kws = [...words].sort(()=>rnd()-.5).slice(0,25+Math.floor(rnd()*20)), c = names[Math.floor(rnd()*names.length)], mt = [1,1,1,2,3,3,4][Math.floor(rnd()*7)];
    const ageDays = Math.floor(rnd()*rnd()*2400)+5, dt = new Date(Date.now()-ageDays*864e5).toISOString().slice(0,10), hue = Math.floor(rnd()*360);
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='hsl(${hue},60%,35%)'/><stop offset='1' stop-color='hsl(${(hue+60)%360},70%,15%)'/></linearGradient></defs><rect width='400' height='300' fill='url(#g)'/><circle cx='${100+rnd()*200}' cy='${80+rnd()*140}' r='${30+rnd()*60}' fill='white' fill-opacity='.15'/></svg>`;
    out.push({assetId:900000000+i, assetTitle:titles[i%titles.length], creatorId:c[1], creatorName:c[0], countryName:'Bangladesh', pixelWidth:6000, pixelHeight:4000, mediaTypeId:mt, categoryInfo:{name:['Holidays','Backgrounds','Objects','People'][Math.floor(rnd()*4)]},
      keywordList:[term, ...kws.filter(k=>k!==term)].map(name=>({name})), createdAt:dt, thumbUrl:'data:image/svg+xml,'+encodeURIComponent(svg).replace(/'/g,'%27'), downloadCount:Math.floor(Math.pow(rnd(),3)*900*(ageDays<180?2:1)), isGenerativeAi:rnd()<.25, detailsUrl:'https://stock.adobe.com/'});
  }
  return out;
}

/* ---------- main actions ---------- */
async function doScan(raw, forceCreator=false, opts={}){
  raw = String(raw||'').trim(); const demo = !!opts.demo;
  if(!raw) return toast('Type a keyword or contributor ID');
  const m = raw.match(/creator_id=(\d+)/) || raw.match(/contributor\/(\d+)/); if(m){ raw = m[1]; forceCreator = true; }
  const isC = forceCreator || /^\d{5,}$/.test(raw);
  if(!demo && !state.key){ toast('Add your Apify API key first'); return go('settings'); }
  if(!demo && !navigator.onLine) return toast('You are offline');
  if(!demo && !opts.force && !opts.batch){
    const h = latestHistory(isC?'creator':'keyword', raw);
    if(h && Date.now() - new Date(h.at) < 24*36e5 && confirm(`You scanned “${h.label||h.value}” ${ago(h.at)}.\n\nOK = open the saved result (free)\nCancel = scan again (≈ ${usd(estimateCost())})`)) return openHistory(h.id);
  }
  if(!opts.batch){ state.mode = isC ? 'portfolio' : 'keywords'; LS.set('mode', state.mode); }
  Object.assign(state, {loading:true, error:'', results: opts.batch ? state.results : null, run:null});
  render();
  try{
    let rawItems, cost = 0;
    if(demo){ await sleep(500); rawItems = demoItems(raw); }
    else {
      const input = {query: isC ? '' : raw, maxItems: SIZES[state.sizeIdx], assetType: state.type, order: state.order, aiFilter: state.hideAI ? 'exclude' : 'all'};
      if(isC) input.creatorId = Number(raw);
      const out = await runScan(input, () => updateProgress());
      rawItems = out.items; cost = out.run.cost || 0;
      if(out.run.cancel) toast(rawItems.length ? `Scan cancelled — kept ${rawItems.length} assets` : 'Scan cancelled');
    }
    if(!Array.isArray(rawItems)) throw new Error('Unexpected response from Apify.');
    const items = rawItems.map(norm).filter(a=>a.id);
    if(!items.length){ if(state.run?.cancel){ state.loading=false; state.run=null; return render(); } throw new Error('No assets found. Try another keyword, asset type or order.'); }
    const label = isC ? (items[0].creatorName || raw) : raw;
    const rec = {id: demo ? 'demo-'+uid() : uid(), kind: isC?'creator':'keyword', value: raw, label, type: state.type, order: state.order, at: new Date().toISOString(), cost, demo, items};
    if(!demo){ await addHistory(rec); addRecent({kind:rec.kind, value:raw, label}); refreshUsage(); }
    state.run = null;
    if(opts.batch){ state.loading = false; return rec; }
    await showResults(rec);
  }catch(e){
    state.error = /Failed to fetch/i.test(e.message) ? 'Network error — check your internet connection and try again.' : e.message;
    state.loading = false; state.run = null; if(opts.batch) throw e; render();
  }
}
async function rescanAll(){
  const list = [...state.watch]; if(!list.length) return;
  if(!confirm(`Rescan ${list.length} watchlist items? Estimated cost ≈ ${usd(list.length*estimateCost())}`)) return;
  let ok = 0;
  for(let i=0;i<list.length;i++){
    state.batch = {i, total:list.length, label:list[i].label||list[i].value}; render();
    try{ await doScan(list[i].value, list[i].kind==='creator', {batch:true}); ok++; }catch(e){ toast(`${list[i].label}: ${e.message}`); }
  }
  state.batch = null; state.loading = false; render(); toast(`Watchlist updated: ${ok}/${list.length} scans`);
}
function go(mode){
  state.mode = mode; LS.set('mode', mode); state.error = '';
  if(mode==='keywords' && state.results?.kind==='creator') state.results = null;
  if(mode==='portfolio' && state.results?.kind==='keyword') state.results = null;
  document.body.classList.remove('mobile-open'); closeDrawer(); render(); window.scrollTo(0,0);
}

/* ---------- builder drag & drop ---------- */
function wireBuilderDnD(){
  let from = null;
  document.querySelectorAll('.bk').forEach(el => {
    el.addEventListener('dragstart', e => { from = +el.dataset.bk; el.classList.add('drag'); e.dataTransfer.effectAllowed = 'move'; });
    el.addEventListener('dragend', () => el.classList.remove('drag'));
    el.addEventListener('dragover', e => { e.preventDefault(); el.classList.add('over'); });
    el.addEventListener('dragleave', () => el.classList.remove('over'));
    el.addEventListener('drop', e => { e.preventDefault(); const to = +el.dataset.bk; if(from===null || from===to) return; const k = state.builder.kws; const [w] = k.splice(from,1); k.splice(to,0,w); saveBuilder(); render(); });
  });
}

/* ---------- events ---------- */
document.addEventListener('click', async e => {
  const el = e.target.closest('button, a, [data-kw], [data-copy-one], [data-open], [data-addkw], [data-calscan], #userBtn, summary');
  if(!el){ $('#userMenu').classList.remove('open'); return; }
  const d = el.dataset;
  if(el.id === 'userBtn' || (el.closest('#userBtn') && !el.closest('#userMenu'))){ $('#userMenu').classList.toggle('open'); return; }
  if(el.closest('#userMenu')) $('#userMenu').classList.remove('open');
  if(d.mode) return go(d.mode);
  if(d.go){ e.preventDefault(); go(d.go); return; }
  if(d.collapse){ $('#'+d.collapse).classList.toggle('closed'); return; }
  if(d.type){ state.type = d.type; render(); return; }
  if(d.tab){ state.tab = d.tab; render(); return; }
  if(d.kwclick){ state.kwClick = d.kwclick; render(); return; }
  if(d.setting){ state[d.setting] = !state[d.setting]; LS.set(d.setting, state[d.setting]); if(d.setting==='light') applyTheme(); render(); return; }
  if(d.themeSet){ state.light = d.themeSet==='light'; LS.set('light', state.light); applyTheme(); render(); return; }
  if(d.langSet){ state.lang = LANG = d.langSet; LS.set('lang', LANG); render(); return; }
  if(d.recent !== undefined){ const r = state.recent[+d.recent]; const h = latestHistory(r.kind, r.value); document.body.classList.remove('mobile-open'); return h ? openHistory(h.id) : doScan(r.value, r.kind==='creator'); }
  if(d.recentV){ const h = latestHistory(d.recentK, d.recentV); return h ? openHistory(h.id) : doScan(d.recentV, true); }
  if(d.track){ e.preventDefault(); closeDrawer(); const h = latestHistory('creator', d.track); state.mode='portfolio'; return doScan(d.track, true); }
  if(d.calscan){ state.mode='keywords'; return doScan(d.calscan, false); }
  if(d.addkw){ const n = builderAdd(d.addkw); toast(n ? `Added ${n} to Builder (${state.builder.kws.length}/49)` : 'Already in Builder'); if(state.mode==='builder') render(); return; }
  if(d.kw){ const k = d.kw;
    if(state.kwClick==='add'){ if(state.builder.kws.includes(k)){ state.builder.kws = state.builder.kws.filter(x=>x!==k); saveBuilder(); } else builderAdd(k); toast(`Builder: ${state.builder.kws.length}/49`); }
    else { state.kwFilter.has(k) ? state.kwFilter.delete(k) : state.kwFilter.add(k); state.shown = 60; }
    render(); return; }
  if(d.open){ e.preventDefault(); const a = refPool.get(d.open); if(a) openDrawer(a); return; }
  if(d.copyOne){ copy(d.copyOne, 'Copied'); return; }
  if(d.unsaveC){ toggleSaveCreator({id:d.unsaveC}); render(); return; }
  if(d.watchC){ toggleWatch('creator', d.watchC, d.watchL); render(); return; }
  if(d.unwatch !== undefined){ state.watch.splice(+d.unwatch,1); LS.set('watch', state.watch); render(); return; }
  if(d.coll){ state.collFilter = d.coll; render(); return; }
  if(d.histOpen){ return openHistory(d.histOpen); }
  if(d.histDel){ if(confirm('Delete this saved scan?')){ await deleteHistory(d.histDel); render(); } return; }
  if(d.bkdel !== undefined){ state.builder.kws.splice(+d.bkdel,1); saveBuilder(); render(); return; }
  if(d.bkmove){ const [i,dir] = d.bkmove.split(':').map(Number), k = state.builder.kws, j = i+dir; if(j>=0 && j<k.length){ [k[i],k[j]] = [k[j],k[i]]; saveBuilder(); render(); } return; }
  if(d.bsetLoad !== undefined){ const s = state.builderSets[+d.bsetLoad]; state.builder = {title:s.title, kws:[...s.kws], file:s.file||'', cat:s.cat||''}; saveBuilder(); render(); toast('Set loaded'); return; }
  if(d.bsetDel !== undefined){ state.builderSets.splice(+d.bsetDel,1); LS.set('builderSets', state.builderSets); render(); return; }
  if(d.onb !== undefined){ showOnboarding(+d.onb); return; }
  if(d.eye){ const i = $('#'+d.eye); i.type = i.type==='password' ? 'text' : 'password'; return; }
  if(el.id === 'themeBtn'){ state.light = !state.light; LS.set('light', state.light); applyTheme(); render(); return; }
  if(el.id === 'langBtn'){ state.lang = LANG = LANG==='bn' ? 'en' : 'bn'; LS.set('lang', LANG); render(); return; }
  if(el.id === 'toggleSidebar'){ window.innerWidth <= 800 ? document.body.classList.toggle('mobile-open') : document.body.classList.toggle('collapsed'); return; }
  if(el.id === 'saveKey'){
    const k = $('#keyInput').value.trim(); if(!k) return toast('Paste your Apify API key');
    el.disabled = true; el.textContent = 'Checking…';
    try{ const acc = await verifyKey(k); state.key = k; state.account = acc; LS.set('key',k); LS.set('account',acc); toast('Connected as ' + acc.username); refreshUsage(); }
    catch(err){ toast('Invalid key: ' + err.message); }
    render(); return;
  }
  if(el.id === 'removeKey'){ if(!confirm('Remove the saved Apify key from this browser?')) return; state.key=''; state.account=null; state.usage=null; LS.del('key'); LS.del('account'); renderUsage(); render(); return; }
  if(el.id === 'saveGem'){ const k = $('#gemKey').value.trim(), m = $('#gemModel').value.trim(); if(k){ state.geminiKey = k; LS.set('geminiKey', k); } if(m){ state.geminiModel = m; LS.set('geminiModel', m); } toast('Gemini settings saved'); render(); return; }
  if(el.id === 'removeGem'){ state.geminiKey = ''; LS.del('geminiKey'); render(); return; }
  if(el.id === 'saveDrive'){ state.driveClientId = $('#driveId').value.trim(); LS.set('driveClientId', state.driveClientId); toast('Saved'); render(); return; }
  if(el.id === 'saveLic' || el.id === 'lockBtn'){ const v = (el.id==='lockBtn' ? $('#lockIn') : $('#licIn')).value; if(await activateLicense(v)) render(); return; }
  if(el.id === 'installBtn') return;
  const R = state.results;
  switch(d.act){
    case 'demo': e.preventDefault(); closeDialog(); state.mode = 'keywords'; doScan('christmas', false, {demo:true}); break;
    case 'cancel-scan': if(state.run){ state.run.cancel = true; updateProgress(); } break;
    case 'rescan': doScan(R.value, R.kind==='creator', {force:true}); break;
    case 'export': download(`sobuj-bd-${slug(R.label||R.value)}.csv`, new Blob([csvOf(assetRows(filteredItems()))],{type:'text/csv'})); break;
    case 'export-xlsx': exportXlsx(); break;
    case 'print': { const prev = state.shown; state.shown = 40; render(); setTimeout(()=>{ window.print(); state.shown = prev; render(); }, 300); break; }
    case 'export-saved': download('sobuj-bd-bookmarks.csv', new Blob([csvOf([...assetRows(state.savedAssets).map((r,i)=> i ? [...r, state.savedAssets[i-1].coll||'', state.savedAssets[i-1].note||''] : [...r,'collection','note'])])],{type:'text/csv'})); break;
    case 'close-results': state.results = null; state.error = ''; render(); break;
    case 'copy-kw': copy(R.stats.kwArr.slice(0,49).map(k=>k.k).join(', '), 'Top 49 keywords copied'); break;
    case 'kw-to-builder': { const n = builderAdd(R.stats.kwArr.slice(0,49).map(k=>k.k)); toast(`Added ${n} keywords to Builder`); render(); break; }
    case 'clear-kw': e.preventDefault(); state.kwFilter.clear(); render(); break;
    case 'more': state.shown += 60; render(); break;
    case 'save-creator': toggleSaveCreator({id:R.value, name:R.items[0]?.creatorName}); render(); break;
    case 'watch': toggleWatch('keyword', R.value, R.label||R.value); render(); break;
    case 'compare-this': if(R.demo) return toast('Demo results are not saved — run a real scan'); state.cmpA = R.id; state.cmpB = ''; state.cmpData = null; go('compare'); break;
    case 'prompts-results': showPrompts(() => promptsForResults(R), `Prompt ideas for “${R.label||R.value}”`); break;
    case 'close-drawer': closeDrawer(); break;
    case 'close-dialog': closeDialog(); break;
    case 'd-copy-title': copy($('#drawer')._asset.title, 'Title copied'); break;
    case 'd-copy-kws': copy($('#drawer')._asset.keywords.join(', '), 'Keywords copied'); break;
    case 'd-to-builder': { const a = $('#drawer')._asset; const n = builderAdd(a.keywords); if(!state.builder.title) { state.builder.title = a.title; saveBuilder(); } toast(`Added ${n} keywords to Builder`); break; }
    case 'd-bookmark': { const a = $('#drawer')._asset; toggleSaveAsset(a); openDrawer(a); render(); break; }
    case 'd-prompts': { const a = $('#drawer')._asset; showPrompts(() => promptsForAsset(a), 'Prompt ideas from this best seller'); break; }
    case 'toggle-key': state.showKey = !state.showKey; render(); break;
    case 'copy-key': copy(state.key, 'Apify key copied'); break;
    case 'b-copy': if(!state.builder.kws.length) return toast('Builder is empty'); copy(state.builder.kws.join(', '), `${state.builder.kws.length} keywords copied`); break;
    case 'b-copy-title': copy(state.builder.title, 'Title copied'); break;
    case 'b-clear': if(confirm('Clear all keywords and title?')){ state.builder = {title:'', kws:[], file:'', cat:''}; saveBuilder(); render(); } break;
    case 'b-sort': { const kw = new Map((R?.stats.kwArr||[]).map(k=>[k.k,k.score])); if(!kw.size) return toast('Open a scan first — sorting uses its sales data'); state.builder.kws.sort((a,b)=>(kw.get(b)||0)-(kw.get(a)||0)); saveBuilder(); render(); toast('Sorted: best-selling keywords first'); break; }
    case 'b-save': { const B = state.builder; if(!B.kws.length) return toast('Builder is empty'); state.builderSets.unshift({...B, kws:[...B.kws], at:new Date().toISOString()}); LS.set('builderSets', state.builderSets); render(); toast('Set saved'); break; }
    case 'b-csv': { const B = state.builder; if(!B.kws.length) return toast('Builder is empty'); download(`adobe-stock-${slug(B.file||B.title||'upload')}.csv`, new Blob([csvOf([['Filename','Title','Keywords','Category','Releases'],[B.file||'image-001.jpg', B.title, B.kws.join(', '), B.cat||'', '']])],{type:'text/csv'})); break; }
    case 'rescan-all': rescanAll(); break;
    case 'clear-recent': state.recent = []; LS.set('recent', []); render(); toast('Recent cleared'); break;
    case 'clear-history': if(confirm('Delete all saved scans?')){ await IDB.clear().catch(()=>{}); state.history = []; saveHistoryIndex(); render(); toast('History cleared'); } break;
    case 'clear-all':
      if(!confirm('Delete history, bookmarks, contributors, watchlist, builder sets and API keys from this browser?')) return;
      Object.keys(localStorage).filter(k=>k.startsWith('sbt_')).forEach(k=>localStorage.removeItem(k)); await IDB.clear().catch(()=>{}); location.reload(); break;
    case 'export-backup': download(`sobuj-bd-tracker-backup-${new Date().toISOString().slice(0,10)}.json`, new Blob([JSON.stringify(await exportData())],{type:'application/json'})); break;
    case 'import-backup': $('#importFile').click(); break;
    case 'drive-backup': try{ toast('Backing up to Drive…'); await driveBackup(); toast('Backed up to Google Drive'); render(); }catch(err){ toast(err.message); } break;
    case 'drive-restore': try{ toast('Restoring from Drive…'); await driveRestore(); toast('Restored from Google Drive'); render(); }catch(err){ toast(err.message); } break;
    case 'onboarding': showOnboarding(0); break;
    case 'onb-skip': case 'onb-done': LS.set('onboarded', true); closeDialog(); if(d.act==='onb-done' && !state.key) go('settings'); break;
    case 'onb-demo': LS.set('onboarded', true); closeDialog(); state.mode='keywords'; doScan('christmas', false, {demo:true}); break;
  }
});
document.addEventListener('submit', e => {
  e.preventDefault();
  if(e.target.id === 'scanForm') doScan($('#q').value);
  if(e.target.id === 'trackForm'){ const v = $('#cid').value.trim(); const m = v.match(/creator_id=(\d+)/) || v.match(/contributor\/(\d+)/); doScan(m ? m[1] : v.replace(/\D/g,''), true); }
  if(e.target.id === 'bkForm'){ const n = builderAdd($('#bkIn').value); render(); $('#bkIn')?.focus(); if(!n) toast('Nothing new to add'); }
});
document.addEventListener('input', e => {
  const id = e.target.id;
  if(id === 'tf'){ state.textFilter = e.target.value; const pos = e.target.selectionStart; render(); const n = $('#tf'); n.focus(); n.setSelectionRange(pos,pos); }
  if(id === 'bTitle'){ state.builder.title = e.target.value; saveBuilder(); const c = $('#bTitleCnt'), L = e.target.value.length; c.textContent = `${L} / 200 · ${L>70?'over 70 characters — consider shortening':'good length'}`; c.classList.toggle('bad', L>70); }
  if(id === 'bFile'){ state.builder.file = e.target.value; saveBuilder(); }
  if(id === 'dNote' || id === 'dColl'){ const a = $('#drawer')._asset, s = state.savedAssets.find(x=>String(x.id)===String(a.id)); if(s){ s[id==='dNote'?'note':'coll'] = e.target.value.trim(); LS.set('savedAssets', state.savedAssets); } }
});
document.addEventListener('change', async e => {
  const id = e.target.id;
  if(id === 'orderSel'){ state.order = e.target.value; LS.set('order', state.order); }
  if(id === 'sortSel'){ state.sortBy = e.target.value; render(); }
  if(id === 'sizeSel'){ state.sizeIdx = +e.target.value; LS.set('sizeIdx', state.sizeIdx); render(); }
  if(id === 'bCat'){ state.builder.cat = e.target.value; saveBuilder(); }
  if(id === 'cmpA' || id === 'cmpB'){ state[id] = e.target.value; loadCompare(); }
  if(id === 'dColl' && state.mode === 'saved') render();
  if(id === 'importFile'){ const f = e.target.files[0]; if(!f) return; try{ await importData(JSON.parse(await f.text())); toast('Backup imported'); render(); }catch(err){ toast(err.message); } e.target.value = ''; }
});
$('#sizeRange').addEventListener('input', e => { state.sizeIdx = +e.target.value; LS.set('sizeIdx', state.sizeIdx); render(); });
$('#drawerBg').addEventListener('click', closeDrawer);
$('#sidebarBackdrop').addEventListener('click', () => document.body.classList.remove('mobile-open'));
$('#overlay').addEventListener('click', e => { if(e.target.id === 'overlay' && LS.get('onboarded',false)) closeDialog(); });
document.addEventListener('keydown', e => {
  if(e.key === 'Escape'){ closeDrawer(); if(LS.get('onboarded',false)) closeDialog(); }
  if(e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){ e.preventDefault(); ($('#q')||$('#cid'))?.focus(); }
});

/* ---------- PWA ---------- */
(function(){
  const m = new URLSearchParams(location.search).get('mode');
  if(MODES.some(x=>x[0]===m)) state.mode = m;
  const setNet = () => document.body.classList.toggle('offline', !navigator.onLine);
  addEventListener('online', () => { setNet(); refreshUsage(); }); addEventListener('offline', setNet); setNet();
  let deferred = null; const btn = $('#installBtn');
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; btn.classList.add('show'); });
  btn.addEventListener('click', async () => { if(!deferred) return; deferred.prompt(); const r = await deferred.userChoice; deferred = null; btn.classList.remove('show'); if(r.outcome==='accepted') toast('Installing…'); });
  addEventListener('appinstalled', () => { btn.classList.remove('show'); toast('App installed'); });
  if('serviceWorker' in navigator && location.protocol !== 'file:'){
    navigator.serviceWorker.register('sw.js').then(reg => {
      const ask = w => { $('#updateBar').classList.add('show'); $('#updateBtn').onclick = () => w.postMessage('skipWaiting'); };
      if(reg.waiting && navigator.serviceWorker.controller) ask(reg.waiting);
      reg.addEventListener('updatefound', () => { const w = reg.installing; w.addEventListener('statechange', () => { if(w.state==='installed' && navigator.serviceWorker.controller) ask(w); }); });
      setInterval(() => reg.update(), 60*60*1000);
    });
    let reloaded = false; navigator.serviceWorker.addEventListener('controllerchange', () => { if(!reloaded){ reloaded = true; location.reload(); } });
  }
})();

/* ---------- init ---------- */
applyTheme(); render(); checkLicense();
refreshUsage().then(() => { if(!/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||'') && !state.loading) render(); });
if(!LS.get('onboarded', false)) setTimeout(() => showOnboarding(0), 400);
