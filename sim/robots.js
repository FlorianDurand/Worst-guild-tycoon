// Robots de simulation : node sim/robots.js [parties]
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
const eng=['engine.js','content.js'].map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n');
const N=+process.argv[2]||500;
module.exports=function(patch=x=>x){return new Function('N',patch(eng)+`
const rnd=Math.random;
const evScore=(o,pay)=>{const x=o[2];return(x.q||0)*pay*.9+(x.or||0)+(x.rep||0)*4-(x.g||0)*1.5-(x.kill||0)*25};
function hire(S,T,keep,p){
 const need=()=>avail(S).filter(x=>wage(x)).length;const max=ERAS[S.era].roster;
 for(const c of [...S.cand].sort((a,b)=>b.l-a.l))if(S.roster.length<max&&need()<T-(p.intern?1:0)&&S.gold>price(S,c)+keep){S.gold-=price(S,c);S.roster.push(c);S.cand=S.cand.filter(x=>x!==c)}
 while(S.roster.length<max&&(avail(S).length<T||(p.intern&&avail(S).filter(x=>x.c==='stagiaire').length<1))&&S.gold>8){S.gold-=8;S.roster.push(hero(S,'stagiaire'))}}
function lab(S){if(!S.era)return;const T=ERAS[S.era].team;
 if(!inLab(S).length){const x=S.roster.find(h=>h.c==='mage')||S.roster.find(h=>h.c==='stagiaire');if(x&&S.roster.length>=T&&S.gold>150)S.lab=[x.id]}
 if(!S.proj&&S.gold>180){if((S.tnew&&sum(S.tech)>=2)||(S.meth.length&&S.meth.at(-1).f<.55)){let left=LOAD[S.era];const m=[0,0,0];for(const i of[1,0,2]){m[i]=Math.min(S.tech[i],left,2);left-=m[i]}S.mk=m;build(S)}else{const i=[1,0,2].sort((a,b)=>S.tech[a]-S.tech[b])[0];if(canPart(S,i))research(S,i)}}}
const P={
 debutant:{keep:20,move:30,rest:200,intern:0,pick(S,T){const c=rnd()<.6?[0,1,2].sort((a,b)=>S.contracts[b].pay-S.contracts[a].pay)[0]:R(3);const t=[...avail(S)].sort((a,b)=>b.l-a.l||rnd()-.5).slice(0,T);let b=[R(4),R(4),R(3)];while(sum(b)*10>S.gold)b=[0,0,0];return{i:c,t,b}}},
 normal:{fire:.6,keep:70,move:150,rest:70,intern:1,lab:1,buy:200,pick(S,T){let best;S.contracts.forEach((c,i)=>{const f=x=>known(S,x,c),t=[...avail(S)].sort((a,b)=>pow(b,f(b))-pow(a,f(a))).slice(0,T);let b=S.gold>150?[2,2,1]:S.gold>60?[1,2,0]:[0,0,0];S.b=b;const r=ratio(S,c,t,eff(S),f);const v=r>.9?c.pay-c.risk*20:r*c.pay*.4-c.risk*20;if(!best||v>best.v)best={v,i,t,b}});return best}},
 expert:{fire:1,keep:60,move:120,rest:50,intern:1,lab:1,buy:120,ev:1,pick(S,T){let best;S.contracts.forEach((c,i)=>{const f=x=>known(S,x,c),t=[...avail(S)].sort((a,b)=>pow(b,f(b))-pow(a,f(a))).slice(0,T);S.b=[0,0,0];const base=ratio(S,c,t,eff(S),f)+.05;
  for(let a=0;a<6;a++)for(let p=0;p<6;p++)for(const m of[0,1,3]){const co=(a+p+m)*10;if(co>S.gold)continue;const q=base+(a*FOCUS[c.t][0]+p*FOCUS[c.t][1]+m*FOCUS[c.t][2])*.018;const L=x=>1/(1+Math.exp(-x*14));const v=c.pay*(.5*L(q-.6)+.5*L(q-.9))-co-t.length*c.risk/2*(.17+.4*Math.max(0,1.15-q))*(1-.1*a)*40+m*2;if(!best||v>best.v)best={v,i,t,b:[a,p,m]}}});return best}}};
function play(name,o={}){const p={...P[name],...o};const S=newGame();S.view='home';const log=[];const kinds=[],ev={};let loans=0,mv=0,k=0,strike=0,quit=0,rests=0;
 while(S.view!=='end'&&k++<90){if(S.view==='event'){const n=S.news,o=dealOpts(S).filter(({o})=>!o.c||o.c(n)<=S.gold);const c=n.id==='cdi'&&p.cdi!==undefined?(o.find(x=>x.i===p.cdi)||o.at(-1)):p.ev?o.find(({o})=>o.c&&o.c(n)<S.gold*.3)||pick(o):pick(o);ev[n.id+c.i]=(ev[n.id+c.i]||0)+1;decide(S,c.i)}if(S.news.k)kinds.push([S.week,S.news.k,S.news.id]);if(S.view==='loan'){loans=1;takeLoan(S);continue}const w=S.week;
  if(!p.stay&&S.era<(p.max||1)&&S.gold>ERAS[S.era+1].cost+p.move){S.era++;S.gold-=ERAS[S.era].cost;if(!mv)mv=w}
  const T=ERAS[S.era].team;if(p.fire&&S.gold<fixed(S)*1.3){const x=S.roster.filter(h=>wage(h)>=30).sort((a,b)=>b.l-a.l)[0];if(x&&rnd()<p.fire)S.roster=S.roster.filter(h=>h!==x)}if(p.buy)for(const u of['cafe','potions','cata'])if(!S.up[u]&&S.gold>UP[u].c+p.buy+(S.era||p.stay?0:0)&&(S.era||p.stay)){S.gold-=UP[u].c;S.up[u]=1}
  if(p.lab&&!p.nolab)lab(S);hire(S,T,p.keep,p);
  const e={w,gold:S.gold,g:S.g,rep:S.rep,out:-1,d:0,era:S.era};log.push(e);
  if(!avail(S).length||(S.g>=p.rest&&S.gold>fixed(S)+60)){rests++;rest(S);if(/Grève/.test(S.msg))strike++;continue}
  const b=p.pick(S,T);if(p.intern){const ob=S.contracts[b.i].obj;if(ob&&ob.k==='cls'&&!b.t.some(x=>x.c===ob.c)){const x=avail(S).find(x=>x.c===ob.c);if(x)b.t[b.t.length-1]=x}}S.ci=b.i;S.team=b.t.map(x=>x.id);S.b=b.b;const pay=S.contracts[b.i].pay;start(S);
  while(S.view==='quest'){if(S.run.ph==='walk'){arrive(S);continue}if(S.run.ph==='end'){toReport(S);continue}const op=EV[S.run.ev[S.run.i]].o,ok=op.map((x,i)=>i).filter(i=>!op[i][3]||alive(S,S.run).some(h=>h.c===op[i][3]));choose(S,p.ev?ok.sort((a,b)=>evScore(op[b],pay)-evScore(op[a],pay))[0]:pick(ok));next(S)}
  e.out=S.run.out;e.obj=S.run.obj;e.d=S.run.dead.length;e.net=S.run.net-S.run.cost;endWeek(S);if(/Grève/.test(S.msg))strike++;if(/démissionne/.test(S.msg))quit++}
 return{log,kinds,ev,loans,mv,strike,quit,rests,ko:S.end==='faillite',kow:Math.min(S.week-1,30),gold:S.gold,dead:S.dead.length,rep:S.rep,meth:S.mn,up:Object.keys(S.up).length}}
return{play,N}`)(N)};
const med=a=>{a=[...a].sort((x,y)=>x-y);return a.length?a[a.length>>1]:NaN},avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN;
module.exports.rep=function(E,name,o,det){const r=[];for(let i=0;i<E.N;i++)r.push(E.play(name,o));const pc=x=>Math.round(x*100)+'%';const mvs=r.filter(x=>x.mv).map(x=>x.mv);
 const all=r.flatMap(x=>x.log).filter(e=>e.out>=0);
 console.log(name,JSON.stringify(o||{}),'| faillite',pc(avg(r.map(x=>+x.ko))),'(sem méd',med(r.filter(x=>x.ko).map(x=>x.kow))+')','prêt',pc(avg(r.map(x=>x.loans))),'sauvés',pc(avg(r.filter(x=>x.loans).map(x=>+!x.ko))),'bonus',pc(avg(r.flatMap(x=>x.log).filter(e=>e.obj===true||e.obj===false).map(e=>+e.obj))),'| démén.',pc(mvs.length/r.length),'sem',med(mvs),'| or fin (survivants)',med(r.filter(x=>!x.ko).map(x=>x.gold)),'| réussi/partiel/échec',[2,1,0].map(k=>pc(all.filter(e=>e.out===k).length/all.length)).join(' '),'| morts',avg(r.map(x=>x.dead)).toFixed(0),'rep',avg(r.map(x=>x.rep)).toFixed(0),'grèves',avg(r.map(x=>x.strike)).toFixed(1),'démis',avg(r.map(x=>x.quit)).toFixed(1),'repos',avg(r.map(x=>x.rests)).toFixed(1),'kits',avg(r.map(x=>x.meth)).toFixed(1));
 if(det)for(const[a,b]of[[1,3],[4,6],[7,10],[11,15],[16,20],[21,25],[26,30]]){const e=r.flatMap(x=>x.log).filter(e=>e.w>=a&&e.w<=b),q=e.filter(x=>x.out>=0);console.log('   sem',a+'-'+b,'encore en vie',pc(r.filter(x=>x.log.some(e=>e.w>=a)).length/r.length),'or méd',med(e.map(x=>x.gold)),'gain/sem méd',med(q.map(x=>x.net)),'réussite',pc(q.filter(x=>x.out===2).length/q.length),'morts/mission',avg(q.map(x=>x.d)).toFixed(2),'grogne',Math.round(avg(e.map(x=>x.g))),'rep',Math.round(avg(e.map(x=>x.rep))))}
 return r};
if(require.main===module){const E=module.exports();for(const n of['debutant','normal','expert'])module.exports.rep(E,n,{},1);console.log('\nNormal, mais bons choix pendant les incidents :');module.exports.rep(E,'normal',{ev:1})}
