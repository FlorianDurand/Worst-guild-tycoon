// Robots de simulation : node sim/robots.js [parties]
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
const eng=['engine.js','content.js'].map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n');
const N=+process.argv[2]||500;
module.exports=function(patch=x=>x){return new Function('N',patch(eng)+`
const rnd=Math.random,avail=S=>S.roster;
const evScore=(o,pay)=>{const x=o[2];return(x.q||0)*pay*.9+(x.or||0)+(x.rep||0)*4-(x.g||0)*1.5-(x.kill||0)*25};
function hire(S,T,keep,p){
 const need=()=>avail(S).filter(x=>wage(x)).length;const max=ERAS[S.era].roster;
 for(const c of [...S.cand].sort((a,b)=>b.l-a.l))if(S.roster.length<max&&need()<T-(p.intern?1:0)&&S.gold>price(S,c)+keep){S.gold-=price(S,c);S.roster.push(c);S.cand=S.cand.filter(x=>x!==c)}
 while(S.roster.length<max&&(avail(S).length<T||(p.intern&&avail(S).filter(x=>x.c==='stagiaire').length<1))&&S.gold>8){S.gold-=8;S.roster.push(hero(S,'stagiaire'))}}
// renvoie vrai si la semaine passe à l'atelier : seulement avec assez de réserve pour payer les frais fixes
function lab(S,p){if(!S.era)return false;const cap=LOAD[S.era],K=S.meth.at(-1);
 if(S.gold<fixed(S)*p.lab+100)return false;
 if(!S.proj){const best=S.tech.map(t=>Math.min(t,S.era>1?3:2)),full=sum(best)>=cap;
  if((full&&(!K||K.f<.5||sum(K.p)<cap))||(S.tnew&&!K&&sum(best)>=2)){let left=cap;const m=[0,0,0];for(const i of[1,0,2]){m[i]=Math.min(best[i],left);left-=m[i]}S.mk=m;if(S.gold>=mkCost(m))build(S)}
  else if(!full){const i=[1,0,2].sort((a,b)=>best[a]-best[b])[0];if(canPart(S,i))research(S,i)}}
 if(!S.proj)return false;workWeek(S,p.ev&&S.proj.need-S.proj.pts>1&&intern(S)?1:0);return true}
// expédition maison : le mélange où l'équipe connue est la meilleure, un peu au hasard pour découvrir les goûts du public
function expe(S,p,T){if(!S.era||S.tails.length||p.noexpe||S.week>WEEKS-3)return null;let best;
 for(let t=0;t<6;t++)for(let l=0;l<5;l++){S.ex={t,p:l,name:'x'};plan(S);const c=S.contracts[3],f=x=>known(S,x,c),tm=[...avail(S)].sort((a,b)=>pow(b,f(b))-pow(a,f(a))).slice(0,T);S.b=[2,3,1];
  const z=ratio(S,c,tm,eff(S),f)*c.D/goalPts(S,c)*(S.combo[t+'-'+l]?TASTE[taste(S,t,l)+1]:1.02)*(S.lastT===t?.88:1)+rnd()*.05;if(!best||z>best.z)best={z,t,l,tm}}
 S.ex={t:best.t,p:best.l,name:'x'};plan(S);const u=cran(S.contracts[3]),m=S.contracts[3].mise;if(S.gold<m+u*6+fixed(S)*(p.lab>2?1.2:.8)||best.z<.5){S.contracts.length=3;return null}return{i:3,t:best.tm,b:[2,3,1]}}
// assemblées : un joueur soigneux choisit la promesse la plus facile et tient compte des délais
function boards(S,p,st){while(S.view==='verdict'||S.view==='agm'){if(S.view==='verdict'){const v=S.ipo.ver;st.j++;st.k[v.k]=st.k[v.k]||[0,0];st.k[v.k][0]++;st.k[v.k][1]+=v.ok;if(v.ok){st.ok++;S.ipo.ver=null;openWeek(S)}else if(scape(S)&&(S.ipo.feet<2||rnd()<(p.ev?.2:.4))){st.b++;blame(S)}else assume(S)}
  else{const o=S.ipo.offers,z=x=>({rec:3,mis:4,rep:3,leg:S.rec&&3,dep:2.5,calme:S.g<35?4:1})[x.k]+rnd()*(p.ev?1:5);promise(S,o.length>1&&z(o[1])>z(o[0])?1:0)}}}
// dernière semaine avant l'échéance : virer des stagiaires, calmer les esprits ; vendre quand la caisse baisse, racheter quand elle déborde
function market(S,p){const I=S.ipo;if(!I)return 0;const g=I.goal;if(free1(S)){if(S.gold<fixed(S)*.8&&I.part>50)cede(S);else if(p.back&&I.part<KEEP&&S.gold>back10(S)+fixed(S)*4)rebuy(S)}
 if(g&&g.w-S.week===1){if(g.k==='dep')while(I.out<g.n&&intern(S)&&S.roster.length>3)leave(S,intern(S));if(g.k==='calme'&&S.g>g.n)return 1}return 0}
const P={
 debutant:{keep:20,move:30,rest:200,intern:0,pick(S,T){const c=rnd()<.6?[0,1,2].sort((a,b)=>S.contracts[b].pay-S.contracts[a].pay)[0]:R(3);const t=[...avail(S)].sort((a,b)=>b.l-a.l||rnd()-.5).slice(0,T);let b=[R(4),R(4),R(3)];while(sum(b)*cran(S.contracts[c])>S.gold)b=[0,0,0];return{i:c,t,b}}},
 normal:{fire:.6,keep:70,move:150,rest:70,intern:1,lab:2.5,buy:200,pick(S,T){let best;S.contracts.slice(0,3).forEach((c,i)=>{const f=x=>known(S,x,c),t=[...avail(S)].sort((a,b)=>pow(b,f(b))-pow(a,f(a))).slice(0,T);const u=cran(c);let b=S.gold>u*8+60?[2,2,1]:S.gold>u*4+20?[1,2,0]:[0,0,0];S.b=b;const r=ratio(S,c,t,eff(S),f);const v=r>.9?c.pay-c.risk*20:r*c.pay*.4-c.risk*20;if(!best||v>best.v)best={v,i,t,b}});return best}},
 expert:{back:1,fire:1,keep:60,move:120,rest:50,intern:1,lab:2,buy:120,ev:1,pick(S,T){let best;S.contracts.slice(0,3).forEach((c,i)=>{const f=x=>known(S,x,c),t=[...avail(S)].sort((a,b)=>pow(b,f(b))-pow(a,f(a))).slice(0,T);S.b=[0,0,0];const base=ratio(S,c,t,eff(S),f)+.05;
  for(let a=0;a<6;a++)for(let p=0;p<6;p++)for(const m of[0,1,3]){const co=(a+p+m)*cran(c);if(co>S.gold)continue;const q=base+(a*FOCUS[c.t][0]+p*FOCUS[c.t][1]+m*FOCUS[c.t][2])*.018;const L=x=>1/(1+Math.exp(-x*14));const v=c.pay*(.5*L(q-.6)+.5*L(q-.9))-co-t.length*c.risk/2*(.17+.4*Math.max(0,1.15-q))*(1-.1*a)*40+m*2;if(!best||v>best.v)best={v,i,t,b:[a,p,m]}}});return best}}};
function play(name,o={}){const p={...P[name],...o};const S=newGame();S.view='home';const log=[];const kinds=[],ev={};const style=p.ups||pick([['assurance','necro','cafe'],['nda','cafe','assurance'],['potions','cata','cafe'],['cata','potions','nda'],['necro','nda','cata']]);let loans=0,labs=0,mv=0,k=0,strike=0,quit=0,rests=0;const st={j:0,ok:0,b:0,k:{}};
 while(S.view!=='end'&&k++<120){if(S.view==='verdict'||S.view==='agm'){boards(S,p,st);continue}if(S.view==='event'){const n=S.news,o=dealOpts(S).filter(({o})=>!o.c||o.c(n)<=S.gold);const c=n.id==='cdi'&&p.cdi!==undefined?(o.find(x=>x.i===p.cdi)||o.at(-1)):p.ev?o.find(({o})=>o.c&&o.c(n)<S.gold*.3)||pick(o):pick(o);ev[n.id+c.i]=(ev[n.id+c.i]||0)+1;decide(S,c.i)}if(S.news.k)kinds.push([S.week,S.news.k,S.news.id]);if(S.view==='loan'){loans++;if(!S.loan&&!canSell(S)||!S.loan&&rnd()<.5)takeLoan(S);else if(canSell(S))sellTails(S);else rescue(S);continue}const w=S.week;
  if(p.max>1&&S.era===1&&S.week>=(p.from||0)&&S.week<=(p.till||22)&&canIpo(S)){goPublic(S,p.sold||20);if(!st.w)st.w=w}
  const wait=market(S,p);
  if(!p.stay&&S.era<1&&S.gold>ERAS[S.era+1].cost+p.move){S.era++;S.gold-=ERAS[S.era].cost;if(!mv)mv=w}
  const T=ERAS[S.era].team;if(p.fire&&S.gold<fixed(S)*1.3){const x=S.roster.filter(h=>wage(h)>=30).sort((a,b)=>b.l-a.l)[0];if(x&&rnd()<p.fire)S.roster=S.roster.filter(h=>h!==x)}if(p.buy)for(const u of style)if(canUp(S,u)&&S.gold>UP[u].c+130){S.gold-=UP[u].c;S.up[u]=1}
  hire(S,T,p.keep,p);
  const e={w,gold:S.gold,g:S.g,rep:S.rep,out:-1,d:0,era:S.era};log.push(e);
  if(p.lab&&!p.nolab&&avail(S).length&&lab(S,p)){labs++;e.lab=1;if(/Grève/.test(S.msg))strike++;continue}
  if(wait||!avail(S).length||(S.g>=p.rest&&S.gold>fixed(S)+60)){rests++;rest(S);if(/Grève/.test(S.msg))strike++;continue}
  const b=(p.lab&&expe(S,p,T))||p.pick(S,T);if(p.intern){const ob=S.contracts[b.i].obj;if(ob&&ob.k==='cls'&&!b.t.some(x=>x.c===ob.c)){const x=avail(S).find(x=>x.c===ob.c);if(x)b.t[b.t.length-1]=x}}S.ci=b.i;S.team=b.t.map(x=>x.id);S.b=b.b;const pay=S.contracts[b.i].pay;start(S);
  while(S.view==='quest'){if(S.run.ph==='walk'){arrive(S);continue}if(S.run.ph==='end'){toReport(S);continue}const op=EV[S.run.ev[S.run.i]].o,ok=op.map((x,i)=>i).filter(i=>!op[i][3]||alive(S,S.run).some(h=>h.c===op[i][3]));choose(S,p.ev?ok.sort((a,b)=>evScore(op[b],pay)-evScore(op[a],pay))[0]:pick(ok));next(S)}
  e.out=S.run.out;e.note=S.run.note;e.obj=S.run.obj;e.d=S.run.dead.length;e.net=S.run.net-S.run.cost;endWeek(S);if(/Grève/.test(S.msg))strike++;if(/démissionne/.test(S.msg))quit++}
 return{st,val:value(S),part:S.ipo?.part,end:S.end,log,kinds,ev,loans,labs,mv,strike,quit,rests,ko:S.end==='faillite',kow:Math.min(S.week-1,30),gold:S.gold,dead:S.dead.length,rep:S.rep,meth:S.mn,up:Object.keys(S.up).length}}
return{play,N}`)(N)};
const med=a=>{a=[...a].sort((x,y)=>x-y);return a.length?a[a.length>>1]:NaN},avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN;
module.exports.rep=function(E,name,o,det){const r=[];for(let i=0;i<E.N;i++)r.push(E.play(name,o));const pc=x=>Math.round(x*100)+'%';const mvs=r.filter(x=>x.mv).map(x=>x.mv);
 const all=r.flatMap(x=>x.log).filter(e=>e.out>=0);
 console.log(name,JSON.stringify(o||{}),'| faillite',pc(avg(r.map(x=>+x.ko))),'(sem méd',med(r.filter(x=>x.ko).map(x=>x.kow))+')','prêt',pc(avg(r.map(x=>x.loans))),'sauvés',pc(avg(r.filter(x=>x.loans).map(x=>+!x.ko))),'bonus',pc(avg(r.flatMap(x=>x.log).filter(e=>e.obj===true||e.obj===false).map(e=>+e.obj))),'| démén.',pc(mvs.length/r.length),'sem',med(mvs),'| score',med(r.map(x=>x.val)),'(survivants',med(r.filter(x=>!x.ko).map(x=>x.val))+')',o&&o.max>1?'bourse '+pc(r.filter(x=>x.st.w).length/r.length)+' sem '+med(r.filter(x=>x.st.w).map(x=>x.st.w))+' part '+med(r.filter(x=>x.part).map(x=>x.part))+' remerciés '+pc(avg(r.map(x=>+(x.end==='remercie'))))+' promesses '+pc(r.reduce((a,x)=>a+x.st.ok,0)/r.reduce((a,x)=>a+x.st.j,0))+' '+JSON.stringify(r.reduce((a,x)=>{for(const[k,v]of Object.entries(x.st.k)){a[k]=a[k]||[0,0];a[k][0]+=v[0];a[k][1]+=v[1]}return a},{})):'','| or fin (survivants)',med(r.filter(x=>!x.ko).map(x=>x.gold)),'| réussi/partiel/échec',[2,1,0].map(k=>pc(all.filter(e=>e.out===k).length/all.length)).join(' '),'| morts',avg(r.map(x=>x.dead)).toFixed(0),'rep',avg(r.map(x=>x.rep)).toFixed(0),'grèves',avg(r.map(x=>x.strike)).toFixed(1),'démis',avg(r.map(x=>x.quit)).toFixed(1),'repos',avg(r.map(x=>x.rests)).toFixed(1),'kits',avg(r.map(x=>x.meth)).toFixed(1),'expéd.',(r.flatMap(x=>x.log).filter(e=>e.note).length/r.length).toFixed(1),'note',avg(r.flatMap(x=>x.log).filter(e=>e.note).map(e=>e.note)).toFixed(1),'sem. atelier',avg(r.map(x=>x.labs)).toFixed(1));
 if(det)for(const[a,b]of[[1,3],[4,6],[7,10],[11,15],[16,20],[21,25],[26,30]]){const e=r.flatMap(x=>x.log).filter(e=>e.w>=a&&e.w<=b),q=e.filter(x=>x.out>=0);console.log('   sem',a+'-'+b,'encore en vie',pc(r.filter(x=>x.log.some(e=>e.w>=a)).length/r.length),'or méd',med(e.map(x=>x.gold)),'gain/sem méd',med(q.map(x=>x.net)),'réussite',pc(q.filter(x=>x.out===2).length/q.length),'morts/mission',avg(q.map(x=>x.d)).toFixed(2),'grogne',Math.round(avg(e.map(x=>x.g))),'rep',Math.round(avg(e.map(x=>x.rep))))}
 return r};
if(require.main===module){const E=module.exports();for(const n of['debutant','normal','expert'])module.exports.rep(E,n,{},1);console.log('\nNormal, mais bons choix pendant les incidents :');module.exports.rep(E,'normal',{ev:1})}
