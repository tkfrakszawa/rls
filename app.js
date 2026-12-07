function setHallEntryTimes(season) {
 const days = new Map();
 for (const league of ['men', 'women']) {
  for (const match of season[league]) {
   if (!days.has(match.date)) days.set(match.date, []);
   days.get(match.date).push({ league, match });
  }
 }
 season.roundInfo ??= {};
 for (const games of days.values()) {
  let entry = '30 minut przed pierwszym meczem';
  const times = games.map(({ match }) => match.time);
  if (times.every(time => /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time || ''))) {
   const [hours, minutes] = times.sort()[0].split(':').map(Number);
   const opening = (hours * 60 + minutes + 1440 - 30) % 1440;
   entry = [Math.floor(opening / 60), opening % 60].map(n => String(n).padStart(2, '0')).join(':');
  }
  for (const { league, match } of games) {
   season.roundInfo[league] ??= {};
   season.roundInfo[league][match.round] ??= {};
   season.roundInfo[league][match.round].entryTime = entry;
  }
 }
}

let data,league='men',tab='home';const $=s=>document.querySelector(s);const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const standings=RLS.standings;
function render(){const rounds=[...new Set(data[league].map(m=>m.round))].sort((a,b)=>a-b);const selected=$('#round').value;$('#round').innerHTML='<option value="">Wszystkie</option>'+rounds.map(r=>`<option value="${r}">${r}</option>`).join('');$('#round').value=rounds.includes(Number(selected))?selected:'';document.querySelector('[data-tab="playoffs"]').hidden=false;renderCountdown();document.body.classList.toggle("home-view",tab==='home');let m=data[league],teams=standings(m);document.body.classList.toggle('women',league==='women');$('#heading').textContent={home:'Centrum meczowe',table:'Tabela rozgrywek',results:'Wyniki meczów',schedule:'Terminarz sezonu',playoffs:'Faza finałowa'}[tab];$('#filter').hidden=tab==='table'||tab==='playoffs';document.querySelectorAll('[data-league]').forEach(b=>b.classList.toggle('active',b.dataset.league===league));document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));if(!m.length){$('#view').innerHTML='<div class="empty"><strong>Przed nami nowy sezon</strong>Terminarz i lista drużyn zostaną opublikowane wkrótce.</div>';return}if(tab==='home'){ $('#view').innerHTML='';return}if(tab==='playoffs'){$('#view').innerHTML=renderFinals(RLS.bracket(m,data.playoffs?.[league]||{},league,data.finalsConfig?.[league]||{}));return}if(tab==='table'){$('#view').innerHTML=renderStandings(teams);return}let list=m.filter(x=>(!$('#round').value||x.round==$('#round').value)&&(tab!=='results'||x.score));$('#view').innerHTML=(tab==='schedule'?'<aside class="schedule-notice" aria-label="Informacje organizacyjne"><strong>Informacje organizacyjne</strong><ul><li>Organizator zastrzega sobie prawo do zmiany terminów poszczególnych kolejek.</li><li>Kolejność meczów oraz godziny ich rozpoczęcia zostaną opublikowane najpóźniej we wtorek poprzedzający daną kolejkę.</li></ul></aside>':'')+(tab==='schedule'&&league==='men'?sundaySchedule(list,data.women,!$('#round').value):list.length?roundGroups(list):'<div class="empty"><strong>Czekamy na pierwszy gwizdek</strong>Brak opublikowanych wyników dla wybranej kolejki.</div>')}
document.querySelectorAll('[data-league]').forEach(b=>b.onclick=()=>{league=b.dataset.league;$('#round').value='';render()});document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;render()});$('#round').onchange=render;for(let i=1;i<=11;i++)$('#round').add(new Option(i,i));fetch('data.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>{setHallEntryTimes(d);data=d;$('#updated').textContent=d.updated?'Aktualizacja: '+new Date(d.updated).toLocaleString('pl-PL'):'Sezon 2026/2027 • Terminy według terminarza organizatora';render()}).catch(()=>$('#view').textContent='Nie udało się pobrać danych. Odśwież stronę.');



document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>{tab=b.dataset.open;render();window.scrollTo(0,0)});setInterval(()=>{if(data)renderCountdown()},1000);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&data)renderCountdown()});

function renderStandings(teams){
 const signed=n=>n>0?'+'+n:String(n);
 return `<div class="table-wrap"><table class="league-table"><caption class="sr-only">Tabela według zwycięstw, punktów, różnicy setów, różnicy małych punktów i bezpośredniego meczu</caption><thead><tr><th scope="col">#</th><th scope="col">Drużyna</th><th scope="col" class="rank-first">Zwycięstwa</th><th scope="col" class="rank-second">Punkty</th><th scope="col">Różnica setów</th><th scope="col">Różnica małych pkt</th><th scope="col" class="support-stat">Sety +</th><th scope="col" class="support-stat">Sety −</th><th scope="col" class="support-stat">Mecze</th><th scope="col" class="support-stat">Porażki</th></tr></thead><tbody>${teams.map((r,i)=>`<tr class="${league==='men'&&i<4?'finals-position':''}"><td>${r.played?i+1:'—'}</td><td>${teamLabel(r.name)}</td><td class="rank-first"><b>${r.w}</b></td><td class="rank-second">${r.p}</td><td><strong>${signed(r.sw-r.sl)}</strong></td><td><strong>${signed(r.pw-r.pl)}</strong><small>${r.pw}:${r.pl} w punktach</small></td><td class="support-stat">${r.sw}</td><td class="support-stat">${r.sl}</td><td class="support-stat">${r.played}</td><td class="support-stat">${r.l}</td></tr>`).join('')}</tbody></table></div><div class="ranking-guide"><p>O kolejności decydują kolejno</p><ol><li><b>1</b> Zwycięstwa</li><li><b>2</b> Punkty</li><li><b>3</b> Różnica setów</li><li><b>4</b> Różnica małych punktów</li><li><b>5</b> Bezpośredni mecz</li></ol></div><p class="note">Punktacja: 2:0 → 3 pkt · 2:1 → 2 pkt · 1:2 → 1 pkt · 0:2 → 0 pkt.</p>`
}

function renderFinals(matches){
 const note=league==='men'?'Półfinały, finał i mecz o 3. miejsce — do 3 wygranych setów. Mecze o miejsca 5–12 — do 2.':'Finał: 1. i 2. drużyna tabeli. Mecz o 3. miejsce: 3. i 4. drużyna tabeli.';
 const groups=new Map();for(const m of matches){const key=m.date||'';if(!groups.has(key))groups.set(key,[]);groups.get(key).push(m)}
 return '<p class="note">Pary na podstawie końcowej tabeli rundy zasadniczej. '+note+'</p>'+[...groups].map(([date,games])=>`<section class="round-group"><div class="round-heading"><h3>${league==='men'&&date==='2027-03-07'?'Półfinały i mecze o miejsca':'Finały'}</h3><div>${date?`<time datetime="${date}">${new Date(date+'T12:00:00Z').toLocaleDateString('pl-PL',{timeZone:'Europe/Warsaw',weekday:'long',day:'numeric',month:'long',year:'numeric'})}</time>`:'Termin do ustalenia'}</div></div><p class="round-venue">⌖ Hala sportowa przy ZSPiP nr 1 · Rakszawa 325</p><div class="fixture-grid">${games.map(matchCard).join('')}</div></section>`).join('');
}
