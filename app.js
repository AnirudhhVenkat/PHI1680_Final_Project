// Lightweight client-side app for the project folder
const LOCAL_GAMES = [
  {id: '2026-01-10-ORL', date: '2026-01-10T19:00:00', opponent: 'Orlando State', pop: 4},
  {id: '2026-01-17-FSU', date: '2026-01-17T19:30:00', opponent: 'Florida State', pop: 9},
  {id: '2026-02-02-UCLA', date: '2026-02-02T18:00:00', opponent: 'UCLA', pop: 8},
  {id: '2026-02-12-LSU', date: '2026-02-12T20:00:00', opponent: 'LSU', pop: 7},
  {id: '2026-03-05-GSU', date: '2026-03-05T13:00:00', opponent: 'Georgia State', pop: 3}
];

function q(s){return document.querySelector(s)}
function friendlyDate(iso){return new Date(iso).toLocaleString(undefined,{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}

function populate(list){
  const sel = q('#gameSelect'); sel.innerHTML=''; (list||LOCAL_GAMES).forEach(g=>{const o=document.createElement('option');o.value=g.id;o.text=`${friendlyDate(g.date)} — vs ${g.opponent}`;sel.appendChild(o)});
}

function estimateLocal(game, arr){
  const d=new Date(game.date);let base=5+game.pop*2.4; const h=d.getHours(); const dow=d.getDay(); if(h>=18&&h<=22) base*=1.15; if(dow===0||dow===6) base*=1.2; if(/state|fsu|miami/i.test(game.opponent)) base*=1.35; const delta=arr-45; base*=(1-Math.max(-0.4,Math.min(0.6,delta*0.01))); return {wait:Math.max(3,Math.round(base)),max:Math.round(base*1.3),components:{base:Math.round(base),hour:h,dow}};
}

function render(res,game,arr){q('#gameTitle').textContent=`${friendlyDate(game.date)} — vs ${game.opponent}`;q('#gameMeta').textContent=`Tipoff • ${new Date(game.date).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})} • popularity ${game.pop}/10`;q('#waitLarge').textContent=`${res.wait} min`;q('#waitBadge').textContent=`${res.wait} min`;q('#barFill').style.width = Math.min(100,Math.round((res.wait/Math.max(res.max,1))*100))+'%';q('#barMax').textContent=res.max; q('#breakdown').innerHTML = `<div><strong>Estimation breakdown</strong></div><div>Baseline (pop/time/day): ${res.components.base} min</div><div>Arrival adjustment: ${arr} min before tipoff</div><div>Upper bound (95%): ${res.max} min</div>`; q('#confidenceText').textContent = `Moderate — client estimator.`; }

function init(){ populate(); const sel=q('#gameSelect'), arr=q('#arrivalInput'), av=q('#arrivalVal'), copy=q('#copyLinkBtn'), rep=q('#reportWaitBtn'), rinput=q('#reportWaitInput'), submit=q('#submitResponse'); function compute(){const id=sel.value; const g=LOCAL_GAMES.find(x=>x.id===id); const a=parseInt(arr.value,10); av.textContent=a; if(!g) return; render(estimateLocal(g,a),g,a);} sel.addEventListener('change',compute); arr.addEventListener('input',compute); copy?.addEventListener('click',()=>{const url=new URL(window.location.href); url.searchParams.set('game',sel.value); url.searchParams.set('arr',arr.value); navigator.clipboard.writeText(url.toString()).then(()=>{submit.textContent='Link copied'}).catch(()=>{submit.textContent='Failed to copy'}); setTimeout(()=>submit.textContent='',2000)}); rep?.addEventListener('click',()=>{const v=parseInt(rinput.value,10); if(!v){submit.textContent='Enter value'; return;} const existing=JSON.parse(localStorage.getItem('phi_reports')||'[]'); existing.push({game:sel.value,reported:v,at:new Date().toISOString()}); localStorage.setItem('phi_reports',JSON.stringify(existing)); submit.textContent='Report saved locally'; rinput.value=''; setTimeout(()=>submit.textContent='',2000)}); sel.selectedIndex=0; compute(); const params=new URLSearchParams(window.location.search); const gid=params.get('game'); const garr=params.get('arr'); if(gid){ const idx=Array.from(sel.options).findIndex(o=>o.value===gid); if(idx>=0) sel.selectedIndex=idx;} if(garr){ arr.value=garr; av.textContent=garr;} compute(); }

document.addEventListener('DOMContentLoaded', init);
