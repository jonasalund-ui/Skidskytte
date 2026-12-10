
(()=> {
const $=id=>document.getElementById(id), KEY='biathlon_training_diary_v1';
let mode='prone',shots=[],series=[],hist=[],seasons=[],activeSeasonId=null,no=1,selectedTab='shoot',zeroShots=[],zeroing=[];
const today=()=>new Date().toLocaleDateString('sv-SE');
const defaultSeasonName=()=>{let y=new Date().getFullYear();return `${y}/${y+1}`};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
function ensureSeason(){if(!seasons.length){let s={id:uid(),name:defaultSeasonName(),active:true,created:today()};seasons.push(s);activeSeasonId=s.id}if(!activeSeasonId||!seasons.some(s=>s.id===activeSeasonId&&s.active)){let s=seasons.find(x=>x.active)||seasons[seasons.length-1];activeSeasonId=s.id}}
function load(){try{let d=JSON.parse(localStorage.getItem(KEY)||'{}');if(Array.isArray(d)){hist=d;seasons=[];activeSeasonId=null}else{hist=d.history||[];seasons=d.seasons||[];activeSeasonId=d.activeSeasonId||null}}catch(e){hist=[];seasons=[];activeSeasonId=null}ensureSeason()}
function payload(){return {history:hist,seasons,activeSeasonId}}
function save(){localStorage.setItem(KEY,JSON.stringify(payload()));if(window.skidskytteCloudSave)window.skidskytteCloudSave(payload())}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
const shotsOf=a=>a.flatMap(s=>s.shots||[]);
function stats(a){let q=shotsOf(a),h=q.filter(x=>x.hit).length;return {h,m:q.length-h,n:q.length,p:q.length?Math.round(h/q.length*100):null}}
const subset=(a,m)=>a.filter(s=>s.mode===m);
function currentSeason(){return seasons.find(s=>s.id===activeSeasonId)}
function sessionsFor(id){return hist.filter(t=>t.seasonId===id)}
function seasonSeries(id){return sessionsFor(id).flatMap(t=>t.series||[])}
function isHit(x,y){return Math.hypot(x-170,y-170)<=(mode==='prone'?60:150)}
function picture(data){let z='<svg viewBox="0 0 340 340" style="width:100%;background:white"><circle cx="170" cy="170" r="150" fill="#252525"/><circle cx="170" cy="170" r="60" fill="none" stroke="white" stroke-width="2"/>';data.forEach((s,i)=>z+=`<circle cx="${s.x}" cy="${s.y}" r="8" fill="${s.hit?'#16a34a':'#dc2626'}" stroke="white"/><text x="${s.x}" y="${s.y+3}" text-anchor="middle" fill="white" font-size="10">${i+1}</text>`);return z+'</svg>'}
function renderShoot(){$('marks').innerHTML=shots.map((s,i)=>`<circle cx="${s.x}" cy="${s.y}" r="9" fill="${s.hit?'#16a34a':'#dc2626'}" stroke="white"/><text x="${s.x}" y="${s.y+3}" text-anchor="middle" fill="white" font-size="10">${i+1}</text>`).join('');let t=stats([{shots}]);$('h').textContent=t.h;$('m').textContent=t.m;$('p').textContent=t.p===null?'–':t.p+'%';$('count').textContent=shots.length+'/5 skott';$('sn').textContent=no;$('shots').innerHTML=shots.map((s,i)=>`<small>${i+1}: ${s.hit?'Träff':'Bom'}　</small>`).join('');$('finish').disabled=!(shots.length||series.length)}
function shotNumberStats(a){return [1,2,3,4,5].map(n=>{let q=a.flatMap(s=>(s.shots||[]).filter((x,i)=>i===n-1));let h=q.filter(x=>x.hit).length;return {n,h,m:q.length-h,total:q.length,p:q.length?Math.round(h/q.length*100):null}})}
function chart(a){return shotNumberStats(a).map(x=>`<div class="barrow"><b>Skott ${x.n}</b><div class="bar"><i style="width:${x.p||0}%"></i></div><b>${x.p===null?'–':x.p+'%'}</b></div>`).join('')}
function shotTable(a){return `<table style="width:100%;border-collapse:collapse;font-size:13px"><tr><th>Skott</th><th>Träff</th><th>Bom</th><th>Totalt</th><th>Träff %</th></tr>${shotNumberStats(a).map(x=>`<tr><td>${x.n}</td><td>${x.h}</td><td>${x.m}</td><td>${x.total}</td><td>${x.p===null?'–':x.p+'%'}</td></tr>`).join('')}</table>`}
function summaryHtml(a,passes){let t=stats(a);return `<div class="kpis"><div class="kpi"><b>${t.p===null?'–':t.p+'%'}</b>Träffprocent totalt</div><div class="kpi"><b>${passes}</b>Träningspass</div><div class="kpi"><b>${t.h}</b>Träff</div><div class="kpi"><b>${t.m}</b>Bom</div></div><p><b>${t.n}</b> registrerade skott totalt</p>`}
function stanceSummaryHtml(a){return ['prone','standing'].map(m=>{let t=stats(subset(a,m)),label=m==='prone'?'Liggande':'Stående';return `<div class="stance-stat"><b>${label}</b><div class="kpis"><div class="kpi"><b>${t.p===null?'–':t.p+'%'}</b>Träffprocent</div><div class="kpi"><b>${t.h}</b>Träff</div><div class="kpi"><b>${t.m}</b>Bom</div><div class="kpi"><b>${t.n}</b>Skott</div></div></div>`}).join('')}
function renderHistory(container,passes){
 const ordered=passes.slice().reverse();
 container.innerHTML=ordered.map((t,i)=>{
  const id=`history-detail-${i}`;
  const series=(t.series||[]).map((s,j)=>{
   const shots=s.shots||[];
   const positioned=shots.filter(q=>Number.isFinite(Number(q.x))&&Number.isFinite(Number(q.y)));
   const target=positioned.length?`<div class="history-target"><svg viewBox="0 0 340 340" role="img" aria-label="Skottplacering i serie ${j+1}"><circle cx="170" cy="170" r="150" fill="#252525"/><circle cx="170" cy="170" r="105" fill="none" stroke="#fff" stroke-width="1.5"/><circle cx="170" cy="170" r="60" fill="none" stroke="#fff" stroke-width="2"/>${positioned.map((q)=>{const n=shots.indexOf(q)+1;return `<circle cx="${q.x}" cy="${q.y}" r="12" fill="${q.hit?'#16a34a':'#dc2626'}" stroke="#fff" stroke-width="2"/><text x="${q.x}" y="${Number(q.y)+4}" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">${n}</text>`}).join('')}</svg></div>`:'<div class="history-target-empty">Ingen sparad skottplacering för den här serien.</div>';
   return `<div class="series-detail"><div class="series-heading"><b>Serie ${j+1} – ${s.mode==='prone'?'Liggande':'Stående'}</b><small>${shots.filter(x=>x.hit).length} träff · ${shots.filter(x=>!x.hit).length} bom · ${shots.length}/5 skott</small></div><div class="history-target-wrap">${target}<div class="history-target-legend"><div><span class="hit-key"></span>Träff</div><div><span class="miss-key"></span>Bom</div><small>Siffran visar skottets nummer.</small></div></div></div>`;
  }).join('');
  return `<div class="card history-card"><button type="button" class="history-toggle" data-detail="${id}" aria-expanded="false"><span class="history-title"><b>${esc(t.name)}</b><small>${esc(t.date)} · ${stats(t.series||[]).p??'–'}% · ${(t.series||[]).length} serier · ${stats(t.series||[]).n} skott</small><em>Visa serier när man trycker</em></span><span class="history-arrow">⌄</span></button><div class="history-content hidden" id="${id}">${series||'<small>Inga serier i passet.</small>'}</div><button type="button" class="history-delete" data-delete-session="${esc(t.id)}">Radera träningen</button></div>`;
 }).join('')||'<small>Inga sparade pass ännu.</small>';
 container.querySelectorAll('.history-toggle').forEach(btn=>btn.addEventListener('click',()=>{
  const panel=$(btn.dataset.detail),willOpen=panel.classList.contains('hidden');
  container.querySelectorAll('.history-content').forEach(el=>el.classList.add('hidden'));
  container.querySelectorAll('.history-toggle').forEach(el=>{el.setAttribute('aria-expanded','false');el.querySelector('.history-arrow').textContent='⌄'});
  if(willOpen){panel.classList.remove('hidden');btn.setAttribute('aria-expanded','true');btn.querySelector('.history-arrow').textContent='⌃'}
 }));
}

function deleteTrainingSession(sessionId){
 const session=hist.find(t=>String(t.id)===String(sessionId));
 if(!session)return;
 if(!confirm(`Du håller på att radera träningen "${session.name}" från ${session.date}. Alla serier och skottplaceringar i just detta pass tas bort. Övriga träningar och säsongen påverkas inte.`))return;
 const typed=prompt(`Skriv träningens namn exakt för att bekräfta raderingen:
${session.name}`);
 if(typed!==session.name){if(typed!==null)alert('Namnet stämde inte. Ingenting har raderats.');return;}
 hist=hist.filter(t=>String(t.id)!==String(sessionId));
 save();renderAll();
}

let selectedHeatShot={season:0,total:0};
function heatShots(passes,stance,shotNo){
 return passes.flatMap(t=>(t.series||[]).filter(q=>q.mode===stance).flatMap(q=>(q.shots||[]).filter((v,i)=>shotNo===0||i===shotNo-1)));
}
function drawShotMap(data){
 let z='<svg viewBox="0 0 340 340" role="img" aria-label="Skottplacering på måltavla"><circle cx="170" cy="170" r="150" fill="#252525"/><circle cx="170" cy="170" r="105" fill="none" stroke="#fff" stroke-width="1.5"/><circle cx="170" cy="170" r="60" fill="none" stroke="#fff" stroke-width="2"/>';
 data.forEach((q,i)=>{z+=`<circle cx="${q.x}" cy="${q.y}" r="7" fill="${q.hit?'#16a34a':'#dc2626'}" stroke="#fff" stroke-width="1.5"/>`});
 return z+'</svg>';
}
function zoneStats(data){
 const bins=[0,0,0,0],labels=['Centrum','Mellanring','Ytterring','Utanför'];
 data.forEach(q=>{let r=Math.hypot(q.x-170,q.y-170);bins[r<=60?0:r<=105?1:r<=150?2:3]++});
 let n=data.length;
 return `<div class="zone-stats">${labels.map((v,i)=>`${v}: <b>${n?Math.round(bins[i]/n*100):0}%</b> (${bins[i]})`).join('<br>')}</div>`;
}
function renderHeatCard(prefix,passes){
 const n=selectedHeatShot[prefix];
 const filter=$(prefix+'Filter');
 filter.innerHTML=[['Alla',0],['1',1],['2',2],['3',3],['4',4],['5',5]].map(([label,v])=>`<button type="button" data-heat="${v}" class="${n===v?'active':''}">${label==='Alla'?'Alla':'Skott '+label}</button>`).join('');
 filter.querySelectorAll('button').forEach(b=>b.onclick=()=>{selectedHeatShot[prefix]=+b.dataset.heat;renderHeatCard(prefix,passes)});
 [['prone','ProneMap','ProneZones'],['standing','StandingMap','StandingZones']].forEach(([stance,mapId,zoneId])=>{
  const data=heatShots(passes,stance,n);
  $(prefix+mapId).innerHTML=drawShotMap(data);
  $(prefix+zoneId).innerHTML=zoneStats(data);
 });
}
function renderSeason(){ensureSeason();let ss=currentSeason(),passes=sessionsFor(ss.id),a=passes.flatMap(t=>t.series||[]);$('seasonTitle').textContent=ss.name;$('seasonStatus').textContent=ss.active?'Säsongen är aktiv. Nya pass sparas här.':'Säsongen är avslutad.';$('renameSeason').disabled=!ss.active;$('endSeason').disabled=!ss.active;$('newSeason').disabled=seasons.some(s=>s.active);$('seasonStats').innerHTML=summaryHtml(a,passes.length);$('seasonShotChart').innerHTML=chart(a);$('seasonShotTable').innerHTML=shotTable(a);$('seasonStances').innerHTML=stanceSummaryHtml(a);renderHeatCard('season',passes);renderHistory($('seasonHistory'),passes);$('seasonArchive').innerHTML=seasons.filter(s=>s.id!==ss.id).slice().reverse().map(s=>{let q=sessionsFor(s.id),z=q.flatMap(t=>t.series||[]);return `<div class="card season-archive-row"><div><b>${esc(s.name)}</b> · ${s.active?'Aktiv':'Avslutad'}<br>${stats(z).p??'–'}% träff · ${q.length} pass</div>${s.active?'':`<button class="season-delete" data-delete-season="${esc(s.id)}">Radera säsong</button>`}</div>`}).join('')||'<small>Inga tidigare säsonger ännu.</small>'}
function renderTotal(){let a=hist.flatMap(t=>t.series||[]);$('totalStats').innerHTML=summaryHtml(a,hist.length);$('totalShotChart').innerHTML=chart(a);$('totalShotTable').innerHTML=shotTable(a);$('totalStances').innerHTML=stanceSummaryHtml(a);renderHeatCard('total',hist);$('seasonCompare').innerHTML=seasons.map(s=>{let q=sessionsFor(s.id),z=q.flatMap(t=>t.series||[]);return `<div class="barrow"><b>${esc(s.name)}</b><div class="bar"><i style="width:${stats(z).p||0}%"></i></div><b>${stats(z).p===null?'–':stats(z).p+'%'}</b></div>`}).join('')||'<small>Inga säsonger ännu.</small>'}
function paperTargetBase(){
 const rings=Array.from({length:11},(_,i)=>150-i*12.5);
 let svg='<rect width="340" height="340" fill="#fff"/><circle cx="170" cy="170" r="150" fill="#fff" stroke="#111" stroke-width="1.2"/><circle cx="170" cy="170" r="50" fill="#252525"/>';
 svg+=rings.map(r=>`<circle cx="170" cy="170" r="${r}" fill="none" stroke="#111" stroke-width="1.05"/>`).join('');
 svg+='<circle cx="170" cy="170" r="12.5" fill="#fff" stroke="#111" stroke-width="1"/>';
 rings.forEach((r,i)=>{const n=i+1,mid=r-6.25,fill=n>=10?'#fff':'#111';
  svg+=`<g fill="${fill}" font-family="Arial,sans-serif" font-size="9.5" text-anchor="middle" dominant-baseline="middle"><text x="170" y="${170-mid}">${n}</text><text x="170" y="${170+mid}">${n}</text><text x="${170-mid}" y="170">${n}</text><text x="${170+mid}" y="170">${n}</text></g>`;
 });
 return svg;
}
function paperTargetSvg(shots){return paperTargetBase()+(shots||[]).map((q,j)=>`<circle cx="${q.x}" cy="${q.y}" r="7" fill="#dc2626" stroke="#fff" stroke-width="1.5"/><text x="${q.x}" y="${Number(q.y)+3}" text-anchor="middle" fill="#fff" font-size="8" font-weight="700">${j+1}</text>`).join('')}
function renderZeroing(){
 $('zeroBase').innerHTML=paperTargetBase();
 $('zeroMarks').innerHTML=zeroShots.map((q,i)=>`<circle cx="${q.x}" cy="${q.y}" r="7" fill="#dc2626" stroke="white" stroke-width="1.5"/><text x="${q.x}" y="${q.y+3}" text-anchor="middle" fill="white" font-size="8" font-weight="700">${i+1}</text>`).join('');
 $('zeroCount').textContent=`${zeroShots.length} skott markerade`; $('zeroSave').disabled=!zeroShots.length;
 $('zeroHistory').innerHTML=zeroing.slice().reverse().map(z=>`<div class="card"><b>${esc(z.name)}</b><small> · ${esc(z.date)} · ${(z.shots||[]).length} skott</small>${z.note?`<p class="muted">${esc(z.note)}</p>`:''}<div class="history-target" style="width:min(100%,260px);margin:8px 0"><svg viewBox="0 0 340 340">${paperTargetSvg(z.shots)}</svg></div><button type="button" class="history-delete" data-delete-zero="${esc(z.id)}">Radera inskjutning</button></div>`).join('')||'<small>Inga inskjutningar sparade ännu.</small>';
}
$('zeroTarget').onclick=e=>{if(zeroShots.length>=30)return;let pt=$('zeroTarget').createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;let q=pt.matrixTransform($('zeroTarget').getScreenCTM().inverse());zeroShots.push({x:Math.round(q.x),y:Math.round(q.y)});renderZeroing()};
$('zeroUndo').onclick=()=>{zeroShots.pop();renderZeroing()};$('zeroClear').onclick=()=>{if(zeroShots.length&&!confirm('Rensa alla markeringar på tavlan?'))return;zeroShots=[];renderZeroing()};
$('zeroSave').onclick=()=>{if(!zeroShots.length)return;zeroing.push({id:uid(),name:$('zeroName').value.trim()||'Inskjutning',note:$('zeroNote').value.trim(),date:today(),shots:zeroShots.map(q=>({...q}))});zeroShots=[];$('zeroName').value='';$('zeroNote').value='';saveZeroing();renderZeroing();$('zeroMsg').textContent='Inskjutningen är sparad separat.'};
$('zeroHistory').addEventListener('click',e=>{let b=e.target.closest('[data-delete-zero]');if(!b)return;let z=zeroing.find(x=>x.id===b.dataset.deleteZero);if(!z)return;if(!confirm(`Radera inskjutningen "${z.name}"?`))return;zeroing=zeroing.filter(x=>x.id!==z.id);saveZeroing();renderZeroing()});
function saveZeroing(){if(window.skidskytteCloudSaveZeroing)window.skidskytteCloudSaveZeroing(zeroing)}
function renderAll(){renderShoot();renderZeroing();renderSeason();renderTotal()}
function tab(t){selectedTab=t;['shoot','zeroing','season','total'].forEach(x=>$(x).classList.toggle('hidden',x!==t));document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===t));if(t==='zeroing')renderZeroing();if(t==='season')renderSeason();if(t==='total')renderTotal()}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>tab(b.dataset.tab));
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;document.querySelectorAll('[data-mode]').forEach(x=>x.classList.toggle('active',x===b))});
$('target').onclick=e=>{if(shots.length===5)return;let p=$('target').createSVGPoint();p.x=e.clientX;p.y=e.clientY;let q=p.matrixTransform($('target').getScreenCTM().inverse());shots.push({x:Math.max(0,Math.min(340,q.x)),y:Math.max(0,Math.min(340,q.y)),hit:isHit(q.x,q.y)});renderShoot()};
$('undo').onclick=()=>{shots.pop();renderShoot()};$('clear').onclick=()=>{shots=[];renderShoot()};
$('next').onclick=()=>{if(shots.length){series.push({mode,shots:shots.map(x=>({...x}))});shots=[];no++;renderShoot()}};
$('finish').onclick=()=>{if(shots.length){series.push({mode,shots:shots.map(x=>({...x}))});shots=[]}if(!series.length)return;hist.push({id:uid(),name:$('name').value.trim()||'Namnlös träning',date:today(),seasonId:activeSeasonId,series:series.map(s=>({mode:s.mode,shots:s.shots.map(q=>({...q}))}))});save();series=[];no=1;$('name').value='';$('msg').textContent='Träningen är sparad';renderAll();tab('season')};
$('renameSeason').onclick=()=>{let s=currentSeason(),n=prompt('Nytt namn på säsongen:',s.name);if(n&&n.trim()){s.name=n.trim();save();renderSeason()}};
$('newSeason').onclick=()=>{if(seasons.some(s=>s.active))return;let suggestion=defaultSeasonName(),n=prompt('Namn på den nya säsongen:',suggestion);if(n===null)return;let s={id:uid(),name:n.trim()||suggestion,active:true,created:today()};seasons.push(s);activeSeasonId=s.id;save();renderSeason();renderTotal()};
$('endSeason').onclick=()=>{let s=currentSeason();if(!s.active)return;if(confirm(`Avsluta säsongen ${s.name}? Du kan fortfarande se resultaten i arkivet.`)){s.active=false;s.ended=today();save();renderSeason()}};
$('seasonArchive').addEventListener('click',e=>{const btn=e.target.closest('[data-delete-season]');if(!btn)return;const id=btn.dataset.deleteSeason,s=seasons.find(x=>x.id===id);if(!s||s.active)return;const count=sessionsFor(id).length;if(!confirm(`Radera säsongen ${s.name}?

Detta tar även bort alla ${count} träningspass och deras skottdata. Åtgärden går inte att ångra.`))return;const typed=prompt(`Skriv säsongens namn exakt för att bekräfta raderingen:
${s.name}`);if(typed!==s.name){if(typed!==null)alert('Namnet stämde inte. Ingenting har raderats.');return;}seasons=seasons.filter(x=>x.id!==id);hist=hist.filter(t=>t.seasonId!==id);save();renderAll();});
document.addEventListener('click',e=>{const btn=e.target.closest('[data-delete-session]');if(!btn)return;deleteTrainingSession(btn.dataset.deleteSession);});
function exportPdf(which){let season=which==='season'?currentSeason():null;let passes=which==='season'?sessionsFor(season.id):hist;let a=passes.flatMap(t=>t.series||[]),title=which==='season'?`Säsongsrapport ${season.name}`:'Totalresultat – alla säsonger';let w=window.open('','_blank');if(!w){alert('Tillåt popup-fönster för att skapa PDF.');return}w.document.write(`<!doctype html><html lang="sv"><meta charset="utf-8"><title>${esc(title)}</title><style>body{font:14px Arial;margin:28px;color:#17251e}h1{font-size:24px}table{width:100%;border-collapse:collapse}td,th{border:1px solid #ccc;padding:7px;text-align:left}.bar{height:10px;background:#e6ece7}.bar i{display:block;height:10px;background:#267247}.barrow{display:grid;grid-template-columns:70px 1fr 45px;gap:8px;margin:8px 0}.pass{page-break-inside:avoid;margin:14px 0;padding:10px;border:1px solid #ddd}small{color:#555}
.history-card{padding:7px 12px}
.history-toggle{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;padding:7px 2px;border:0;background:transparent;text-align:left}
.history-title{display:flex;flex-direction:column;gap:4px;min-width:0}
.history-title small{font-size:13px;color:#64736a}
.history-title em{font-size:12px;font-style:normal;color:#267247}
.history-arrow{font-size:24px;color:#64736a;flex:0 0 auto}
.history-content{padding-top:4px}
.series-detail{border-top:1px solid #e1e7e2;padding:12px 0}
.series-heading{display:flex;justify-content:space-between;gap:8px;align-items:baseline;flex-wrap:wrap}
.series-heading small{color:#64736a}
.series-dots{display:flex;justify-content:space-between;gap:8px;margin-top:12px}.history-target-wrap{display:flex;align-items:center;gap:14px;margin-top:10px}.history-target{width:min(100%,190px);flex:0 0 190px;background:#fff;border:1px solid #e1e7e2;border-radius:10px;padding:4px}.history-target svg{width:100%;height:auto}.history-target-legend{font-size:12px;line-height:1.7;color:#526157}.history-target-legend span{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:5px}.history-target-legend .hit-key{background:#16a34a}.history-target-legend .miss-key{background:#dc2626}.history-target-empty{font-size:12px;color:#64736a;max-width:180px}@media(max-width:420px){.history-target-wrap{gap:8px}.history-target{width: min(58vw,170px);flex-basis:min(58vw,170px)}}
.shot-marker{display:flex;flex:1;min-width:0;align-items:center;flex-direction:column;gap:5px}
.shot-dot{width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:white;font-size:17px;font-weight:700}
.shot-dot.hit{background:#21864b}
.shot-dot.miss{background:#c73535}
.shot-dot.empty{background:#252a27;color:#fff}
.shot-marker small{font-size:12px;color:#64736a}
@media(max-width:420px){.shot-dot{width:38px;height:38px;font-size:15px}.series-dots{gap:4px}}

.heat-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}
.heat-panel{min-width:0}.heat-panel svg{width:100%;max-width:100%;border:1px solid #e1e7e2;border-radius:8px;background:#fff}
.heat-panel b{font-size:14px}.shot-filter{display:flex;gap:5px;margin:9px 0}.shot-filter button{padding:7px 4px;min-width:0;font-size:12px}
.zone-stats{font-size:12px;line-height:1.55;margin-top:6px;color:#526157}
.zone-stats b{font-size:12px}
.zone-legend{margin-top:8px}
@media(max-width:390px){.heat-grid{gap:6px}.shot-filter button{font-size:11px}}
</style><h1>${esc(title)}</h1><p>Skapad ${today()}</p>${summaryHtml(a,passes.length)}<h2>Träffprocent per skott</h2>${chart(a)}${shotTable(a)}<h2>Träningshistorik</h2>${passes.map(t=>`<div class="pass"><b>${esc(t.name)}</b> · ${esc(t.date)}<br>${(t.series||[]).map((s,i)=>`Serie ${i+1} ${s.mode==='prone'?'Liggande':'Stående'}: ${(s.shots||[]).filter(q=>q.hit).length} träff, ${(s.shots||[]).filter(q=>!q.hit).length} bom`).join('<br>')}</div>`).join('')}<script>window.onload=()=>window.print()<\/script></html>`);w.document.close()}
$('exportSeason').onclick=()=>exportPdf('season');$('exportTotal').onclick=()=>exportPdf('total');
$('resetTotal').onclick=()=>{const count=hist.length;if(!count){alert('Det finns ingen träningshistorik att nollställa.');return;}if(!confirm(`Du håller på att nollställa totalen. Detta raderar alla ${count} träningspass och all skottdata på ditt konto.

Dina säsonger och ditt konto behålls, men säsongsstatistiken blir också tom. Åtgärden går inte att ångra.

Vill du fortsätta?`))return;const typed=prompt('Skriv NOLLSTÄLL exakt för att bekräfta:');if(typed!=='NOLLSTÄLL'){if(typed!==null)alert('Texten stämde inte. Ingenting har raderats.');return;}if(!confirm('Sista kontrollen: radera all träningshistorik för endast detta konto?'))return;hist=[];save();renderAll();tab('total');alert('Totalresultatet är nollställt. Dina säsonger finns kvar.');};
window.addEventListener('skidskytte-data-loaded',()=>{load();renderAll()});
window.addEventListener('skidskytte-zeroing-loaded',e=>{zeroing=e.detail||[];renderZeroing()});
load();renderAll();
})();


import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import { getAuth, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup, sendPasswordResetEmail, signOut } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, deleteDoc, collection, getDocs, writeBatch } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyD8jXuPDXQVyL87eSFIUu0ehAkxpDsvqlU",
  authDomain: "skidskytte-34520.firebaseapp.com",
  projectId: "skidskytte-34520",
  storageBucket: "skidskytte-34520.firebasestorage.app",
  messagingSenderId: "1038247061518",
  appId: "1:1038247061518:web:173e526e0edb6e596cf45f"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const $ = id => document.getElementById(id);
let activeUid = null;
let saveQueue = Promise.resolve();

function showError(message) { $("authError").textContent = message || ""; }
function friendlyError(error) {
  const map = {
    "auth/invalid-email":"Kontrollera e-postadressen.",
    "auth/missing-password":"Skriv in lösenordet.",
    "auth/weak-password":"Lösenordet behöver vara minst 6 tecken.",
    "auth/email-already-in-use":"Det finns redan ett konto med den e-postadressen.",
    "auth/invalid-credential":"E-postadress eller lösenord stämmer inte.",
    "auth/popup-closed-by-user":"Google-inloggningen avbröts.",
    "auth/unauthorized-domain":"Den här webbadressen är inte tillåten i Firebase Authentication ännu. Lägg till jonasalund-ui.github.io under Authorized domains."
  };
  return map[error.code] || ("Något gick fel: " + (error.message || error.code));
}
let knownSessionData = new Map();
let knownZeroingData = new Map();

async function commitInChunks(items, makeWrite) {
  for (let i = 0; i < items.length; i += 400) {
    const batch = writeBatch(db);
    items.slice(i, i + 400).forEach(item => makeWrite(batch, item));
    await batch.commit();
  }
}

async function loadUserData(user) {
  const mainRef = doc(db, "users", user.uid, "appData", "main");
  const snap = await getDoc(mainRef);
  let remote;

  if (snap.exists() && snap.data().schemaVersion >= 2) {
    const meta = snap.data();
    const sessionsSnap = await getDocs(collection(db, "users", user.uid, "appData", "main", "sessions"));
    const history = sessionsSnap.docs.map(d => ({ id: d.id, ...d.data() }));
    const zeroSnap = await getDocs(collection(db, "users", user.uid, "appData", "main", "zeroing"));
    const zeroing = zeroSnap.docs.map(d => ({ id: d.id, ...d.data() }));
    remote = { history, zeroing, seasons: meta.seasons || [], activeSeasonId: meta.activeSeasonId || null };
  } else {
    // Migrate the previous format (all history in one document) into one
    // Firestore document per training session.
    const legacy = snap.exists() ? snap.data() : {};
    const history = Array.isArray(legacy.history) ? legacy.history : [];
    await commitInChunks(history, (batch, session) => {
      const sessionId = String(session.id || (Date.now().toString(36) + Math.random().toString(36).slice(2, 8)));
      batch.set(doc(db, "users", user.uid, "appData", "main", "sessions", sessionId), { ...session, id: sessionId });
      session.id = sessionId;
    });
    remote = {
      history,
      zeroing: [],
      seasons: legacy.seasons || [],
      activeSeasonId: legacy.activeSeasonId || null
    };
    await setDoc(mainRef, {
      schemaVersion: 2,
      seasons: remote.seasons,
      activeSeasonId: remote.activeSeasonId,
      updatedAt: new Date().toISOString()
    });
  }

  knownSessionData = new Map(remote.history.map(s => [String(s.id), JSON.stringify(s)]));
  knownZeroingData = new Map((remote.zeroing || []).map(s => [String(s.id), JSON.stringify(s)]));
  localStorage.setItem("biathlon_training_diary_v1", JSON.stringify(remote));
  window.dispatchEvent(new CustomEvent("skidskytte-zeroing-loaded", { detail: remote.zeroing || [] }));
  window.dispatchEvent(new CustomEvent("skidskytte-data-loaded"));
}

window.skidskytteCloudSave = data => {
  if (!activeUid) return;
  const uidAtSave = activeUid;
  const payload = JSON.parse(JSON.stringify(data));
  saveQueue = saveQueue.then(async () => {
    if (uidAtSave !== activeUid) return;

    const mainRef = doc(db, "users", uidAtSave, "appData", "main");
    await setDoc(mainRef, {
      schemaVersion: 2,
      seasons: payload.seasons || [],
      activeSeasonId: payload.activeSeasonId || null,
      updatedAt: new Date().toISOString()
    });

    const currentIds = new Set((payload.history || []).map(session => String(session.id || "")).filter(Boolean));
    const removedIds = [...knownSessionData.keys()].filter(id => !currentIds.has(id));
    for (const id of removedIds) {
      await deleteDoc(doc(db, "users", uidAtSave, "appData", "main", "sessions", id));
      knownSessionData.delete(id);
    }

    const changed = (payload.history || []).filter(session => {
      const id = String(session.id || "");
      return id && knownSessionData.get(id) !== JSON.stringify(session);
    });

    await commitInChunks(changed, (batch, session) => {
      const id = String(session.id);
      batch.set(doc(db, "users", uidAtSave, "appData", "main", "sessions", id), session);
    });

    changed.forEach(session => knownSessionData.set(String(session.id), JSON.stringify(session)));
  }).catch(err => console.error("Kunde inte spara träningspass till molnet:", err));
};


window.skidskytteCloudSaveZeroing = data => {
  if (!activeUid) return;
  const uidAtSave = activeUid, payload = JSON.parse(JSON.stringify(data || []));
  saveQueue = saveQueue.then(async () => {
    if (uidAtSave !== activeUid) return;
    const currentIds = new Set(payload.map(x => String(x.id || '')).filter(Boolean));
    for (const id of [...knownZeroingData.keys()].filter(id => !currentIds.has(id))) {
      await deleteDoc(doc(db, "users", uidAtSave, "appData", "main", "zeroing", id));
      knownZeroingData.delete(id);
    }
    const changed = payload.filter(x => { const id=String(x.id||''); return id && knownZeroingData.get(id)!==JSON.stringify(x); });
    await commitInChunks(changed, (batch, item) => batch.set(doc(db, "users", uidAtSave, "appData", "main", "zeroing", String(item.id)), item));
    changed.forEach(x => knownZeroingData.set(String(x.id), JSON.stringify(x)));
  }).catch(err => console.error("Kunde inte spara inskjutning till molnet:", err));
};

$("loginEmail").addEventListener("click", async () => {
  showError("");
  try { await signInWithEmailAndPassword(auth, $("authEmail").value.trim(), $("authPassword").value); }
  catch(e) { showError(friendlyError(e)); }
});
$("registerEmail").addEventListener("click", async () => {
  showError("");
  try { await createUserWithEmailAndPassword(auth, $("authEmail").value.trim(), $("authPassword").value); }
  catch(e) { showError(friendlyError(e)); }
});
$("loginGoogle").addEventListener("click", async () => {
  showError("");
  try { await signInWithPopup(auth, new GoogleAuthProvider()); }
  catch(e) { showError(friendlyError(e)); }
});
$("resetPassword").addEventListener("click", async () => {
  showError("");
  const email = $("authEmail").value.trim();
  if (!email) { showError("Skriv din e-postadress först."); return; }
  try { await sendPasswordResetEmail(auth, email); showError("Vi har skickat en länk för att återställa lösenordet."); }
  catch(e) { showError(friendlyError(e)); }
});
$("logoutBtn").addEventListener("click", () => signOut(auth));

onAuthStateChanged(auth, async user => {
  if (!user) {
    activeUid = null;
    knownSessionData = new Map();
    knownZeroingData = new Map();
    document.querySelectorAll(".auth-wrap").forEach(el => el.classList.remove("hidden"));
    $("appShell").classList.add("hidden");
    window.scrollTo({ top: 0, behavior: "instant" });
    return;
  }
  try {
    await loadUserData(user);
    activeUid = user.uid;
    $("accountLabel").textContent = user.displayName || user.email || "Inloggad skytt";
    document.querySelectorAll(".auth-wrap").forEach(el => el.classList.add("hidden"));
    $("appShell").classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "instant" });
  } catch(e) {
    activeUid = null;
    showError("Kunde inte hämta din statistik. Kontrollera Firestore-reglerna. " + e.message);
    await signOut(auth);
  }
});

if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});