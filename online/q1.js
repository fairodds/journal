// Онлайн баскетбол — калькулятор честной лайв-линии + похожие матчи из базы
(function(){
const $=id=>document.getElementById(id);
const num=v=>{const x=parseFloat(String(v==null?'':v).replace(',','.'));return isFinite(x)?x:null};
const fmt=(x,d=1)=>x==null||!isFinite(x)?'—':(x>0?'+':x<0?'−':'')+Math.abs(+x.toFixed(d));
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const Phi=z=>{const t=1/(1+0.2316419*Math.abs(z)),d=0.3989423*Math.exp(-z*z/2),p=d*t*(0.3193815+t*(-0.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return z>0?1-p:p};
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const GAP=3,MINA=15,FLOP=8;
let mode='q1',G=[],SD={q1:15.3,half:12.4},cur=null;
const isNBA=lg=>/НБА|NBA/i.test(lg);

/* --- модель --- */
function adjOf(m,dev){if(m==='q1')return Math.abs(dev)>=3?-2:0;return dev<=-5?-2:dev>=10?2:0}
const nowOf=(g,m)=>m==='half'?g.qt[0]+g.qt[1]:g.qt[0];
const partOf=(L,m)=>m==='half'?L/2:L/4;
function fairPast(g,m){const now=nowOf(g,m),dev=now-partOf(g.L,m);return now+(g.L-partOf(g.L,m))+adjOf(m,dev)}

/* --- похожие матчи --- */
function analogs(st){
  const k=st.mode==='half'?2:1,devM=st.now-partOf(st.L,st.mode);
  const dv=g=>nowOf(g,st.mode)-partOf(g.L,st.mode),nr=(a,b,p)=>Math.abs(a-b)<=b*p;
  const pool=G.filter(g=>!g.ot);
  const steps=[
    ['та же лига · тотал ±4% · отклонение ±'+2*k,g=>st.lg&&g.lg===st.lg&&nr(g.L,st.L,.04)&&Math.abs(dv(g)-devM)<=2*k],
    [(st.nba?'НБА':'Европа и др.')+' · тотал ±6% · отклонение ±'+3*k,g=>isNBA(g.lg)===st.nba&&nr(g.L,st.L,.06)&&Math.abs(dv(g)-devM)<=3*k],
    ['все лиги · тотал ±10% · отклонение ±'+4*k,g=>nr(g.L,st.L,.10)&&Math.abs(dv(g)-devM)<=4*k],
    ['все лиги · отклонение ±'+5*k,g=>Math.abs(dv(g)-devM)<=5*k]];
  let rows=[],lab='';
  for(const [l,f] of steps){rows=pool.filter(f);lab=l;if(rows.length>=MINA)break}
  if(!rows.length)return null;
  const from=st.mode==='half'?2:1;
  const rest=rows.map(g=>(g.fin-nowOf(g,st.mode))*st.L/g.L);
  const out={n:rows.length,lab,fair:st.now+mean(rest),
    flop:rows.filter(g=>g.qt.slice(from).some(x=>x<=g.L/4-FLOP)).length/rows.length,
    high:rows.filter(g=>g.qt.slice(from).some(x=>x>=g.L/4+FLOP)).length/rows.length,
    rows:rows.map((g,i)=>({g,rest:rest[i],dd:Math.abs(dv(g)-devM)})).sort((a,b)=>a.dd-b.dd||b.g.ts-a.g.ts)};
  if(st.B!=null){const need=st.B-st.now;let o=0,u=0;rest.forEach(r=>{if(r>need)o++;else if(r<need)u++});
    out.o=o;out.u=u;out.need=need}
  return out;
}

/* --- калькулятор --- */
function readState(){
  const L=num($('L').value),Qr=num($('Q').value),a1=num($('A1').value),b1=num($('B1').value),a2=num($('A2').value),b2=num($('B2').value),B=num($('B').value);
  if(L==null||a1==null||b1==null)return null;
  if(mode==='half'&&(a2==null||b2==null))return null;
  // линия четверти/половины должна быть похожа на ¼ или ½ тотала, иначе (например, осталась линия 1-й четверти в режиме перерыва) берём долю тотала
  const exp=partOf(L,mode),badQ=Qr!=null&&(Qr<exp*0.8||Qr>exp*1.2);
  $('Qw').hidden=!badQ;$('Qw').textContent=badQ?'Линия '+Qr+' не похожа на '+(mode==='half'?'половину':'четверть')+' тотала '+L+' — беру '+(+exp.toFixed(2))+'.':'';
  const part=(Qr==null||badQ)?exp:Qr,now=a1+b1+(mode==='half'?a2+b2:0),dev=now-part,adj=adjOf(mode,dev);
  const lg=$('lg').value;
  return {mode,L,part,Qr,now,dev,adj,fair:now+(L-part)+adj,B,gap:B==null?null:B-(now+(L-part)+adj),lg,nba:lg?isNBA(lg):L>=195,k:num($('K').value)||1.85};
}
function calc(){
  const st=readState();cur=st;
  const S=$('sig');
  if(!st){S.textContent='—';S.className='sig';$('why').textContent=mode==='half'?'Введи тотал матча и очки обеих четвертей.':'Введи тотал матча и очки 1-й четверти.';['dev','fair','gap'].forEach(i=>$(i).textContent='—');$('calc').textContent='';$('an').innerHTML='';return}
  let s='—',cls='',why;
  if(st.gap==null)why='Введи лайв-тотал букмекера, чтобы получить сигнал.';
  else if(st.gap>=GAP){s='ТМ '+st.B;cls='tm';why='Букмекер держит линию на '+fmt(st.gap)+' выше честной.'}
  else if(st.gap<=-GAP){s='ТБ '+st.B;cls='tb';why='Букмекер опустил линию на '+Math.abs(+st.gap.toFixed(1))+' ниже честной.'}
  else why='Разрыв меньше 3 очков — по модели ставки нет.';
  if(cls){const pw=Phi(Math.abs(st.gap)/SD[mode]);why+=' Шанс по модели ≈ '+Math.round(pw*100)+'%, ожидаемый результат при кф '+st.k+': '+fmt((pw*st.k-1)*100,0)+'%.'}
  $('dev').previousElementSibling.textContent=(mode==='half'?'1-я половина':'1-я четверть')+' против линии';
  $('dev').textContent=fmt(st.dev);$('fair').textContent=+st.fair.toFixed(1);$('gap').textContent=st.gap==null?'—':fmt(st.gap);
  S.textContent=s;S.className='sig '+cls;$('why').textContent=why;
  const pn=mode==='half'?'1-я половина':'1-я четверть';
  $('calc').textContent='Честная линия = '+st.now+' ('+pn+') + '+(+(st.L-st.part).toFixed(1))+' (остаток по линии)'+(st.adj?' '+(st.adj>0?'+ ':'− ')+Math.abs(st.adj)+' (поправка базы)':'')+' = '+(+st.fair.toFixed(1))+'.';
  renderAn(st,cls?s.slice(0,2):null);
}
function renderAn(st,side){
  if(!G.length){$('an').innerHTML='<p class="note">Загружаю базу…</p>';return}
  const a=analogs(st);
  if(!a){$('an').innerHTML='<p class="note">Похожих матчей в базе нет.</p>';return}
  let h='<div class="stats"><div><b>'+a.n+'</b><span>похожих матчей</span></div><div><b>'+(+a.fair.toFixed(1))+'</b><span>честная линия по похожим</span></div>';
  if(a.o!=null){const n=a.o+a.u,po=n?a.o/n:0,pu=n?a.u/n:0;
    h+='<div><b>'+Math.round(po*100)+'%</b><span>ТБ '+st.B+' · ROI '+fmt((po*st.k-1)*100,0)+'%</span></div><div><b>'+Math.round(pu*100)+'%</b><span>ТМ '+st.B+' · ROI '+fmt((pu*st.k-1)*100,0)+'%</span></div>'}
  h+='<div><b>'+Math.round(a.flop*100)+'%</b><span>провальная четверть впереди</span></div><div><b>'+Math.round(a.high*100)+'%</b><span>высокая четверть впереди</span></div></div>';
  let verdict='';
  if(a.o!=null){const n=a.o+a.u,po=a.o/n,pu=a.u/n,best=po>=pu?['ТБ',po]:['ТМ',pu];
    if(side&&n>=MINA){const ps=side==='ТБ'?po:pu;verdict=ps>=.55?'✅ Похожие матчи подтверждают '+side+' ('+Math.round(ps*100)+'%).':ps<.5?'⛔ Похожие матчи против '+side+' ('+Math.round(ps*100)+'%) — лучше пропустить.':'⚠️ Похожие матчи нейтральны ('+Math.round(ps*100)+'%).'}
    else if(!side&&n>=MINA&&best[1]>=.6)verdict='ℹ️ Модель молчит, но в похожих матчах '+best[0]+' заходил в '+Math.round(best[1]*100)+'%.'}
  if(verdict)h+='<p class="verdictline">'+verdict+'</p>';
  h+='<p class="note">Подбор: '+esc(a.lab)+'. Остаток матча пересчитан под сегодняшний тотал. Провальная/высокая — четверть на 8+ ниже/выше ¼ линии.</p>';
  h+='<div class="scroll" style="max-height:360px"><table><tr><th>Дата</th><th>Лига</th><th>Матч</th><th class="r">Тотал</th><th class="r">Сейчас</th><th class="r">Остаток*</th><th class="r">Финал</th>'+(a.need!=null?'<th>'+esc(st.B)+'</th>':'')+'</tr>'+
    a.rows.slice(0,40).map(x=>{const g=x.g,res=a.need==null?'':x.rest>a.need?'<td class="ok">ТБ</td>':x.rest<a.need?'<td class="bad">ТМ</td>':'<td>=</td>';
      return '<tr><td>'+esc(g.dt.slice(0,5))+'</td><td>'+esc(g.lg)+'</td><td>'+esc(g.h)+' – '+esc(g.a)+'</td><td class="r">'+g.L+'</td><td class="r">'+nowOf(g,mode)+'</td><td class="r">'+Math.round(x.rest)+'</td><td class="r">'+g.fin+'</td>'+res+'</tr>'}).join('')+'</table></div><p class="note">* остаток матча в пересчёте на сегодняшний тотал. Показаны 40 самых похожих.</p>';
  $('an').innerHTML=h;
}
function setMode(m){if(m!==mode)$('Q').value='';mode=m;document.querySelectorAll('.seg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));
  $('q2').hidden=m!=='half';$('Ql').textContent=m==='half'?'Тотал 1-й половины до старта':'Тотал 1-й четверти до старта';
  $('Q').placeholder=m==='half'?'пусто = ½ тотала':'пусто = ¼ тотала';$('Bl').textContent=m==='half'?'Лайв-тотал букмекера на перерыве':'Лайв-тотал букмекера после 1-й четверти';
  stats();calc()}
document.querySelectorAll('.seg button').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.m)));
$('f').addEventListener('input',calc);$('f').addEventListener('change',calc);$('f').addEventListener('submit',e=>e.preventDefault());

/* --- база --- */
function parse(rec){
  if(rec.sp!=='b'||!rec.sc||!rec.h1||rec.btl==null)return null;
  const sc=String(rec.sc).split('-').map(s=>parseInt(s,10));
  const qs=String(rec.h1).split(',').map(s=>s.trim().split(':').map(n=>parseInt(n,10)));
  if(sc.length!==2||sc.some(isNaN)||qs.length<4||qs.some(x=>x.length!==2||x.some(isNaN)))return null;
  const qt=qs.slice(0,4).map(x=>x[0]+x[1]),fin=sc[0]+sc[1];
  return {ts:rec.ts||0,dt:rec.dt||'',lg:rec.ch||'',h:rec.h||'',a:rec.a||'',L:+rec.btl,qs,qt,fin,ot:qt.reduce((s,x)=>s+x,0)!==fin};
}
const BK={q1:[['−8 и ниже',d=>d<=-8],['от −5 до −8',d=>d>-8&&d<=-5],['от −3 до −5',d=>d>-5&&d<=-3],['в пределах ±3',d=>d>-3&&d<3],['от +3 до +5',d=>d>=3&&d<5],['от +5 до +8',d=>d>=5&&d<8],['+8 и выше',d=>d>=8]],
  half:[['−10 и ниже',d=>d<=-10],['от −5 до −10',d=>d>-10&&d<=-5],['в пределах ±5',d=>d>-5&&d<5],['от +5 до +10',d=>d>=5&&d<10],['+10 и выше',d=>d>=10]]};
function stats(){
  const S=G.filter(g=>!g.ot);if(!S.length)return;
  ['q1','half'].forEach(m=>{const d=S.map(g=>g.fin-fairPast(g,m)),mu=mean(d);SD[m]=Math.sqrt(mean(d.map(x=>(x-mu)**2)))||SD[m]});
  const d=S.map(g=>g.fin-fairPast(g,mode)),n=S.length,ab=d.filter(x=>x>0).length;
  $('stats').innerHTML=[[n,'матчей ('+esc(S[S.length-1].dt.slice(0,8))+' – '+esc(S[0].dt.slice(0,8))+')'],[Math.round(ab/n*100)+'%','финал выше честной линии'],[fmt(mean(d)),'средний промах, очков'],['±'+SD[mode].toFixed(1),'разброс финала'],[Math.round(Phi(3/SD[mode])*100)+'%','шанс при разрыве 3'],[Math.round(Phi(5/SD[mode])*100)+'%','шанс при разрыве 5']].map(x=>'<div><b>'+x[0]+'</b><span>'+x[1]+'</span></div>').join('');
  const nm=mode==='half'?'1-я половина':'1-я четверть',rn=mode==='half'?'2-я половина':'2–4 четв.';
  $('buckets').innerHTML='<tr><th>'+nm+' против линии</th><th class="r">Матчей</th><th class="r">ТБ линии до матча</th><th style="width:26%"></th><th class="r">'+rn+' против линии</th></tr>'+BK[mode].map(([lab,f])=>{
    const B=S.filter(g=>f(nowOf(g,mode)-partOf(g.L,mode)));const p=B.length?Math.round(B.filter(g=>g.fin>g.L).length/B.length*100):0;
    const r=B.length?mean(B.map(g=>g.fin-nowOf(g,mode)-(g.L-partOf(g.L,mode)))):null;
    return '<tr><td>'+lab+'</td><td class="r">'+B.length+'</td><td class="r">'+(B.length?p+'%':'—')+'</td><td><div class="bar" style="width:'+p+'%;'+(p<50?'background:var(--blu)':'')+'"></div></td><td class="r">'+fmt(r)+'</td></tr>'}).join('');
}
function table(){
  const lg=$('fl').value,fd=$('fd').value,fs=$('fs').value.trim().toLowerCase();
  const S=G.filter(g=>{const d1=g.qt[0]-g.L/4;return (!lg||g.lg===lg)&&(!fd||(fd==='lo5'&&d1<=-5)||(fd==='hi5'&&d1>=5)||(fd==='mid'&&Math.abs(d1)<3))&&(!fs||(g.h+' '+g.a).toLowerCase().includes(fs))});
  $('games').innerHTML='<tr><th>Дата</th><th>Лига</th><th>Матч</th><th class="r">Тотал</th><th class="r">1-я четв.</th><th class="r">1-я пол.</th><th class="r">Финал</th><th class="r">Финал − честная (1Ч / пол.)</th></tr>'+(S.slice(0,600).map(g=>{const d1=g.fin-fairPast(g,'q1'),d2=g.fin-fairPast(g,'half');
    return '<tr class="pick" data-i="'+G.indexOf(g)+'"><td>'+esc(g.dt.slice(0,5))+'</td><td>'+esc(g.lg)+'</td><td>'+esc(g.h)+' – '+esc(g.a)+'</td><td class="r">'+g.L+'</td><td class="r">'+g.qt[0]+' <span class="note">('+fmt(g.qt[0]-g.L/4)+')</span></td><td class="r">'+(g.qt[0]+g.qt[1])+' <span class="note">('+fmt(g.qt[0]+g.qt[1]-g.L/2)+')</span></td><td class="r">'+g.fin+(g.ot?' <span class="note">ОТ</span>':'')+'</td><td class="r"><span class="'+(d1>0?'ok':'bad')+'">'+fmt(d1)+'</span> / <span class="'+(d2>0?'ok':'bad')+'">'+fmt(d2)+'</span></td></tr>'}).join('')||'<tr><td colspan="8" class="note">Нет матчей под фильтр.</td></tr>');
  $('foot').textContent='Показано '+Math.min(S.length,600)+' из '+S.length+'.';
}
$('games').addEventListener('click',e=>{const tr=e.target.closest('tr.pick');if(!tr)return;const g=G[+tr.dataset.i];
  $('L').value=g.L;$('Q').value='';$('A1').value=g.qs[0][0];$('B1').value=g.qs[0][1];$('A2').value=g.qs[1][0];$('B2').value=g.qs[1][1];$('B').value='';
  $('lg').value=g.lg;calc();window.scrollTo({top:0,behavior:'smooth'})});
['fl','fd'].forEach(id=>$(id).addEventListener('change',table));$('fs').addEventListener('input',table);

calc();
fetch('/base/data/base.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(data=>{
  const arr=Array.isArray(data)?data:(data.rows||data.data||[]),seen=new Set();
  arr.forEach(rec=>{const g=parse(rec);if(!g)return;const k=g.dt+'|'+g.h+'|'+g.a;if(seen.has(k))return;seen.add(k);G.push(g)});
  G.sort((x,y)=>y.ts-x.ts);
  const lgs=[...new Set(G.map(g=>g.lg))].sort();
  lgs.forEach(l=>{['fl','lg'].forEach(id=>{const o=document.createElement('option');o.value=l;o.textContent=l;$(id).appendChild(o)})});
  stats();table();calc();
}).catch(err=>{$('stats').innerHTML='<div><b>—</b><span>Не удалось загрузить базу ('+esc(err.message)+')</span></div>';$('an').innerHTML=''});
})();
