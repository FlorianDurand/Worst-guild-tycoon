// ---------- MOTEUR : règles et équilibrage, sans aucun accès à la page ----------
// Les données viennent de content.js. L'état S est un objet JSON simple, sauvegardé tel quel.

const R=n=>Math.floor(Math.random()*n),pick=a=>a[R(a.length)],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const WEEKS=30;
// ---------- ACTUALITÉS ----------
// Une seule par semaine, tirée dans : CALM (rien), NEWS (effet passif), REACT (réagit à la partie), DEAL (choix du joueur).
// La même actualité ne revient jamais avant COOL semaines (ou cd, si précisé).
const COOL=6;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const tits=S=>S.roster.filter(h=>wage(h)).sort((a,b)=>b.l-a.l),intern=S=>S.roster.find(h=>h.c==='stagiaire'),room=S=>S.roster.length<ERAS[S.era].roster;
const cn=h=>`${h.n}, ${CLS[h.c].n.toLowerCase()} niv. ${h.l}`,luck=p=>Math.random()<p;
// applique un effet et le note pour l'afficher ; une perte d'or ne vide jamais plus que la caisse
function fx(S,x){if(x.or){const v=Math.max(-Math.max(0,S.gold),x.or);S.gold+=v;S.news.sum.or+=v}if(x.rep){const v=clamp(S.rep+x.rep,0,100)-S.rep;S.rep+=v;S.news.sum.rep+=v}if(x.g){const v=clamp(S.g+x.g,0,100)-S.g;S.g+=v;S.news.sum.g+=v}}
function leave(S,h){S.roster=S.roster.filter(x=>x!==h);S.lab=(S.lab||[]).filter(i=>i!==h.id)}
function bury(S,h,e){leave(S,h);S.dead.push({n:h.n,c:h.c,w:S.week,e});fx(S,{or:perDead(S),g:h.c==='stagiaire'?8:13})}
const join=(S,l=1)=>{const h=hero(S,'stagiaire',l);S.roster.push(h);return h};
const last=(S,n=1)=>(S.hist||[]).slice(-n),recent=(S,w)=>w&&S.week-w<=2;
const party=S=>S.roster.find(h=>h.id===S.news.h);
function setNews(S,k,x,calm){S.nl=S.nl||{};S.nl[x.id]=S.week;S.news={id:x.id,k,sum:{or:0,rep:0,g:0},...(x.e||{}),...(x.set?x.set(S):{})};
 if(k==='deal'){S.view='event';return}if(x.f)fx(S,x.f);if(x.go)x.go(S);S.news.t=typeof x.t==='function'?x.t(S):x.t}
function draftNews(S,calm){const ok=x=>(!S.nl||S.nl[x.id]===undefined||S.week-S.nl[x.id]>=(x.cd||COOL))&&(!x.if||x.if(S)),P=L=>L.filter(ok),r=Math.random();
 const first=!calm&&DEAL.find(x=>x.prio&&ok(x));if(first)return setNews(S,'deal',first);
 const re=P(REACT);if(re.length&&luck(.4))return setNews(S,'react',pick(re));
 const de=P(DEAL);if(!calm&&S.week>2&&de.length&&r<.34)return setNews(S,'deal',pick(de));
 const ne=P(NEWS);if(ne.length&&r<.74)return setNews(S,'news',pick(ne));
 const q=P(CALM.map((t,i)=>({id:'c'+i,t})));setNews(S,'calm',pick(q.length?q:[{id:'c0',t:CALM[0]}]))}
const deal=S=>DEAL.find(x=>x.id===S.news.id),dealOpts=S=>{const h=party(S);return deal(S).o.map((o,i)=>({i,o})).filter(({o})=>!o.if||o.if(S,S.news,h))};
function decide(S,i){const o=deal(S).o[i],t=o.f(S,S.news,party(S));S.news.t=t;S.news.k='done';S.view='home'}
const rentOf=S=>ERAS[S.era].rent+(S.news.rent||0);
const tier=(T,v)=>T.filter(x=>v>=x[0]).pop();
const gen=c=>c.kind==='royal'||c.kind==='noble'?1.4:GEN[c.who]??1;
function objective(S,c){if(c.kind==='usurier')return null;
 const k=c.kind==='louche'?pick(['mort','duo','eco']):pick(['cls','cls','zero','zero','pro','duo','eco','pub','form']),m=OBJ[k].m*(c.kind==='noble'||c.kind==='royal'?1.4:1),o={k};
 if(k==='cls'){const own=S.roster.map(h=>h.c).filter(x=>x!=='stagiaire'&&x!=='squelette');o.c=own.length&&Math.random()<.6?pick(own):pick(['guerrier','mage','voleur','barde','clerc'])}
 const w=gen(c)&&Math.random()<.55?'or':pick(['rep','g']);
 if(w==='or')o.or=Math.max(10,Math.round(c.pay*.2*OBJ[k].m*gen(c)/5)*5);else if(w==='rep')o.rep=Math.round(4*m);else o.g=-Math.round(9*m);return o}
const objText=o=>OBJ[o.k].t(o),objGain=o=>o.or?`+${o.or}\u00a0po`:o.rep?`+${o.rep}\u00a0réputation`:`−${-o.g}\u00a0grogne`;
const special=S=>S.rep<25?'louche':S.rep>=70?'royal':S.rep>=45?'noble':'';
function hero(S,c,l=1){return{id:S.nid++,n:pick(NAMES),c,l}}
const wage=h=>h.c==='stagiaire'||h.c==='squelette'?0:6+2*h.l+h.l*h.l;
const wages=S=>S.roster.reduce((a,h)=>a+wage(h),0),due=S=>S.loan&&S.week>=S.loan.from?Math.min(S.loan.pay,S.loan.left):0,fixed=S=>wages(S)+rentOf(S)+due(S);
// usurier : une seule fois par partie, remet la caisse à flot, à rembourser une fois et demie en 10 semaines, après 2 semaines de répit
const offer=S=>{const amt=Math.ceil((300-S.gold)/10)*10,left=Math.round(amt*1.5);return{amt,left,pay:Math.ceil(left/10)}};
function takeLoan(S){S.loan=offer(S);S.loan.from=S.week+2;S.gold+=S.loan.amt;S.view='home';S.tab='contrats';newWeek(S)}
const repay=S=>{const d=due(S);if(d)S.loan.left-=d;return d};
const perDead=S=>S.up.assurance?30:-15;// po par mort, squelettes exclus
const price=(S,h)=>Math.round((h.c==='stagiaire'?8:25+18*h.l)*(S.news.hire||1));
function contract(S,kind='',hot){const K=KIND[kind]||{D:1,pay:1,who:CLIENTS},nw=S.news,t=hot&&nw.ty?nw.ty[0]:R(6),p=hot&&nw.pl!==undefined?nw.pl:R(5),k=pick([.7,1,1.35]),D=Math.round(K.D*(24+S.week*4+S.week*S.week*.2+S.era*20)*k*(.92+Math.random()*.16));
 return{t,p,D,kind,risk:Math.min(3,(k<1?1:k>1?3:2)+(nw.pl===p?1:0)),who:pick(K.who),txt:pick(PITCH[t]),pay:Math.round((80+D*1.6)*(.8+S.rep/125)*(S.news.pay||1)*(k>1?1.15:1)*[1,1.35,1.6][S.era]*(nw.ty&&nw.ty[0]===t?nw.ty[1]:1)*(nw.pl===p?1.25:1)*K.pay*(.86+Math.random()*.3)/5)*5}}
function newWeek(S,calm){if(S.week===1)S.news={k:'news',t:'Ouverture de la guilde. Le stock de cercueils est livré.'};else draftNews(S,calm);
 S.contracts=[];for(const i of[0,1,2]){let c,n=0;do c=contract(S,i===2?special(S):i===0&&S.loan&&S.loan.left>0?'usurier':'',i===1);while(n++<20&&S.contracts.some(x=>x.t===c.t||Math.abs(x.pay-c.pay)<10));c.obj=objective(S,c);if(c.obj&&S.contracts.some(x=>x.obj&&x.obj.k===c.obj.k))c.obj=objective(S,c);S.contracts.push(c)}const cl=['guerrier','mage','voleur','barde','clerc'].filter(k=>k!==S.news.no);
 const lo=S.rep<25,up=S.rep>=70?2:S.rep>=45?1:0;S.cand=(lo?[0,1]:[0,1,2]).map(()=>hero(S,pick(cl),lo?1:1+up+R(1+Math.ceil(S.week/6))))}
// ---------- ATELIER : des employés retirés des missions produisent des points chaque semaine ----------
const NEED=[10,20,32],PCOST=[50,100,180],LOAD=[0,4,7],LABMAX=[0,2,3];
const LAB0=()=>({tech:[0,0,0],meth:[],lab:[],proj:null,mk:[0,0,0],mid:0,mn:0,ldot:0,tnew:0,sec:''});
const inLab=S=>S.roster.filter(h=>S.lab.includes(h.id)),avail=S=>S.roster.filter(h=>!S.lab.includes(h.id));
const labPts=h=>h.c==='stagiaire'?3:h.c==='squelette'?2:h.c==='mage'?Math.round(4+h.l*1.5):2+h.l;
const sum=a=>a.reduce((x,y)=>x+y,0),mkNeed=p=>4+3*sum(p),mkCost=p=>20*sum(p);
const canPart=(S,i)=>{const l=S.tech[i];return l<3&&!S.proj&&S.gold>=PCOST[l]&&(l<2||S.era>1)};
function research(S,i){const l=S.tech[i];S.gold-=PCOST[l];S.proj={i,n:PARTS[i][l],pts:0,need:NEED[l]}}
function build(S){const p=[...S.mk];S.gold-=mkCost(p);S.mn++;S.tnew=0;S.proj={p,n:`Kit ${pick(['Rapière','Bélier','Sans-Regret','Tête-Baissée','Synergie','Grand-Saut'])} v${S.mn}`,pts:0,need:mkNeed(p)}}
function labWeek(S){S.lmsg='';const T=inLab(S);S.lab=T.map(h=>h.id);const P=S.proj;if(!P||!T.length)return;P.pts+=sum(T.map(labPts));
 for(const h of T)if(h.c==='stagiaire'&&Math.random()<.12){S.roster=S.roster.filter(x=>x!==h);S.lab=S.lab.filter(x=>x!==h.id);S.dead.push({n:h.n,c:h.c,w:S.week,e:'A testé le prototype. Le prototype va bien.'});S.g=clamp(S.g+8,0,100);P.pts+=3;S.lmsg+=`${h.n} (stagiaire) a péri à l’atelier. Résultats très instructifs. `}
 if(P.pts>=P.need){if(P.p){const m={id:S.nid++,n:P.n,p:P.p,f:1};S.meth=[...S.meth,m].slice(-3);S.mid=m.id;S.lmsg+=`${P.n} est prêt à l’emploi.`}else{S.tech[P.i]++;S.lmsg+=`Découverte : ${P.n}. Vous pouvez l’intégrer dans un nouveau kit.`;S.tnew=1}S.proj=null}if(S.lmsg)S.ldot=1}
// un kit ajoute 2 crans (20 po) de budget par niveau, multipliés par sa fraîcheur
const eff=S=>{const m=S.meth.find(x=>x.id===S.mid);return S.b.map((v,i)=>v+(m?m.p[i]*2*m.f:0))};
const NAME0='Chair à canon SARL';
function newGame(name=NAME0){const S={v:1,name,week:1,gold:260,rep:30,g:10,era:0,nid:1,roster:[],dead:[],up:{},know:{},done:0,ok:0,view:'intro',tab:'contrats',b:[1,2,1],team:[],...LAB0()};
 S.roster=[hero(S,'guerrier'),hero(S,'voleur'),hero(S,'stagiaire'),hero(S,'stagiaire')];newWeek(S);return S}
// partie avancée pour essayer l'atelier ; back garde la vraie partie du joueur
function demoGame(back){const S=newGame(back.name);Object.assign(S,{back,view:'home',week:12,era:1,gold:620,rep:48,g:34,done:11,ok:8,up:{assurance:1},tab:'atelier',tech:[1,2,1],mk:[2,1,1].map((v,i)=>Math.min(v,[1,2,1][i])),mn:1});
 S.roster=[['mage',4],['guerrier',4],['voleur',3],['barde',3],['clerc',2],['stagiaire',2],['stagiaire',1]].map(([c,l])=>hero(S,c,l));S.lab=[S.roster[0].id,S.roster[5].id];
 S.meth=[{id:S.nid++,n:'Kit Bélier v1',p:[1,2,1],f:.76}];S.mid=S.meth[0].id;S.proj={i:0,n:PARTS[0][1],pts:7,need:NEED[1]};
 for(const k of['guerrier','voleur','barde','mage','stagiaire'])for(const i of[0,1,2,3]){S.know[k+'q'+i]=1;S.know[k+'p'+i]=1}
 S.dead=[2,3,3,5,6,7,8,9,11].map((w,i)=>({n:pick(NAMES),c:i%4===3?'guerrier':'stagiaire',w,e:pick(CAUSES)}));newWeek(S,true);S.lmsg='';return S}
const aff=(h,c)=>CLS[h.c].q[c.t]+CLS[h.c].p[c.p];
const known=(S,h,c)=>(S.know[h.c+'q'+c.t]?CLS[h.c].q[c.t]:0)+(S.know[h.c+'p'+c.p]?CLS[h.c].p[c.p]:0);
const pow=(h,a)=>(h.c==='stagiaire'?4+2*h.l:7+4*h.l)*Math.max(.3,1+.22*a);
function ratio(S,c,team,b,f){let s=team.reduce((x,h)=>x+pow(h,f(h)),0);if(team.length>2&&new Set(team.map(h=>h.c)).size===team.length)s*=1.1;if(S.up.cata)s*=1.12;if(S.g>=30)s*=.92;
 return s/c.D+b.reduce((x,v,i)=>x+v*FOCUS[c.t][i]*.018,0)+(S.news.q||0)}
const cost=S=>S.b.reduce((a,v)=>a+v*10,0);
const alive=(S,r)=>r.team.map(i=>S.roster.find(h=>h.id===i)).filter(Boolean);
const SHIELD=.6;
function kill(S,r,h){// un stagiaire vivant prend la place d'un titulaire dans SHIELD des cas
 const shield=h.c!=='stagiaire'&&luck(SHIELD)&&alive(S,r).find(x=>x.c==='stagiaire');if(shield)h=shield;
 S.roster=S.roster.filter(x=>x!==h);const d={n:h.n,c:h.c,w:S.week,e:pick(CAUSES),s:!!shield};S.dead.push(d);r.dead.push(d);
 S.g=clamp(S.g+(h.c==='stagiaire'?8:h.c==='squelette'?1:13),0,100);
 if(S.up.necro&&h.c!=='squelette'&&Math.random()<.5){r.back.push({id:S.nid++,n:h.n,c:'squelette',l:h.l})}}
// ce qui a coûté ou rapporté le plus de qualité, pour que les avis disent vrai
function diagnose(S,c,team,b,sab){const f=team.reduce((x,h)=>x+pow(h,0),0)/c.D,A=team.map(h=>({c:h.c,v:(pow(h,aff(h,c))-pow(h,0))/c.D})).sort((x,y)=>x.v-y.v),
 bad=[['power',1-f],['aff',-A[0].v,A[0].c],...[0,1,2].map(i=>['b'+i,FOCUS[c.t][i]*(4-b[i])*.018]),['late',S.g>=30?f*.08:0]],
 good=[['power',f-1],['aff',A.at(-1).v,A.at(-1).c],...[0,1,2].map(i=>['b'+i,FOCUS[c.t][i]*b[i]*.018])];
 if(S.news.q<0)bad.push(['news',-S.news.q]);if(S.news.q>0)good.push(['news',S.news.q]);if(sab)bad.push(['sab',FOCUS[c.t][0]*S.b[0]*.018+.05]);return{bad,good}}
function reviews(S,r){const c=r.c,n=r.dead.length,no=v=>clamp(Math.round(v+(Math.random()-.5)*1.6),1,10),b=r.b,q=r.q,L=r.diag||{bad:[['b1',1]],good:[['b1',1]]},side=q<1?'bad':'good',
  [k,,cl]=[...L[side],['ev',side==='bad'?-r.dq:r.dq]].sort((x,y)=>y[1]-x[1])[0],place=PLACES[c.p].toLowerCase(),
  main=k==='aff'?(side==='bad'?[`Qui a eu l’idée d’envoyer un ${CLS[cl].n.toLowerCase()} ici ?`,`${CLS[cl].n} peu adapté : ${TYPES[c.t].toLowerCase()}, ${place}`]:[`Le ${CLS[cl].n.toLowerCase()} était dans son élément.`,`${CLS[cl].n} très adapté : ${TYPES[c.t].toLowerCase()}, ${place}`]):CAUSE[side][k];
 const gaz=b[2]<=1?['Nous avons appris la mission par un corbeau.','Budget communication faible']:q<.6?['Un fiasco, mais quel dossier de presse.','La communication a limité la casse']:b[2]>=4?['Le portrait officiel occupe trois pages.','Gros budget communication']:['Un exploit correct, correctement raconté.','Qualité de la mission et communication'];
 const fam=!n?['Il est rentré manger. Merci.','Aucun mort']:S.up.nda?['Nous n’avons rien à déclarer.','Clause de silence']:r.dead.some(d=>d.s)?['On nous dit qu’il a été « poussé vers l’avant ».','Stagiaire sacrifié pour un titulaire']:r.evd?['Il paraît que c’était votre idée.','Mort pendant un incident']:b[0]<=1?['Son casque était un saladier.','Équipement trop faible pour protéger l’équipe']:c.risk>2?['Vous aviez écrit « sortie découverte ».','Contrat à risque mortel']:['Le panier garni était incomplet.','Un mort de trop'];
 const syn=n>1?['Nous comptons les gilets. Il en manque.',`${n} morts en une mission`]:S.g>=50?['Le personnel affûte ses banderoles.','Grogne trop élevée']:b[0]<=1?['Un bouclier pour trois, ce n’est pas un planning.','Budget équipement faible']:n?['Un mort. Nous avons préparé un tract.','Un mort']:['Presque conforme. Suspect.','Aucun mort, équipement correct'];
 return[[c.who,no(1.5+q*5.5+b[2]*.2),main],['La Gazette',no(1+q*4.5+b[2]*.7),gaz],['Les familles',no(n?4-n+(S.up.nda?4:0)+b[2]*.2:8.5),fam],['Le syndicat',no(8-n*2+b[0]*.4-S.g/40),syn]].map(([w,s,x])=>({w,s,t:'«\u00a0'+x[0]+'\u00a0»',h:x[1]}))}
function start(S){const c=S.contracts[S.ci],T=alive(S,{team:S.team}),sab=S.g>=70&&Math.random()<.4,B=eff(S),M=S.meth.find(x=>x.id===S.mid);if(sab)B[0]=0;if(M)M.f=Math.max(.3,M.f-.08);S.gold-=cost(S);const e=[...EV.keys()].sort(()=>Math.random()-.5).slice(0,2);
 S.run={c,tc:T.map(h=>h.c),pb:[...S.b],team:[...S.team],n:S.team.length,cls:[...new Set(alive(S,{team:S.team}).map(h=>h.c))],b:B,sab,diag:diagnose(S,c,T,B,sab),cost:cost(S),dq:0,or:0,rep:0,dead:[],back:[],ev:e,i:0,res:null,
  base:ratio(S,c,T,B,h=>aff(h,c))};S.run.ph='walk';S.run.say=chat(S,S.run,false);S.view='quest'}
function choose(S,k){const r=S.run,o=EV[r.ev[r.i]].o[k],x=o[2];r.dq+=x.q||0;r.or+=x.or||0;r.rep+=x.rep||0;S.g=clamp(S.g+(x.g||0),0,100);
 let d=r.dead.length;const a=alive(S,r);if(x.kill&&a.length&&Math.random()<x.kill)kill(S,r,pick(a));r.res={t:o[1],x,d:r.dead.slice(d)}}
// une mission alterne marche (ph 'walk') et incident (ph 'event'), puis finit devant l'objectif (ph 'end') avant le rapport
function next(S){const r=S.run;const mort=r.res?.d.length>0;r.res=null;r.i++;if(!alive(S,r).length)finish(S);else{r.ph='walk';r.say=chat(S,r,mort)}}
const toReport=S=>{S.view='report'};
function arrive(S){const r=S.run;if(r.i>=2)finish(S);else r.ph='event'}
// réplique de marche : après un mort, sur le lieu, selon la classe, ou passe-partout
function chat(S,r,mort){const T=alive(S,r);if(!T.length)return null;const h=pick(T),x=Math.random(),L=mort&&x<.75?WALK.mort:T.length===1&&x<.6?WALK.seul:x<.4?WALK.lieu[r.c.p]:x<.8?WALK.cls[h.c]:WALK.tous;
 const ok=L.filter(t=>t!==r.say?.t);return{h:h.id,t:pick(ok.length?ok:L)}}
function finish(S){const r=S.run,c=r.c;r.evd=r.dead.length;let q=clamp(r.base,0,1.5)+r.dq+(Math.random()-.5)*.2;
 if(!alive(S,r).length)q=Math.min(q,.5);
 const clerc=r.cls.includes('clerc')?.75:1;
 for(const h of alive(S,r)){const p=c.risk/2*(.13+.33*Math.max(0,1.15-q))*Math.max(.3,1-.1*r.b[0])*CLS[h.c].risk*clerc*(S.up.potions?.75:1);if(S.roster.includes(h)&&Math.random()<p)kill(S,r,h)}
 r.q=q;r.out=q>=.9?2:q>=.6?1:0;const n=r.dead.length;
 r.pay=[0,Math.round(c.pay/2),c.pay][r.out];
 // un objectif bonus ne compte que si la mission n'est pas ratée
 const o=c.obj;r.obj=o?(r.out>0&&!!OBJ[o.k].ok({cls:r.tc||[],b:r.pb||r.b,cost:r.cost,dead:r.dead.length},o)):null;r.bon=r.obj&&o.or||0;
 const real=r.dead.filter(d=>d.c!=='squelette').length;r.ins=real*perDead(S);
 r.wages=S.roster.reduce((a,h)=>a+wage(h),0);r.rent=rentOf(S);
 r.avis=reviews(S,r);
 r.avg=r.avis.reduce((a,x)=>a+x.s,0)/4;r.drep=Math.round((r.avg-5.8)*1.6)*(c.kind==='noble'||c.kind==='royal'?2:1)-(c.kind==='louche'?4:0)+r.rep+(r.obj&&c.obj.rep||0);if(r.obj&&c.obj.g)S.g=clamp(S.g+c.obj.g,0,100);S.rep=clamp(S.rep+r.drep,0,100);
 r.new=[];for(const k of r.cls)for(const[id,l,v]of[[k+'q'+c.t,TYPES[c.t],CLS[k].q[c.t]],[k+'p'+c.p,PLACES[c.p],CLS[k].p[c.p]]])if(!S.know[id]){S.know[id]=1;r.new.push([CLS[k].n,l,v])}
 r.ups=[];if(r.out)for(const h of alive(S,r))if(Math.random()<.3+.25*r.out&&h.l<(h.c==='stagiaire'?3:9)){h.l++;r.ups.push(h.n)}
 S.roster.push(...r.back);r.loan=repay(S);r.net=r.bon+r.pay+r.or+r.ins-r.wages-r.rent-r.loan;S.gold+=r.net;S.hist=[...(S.hist||[]),{w:S.week,out:r.out,d:r.dead.length,kind:c.kind||''}].slice(-6);S.done++;if(r.out===2)S.ok++;r.ph='end'}
function endWeek(S){S.run=null;S.team=[];S.msg='';labWeek(S);S.g=clamp(S.g-(S.up.cafe?8:4),0,100);
 if(S.g>=90){S.gold-=100;S.week++;S.g=45;S.strikeW=S.week;S.msg='Grève ! Le personnel a bloqué l’entrée avec des cercueils : 100 po et une semaine perdues.'}
 else if(S.g>=50&&Math.random()<1/3){const h=S.roster.filter(h=>wage(h)).sort((a,b)=>b.l-a.l)[0];if(h){S.roster=S.roster.filter(x=>x!==h);S.g=clamp(S.g-5,0,100);S.msg=`${h.n} (${CLS[h.c].n.toLowerCase()} niv. ${h.l}) démissionne. Sa lettre fait un mot, et il est grossier.`}}
 S.week++;if(S.gold<0&&!S.loan&&S.week<=WEEKS){S.view='loan';return}if(S.gold<0){S.view='end';S.end='faillite';return}if(S.week>WEEKS){S.view='end';S.end='bilan';return}
 S.view='home';S.tab='contrats';newWeek(S)}
function rest(S){S.gold-=wages(S)+rentOf(S)+repay(S);S.g=clamp(S.g-12,0,100);endWeek(S)}
