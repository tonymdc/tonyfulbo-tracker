

const start=new Date(2026,11,23),daysEl=document.getElementById('days'),DB='tonyfulbo-tracker-v1';let data={},currentAccountUid=localStorage.getItem('tonyfulbo-current-uid')||null;
function openDB(){return new Promise((resolve,reject)=>{let r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore('records');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
async function getAll(key='all'){let db=await openDB();return new Promise((res,rej)=>{let r=db.transaction('records').objectStore('records').get(key);r.onsuccess=()=>res(r.result||{});r.onerror=()=>rej(r.error)})}
async function putKey(key,obj){let db=await openDB();return new Promise((res,rej)=>{let tx=db.transaction('records','readwrite');tx.objectStore('records').put(obj,key);tx.oncomplete=res;tx.onerror=()=>rej(tx.error)})}
async function putAll(){await putKey('all',data)}
async function getAccountData(uid){return getAll('account:'+uid)}
async function putAccountData(uid,obj){return putKey('account:'+uid,obj)}
async function safeSave(){try{await putAll();if(currentAccountUid)await putAccountData(currentAccountUid,data)}catch(e){console.warn('TONYFULBO: no se pudo guardar.',e);toast('No se pudo guardar en este dispositivo. Liberá espacio o exportá un respaldo.')}}
async function wipeLocalData(){try{let db=await openDB();await new Promise((res,rej)=>{let tx=db.transaction('records','readwrite');tx.objectStore('records').clear();tx.oncomplete=()=>res();tx.onerror=()=>rej(tx.error)})}catch(e){console.warn('TONYFULBO: no se pudo limpiar el almacenamiento.',e)}try{localStorage.removeItem('tonyfulbo-current-uid');localStorage.removeItem('tonystudio-recovery')}catch(e){}}
function fmt(n){return (Number(n)||0).toLocaleString('es-AR')}
function dateLabel(i){let d=new Date(start);d.setDate(d.getDate()+i);return d.toLocaleDateString('es-AR',{weekday:'long',day:'numeric',month:'long'})}
function rec(i){return data[i]||{yt:{views:'',likes:'',comments:'',followers:'',shares:'',saves:'',retention:'',images:[]},tt:{views:'',likes:'',comments:'',followers:'',shares:'',saves:'',retention:'',images:[]},active:'yt',notes:''}}
function ensure(i){data.settings=Object.assign({eyebrow:'',badge:'',title1:'',title2:'',title3:'',tag:'',heroImage:'',heroYtLabel:'',heroYtTime:'',heroYtCount:'',heroTtLabel:'',heroTtTime:'',heroTtCount:''},data.settings||{});data.settings.pinHash='';data.settings.pinSalt='';data.meta=Object.assign({ytSubs:'',ttFollowers:'',ytName:'',ytUrl:'',ttName:'',ttUrl:''},data.meta||{});let r=rec(i);for(let k of ['yt','tt']){r[k]??={};for(const f of ['views','likes','comments','followers','shares','saves','retention'])r[k][f]??='';r[k].images??=[]}r.active??='yt';return r}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function field(i,k,f,label,val){return `<div class="field"><label>${label}</label><input type="number" min="0" inputmode="numeric" data-i="${i}" data-platform="${k}" data-field="${f}" value="${esc(val??'')}" placeholder="0"></div>`}
function photoHTML(i,k,images){return `<div class="preview" id="prev-${i}-${k}">${(images||[]).map((src,j)=>`<div class="preview-item"><img src="${src}" alt="Captura ${j+1}" loading="lazy"><button class="remove-photo" type="button" title="Eliminar captura" aria-label="Eliminar captura" data-remove-photo="${i}" data-platform="${k}" data-index="${j}">×</button></div>`).join('')}</div>`}
function platformHTML(i,k,name,time,v){return `<div class="platform"><h3 class="${k}"><span class="dot"></span>${name}</h3><p class="platform-empty">Subí una captura y completaremos los datos que podamos reconocer.</p><div class="fields">${field(i,k,'views','▶ Reproducciones',v.views)}${field(i,k,'likes','♥ Me gusta',v.likes)}${field(i,k,'comments','▤ Comentarios',v.comments)}${field(i,k,'followers','＋ Nuevos seguidores',v.followers)}${field(i,k,'shares','↗ Compartidos',v.shares)}${field(i,k,'saves','🔖 Guardados',v.saves)}${`<div class="field"><label>◷ Retención promedio (%)</label><input type="number" min="0" max="100" step="0.1" inputmode="decimal" data-i="${i}" data-platform="${k}" data-field="retention" value="${esc(v.retention??'')}" placeholder="Sin dato"></div>`}</div><div class="upload"><label>📷 Capturas de ${name}</label><div class="upload-help">Podés seleccionar varias. Tocá × en una foto para eliminarla si te equivocás.</div><input type="file" accept="image/*" multiple data-upload="${i}" data-platform="${k}">${photoHTML(i,k,v.images)}<div class="ocr-status" id="ocr-${i}-${k}"></div></div></div>`}
function dayDone(i){let r=ensure(i);return !!(r.yt.views!==''||r.tt.views!==''||(r.yt.images&&r.yt.images.length)||(r.tt.images&&r.tt.images.length))}
function dayCardHTML(i,open){let r=ensure(i),complete=dayDone(i),k=r.active||'yt';return `<details class="day" data-day-card="${i}" ${open?'open':''}><summary><span><span class="day-title">JORNADA ${i+1}</span></span><span class="status ${complete?'done':''}">${complete?'REGISTRADA ✓':'PENDIENTE'}</span></summary><div class="day-body"><div class="platform-tabs"><button type="button" class="${k==='yt'?'active yt':''}" data-switch="yt" data-day="${i}">▶ YouTube</button><button type="button" class="${k==='tt'?'active tt':''}" data-switch="tt" data-day="${i}">♪ TikTok</button></div><div id="panel-${i}">${k==='yt'?platformHTML(i,'yt','YouTube Shorts','',r.yt):platformHTML(i,'tt','TikTok','',r.tt)}</div><div class="note"><label>📝 Notas · ¿Cuándo empezó a subir? ¿Qué pasó?</label><textarea rows="2" data-i="${i}" data-field="notes" placeholder="escribe acá">${esc(r.notes||'')}</textarea></div><div class="actions"><button class="btn" data-save="${i}">GUARDAR JORNADA ${i+1} ✓</button><span class="saved" id="saved${i}"></span></div></div></details>`}
function fillMetaInputs(){document.querySelectorAll('[data-meta]').forEach(inp=>{const v=data.meta&&data.meta[inp.dataset.meta];inp.value=(v===undefined||v===null)?'':v})}
const WEEKS=[[0,1,2,3,4,5,6],[7,8,9,10,11,12,13],[14,15,16,17,18,19,20],[21,22,23,24,25,26,27],[28,29]];
function render(){const openDays=new Set([...daysEl.querySelectorAll('details.day')].filter(d=>d.open).map(d=>Number(d.dataset.dayCard)));const openWeeks=new Set([...daysEl.querySelectorAll('details.week')].filter(d=>d.open).map(d=>Number(d.dataset.week)));let html='';WEEKS.forEach((wk,wi)=>{const doneCount=wk.filter(dayDone).length;let inner=wk.map(i=>dayCardHTML(i,openDays.has(i))).join('');html+=`<details class="week" data-week="${wi}" ${openWeeks.has(wi)?'open':''}><summary><span>SEMANA ${wi+1}</span><span class="week-count">${doneCount} de ${wk.length} días</span></summary><div class="week-days">${inner}</div></details>`});daysEl.innerHTML=html;fillMetaInputs();updateSummary()}
function updateSummary(){let count=0,sy=0,st=0,likes=0,followers=0,newY=0,newT=0;for(let i=0;i<30;i++){let r=ensure(i);if(r.yt.views!==''||r.tt.views!==''||r.yt.images.length||r.tt.images.length)count++;sy+=Number(r.yt.views)||0;st+=Number(r.tt.views)||0;likes+=(Number(r.yt.likes)||0)+(Number(r.tt.likes)||0);followers+=(Number(r.yt.followers)||0)+(Number(r.tt.followers)||0);newY+=Number(r.yt.followers)||0;newT+=Number(r.tt.followers)||0}document.getElementById('progressText').textContent=count+' de 30 días';document.getElementById('progressBar').style.width=(Math.min(count,30)/30*100)+'%';document.getElementById('progressHint').textContent=count===30?'¡Desafío completo! Ya podés revisar tus resultados.':`Te ${count===1?'falta':'faltan'} ${30-count} jornadas para completar el desafío.`;document.getElementById('sumY').textContent=fmt(sy);document.getElementById('sumT').textContent=fmt(st);document.getElementById('sumLikes').textContent=fmt(likes);document.getElementById('sumFollowers').textContent=fmt(followers);let max=Math.max(sy,st,1);document.getElementById('barY').style.width=(sy/max*100)+'%';document.getElementById('barT').style.width=(st/max*100)+'%';document.getElementById('labelY').textContent=fmt(sy);document.getElementById('labelT').textContent=fmt(st);for(const [k,id] of [['yt','avgRetentionY'],['tt','avgRetentionT']]){let vals=[];for(let i=0;i<30;i++){let v=ensure(i)[k].retention;if(v!==''&&v!==undefined&&Number.isFinite(Number(v)))vals.push(Number(v))}document.getElementById(id).textContent=vals.length?(vals.reduce((a,b)=>a+b,0)/vals.length).toFixed(1)+'%':'—'}
 const meta=data.meta||{};const setText=(id,v)=>{const el=document.getElementById(id);if(el)el.textContent=v};
 const yHas=meta.ytSubs!==''&&meta.ytSubs!==undefined&&meta.ytSubs!==null;const tHas=meta.ttFollowers!==''&&meta.ttFollowers!==undefined&&meta.ttFollowers!==null;
 const y0=Number(meta.ytSubs)||0,t0=Number(meta.ttFollowers)||0;
 setText('chNameY',meta.ytName?String(meta.ytName):'Tocar para completar');setText('chCountY',yHas?fmt(y0):'Sin contador');setText('chUnitY',yHas?'suscriptores':'sin dato');
 setText('chNameT',meta.ttName?String(meta.ttName):'Tocar para completar');setText('chCountT',tHas?fmt(t0):'Sin contador');setText('chUnitT',tHas?'seguidores':'sin dato');
 setText('chanNameY',meta.ytName?String(meta.ytName):'▶ YouTube');setText('startY',yHas?fmt(y0):'—');setText('newY',fmt(newY));setText('estY',yHas?fmt(y0+newY):'—');
 setText('chanNameT',meta.ttName?String(meta.ttName):'♪ TikTok');setText('startT',tHas?fmt(t0):'—');setText('newT',fmt(newT));setText('estT',tHas?fmt(t0+newT):'—')}
function toast(msg){let t=document.getElementById('toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200)}
function cloudNum(v){const n=Number(v);return (v===''||v===null||v===undefined||!Number.isFinite(n))?null:n}
function cloudMetric(r,k){const out={};for(const f of ['views','likes','comments','followers','shares','saves','retention'])out[f]=cloudNum(r&&r[k]&&r[k][f]);return out}
function cloudDay(i){const r=ensure(i);return {yt:cloudMetric(r,'yt'),tt:cloudMetric(r,'tt')}}
function cloudConfigPayload(){const s=data.settings||{},m=data.meta||{};const settings={};for(const k of ['badge','title1','title2','tag'])settings[k]=String(s[k]??'');for(const k of ['heroYtTime','heroTtTime'])settings[k]=fmtTime(s[k]);for(const k of ['heroYtCount','heroTtCount'])settings[k]=fmtCount(s[k]);const meta={};for(const k of ['ytSubs','ttFollowers','ytName','ytUrl','ttName','ttUrl'])if(m[k]!==undefined&&m[k]!==null&&String(m[k]).trim()!=='')meta[k]=String(m[k]);return {settings,meta}}
function applyCloudPayload(p,replace=false){if(!p||typeof p!=='object')return;const oldDays={};if(replace){for(let i=0;i<30;i++)oldDays[i]=data[i]}const oldSettings=replace?Object.assign({},data.settings||{}):{};if(replace)data={};data.meta=Object.assign(data.meta||{},p.meta&&typeof p.meta==='object'?p.meta:{});data.settings=Object.assign({},oldSettings,data.settings||{},(p.settings&&typeof p.settings==='object')?p.settings:{});if(p.settings&&typeof p.settings==='object')for(const k of ['badge','title1','title2','tag','heroYtTime','heroYtCount','heroTtTime','heroTtCount'])if(Object.prototype.hasOwnProperty.call(p.settings,k)){const v=String(p.settings[k]??'');if(v.trim()!=='')data.settings[k]=v}if(Array.isArray(p.days))for(const d of p.days){const i=Number(d&&d.dayIndex);if(!Number.isInteger(i)||i<0||i>29)continue;const old=oldDays[i]||{},r=ensure(i);for(const k of ['yt','tt']){if(!d[k]||typeof d[k]!=='object')continue;for(const f of ['views','likes','comments','followers','shares','saves','retention'])if(d[k][f]!==null&&d[k][f]!==undefined&&d[k][f]!=='')r[k][f]=String(d[k][f])}r.images=Array.isArray(old.images)?old.images:[];r.notes=old.notes||'';r.active=old.active||'yt';data[i]=r}}
function refreshAfterCloud(){for(let i=0;i<30;i++)ensure(i);render();applySettings();updateSummary()}
function cloudHasData(p){return Boolean(p&&((Array.isArray(p.days)&&p.days.length>0)||(p.meta&&Object.keys(p.meta).length>0)||(p.settings&&Object.keys(p.settings).length>0)))}
async function activateAccount(uid,payload){const prev=currentAccountUid;if(prev&&prev!==uid){try{await putAccountData(prev,data)}catch(e){console.warn('TONYFULBO: no se guardó la cuenta anterior.',e)}}else if(!prev){try{await putAccountData('legacy-local',data)}catch(e){}}let snapshot=null;try{snapshot=await getAccountData(uid)}catch(e){console.warn('TONYFULBO: no hay copia local de esta cuenta.',e)}const hasCloud=cloudHasData(payload);data=snapshot||{};applyCloudPayload(payload,Boolean(snapshot&&hasCloud)||(!snapshot&&hasCloud));for(let i=0;i<30;i++)ensure(i);currentAccountUid=uid;localStorage.setItem('tonyfulbo-current-uid',uid);try{await putAccountData(uid,data);await putAll()}catch(e){console.warn('TONYFULBO: no se pudo guardar la cuenta local.',e)}refreshAfterCloud()}
async function beforeLogout(){if(currentAccountUid){try{await putAccountData(currentAccountUid,data)}catch(e){}}currentAccountUid=null;localStorage.removeItem('tonyfulbo-current-uid');data={};for(let i=0;i<30;i++)ensure(i);try{await putAll()}catch(e){}refreshAfterCloud()}
function fbSetStatus(msg,kind){[['fbStatus','cloud-status'],['gateStatus','gate-status']].forEach(([id,base])=>{const el=document.getElementById(id);if(!el)return;el.textContent=msg;el.className=base+(kind?' '+kind:'')})}
function setAccountUI(authed,email){const fields=document.getElementById('accountAuthFields'),title=document.getElementById('accountTitle'),desc=document.getElementById('accountDescription'),login=document.getElementById('fbLogin'),register=document.getElementById('fbRegister'),sync=document.getElementById('fbSync'),logout=document.getElementById('fbLogout');if(fields)fields.classList.toggle('hidden',!!authed);if(login)login.classList.toggle('hidden',!!authed);if(register)register.classList.toggle('hidden',!!authed);if(sync)sync.classList.toggle('hidden',!authed);if(logout)logout.classList.toggle('hidden',!authed);if(title)title.textContent=authed?'☁️ Cuenta conectada':'☁️ Inicia con tu cuenta o crea una';if(desc)desc.textContent=authed?(email||'Tu cuenta está conectada a Firebase.'):'Sincroniza los números, textos de portada y datos del canal con Firebase. Las capturas y la imagen de fondo no se suben.';}
let resumeEntered=false;function enterApp(){resumeEntered=true;try{sessionStorage.setItem('tonyfulbo-entered','1')}catch(e){}document.body.classList.remove('auth-pending','gate-on');const g=document.getElementById('authGate');if(g)g.classList.add('hidden')}
function setAuthGate(open,email,mode){document.body.classList.remove('auth-pending');const gate=document.getElementById('authGate'),loginCard=document.getElementById('loginCard'),resumeCard=document.getElementById('resumeCard');if(mode==='resume'){if(resumeEntered){document.body.classList.remove('gate-on');if(gate)gate.classList.add('hidden');return}document.body.classList.add('gate-on');if(gate)gate.classList.remove('hidden');if(loginCard)loginCard.classList.add('hidden');if(resumeCard)resumeCard.classList.remove('hidden');const rs=document.getElementById('resumeStatus');if(rs)rs.textContent='Sesión guardada · '+(email||'');return}resumeEntered=false;try{sessionStorage.removeItem('tonyfulbo-entered')}catch(e){}document.body.classList.toggle('gate-on',open);if(gate)gate.classList.toggle('hidden',!open);if(loginCard)loginCard.classList.toggle('hidden',!open);if(resumeCard)resumeCard.classList.add('hidden');if(open){fbSetStatus(email?'Conectado: '+email:'Ingresá con tu cuenta o creá una nueva para entrar.','')}else{fbSetStatus('Conectado · solo se sincronizan números','ok')}}
window.TonyStore={creds:()=>{const gEmail=document.getElementById('gateEmail'),gPass=document.getElementById('gatePass');if(gEmail&&gEmail.value.trim())return {email:gEmail.value.trim(),password:gPass?gPass.value:''};return {email:document.getElementById('fbEmail').value.trim(),password:document.getElementById('fbPass').value}},cloudDay,cloudConfigPayload,applyCloudPayload,refreshAfterCloud,activateAccount,beforeLogout,setStatus:fbSetStatus,setGate:setAuthGate,setAccountUI:setAccountUI,enterApp:enterApp,toast};
function refreshPortada(){const s=data.settings||{};const text=(v,f)=>(v===undefined||v===null)?f:String(v);const set=(id,v)=>{const el=document.getElementById(id);if(el)el.textContent=text(v,'')};const show=(id,on)=>{const el=document.getElementById(id);if(el)el.style.display=on?'':'none'};set('setTitle1',s.title1);set('setTitle2',s.title2);set('setTag',s.tag);set('setBadge',s.badge);set('setYtLabel','YouTube');set('setYtTime',s.heroYtTime);set('setYtCount',s.heroYtCount);set('setTtLabel','TikTok');set('setTtTime',s.heroTtTime);set('setTtCount',s.heroTtCount);show('setBadge',text(s.badge,'').trim()!=='');show('setTag',text(s.tag,'').trim()!=='');show('setHeadline',['title1','title2'].some(k=>text(s[k],'').trim()!==''));const ytOn=['heroYtTime','heroYtCount'].some(k=>text(s[k],'').trim()!=='');const ttOn=['heroTtTime','heroTtCount'].some(k=>text(s[k],'').trim()!=='');show('ytHeroBox',ytOn);show('ttHeroBox',ttOn);show('setSchedule',ytOn||ttOn);const heroOn=Boolean(s.heroImage)||['title1','title2','tag','badge','heroYtTime','heroYtCount','heroTtTime','heroTtCount'].some(k=>text(s[k],'').trim()!=='');const hero=document.querySelector('.hero');if(hero)hero.style.display=heroOn?'':'none';const photo=document.getElementById('heroPhoto');if(photo){if(s.heroImage){photo.src=s.heroImage;photo.style.display='block'}else{photo.setAttribute('src','data:image/gif;base64,R0lGODlhAQABAAAAACw=');photo.style.display='none'}}const gateBg=document.getElementById('gateBg');if(gateBg){if(s.heroImage){gateBg.style.backgroundImage='url("'+String(s.heroImage).replace(/"/g,'')+'")';gateBg.classList.add('on')}else{gateBg.style.backgroundImage='';gateBg.classList.remove('on')}}}
function applySettings(){const s=data.settings||{};const text=(v,fallback)=>(v===undefined||v===null)?fallback:String(v);const set=(id,v)=>{const el=document.getElementById(id);if(el)el.textContent=text(v,'')};const show=(id,on)=>{const el=document.getElementById(id);if(el)el.style.display=on?'':'none'};set('setTitle1',s.title1);set('setTitle2',s.title2);set('setTag',s.tag);set('setBadge',s.badge);set('setYtLabel','YouTube');set('setYtTime',s.heroYtTime);set('setYtCount',s.heroYtCount);set('setTtLabel','TikTok');set('setTtTime',s.heroTtTime);set('setTtCount',s.heroTtCount);show('setBadge',text(s.badge,'').trim()!=='');show('setTag',text(s.tag,'').trim()!=='');show('setHeadline',['title1','title2'].some(k=>text(s[k],'').trim()!==''));const ytOn=['heroYtTime','heroYtCount'].some(k=>text(s[k],'').trim()!=='');const ttOn=['heroTtTime','heroTtCount'].some(k=>text(s[k],'').trim()!=='');show('ytHeroBox',ytOn);show('ttHeroBox',ttOn);show('setSchedule',ytOn||ttOn);const heroOn=Boolean(s.heroImage)||['title1','title2','tag','badge','heroYtTime','heroYtCount','heroTtTime','heroTtCount'].some(k=>text(s[k],'').trim()!=='');const hero=document.querySelector('.hero');if(hero)hero.style.display=heroOn?'':'none';const photo=document.getElementById('heroPhoto');if(photo){if(s.heroImage){photo.src=s.heroImage;photo.style.display='block'}else{photo.setAttribute('src','data:image/gif;base64,R0lGODlhAQABAAAAACw=');photo.style.display='none'}}const gateBg=document.getElementById('gateBg');if(gateBg){if(s.heroImage){gateBg.style.backgroundImage='url("'+String(s.heroImage).replace(/"/g,'')+'")';gateBg.classList.add('on')}else{gateBg.style.backgroundImage='';gateBg.classList.remove('on')}}document.querySelectorAll('[data-set]').forEach(inp=>{if(document.activeElement===inp)return;if(inp.dataset.num){const raw=text(s[inp.dataset.set],'');inp.value=inp.dataset.num==='time'?fmtTime(raw):fmtCount(raw);return}inp.value=text(s[inp.dataset.set],'')})}
async function compressImageBlob(blob){try{if(!('createImageBitmap'in window))throw new Error('bitmap no disponible');const bmp=await createImageBitmap(blob);const max=1280;const scale=Math.min(1,max/Math.max(bmp.width||1,bmp.height||1));const w=Math.max(1,Math.round((bmp.width||1)*scale)),h=Math.max(1,Math.round((bmp.height||1)*scale));const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');if(!ctx)throw new Error('lienzo no disponible');ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);ctx.drawImage(bmp,0,0,w,h);if(bmp.close)bmp.close();return await new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(new Error('No se pudo comprimir la imagen.'))),'image/jpeg',0.84)}catch(e){console.warn('TONYFULBO: compresión omitida.',e);return blob}}
async function storeImageData(file){const blob=await normalizeImageFile(file);const small=await compressImageBlob(blob);return await readBlobAsDataURL(small)}
function cleanNum(s){
 let x=String(s||'').replace(/\s/g,'').replace(/[^0-9.,kKmMxX]/g,'').toLowerCase();
 if(!x)return null;
 if(/[xX]$/.test(String(s||'')))x=x.replace(/x$/,'k');
 let mult=1;
 if(x.endsWith('k')){mult=1000;x=x.slice(0,-1)}
 if(x.endsWith('m')){mult=1000000;x=x.slice(0,-1)}
 if(/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(x))x=x.replace(/\./g,'').replace(',','.');
 else if(/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(x))x=x.replace(/,/g,'');
 else x=x.replace(',','.');
 const n=parseFloat(x);
 return Number.isFinite(n)?Math.round(n*mult):null;
}
function extractMetrics(raw,platform){
 const source=String(raw||'');
 const lines=source.split(/\r?\n/).map(s=>s.replace(/[|]/g,'I').replace(/\s+/g,' ').trim()).filter(Boolean);
 const out={};
 function nearPagination(chunk,idx,len){return /\b(?:de|of)\s*\d/i.test(chunk.slice(Math.max(0,idx-12),idx+len+12))}
 function afterPor(line,idx){return /por\s*$/i.test(line.slice(0,idx||0))}
 const TOKEN=/(\d[0-9.,]*)(\s*[kKmMxX])?(?![A-Za-z0-9.,%])/g;
 function windowNumber(i,endIdx,preferPlain){
  function parse(chunk){
   let m,plain=null,scaled=null;TOKEN.lastIndex=0;
   while((m=TOKEN.exec(chunk))){
    const token=(m[1]+(m[2]||'')).trim();
    if(/^\s*%/.test(chunk.slice(m.index+m[0].length)))continue; // es retención
    if(nearPagination(chunk,m.index,m[0].length))continue; // paginado "2 de 10"
    const n=cleanNum(token);if(n===null)continue;
    if(m[2]){if(scaled===null)scaled=String(n)}else if(plain===null){plain=String(n)}
   }
   return {plain,scaled};
  }
  const a=parse(lines[i].slice(endIdx)),b=parse(lines[i+1]||''),c=parse(lines[i+2]||'');
  return preferPlain?(a.plain??a.scaled??b.plain??b.scaled??c.plain??c.scaled):(a.scaled??a.plain??b.scaled??b.plain??c.scaled??c.plain);
 }
 function firstNumber(labelRe,preferPlain){
  for(let i=0;i<lines.length;i++){
   const line=lines[i],m=line.match(labelRe);
   if(!m||afterPor(line,m.index))continue;
   const val=windowNumber(i,(m.index||0)+m[0].length,preferPlain);
   if(val!==undefined&&val!==null)return val;
  }
  return undefined;
 }
 // Para el detalle de YouTube Studio, priorizar el dato explícito
 // "Cantidad de me gusta" sobre el contador compacto junto al ícono.
 function firstNearbyNumber(labelRe){
  for(let i=0;i<lines.length;i++){
   const line=lines[i],m=line.match(labelRe);
   if(!m||afterPor(line,m.index))continue;
   const chunks=[line.slice(m.index+m[0].length),lines[i+1]||''];
   for(const chunk of chunks){
    TOKEN.lastIndex=0;let hit;
    while((hit=TOKEN.exec(chunk))){
     if(/^\s*%/.test(chunk.slice(hit.index+hit[0].length)))continue;
     if(nearPagination(chunk,hit.index,hit[0].length))continue;
     const n=cleanNum(hit[0]);if(n!==null)return String(n);
    }
   }
  }
  return undefined;
 }
 out.views=firstNumber(/(?:visualizaciones(?:\s+de)?|vistas|views|reproducciones|visualizaci[oó]n(?:es)?)\b/i,false);
 out.likes=firstNearbyNumber(/cantidad\s+de\s*[“"']?me\s+gusta\b/i) ??
  firstNumber(/(?:me\s+gusta|me\s+encanta|me\s+gustan|likes|like|corazones|hearts)\b/i,true);
 out.comments=firstNumber(/(?:comentarios|comments|commentarios|comentalos)\b/i,true);
 // Este formato de YouTube Studio solo muestra vistas, likes y comentarios.
 // No interpretar números de la clasificación (ej. 5 de 10) ni texto del título
 // como compartidos, guardados o seguidores. Esos campos quedan sin dato.
 if(platform!=='yt'){
  out.shares=firstNumber(/(?:compartidos|compartidas|compartido|shares|share|reenv[íi]os|reenv[íi]o)\b/i,true);
  out.saves=firstNumber(/(?:guardados|guardadas|guardado|saved|bookmarks|marcadores)\b/i,true);
  out.followers=firstNumber(/(?:nuevos\s+seguidores|seguidores\s+nuevos|seguidores|nuevos\s+suscriptores|suscriptores\s+ganados|suscriptores|followers\s+gained|new\s+followers|new\s+subscribers|followers)\b/i,true);
 }
 // Fila de contadores: YouTube = vistas · me gusta · comentarios;
 // TikTok = vistas · me gusta · comentarios · compartidos · guardados.
 function rowNumbers(line){
  const re=/(?:(\d[0-9.,]*)(\s*[kKmMxX])?(?![A-Za-z0-9.,%])|(?<![A-Za-z0-9])([oO°](?:[)）])?(?![A-Za-z])))/g;let m,arr=[];
  while((m=re.exec(line))){
   if(m[3]!==undefined){arr.push(0);continue;} // cero mal leído como "o)"
   if(line[m.index-1]===':'||/^\d{1,2}:\d{2}/.test(m[0]))continue; // hora (21:05)
   if(/^(19|20)\d{2}$/.test(m[1]))continue; // año (2026)
   const afterTxt=line.slice(m.index+m[0].length,m.index+m[0].length+5);
   if(/^\s*:/.test(afterTxt))continue;
   if(/^\s*['’]?s\b/i.test(afterTxt))continue; // segundos / "3110's"
   if(/^\s*(h|min|m|seg|min\.?|s\.)/i.test(afterTxt))continue; // duración (31.10 s)
   const ctx=line.slice(Math.max(0,m.index-10),m.index)+' '+line.slice(m.index+m[0].length,m.index+m[0].length+10);
   if(/\b(enero|febrero|marzo|abril|mayo|junio|julio|agosto|setiembre|septiembre|octubre|noviembre|diciembre|ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)\b/i.test(ctx))continue;
   if(/^\s*%/.test(line.slice(m.index+m[0].length,m.index+m[0].length+3)))continue;
   if(nearPagination(line,m.index,m[0].length))continue;
   const n=cleanNum(m[0].trim());if(n===null||n<0)continue;
   arr.push(n);
  }
  return arr;
 }
 function iconRow(platform){
  const stop=/resumen|métricas|metricas|visualizaciones|vistas|views|reproducciones|tiempo|porcentaje|retenci|vio\s+el|comentarios|me\s+gusta|cantidad|seguidores|suscriptores|likes|comments|shares|saved|guardados/i;
  let cluster=[];
  for(const line of lines){
   const cut=stop.test(line)?line.search(stop):line.length;
   cluster=cluster.concat(rowNumbers(line.slice(0,cut)));
   if(stop.test(line)&&cluster.length>0)break;
  }
  function makeRow(arr){
   const row={views:String(arr[0]),likes:String(arr[1]),comments:String(arr[2])};
   // En YouTube Studio la fila de iconos termina en comentarios.
   // Los valores posteriores pueden ser la clasificación '5 de 10'.
   if(platform!=='yt'){
    if(arr[3]!==undefined)row.shares=String(arr[3]);
    if(arr[4]!==undefined)row.saves=String(arr[4]);
   }
   return row;
  }
  // Ventana de 3 a 5 contadores cuyo primero sea el mayor: así descarta
  // basura OCR anterior a la fila (ej. un "6" suelto en la barra superior).
  let best=null;
  for(let i=0;i<=cluster.length-3;i++){
   const win=cluster.slice(i,i+5);
   if(win.length>=3&&win[0]>0&&win[0]>=win[1]&&win[0]>=win[2]){
    if(!best||win[0]>best.win[0]||(win[0]===best.win[0]&&win.length>best.win.length))best={win};
   }
  }
  if(best)return makeRow(best.win);
  // TikTok: si solo se leyeron vistas y me gusta (los otros íconos valen 0
  // y el OCR no distingue los ceros), se completan los restantes en 0.
  if(platform==='tt'&&cluster.length>=2&&cluster[0]>0){
   return {views:String(cluster[0]),likes:String(cluster[1]),comments:'0',shares:'0',saves:'0'};
  }
  const scaledRe=/(\d[0-9.,]*)(\s*[kKmMxX])?(?![A-Za-z0-9.,%])/g;
  const intRe=/(\d{1,5})(?![\d.,])(?!\s*[kKmMxX])/g;
  for(let li=0;li<lines.length;li++){
   let m;scaledRe.lastIndex=0;
   while((m=scaledRe.exec(lines[li]))){
    if(!m[2])continue;
    if(/^\s*%/.test(lines[li].slice(m.index+m[0].length,m.index+m[0].length+3)))continue;
    const v=cleanNum(m[1]+m[2]);if(v===null||v<=0)continue;
    const pool=[lines[li].slice(m.index+m[0].length),lines[li+1]||'',lines[li+2]||''];const ints=[];
    for(const chunk of pool){let x;intRe.lastIndex=0;
     while((x=intRe.exec(chunk))){
      if(/^\s*%/.test(chunk.slice(x.index+x[0].length,x.index+x[0].length+3)))continue;
      if(nearPagination(chunk,x.index,x[0].length))continue;
      const n=cleanNum(x[1]);if(n===null||n<0)continue;
      ints.push(n);if(ints.length>=2)break;
     }
     if(ints.length>=2)break;
    }
    if(ints.length>=2&&ints[0]<=v&&ints[1]<=v)return {views:String(v),likes:String(ints[0]),comments:String(ints[1])};
   }
  }
  return {};
 }
 const row=iconRow(platform);
 for(const key of ['views','likes','comments','shares','saves'])if(row[key]!==undefined)out[key]=row[key];
 // YouTube Studio muestra el contador compacto (por ejemplo, 1.3K) en la fila
 // superior. El OCR puede perder el punto y leerlo como 13K en el detalle.
 // En este diseño priorizamos el valor decimal compacto visible.
 const isYouTubeStudio=platform==='yt'&&/clasificaci[oó]n\s+por\s+vistas/i.test(source);
 if(isYouTubeStudio){
  const compactView=source.match(/\b(\d{1,2})[.,](\d)\s*[kK]\b/);
  if(compactView)out.views=String(Math.round(Number(compactView[1]+'.'+compactView[2])*1000));
  // El recorte numérico podía sumar un dígito del borde (11 -> 111).
  // Para este formato se conserva la lectura asociada a la etiqueta explícita.
  const labeledLikes=firstNearbyNumber(/cantidad\s+de\s*[“"']?me\s+gusta\b/i);
  if(labeledLikes!==undefined)out.likes=labeledLikes;
  // El recorte numérico enfocado es más preciso que el OCR general de la línea.
  // Si existe, prevalece sobre números vecinos confundidos (por ejemplo, 11 en lugar de 6).
  const focusedLikes=source.match(/__TONY_LIKES_CROP__\s*(\d{1,6})\b/);
  if(focusedLikes)out.likes=String(Number(focusedLikes[1]));
  // Esta vista siempre incluye el contador de comentarios en la fila superior.
  // Si OCR lo confunde con la letra O, el cero visible se registra como 0.
  if(out.comments===undefined)out.comments='0';
 }
 const retentionLabels=/(?:porcentaje\s+(?:promedio|medio)\s+de\s+reproducci(?:[oó]n)?|average percentage viewed|average percentage watched|retensi[oó]n\s+promedio|vio\s+el\s+video|video\s+completo|complet[oó]\s+el\s+video|porcentaje\s+completado|completion\s+rate|percent\s+completed)/i;
 for(let i=0;i<lines.length;i++){
  const idx=lines[i].search(retentionLabels);
  if(idx<0)continue;
  const candidate=[lines[i].slice(idx),lines[i+1]||'',lines[i+2]||''].join(' ');
  const m=candidate.match(/([0-9]{1,3}(?:[.,][0-9]+)?)\s*%/);
  if(m){const n=Number(m[1].replace(',','.'));if(Number.isFinite(n)&&n>=0&&n<=1000){out.retention=String(n);break}}
 }
 for(const key of Object.keys(out))if(out[key]===undefined)delete out[key];
 return out;
}
let heicConverterPromise=null;
async function loadHeicConverter(){
 if(window.heic2any)return window.heic2any;
 if(!heicConverterPromise){
  heicConverterPromise=new Promise((resolve,reject)=>{
   const s=document.createElement('script');
   s.src='https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js';
   s.onload=()=>window.heic2any?resolve(window.heic2any):reject(new Error('No se pudo iniciar el conversor HEIC.'));
   s.onerror=()=>reject(new Error('No se pudo descargar el conversor HEIC. Revisá la conexión.'));
   document.head.appendChild(s);
  }).catch(e=>{heicConverterPromise=null;throw e});
 }
 return await heicConverterPromise;
}
async function normalizeImageFile(file){
 const name=String(file.name||'imagen').toLowerCase();
 const type=String(file.type||'').toLowerCase();
 const looksHeic=/\.(heic|heif)$/i.test(name)||type.includes('heic')||type.includes('heif');
 if(looksHeic){
  const convert=await loadHeicConverter();
  const converted=await convert({blob:file,toType:'image/jpeg',quality:.94});
  return Array.isArray(converted)?converted[0]:converted;
 }
 return file;
}
function readBlobAsDataURL(blob){
 return new Promise((resolve,reject)=>{
  const reader=new FileReader();
  reader.onload=()=>resolve(String(reader.result||''));
  reader.onerror=()=>reject(new Error('FileReader no pudo leer el archivo seleccionado.'));
  reader.onabort=()=>reject(new Error('Se interrumpió la lectura del archivo.'));
  reader.readAsDataURL(blob);
 });
}
function loadImageFromURL(url){
 return new Promise((resolve,reject)=>{
  const img=new Image();
  img.onload=()=>resolve(img);
  img.onerror=()=>reject(new Error('El navegador rechazó la imagen al decodificarla.'));
  img.decoding='async';
  img.src=url;
 });
}
async function loadImageSource(blob){
 // First use the browser bitmap decoder.
 if('createImageBitmap' in window){
  try{return {source:await createImageBitmap(blob),cleanup:()=>{}}}catch(e){}
 }
 // FileReader data URL is a separate decoding path from blob/object URLs.
 try{
  const dataURL=await readBlobAsDataURL(blob);
  const img=await loadImageFromURL(dataURL);
  return {source:img,cleanup:()=>{}};
 }catch(dataError){}
 // Last fallback: keep the object URL alive until the canvas draw is complete.
 const objectURL=URL.createObjectURL(blob);
 try{
  const img=await loadImageFromURL(objectURL);
  return {source:img,cleanup:()=>URL.revokeObjectURL(objectURL)};
 }catch(err){
  URL.revokeObjectURL(objectURL);
  throw new Error('Fallaron los decodificadores del navegador para '+(blob.type||'archivo sin MIME')+'. Probá abrir y volver a guardar la imagen como JPG o PNG.');
 }
}
async function preprocessImage(originalFile){
 let file=await normalizeImageFile(originalFile);
 let loaded=null;
 try{
  loaded=await loadImageSource(file);
  const source=loaded.source;
  const sw=source.width||source.naturalWidth,sh=source.height||source.naturalHeight;
  if(!sw||!sh)throw new Error('La imagen se abrió, pero no tiene dimensiones válidas.');
  const scale=Math.min(2,2400/sw,2400/sh);
  const w=Math.max(1,Math.round(sw*scale)),h=Math.max(1,Math.round(sh*scale));
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  if(!ctx)throw new Error('No se pudo preparar el lienzo de imagen en este navegador.');
  ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);ctx.drawImage(source,0,0,w,h);
  const im=ctx.getImageData(0,0,w,h);
  for(let i=0;i<im.data.length;i+=4){
   const g=im.data[i]*.299+im.data[i+1]*.587+im.data[i+2]*.114;
   const v=Math.max(0,Math.min(255,(g-105)*1.55+128));
   im.data[i]=im.data[i+1]=im.data[i+2]=v;
  }
  ctx.putImageData(im,0,0);
  return canvas;
 }catch(err){
  const detail='Archivo: '+(originalFile.name||'sin nombre')+' · tipo: '+(originalFile.type||'desconocido')+' · tamaño: '+Math.round((originalFile.size||0)/1024)+' KB. ';
  throw new Error(detail+(err&&err.message?err.message:'No se pudo preparar la imagen.'));
 }finally{
  if(loaded&&loaded.cleanup)loaded.cleanup();
  if(loaded&&loaded.source&&typeof loaded.source.close==='function')loaded.source.close();
 }
}
let ocrWorkerPromise=null;
async function getOCRWorker(status){
 if(!window.Tesseract||typeof Tesseract.createWorker!=='function')throw new Error('No se pudo cargar Tesseract.js desde el CDN. Revisá la conexión o el bloqueador de contenido.');
 if(!ocrWorkerPromise){
  ocrWorkerPromise=(async()=>{
   const worker=await Tesseract.createWorker('spa+eng',1,{
    workerPath:'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js',
    corePath:'https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.1/tesseract-core.wasm.js',
    langPath:'https://tessdata.projectnaptha.com/4.0.0',
    logger:m=>{if(status&&m.status){let pct=typeof m.progress==='number'?' '+Math.round(m.progress*100)+'%':'';status.textContent='Preparando lector: '+m.status+pct+'…'}}
   });
   return worker;
  })().catch(err=>{ocrWorkerPromise=null;throw err});
 }
 return await ocrWorkerPromise;
}
async function readOCR(file,status,platform){
 const worker=await getOCRWorker(status);
 const params={tessedit_pageseg_mode:'11',preserve_interword_spaces:'1'};
 // Path 1: full screenshot plus a focused numeric read for YouTube's
 // explicit "Cantidad de me gusta" row. This prevents 11 being read as 1.
 try{
  const canvas=await preprocessImage(file);
  await worker.setParameters(params);
  const result=await worker.recognize(canvas);
  let text=result.data.text||'';
  if(platform==='yt'&&Array.isArray(result.data.lines)){
   const likesLine=result.data.lines.find(line=>/cantidad.*me\s+gusta|me\s+gusta/i.test(line.text||''));
   if(likesLine&&likesLine.bbox){
    const b=likesLine.bbox, sx=Math.round(canvas.width*.70), ex=Math.round(canvas.width*.86);
    const sy=Math.max(0,Math.round(b.y0-12)), ey=Math.min(canvas.height,Math.round(b.y1+12));
    if(ex>sx&&ey>sy){
     const crop=document.createElement('canvas');crop.width=(ex-sx)*4;crop.height=(ey-sy)*4;
     const cx=crop.getContext('2d');
     cx.imageSmoothingEnabled=false;
     cx.drawImage(canvas,sx,sy,ex-sx,ey-sy,0,0,crop.width,crop.height);
     await worker.setParameters({tessedit_pageseg_mode:'7',preserve_interword_spaces:'0',tessedit_char_whitelist:'0123456789'});
     const focused=await worker.recognize(crop);
     const digits=String(focused.data.text||'').replace(/\D/g,'');
     if(digits.length>0&&digits.length<=6)text+='\n__TONY_LIKES_CROP__'+digits;
    }
   }
  }
  await worker.setParameters(params);
  return text;
 }catch(canvasError){
  console.warn('TONYFULBO: falló la preparación de imagen.',canvasError);
 }
 // Path 2: Android FileReader -> data URL.
 let dataURL='';
 try{
  dataURL=await readBlobAsDataURL(file);
  if(dataURL&&dataURL.startsWith('data:image/')){
   if(status)status.textContent='Intentando lectura directa de imagen…';
   await worker.setParameters(params);
   const result=await worker.recognize(dataURL);
   return result.data.text||'';
  }
 }catch(dataError){
  console.warn('TONYFULBO: falló la lectura OCR desde data URL.',dataError);
 }
 // Path 3: temporary object URL fallback.
 let objectURL='';
 try{
  objectURL=URL.createObjectURL(file);
  if(status)status.textContent='Probando método alternativo de lectura…';
  await worker.setParameters(params);
  const result=await worker.recognize(objectURL);
  return result.data.text||'';
 }catch(urlError){
  console.warn('TONYFULBO: falló la lectura OCR desde URL temporal.',urlError);
  throw new Error('Android no pudo entregar esta imagen al lector OCR. Probá seleccionar la captura desde Galería en lugar de Archivos, o compartirla como JPG.');
 }finally{
  if(objectURL)URL.revokeObjectURL(objectURL);
 }
}
async function processUpload(i,k,files){let r=ensure(i),status=document.getElementById(`ocr-${i}-${k}`),validFiles=Array.from(files||[]).filter(file=>file&&file.type&&file.type.startsWith('image/'));if(!validFiles.length)return;/* Una carga nueva reemplaza las métricas anteriores: evita conservar un 11 (u otro valor) cuando el OCR no reconoce el campo de la nueva foto. */for(const metric of ['views','likes','comments','followers','shares','saves','retention'])r[k][metric]='';data[i]=r;await safeSave();for(let file of validFiles){try{status.textContent='Guardando captura…';r[k].images.push(await storeImageData(file));data[i]=r;await safeSave()}catch(saveErr){console.warn('TONYFULBO: fallo al guardar captura.',saveErr);status.textContent='No se pudo guardar la captura: '+(saveErr&&saveErr.message?saveErr.message:'error desconocido')+'. Liberá espacio o probá con otra imagen.';continue}status.textContent='Mejorando imagen y leyendo estadísticas…';try{let text=await readOCR(file,status,k),found=extractMetrics(text,k),names={views:'reproducciones',likes:'me gusta',comments:'comentarios',shares:'compartidos',saves:'guardados',followers:'nuevos seguidores',retention:'retención promedio'},parts=[];if(k==='yt'){for(const key of ['shares','saves','followers'])r[k][key]=''}for(let [key,val] of Object.entries(found)){r[k][key]=val;parts.push(names[key]+': '+(key==='retention'?val+'%':fmt(val)))}data[i]=r;await safeSave();if(parts.length){let diag=text.replace(/__/g,' ').replace(/\s+/g,' ').trim().slice(0,220);status.textContent='Detectado automáticamente: '+parts.join(' · ')+'. Lectura OCR: '+diag+'. Revisá los campos.'}else{status.textContent='Captura guardada, pero no pude leer los números. Probá con una captura completa y nítida o completalos manualmente.'}}catch(err){console.error('TONYFULBO OCR:',err);status.textContent='La captura se guardó, pero el OCR falló: '+(err&&err.message?err.message:'error desconocido')+'. La imagen no se elimina; podés completar los datos manualmente.'}}data[i]=r;await safeSave();render();let panel=document.getElementById(`ocr-${i}-${k}`);if(panel)panel.textContent=status.textContent||'Captura guardada ✓';toast('Captura(s) guardada(s) ✓')}
daysEl.addEventListener('change',async e=>{let t=e.target;if(t.dataset.upload!==undefined){let i=Number(t.dataset.upload),k=t.dataset.platform,files=[...t.files];if(files.length)await processUpload(i,k,files);t.value=''}});
daysEl.addEventListener('input',e=>{let t=e.target;if(t.dataset.i!==undefined){let i=Number(t.dataset.i),r=ensure(i);if(t.dataset.platform)r[t.dataset.platform][t.dataset.field]=t.value;else r[t.dataset.field]=t.value;data[i]=r}});
document.addEventListener('input',e=>{let t=e.target;if(t&&t.dataset&&t.dataset.set){data.settings=data.settings||{};if(t.dataset.num){const digits=t.value.replace(/\D/g,'').slice(0,2);if(t.value!==digits)t.value=digits;data.settings[t.dataset.set]=digits;safeSave();refreshPortada()}else{data.settings[t.dataset.set]=t.value;safeSave();refreshPortada()}if(window.TonyFB&&window.TonyFB.authed){clearTimeout(window.__fbDesignSync);window.__fbDesignSync=setTimeout(()=>window.TonyFB.push('Diseño sincronizado ✓',{configOnly:true}).catch(()=>fbSetStatus('Diseño guardado en este dispositivo; la nube no respondió. Revisá la conexión.','err')),1800)}return}if(t&&t.dataset&&t.dataset.meta){data.meta=data.meta||{};data.meta[t.dataset.meta]=t.value;safeSave();updateSummary();if(window.TonyFB&&window.TonyFB.authed){clearTimeout(window.__fbMetaSync);window.__fbMetaSync=setTimeout(()=>window.TonyFB.push('Datos del canal sincronizados ✓',{configOnly:true}).catch(()=>fbSetStatus('Datos guardados en este dispositivo; la nube no respondió. Revisá la conexión.','err')),1800)}}});
daysEl.addEventListener('click',async e=>{let sw=e.target.closest('[data-switch]');if(sw){let i=Number(sw.dataset.day),r=ensure(i);r.active=sw.dataset.switch;data[i]=r;await safeSave();render();let card=document.querySelector('[data-day-card="'+i+'"]');if(card&&card.tagName==='DETAILS')card.open=true;return}let rm=e.target.closest('[data-remove-photo]');if(rm){let i=Number(rm.dataset.removePhoto),k=rm.dataset.platform,j=Number(rm.dataset.index),r=ensure(i);if(confirm('¿Eliminar esta captura?')){r[k].images.splice(j,1);data[i]=r;await safeSave();render();let c=document.querySelector('[data-day-card="'+i+'"]');if(c&&c.tagName==='DETAILS')c.open=true;toast('Captura eliminada ✓')}return}let save=e.target.closest('[data-save]');if(save){let i=Number(save.dataset.save);await safeSave();render();const card=document.querySelector('[data-day-card="'+i+'"]');if(card&&card.tagName==='DETAILS')card.open=false;const svEl=document.getElementById('saved'+i);if(svEl)svEl.textContent='Guardado ✓';updateSummary();toast('Jornada guardada ✓');if(window.TonyFB&&window.TonyFB.authed)window.TonyFB.push('Jornada guardada y sincronizada ✓',{day:i}).catch(err=>{fbSetStatus('Jornada guardada en este dispositivo; la nube no respondió: '+(err&&err.message?err.message:'sin detalle'),'err');toast('Se guardó en el dispositivo; la sincronización quedó pendiente.')})}});
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x===b));['registro','resumen','admin'].forEach(id=>document.getElementById('tab-'+id).classList.toggle('hidden',id!==b.dataset.tab));window.scrollTo({top:0,behavior:'smooth'})}));
document.getElementById('export').onclick=async()=>{await safeSave();let blob=new Blob([JSON.stringify({app:'TONYSTUDIO',period:'Reto de 30 días',data},null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='tonystudio-respaldo.json';a.click();URL.revokeObjectURL(a.href);toast('Respaldo exportado ✓')};
document.getElementById('importBtn').onclick=()=>document.getElementById('importFile').click();
document.getElementById('importFile').onchange=async e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;try{const obj=JSON.parse(await f.text());const incoming=obj&&typeof obj==='object'&&obj.data?obj.data:obj;if(!incoming||typeof incoming!=='object'||Array.isArray(incoming))throw new Error('archivo de respaldo inválido');const looksBackup=incoming.settings||incoming.meta||Object.keys(incoming).some(k=>/^\d+$/.test(k));if(!looksBackup)throw new Error('El archivo no parece un respaldo de TONYSTUDIO.');if(!confirm('Importar este respaldo reemplaza los datos actuales de este dispositivo. ¿Continuar?'))return;data=incoming;for(let i=0;i<30;i++)ensure(i);await safeSave();render();applySettings();toast('Respaldo importado ✓')}catch(err){toast('No se pudo importar: '+(err&&err.message?err.message:'archivo inválido'))}};
function fbRun(operation){if(!window.TonyFB||!window.TonyFB.ready){fbSetStatus('Cargando conexión con la nube… Esperá un segundo y probá de nuevo.','err');return}const btns=['fbLogin','fbRegister','fbSync','fbLogout','gateLogin','gateRegister'].map(id=>document.getElementById(id)).filter(b=>b&&!b.disabled);btns.forEach(b=>{b.dataset.busy='1';b.disabled=true});let p;if(operation==='login')p=window.TonyFB.login('login');else if(operation==='register')p=window.TonyFB.login('register');else if(operation==='sync')p=window.TonyFB.push('Números sincronizados ✓');else if(operation==='logout')p=window.TonyFB.logout();else p=Promise.resolve();Promise.resolve(p).catch(err=>{fbSetStatus(err&&err.message?err.message:'No se pudo completar la operación.','err');toast(err&&err.message?err.message:'No se pudo completar la operación.')}).finally(()=>btns.forEach(b=>{delete b.dataset.busy;b.disabled=false}))}
document.getElementById('fbLogin').onclick=()=>fbRun('login');
document.getElementById('fbRegister').onclick=()=>fbRun('register');
document.getElementById('fbSync').onclick=()=>fbRun('sync');
document.getElementById('fbLogout').onclick=()=>fbRun('logout');
document.getElementById('gateRecovery').addEventListener('toggle',e=>{if(!e.target.open)return;const ge=document.getElementById('gateEmail'),re=document.getElementById('gateRecEmail');if(re&&!re.value.trim()&&ge&&ge.value.trim())re.value=ge.value.trim()});
document.getElementById('gateRecover').onclick=async()=>{const emailEl=document.getElementById('gateRecEmail'),st=document.getElementById('gateRecStatus');if(!emailEl.value.trim()){const ge=document.getElementById('gateEmail');if(ge&&ge.value.trim())emailEl.value=ge.value.trim()}if(!window.TonyFB||!window.TonyFB.ready){st.textContent='La nube todavía se está cargando. Esperá un segundo y reintentá.';st.className='gate-status err';return}if(!emailEl.value.trim()){st.textContent='Ingresá el correo de tu cuenta.';st.className='gate-status err';return}try{await window.TonyFB.sendReset(emailEl.value.trim());st.textContent='Si el correo corresponde a una cuenta, recibirás un enlace para cambiar la contraseña. Revisá también spam.';st.className='gate-status ok'}catch(err){st.textContent=err&&err.message?err.message:'No se pudo enviar el enlace. Revisá el correo e intentá nuevamente.';st.className='gate-status err'}};
document.getElementById('gateLogin').onclick=()=>fbRun('login');
document.getElementById('gateRegister').onclick=()=>fbRun('register'); document.getElementById('resumeEnter').onclick=()=>{enterApp();window.TonyStore.toast('Bienvenido ✓')};
document.getElementById('share').onclick=async()=>{await safeSave();let sy=0,st=0,likes=0,followers=0,shares=0,saves=0,ry=[],rt=[];for(let i=0;i<30;i++){let r=ensure(i);sy+=Number(r.yt.views)||0;st+=Number(r.tt.views)||0;likes+=(Number(r.yt.likes)||0)+(Number(r.tt.likes)||0);followers+=(Number(r.yt.followers)||0)+(Number(r.tt.followers)||0);shares+=(Number(r.yt.shares)||0)+(Number(r.tt.shares)||0);saves+=(Number(r.yt.saves)||0)+(Number(r.tt.saves)||0);if(r.yt.retention!==''&&r.yt.retention!==undefined&&Number.isFinite(Number(r.yt.retention)))ry.push(Number(r.yt.retention));if(r.tt.retention!==''&&r.tt.retention!==undefined&&Number.isFinite(Number(r.tt.retention)))rt.push(Number(r.tt.retention))}let avg=a=>a.length?(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1)+'%':'—';let lines=['TONYSTUDIO · RESULTADOS DE 30 DÍAS'];for(let i=0;i<30;i++){let r=ensure(i);if(r.yt.views!==''||r.tt.views!==''||r.yt.images.length||r.tt.images.length)lines.push(`Día ${i+1}: YouTube ${fmt(r.yt.views)} vistas · TikTok ${fmt(r.tt.views)} vistas`)}lines.push('');lines.push(`Total: YouTube ${fmt(sy)} vistas · TikTok ${fmt(st)} vistas`);lines.push(`Me gusta: ${fmt(likes)} · Seguidores nuevos: ${fmt(followers)}`);lines.push(`Compartidos: ${fmt(shares)} · Guardados: ${fmt(saves)}`);lines.push(`Retención promedio: YouTube ${avg(ry)} · TikTok ${avg(rt)}`);let txt=lines.join('\n');if(navigator.share)navigator.share({title:'TONYSTUDIO resultados',text:txt}).catch(()=>{});else if(navigator.clipboard){navigator.clipboard.writeText(txt);toast('Resumen copiado ✓')}};
document.getElementById('adminHeroImage').onchange=async e=>{const f=e.target.files&&e.target.files[0];if(!f)return;try{data.settings=data.settings||{};data.settings.heroImage=await storeImageData(f);await safeSave();applySettings();toast('Imagen de portada actualizada ✓')}catch(err){toast('No se pudo guardar la imagen: '+(err&&err.message?err.message:''))}e.target.value=''};
function fmtTime(v){const m=String(v).match(/\d+/);const n=m?parseInt(m[0],10):NaN;if(!(n>=1&&n<=24))return '';return String(n).padStart(2,'0')+':00'}
function fmtCount(v){const m=String(v).match(/\d+/);const n=m?parseInt(m[0],10):NaN;if(!(n>=1&&n<=5))return '';return n===1?'1 video diario':n+' videos diarios'}
document.querySelectorAll('[data-set]').forEach(inp=>{if(inp.dataset.num)return;inp.addEventListener('blur',()=>{data.settings=data.settings||{};data.settings[inp.dataset.set]=inp.value;safeSave();refreshPortada()})});
document.querySelectorAll('[data-num]').forEach(el=>{el.addEventListener('focus',()=>{const raw=String((data.settings&&data.settings[el.dataset.set])||'').match(/\d+/);el.value=raw?raw[0]:''});el.addEventListener('blur',()=>{el.value=el.dataset.num==='time'?fmtTime(el.value):fmtCount(el.value);data.settings=data.settings||{};data.settings[el.dataset.set]=el.value;safeSave();refreshPortada()})});
document.getElementById('adminSaveDesign').onclick=async()=>{data.settings=data.settings||{};document.querySelectorAll('[data-set]').forEach(inp=>{let v=inp.value;if(inp.dataset.num==='time')v=fmtTime(v);else if(inp.dataset.num==='count')v=fmtCount(v);data.settings[inp.dataset.set]=v;inp.value=v});await safeSave();applySettings();updateReminderCard();if(window.TonyFB&&window.TonyFB.authed)await window.TonyFB.push('Diseño sincronizado ✓',{configOnly:true}).catch(()=>fbSetStatus('Diseño guardado en este dispositivo; la nube no respondió.','err'));toast('Diseño guardado ✓')};
document.getElementById('adminResetImage').onclick=()=>{data.settings=data.settings||{};data.settings.heroImage='';safeSave();applySettings();toast('Imagen de portada quitada ✓')};
// Recordatorios locales y calendario: no requieren servicios pagos de Firebase.
const REMINDER_PREF='tonystudio-reminders-v1';
function reminderPrefs(){try{return Object.assign({yt:true,tt:true,enabled:false},JSON.parse(localStorage.getItem(REMINDER_PREF)||'{}'))}catch(e){return {yt:true,tt:true,enabled:false}}}
function saveReminderPrefs(p){localStorage.setItem(REMINDER_PREF,JSON.stringify(p))}
function reminderTime(key){const raw=String((data.settings||{})[key]||'');const m=raw.match(/(?:^|\s)(\d{1,2}):(\d{2})/);if(m){const h=Number(m[1]),mi=Number(m[2]);if(h<24&&mi<60)return {h,mi}}const n=Number((raw.match(/\d+/)||[])[0]);if(Number.isInteger(n)&&n>=0&&n<24)return {h:n,mi:0};return null}
function reminderLabel(t){if(!t)return 'Sin horario configurado';const h=(t.h+23)%24,m=(t.mi+45)%60,hh=(t.h+Math.floor((t.mi-15)/60)+24)%24;return String(hh).padStart(2,'0')+':'+String(m).padStart(2,'0')+' · aviso 15 min antes'}
function updateReminderCard(){const p=reminderPrefs(),yt=reminderTime('heroYtTime'),tt=reminderTime('heroTtTime');const y=document.getElementById('reminderYtTime'),t=document.getElementById('reminderTtTime');if(y)y.textContent=p.yt?reminderLabel(yt):'Desactivado';if(t)t.textContent=p.tt?reminderLabel(tt):'Desactivado';const sy=document.getElementById('reminderYt'),st=document.getElementById('reminderTt');if(sy)sy.checked=p.yt;if(st)st.checked=p.tt;const status=document.getElementById('reminderStatus');if(status)status.textContent=p.enabled?'Avisos activados mientras TONYSTUDIO esté abierta. Para alarmas con la app cerrada, importá el calendario.':'Activá los avisos para recibir notificaciones mientras TONYSTUDIO esté abierta.'}
function activeReminderItems(){const p=reminderPrefs(),out=[];for(const [id,key,title] of [['yt','heroYtTime','YouTube'],['tt','heroTtTime','TikTok']]){const t=reminderTime(key);if(p[id]&&t)out.push({id,title,h:t.h,m:t.mi})}return out}
let reminderTicker=null;
function checkReminderClock(){const p=reminderPrefs();if(!p.enabled||!('Notification'in window)||Notification.permission!=='granted')return;const now=new Date();for(const item of activeReminderItems()){const target=new Date(now);target.setHours(item.h,item.m,0,0);target.setMinutes(target.getMinutes()-15);if(Math.abs(now.getTime()-target.getTime())<30000){const stamp=now.getFullYear()+'-'+now.getMonth()+'-'+now.getDate()+'-'+item.id+'-'+item.h+'-'+item.m;const sent=JSON.parse(localStorage.getItem('tonystudio-reminder-sent')||'{}');if(!sent[stamp]){new Notification('TONYSTUDIO · Registro pendiente',{body:'En 15 minutos publicás en '+item.title+'. No olvides cargar los datos de la jornada.',icon:'./tonyfulbo-192.png',tag:'tonystudio-'+item.id});sent[stamp]=true;localStorage.setItem('tonystudio-reminder-sent',JSON.stringify(sent))}}}}
function startReminderTicker(){if(reminderTicker)clearInterval(reminderTicker);reminderTicker=setInterval(checkReminderClock,20000);checkReminderClock()}
document.getElementById('reminderYt').addEventListener('change',e=>{const p=reminderPrefs();p.yt=e.target.checked;saveReminderPrefs(p);updateReminderCard()});
document.getElementById('reminderTt').addEventListener('change',e=>{const p=reminderPrefs();p.tt=e.target.checked;saveReminderPrefs(p);updateReminderCard()});
document.getElementById('enableReminders').onclick=async()=>{if(!('Notification'in window)){toast('Este navegador no admite notificaciones. Usá el calendario de Android.');return}try{const permission=await Notification.requestPermission();if(permission!=='granted'){toast('No se concedió permiso para notificaciones.');return}const p=reminderPrefs();p.enabled=true;saveReminderPrefs(p);updateReminderCard();startReminderTicker();toast('Avisos activados ✓')}catch(e){toast('No se pudieron activar las notificaciones.')}};
document.getElementById('testReminder').onclick=async()=>{if(!('Notification'in window)){toast('Este navegador no admite notificaciones.');return}let permission=Notification.permission;if(permission!=='granted')permission=await Notification.requestPermission();if(permission==='granted')new Notification('TONYSTUDIO · Prueba',{body:'Las notificaciones están funcionando en este dispositivo.',icon:'./tonyfulbo-192.png'});else toast('Permití las notificaciones desde los ajustes del navegador.')};
document.getElementById('downloadReminderCalendar').onclick=()=>{const items=activeReminderItems();if(!items.length){toast('Configurá al menos un horario en Portada de inicio.');return}const pad=n=>String(n).padStart(2,'0'),now=new Date(),date=now.getFullYear()+pad(now.getMonth()+1)+pad(now.getDate());const esc=s=>String(s).replace(/\\/g,'\\\\').replace(/,/g,'\\,').replace(/;/g,'\\;').replace(/\n/g,'\\n');let lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//TONYSTUDIO//Recordatorios//ES','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:TONYSTUDIO - Recordatorios','X-WR-TIMEZONE:America/Argentina/Buenos_Aires'];for(const item of items){const start=pad(item.h)+pad(item.m);const mins=item.h*60+item.m-15;const ah=Math.floor((mins+1440)%1440/60),am=(mins+1440)%60;lines.push('BEGIN:VEVENT','UID:tonystudio-'+item.id+'@tonystudio.local','DTSTAMP:'+date+'T000000Z','SUMMARY:'+esc('TONYSTUDIO: cargar registro de '+item.title),'DESCRIPTION:'+esc('Recordatorio diario para cargar los datos de la jornada de '+item.title+'. Se programa 15 minutos antes del horario de publicación configurado.'),'DTSTART:'+date+'T'+pad(ah)+pad(am)+'00','DURATION:PT5M','RRULE:FREQ=DAILY','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+esc('Cargar datos de '+item.title),'TRIGGER:PT0M','END:VALARM','END:VEVENT')}lines.push('END:VCALENDAR');const blob=new Blob([lines.join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='TONYSTUDIO-recordatorios.ics';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);toast('Calendario de alarmas creado ✓')};
updateReminderCard();startReminderTicker();
document.getElementById('clear').onclick=async()=>{if(confirm('¿Seguro que querés borrar todos los datos y capturas de este dispositivo? Esta acción no se puede deshacer. Los números ya subidos a la nube de la cuenta activa se conservan allí hasta borrarlos manualmente en Firestore.')){try{await wipeLocalData()}catch(e){}currentAccountUid=null;data={};for(let i=0;i<30;i++)ensure(i);await safeSave();render();applySettings();toast('Datos borrados de este dispositivo ✓')}};
(async()=>{try{data=await getAll();for(let i=0;i<30;i++)ensure(i);render();applySettings();updateReminderCard()}catch(e){daysEl.innerHTML='<p class="empty">No se pudo abrir el almacenamiento local. Probá recargar la aplicación.</p>'}})();
if('serviceWorker'in navigator&&/^https?:$/.test(location.protocol))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));


import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, sendPasswordResetEmail } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { getFirestore, doc, getDoc, getDocs, collection, writeBatch, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";


const firebaseConfig = {
  apiKey: "AIzaSyBlxM7wK1pTZg8tky3_xazEGdhoQxtWvvE",
  authDomain: "tonyfulbo.firebaseapp.com",
  projectId: "tonyfulbo",
  storageBucket: "tonyfulbo.firebasestorage.app",
  messagingSenderId: "1026532020147",
  appId: "1:1026532020147:web:421d4887e5fbf4fec545c6"
};
let app = null, auth = null, db = null, ready = false;
const status = (msg, kind) => window.TonyStore && window.TonyStore.setStatus(msg, kind || '');
try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  ready = true;
} catch (err) {
  status('No se pudo iniciar la nube: ' + (err && err.message ? err.message : 'error desconocido'), 'err');
}
function friendlyError(err) {
  const code = (err && err.code) || '';
  const map = {
    'auth/invalid-email': 'El correo no tiene un formato válido.',
    'auth/email-already-in-use': 'Ese correo ya tiene cuenta. Tocá Ingresar.',
    'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres.',
    'auth/invalid-credential': 'Correo o contraseña incorrectos.',
    'auth/user-not-found': 'No existe esa cuenta. Creala con el botón Crear cuenta.',
    'auth/wrong-password': 'La contraseña es incorrecta.',
    'auth/too-many-requests': 'Hubo muchos intentos. Esperá unos minutos y volvé a probar.',
    'auth/network-request-failed': 'No hay conexión para iniciar sesión. Revisá el internet.',
    'permission-denied': 'Firestore rechazó el acceso. Verificá que la base esté creada y las reglas publicadas.',
    'unavailable': 'La nube no respondió. Probá nuevamente en unos segundos.'
  };
  return new Error(map[code] || (err && err.message ? err.message : 'No se pudo completar la operación.'));
}
async function readCredentials() {
  const c = window.TonyStore.creds();
  if (!c.email || !c.password) throw new Error('Completá el correo y la contraseña.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) throw new Error('El correo no tiene un formato válido.');
  if (c.password.length < 6) throw new Error('La contraseña debe tener al menos 6 caracteres.');
  return c;
}
async function fetchCloudPayload(user) {
  if (!user || !db) return { meta: {}, settings: {}, days: [] };
  const configRef = doc(db, `users/${user.uid}/datos/config`);
  const daysRef = collection(db, `users/${user.uid}/jornadas`);
  const [configSnap, daysSnap] = await Promise.all([getDoc(configRef), getDocs(daysRef)]);
  const payload = { meta: {}, settings: {}, days: [] };
  if (configSnap.exists()) {
    const cfg = configSnap.data();
    payload.meta = cfg.meta || {};
    payload.settings = cfg.settings || {};
  }
  daysSnap.forEach(snap => {
    const d = snap.data() || {};
    payload.days.push({ dayIndex: Number(snap.id), yt: d.yt || {}, tt: d.tt || {} });
  });
  return payload;
}
async function activateUser(user) {
  const payload = await fetchCloudPayload(user);
  window.TonyStore.activateAccount(user.uid, payload);
}
async function pushCloud(message, opts={}) {
  const user = auth.currentUser;
  if (!user) throw new Error('Ingresá con tu cuenta antes de sincronizar.');
  if (!db) throw new Error('La base de la nube no está disponible.');
  const batch = writeBatch(db);
  const cfg = window.TonyStore.cloudConfigPayload();
  batch.set(doc(db, `users/${user.uid}/datos/config`), { ...cfg, updatedAt: serverTimestamp() }, { merge: true });
  if (!opts.configOnly) {
    if (Number.isInteger(opts.day)) {
      const d = window.TonyStore.cloudDay(opts.day);
      batch.set(doc(db, `users/${user.uid}/jornadas/${opts.day}`), { dayIndex: opts.day, yt: d.yt, tt: d.tt, updatedAt: serverTimestamp() }, { merge: true });
    } else {
      for (let i = 0; i < 30; i++) {
        const d = window.TonyStore.cloudDay(i);
        batch.set(doc(db, `users/${user.uid}/jornadas/${i}`), { dayIndex: i, yt: d.yt, tt: d.tt, updatedAt: serverTimestamp() }, { merge: true });
      }
    }
  }
  await batch.commit();
  const when=new Date().toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit'});
  status('Conectado · sincronizado con la nube '+when+' ✓', 'ok');
  if (message) window.TonyStore.toast(message);
}
async function sendReset(email){if(!ready||!auth)throw new Error('La nube todavía no está lista. Recargá la página y probá de nuevo.');if(!email||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new Error('Ingresá un correo válido.');await sendPasswordResetEmail(auth,email.trim());}
async function login(mode) {
  if (!ready || !auth) throw new Error('La nube todavía no está lista. Recargá la página y esperá un segundo.');
  const c = await readCredentials();
  status(mode === 'register' ? 'Creando cuenta…' : 'Ingresando…', '');
  try {
    if (mode === 'register') {
      await createUserWithEmailAndPassword(auth, c.email, c.password);
    } else {
      await signInWithEmailAndPassword(auth, c.email, c.password);
    }
    try {
      await activateUser(auth.currentUser);
      window.TonyStore.toast(mode === 'register' ? 'Cuenta creada ✓' : 'Sesión iniciada ✓');
      if (window.TonyStore.enterApp) window.TonyStore.enterApp();
    } catch (pullErr) {
      status((mode === 'register' ? 'La cuenta se creó, pero no se pudieron cargar los datos: ' : 'Sesión iniciada, pero la bajada de números falló: ') + friendlyError(pullErr).message, 'err');
      if (mode === 'register' && window.TonyStore.enterApp) window.TonyStore.enterApp();
    }
  } catch (err) {
    throw friendlyError(err);
  }
}
async function logout() {
  if (!auth || !auth.currentUser) return;
  await window.TonyStore.beforeLogout();
  await signOut(auth);
  if (window.TonyStore.setAccountUI) window.TonyStore.setAccountUI(false, '');
  status('Sesión cerrada. La próxima cuenta ingresada verá sus propios datos.', '');
  window.TonyStore.toast('Sesión cerrada ✓');
}
if (auth) {
  onAuthStateChanged(auth, user => {
    if (window.TonyStore.setAccountUI) window.TonyStore.setAccountUI(Boolean(user), user && user.email);
    if (user) {
      if (window.TonyStore.enterApp) window.TonyStore.enterApp();
      activateUser(user).catch(err => status('Sesión iniciada, pero no se pudieron bajar los números: ' + friendlyError(err).message, 'err'));
    } else {
      window.TonyStore.setGate(true, '', 'login');
    }
  });
} else {
  window.TonyStore.setGate(true, '', 'login');
}
window.TonyFB = {
  get ready() { return ready; },
  get authed() { return Boolean(auth && auth.currentUser); },
  login,
  logout,
  push: pushCloud,
  sendReset
};

const APP_VERSION='v1.4.0';document.getElementById('appVersionGate').textContent='TONYSTUDIO '+APP_VERSION;document.getElementById('appVersionFooter').textContent='TONYSTUDIO '+APP_VERSION;