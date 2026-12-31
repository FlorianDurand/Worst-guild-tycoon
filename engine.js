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
function leave(S,h){S.roster=S.roster.filter(x=>x!==h);gone(S)}
function bury(S,h,e){leave(S,h);S.dead.push({n:h.n,c:h.c,w:S.week,e});fx(S,{or:perDead(S),g:h.c==='stagiaire'?8:13})}
const join=(S,l=1)=>{const h=hero(S,'stagiaire',l);S.roster.push(h);return h};
const last=(S,n=1)=>(S.hist||[]).slice(-n),recent=(S,w)=>w&&S.week-w<=2;
const party=S=>S.roster.find(h=>h.id===S.news.h);
function setNews(S,k,x,calm){S.nl=S.nl||{};S.nl[x.id]=S.week;S.news={id:x.id,k,sum:{or:0,rep:0,g:0},...(x.e||{}),...(x.set?x.set(S):{})};
 if(k==='deal'){S.view='event';return}if(x.f)fx(S,x.f);if(x.go)x.go(S);S.news.t=typeof x.t==='function'?x.t(S):x.t}
function draftNews(S,calm){if(S.week===WEEKS-2&&!S.free)return setNews(S,'news',{id:'bilan',t:'Les actionnaires viendront compter dans trois semaines. L’or, la réputation, et si possible pas les tombes.'});
 const ok=x=>(!S.nl||S.nl[x.id]===undefined||S.week-S.nl[x.id]>=(x.cd||COOL))&&(!x.if||x.if(S)),P=L=>L.filter(ok),r=Math.random();
 const first=!calm&&DEAL.find(x=>x.prio&&ok(x));if(first)return setNews(S,'deal',first);
 const re=P(REACT);if(re.length&&luck(.4))return setNews(S,'react',pick(re));
 const de=P(DEAL);if(!calm&&S.week>2&&de.length&&r<.34)return setNews(S,'deal',pick(de));
 const ne=P(NEWS);if(ne.length&&r<.74)return setNews(S,'news',pick(ne));
 const q=P(CALM.map((t,i)=>({id:'c'+i,t})));setNews(S,'calm',pick(q.length?q:[{id:'c0',t:CALM[0]}]))}
const deal=S=>DEAL.find(x=>x.id===S.news.id),dealOpts=S=>{const h=party(S);return deal(S).o.map((o,i)=>({i,o})).filter(({o})=>!o.if||o.if(S,S.news,h))};
function decide(S,i){logw(S,'e',S.news.id,i);const o=deal(S).o[i],t=o.f(S,S.news,party(S));S.news.t=t;S.news.k='done';S.view='home'}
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
const wages=S=>S.roster.reduce((a,h)=>a+wage(h),0),due=S=>S.loan&&S.week>=S.loan.from?Math.min(S.loan.pay,S.loan.left):0,fixed=S=>wages(S)+fees(S)+rentOf(S)+due(S);
// usurier : une seule fois par partie, remet la caisse à flot, à rembourser une fois et demie en 10 semaines, après 2 semaines de répit
const offer=S=>{const amt=Math.ceil((300-S.gold)/10)*10,left=Math.round(amt*1.5);return{amt,left,pay:Math.ceil(left/10)}};
// valeur de la guilde : le score final, figé à la semaine 30 même si le joueur continue
const worthOf=S=>({or:Math.max(0,S.gold),rep:S.rep*10,era:S.era*400,leg:resale(S),dette:S.loan?-S.loan.left:0}),gross=S=>Math.max(0,sum(Object.values(worthOf(S)))),value=S=>Math.round(gross(S)*(S.ipo?S.ipo.part:100)/100);
const rankName=(end,v)=>end==='faillite'?'Faillite':end==='remercie'?'Remercié':ENDS.filter(x=>v>=x[0]).pop()[1];
// continuer après le bilan : plus de limite, la difficulté monte toujours
function goOn(S){S.free=1;S.end=null;S.msg='';openWeek(S)}
// moments forts de la cérémonie de clôture
const best=S=>[...S.roster].sort((a,b)=>(b.m||0)-(a.m||0)||b.l-a.l)[0];
const dumbest=S=>{const L=S.dead.filter(d=>!CAUSES.includes(d.e)),D=L.length?L:S.dead;return D[S.nid%Math.max(1,D.length)]};
// dernier recours : Grattesou rachète les recettes de légende à venir à moitié prix, autant de fois qu'il le faut
const ahead=S=>(S.tails||[]).reduce((a,x)=>a+sum(x.left),0),resale=S=>Math.floor(ahead(S)/2);
const canSell=S=>resale(S)>0&&S.gold+resale(S)>=0;
function sellTails(S){const v=resale(S),n=S.tails[0].name;logw(S,'s',v);S.gold+=v;S.tails=[];S.msg=`Maître Grattesou possède désormais « ${esc(n)} ». Il vous en a donné ${v} po, et compte bien en gagner le double.`;openWeek(S)}
// caisse en fin de semaine si rien ne rentre d'autre que la légende en cours
const endGold=(S,spent=0)=>S.gold-spent-fixed(S)+income(S);
function takeLoan(S){logw(S,'p');S.loan=offer(S);S.loan.from=S.week+2;S.gold+=S.loan.amt;openWeek(S)}
const repay=S=>{const d=due(S);if(d)S.loan.left-=d;return d};
// prestations : nombre limité par niveau de guilde, pour obliger à choisir un style
const SLOTS=[1,3,5],FEE=10,PAYOUT=30,POTION=.55,CATA=1.17,NECRO=.4;
const upN=S=>Object.keys(S.up).length,canUp=(S,k)=>!S.up[k]&&upN(S)<SLOTS[S.era]&&S.gold>=UP[k].c;
const fees=S=>S.up.assurance?FEE:0;
const perDead=S=>S.up.assurance?PAYOUT:-15;// po par mort, squelettes exclus
const price=(S,h)=>Math.round((h.c==='stagiaire'?8:25+18*h.l)*(S.news.hire||1));
// après la semaine 8, les quêtes se durcissent de 4,5 % par semaine sans payer davantage
const HARD=.045;
function contract(S,kind='',hot){const K=KIND[kind]||{D:1,pay:1,who:CLIENTS},nw=S.news,t=hot&&nw.ty?nw.ty[0]:R(6),p=hot&&nw.pl!==undefined?nw.pl:R(5),k=pick([.7,1,1.35]),D=Math.round(K.D*(24+S.week*4+S.week*S.week*.2+S.era*20)*k*(.92+Math.random()*.16));
 return{t,p,D:Math.round(D*hard(S.week)),kind,risk:Math.min(3,(k<1?1:k>1?3:2)+(nw.pl===p?1:0)),who:pick(K.who),txt:pick(PITCH[t]),pay:Math.round(worth(S,D)*(S.news.pay||1)*(k>1?1.15:1)*(nw.ty&&nw.ty[0]===t?nw.ty[1]:1)*(nw.pl===p?1.25:1)*K.pay*(.86+Math.random()*.3)/5)*5}}
function newWeek(S,calm){if(S.week===1)S.news={k:'news',t:'Ouverture de la guilde. Le stock de cercueils est livré.'};else draftNews(S,calm);
 S.contracts=[];for(const i of[0,1,2]){let c,n=0;do c=contract(S,i===2?special(S):i===0&&S.loan&&S.loan.left>0?'usurier':'',i===1);while(n++<20&&S.contracts.some(x=>x.t===c.t||Math.abs(x.pay-c.pay)<10));c.obj=objective(S,c);if(c.obj&&S.contracts.some(x=>x.obj&&x.obj.k===c.obj.k))c.obj=objective(S,c);S.contracts.push(c)}const cl=['guerrier','mage','voleur','barde','clerc'].filter(k=>k!==S.news.no);
 const lo=S.rep<25,up=S.rep>=70?2:S.rep>=45?1:0;S.cand=(lo?[0,1]:[0,1,2]).map(()=>hero(S,pick(cl),lo?1:1+up+R(1+Math.ceil(S.week/6))))}
// ---------- JOURNAL : une ligne courte par décision, pour comprendre une partie à partir de son code ----------
// [type, semaine, or, réputation, grogne, niveau, effectif, ...détails] ; m mission, a atelier, r repos, e événement, u achat, d déménagement, p prêt
const logw=(S,k,...x)=>{(S.log=S.log||[]).push([k,S.week,S.gold,S.rep,S.g,S.era,S.roster.length,...x])};
// ---------- ATELIER : chaque semaine, toute la guilde part en mission OU travaille à l'atelier ----------
// NEED : semaines par niveau de découverte ; un kit en demande KITW. Un stagiaire cobaye fait avancer deux fois plus vite, au risque d'y rester.
const NEED=[1,2,3],KITW=1,PCOST=[50,100,180],LOAD=[0,4,7],COBAYE=.35;
const LAB0=()=>({tech:[0,0,0],meth:[],proj:null,mk:[0,0,0],mid:0,mn:0,tnew:0,sec:'',log:[]});
const sum=a=>a.reduce((x,y)=>x+y,0),mkCost=p=>20*sum(p);
const canPart=(S,i)=>{const l=S.tech[i];return l<3&&!S.proj&&S.gold>=PCOST[l]&&(l<2||S.era>1)};
function research(S,i){const l=S.tech[i];S.gold-=PCOST[l];S.proj={i,n:PARTS[i][l],pts:0,need:NEED[l]}}
function build(S){const p=[...S.mk];S.gold-=mkCost(p);S.mn++;S.tnew=0;S.proj={p,n:`Kit ${pick(['Rapière','Bélier','Sans-Regret','Tête-Baissée','Synergie','Grand-Saut'])} v${S.mn}`,pts:0,need:KITW}}
function workWeek(S,cobaye){const P=S.proj,h=cobaye&&intern(S);let t='';logw(S,'a',P.n,h?1:0);took(S,income(S));S.gold+=collect(S)-wages(S)-fees(S)-rentOf(S)-repay(S);P.pts+=h?2:1;
 if(h&&luck(COBAYE)){leave(S,h);S.dead.push({n:h.n,c:h.c,w:S.week,e:'A testé le prototype. Le prototype va bien.'});S.g=clamp(S.g+8,0,100);S.gold+=perDead(S);t=`${h.n} n’a pas survécu au prototype. Résultats très instructifs. `}
 else if(h)t=`${h.n} a testé le prototype. Il voit double, mais il voit. `;
 if(P.pts>=P.need){if(P.p){const m={id:S.nid++,n:P.n,p:P.p,f:1};S.meth=[...S.meth,m].slice(-3);S.mid=m.id;t+=`${P.n} est prêt à l’emploi.`}else{S.tech[P.i]++;t+=`Découverte : ${P.n}. Vous pouvez l’intégrer dans un nouveau kit.`;S.tnew=1}S.proj=null}
 else t+=`${P.n} avance : ${P.pts} semaine${P.pts>1?'s':''} sur ${P.need}.`;
 endWeek(S);S.lmsg=t;S.tab='atelier';S.sec=''}
// projets commencés avec l'ancien système de points
const oldLab=S=>{const P=S.proj;if(P&&P.need>3){const n=P.p?KITW:NEED[S.tech[P.i]];P.pts=Math.min(n-1,Math.floor(P.pts/P.need*n));P.need=n}delete S.lab;return S};
// un kit ajoute KIT crans de budget par niveau, multipliés par sa fraîcheur
const KIT=3;
const eff=S=>{const m=S.meth.find(x=>x.id===S.mid);return S.b.map((v,i)=>v+(m?m.p[i]*KIT*m.f:0))};
const NAME0='Chair à canon SARL';
function newGame(name=NAME0){const S={v:1,name,week:1,gold:260,rep:30,g:10,era:0,nid:1,roster:[],dead:[],up:{},know:{},done:0,ok:0,view:'intro',tab:'contrats',b:[1,2,1],team:[],...LAB0(),...EX0()};
 S.roster=[hero(S,'guerrier'),hero(S,'voleur'),hero(S,'stagiaire'),hero(S,'stagiaire')];newWeek(S);return S}
// partie avancée pour essayer l'atelier ; back garde la vraie partie du joueur
function demoGame(back){const S=newGame(back.name);Object.assign(S,{back,view:'home',week:12,era:1,gold:620,rep:48,g:34,done:11,ok:8,up:{assurance:1},tab:'atelier',tech:[1,2,1],mk:[2,1,1].map((v,i)=>Math.min(v,[1,2,1][i])),mn:1});
 S.roster=[['mage',4],['guerrier',4],['voleur',3],['barde',3],['clerc',2],['stagiaire',2],['stagiaire',1]].map(([c,l])=>hero(S,c,l));
 S.meth=[{id:S.nid++,n:'Kit Bélier v1',p:[1,2,1],f:.76}];S.mid=S.meth[0].id;S.proj={i:0,n:PARTS[0][1],pts:1,need:NEED[1]};
 for(const k of['guerrier','voleur','barde','mage','stagiaire'])for(const i of[0,1,2,3]){S.know[k+'q'+i]=1;S.know[k+'p'+i]=1}
 S.dead=[2,3,3,5,6,7,8,9,11].map((w,i)=>({n:pick(NAMES),c:i%4===3?'guerrier':'stagiaire',w,e:pick(CAUSES)}));newWeek(S,true);S.lmsg='';return S}
const aff=(h,c)=>CLS[h.c].q[c.t]+CLS[h.c].p[c.p];
const known=(S,h,c)=>(S.know[h.c+'q'+c.t]?CLS[h.c].q[c.t]:0)+(S.know[h.c+'p'+c.p]?CLS[h.c].p[c.p]:0);
const pow=(h,a)=>(h.c==='stagiaire'?4+2*h.l:7+4*h.l)*Math.max(.3,1+.22*a);
function ratio(S,c,team,b,f){let s=team.reduce((x,h)=>x+pow(h,f(h)),0);if(team.length>2&&new Set(team.map(h=>h.c)).size===team.length)s*=1.1;if(S.up.cata)s*=CATA;if(S.g>=30)s*=.92;
 return s/c.D+b.reduce((x,v,i)=>x+v*FOCUS[c.t][i]*.018,0)+(S.news.q||0)}
// un cran de budget coûte environ 4 % du contrat, 10 po au minimum : il pèse autant en fin de partie qu'au début
// ---------- EXPÉDITIONS MAISON : la guilde invente sa quête, paie d'avance, et gagne pendant plusieurs semaines ----------
// Jugée par rapport au record de la guilde (S.rec, en points) : la barre monte avec le joueur. S.pub : goûts du public, tirés à chaque partie.
const EX0=()=>({ipo:null,rec:0,tails:[],exn:0,lastT:-1,combo:{},ex:{t:0,p:0,name:''},pub:[...Array(30).keys()].map(i=>i%3-1).sort(()=>Math.random()-.5)});
const FIRST=.85;// une première légende rapporte un peu moins
const TAIL=[.4,.28,.2,.12],TASTE=[.85,1,1.15],GAIN=[0,.05,.1,.28,.5,.8,1.1,1.55,2.1,2.65,3.3];
const hard=w=>1+Math.max(0,w-8)*HARD,worth=(S,D)=>(80+D*1.6)*(.8+S.rep/125)*[1,1.35,1.65][S.era];
const taste=(S,t,p)=>S.pub[t*5+p],exName=(S,t,p)=>`${pick(LEGEND.t[t])} ${pick(LEGEND.p[p])}`;
// prépare l'expédition comme un contrat, rangé en quatrième position
function plan(S){const{t,p,name}=S.ex,D0=24+S.week*4+S.week*S.week*.2+S.era*20,pay=Math.round(worth(S,D0)/5)*5;
 S.contracts[3]={t,p,D:Math.round(D0*hard(S.week)),kind:'expe',risk:2,who:'Le public',txt:'',pay,mise:Math.round(pay*.2/5)*5,obj:null,name:(name||'').trim().slice(0,32)||exName(S,t,p)};S.ci=3;S.team=[]}
// ce que le public attend : mieux que le record, et au moins le niveau de l'époque
const goalPts=(S,c)=>Math.round(Math.max(S.rec*1.08,c.D*1.4));
const income=S=>(S.tails||[]).reduce((a,x)=>a+(x.left[0]||0),0);
function collect(S){const v=income(S);S.tails=(S.tails||[]).map(x=>({...x,left:x.left.slice(1)})).filter(x=>x.left.length);return v}
// note sur 10 : atteindre l'attente vaut 8, la dépasser de 17 % vaut 10
function judge(S,r,q){const c=r.c,again=S.lastT===c.t,old=goalPts(S,c);
 r.taste=taste(S,c.t,c.p);r.again=again;r.pts=Math.max(1,Math.round(q*c.D*TASTE[r.taste+1]*(again?.88:1)));r.old=old;r.first=!S.rec;r.note=clamp(Math.round(r.pts/old*12-4),1,10);r.best=r.pts>S.rec}
function legend(S,r){const c=r.c,d=Math.min(3,r.dead.filter(x=>x.c!=='squelette').length);r.sad=d;
 r.total=Math.round(worth(S,r.pts/hard(S.week))*GAIN[r.note]*(1+.1*d)*(r.first?FIRST:1));S.tails.push({name:c.name,left:TAIL.map(k=>Math.max(1,Math.round(r.total*k)))});
 if(r.total>(S.top?.total||0))S.top={name:c.name,note:r.note,total:r.total,w:S.week};S.rec=Math.max(S.rec,r.pts);S.lastT=c.t;S.exn++;S.combo[c.t+'-'+c.p]=1;logw(S,'x',c.t,c.p,r.pts,r.old,r.note,r.total)}
const cran=c=>Math.max(10,Math.round((c?.pay||0)*.04/5)*5),cost=S=>sum(S.b)*cran(S.contracts[S.ci])+(S.contracts[S.ci]?.mise||0);
const alive=(S,r)=>r.team.map(i=>S.roster.find(h=>h.id===i)).filter(Boolean);
const SHIELD=.6;
function kill(S,r,h){// un stagiaire vivant prend la place d'un titulaire dans SHIELD des cas
 const shield=h.c!=='stagiaire'&&luck(SHIELD)&&alive(S,r).find(x=>x.c==='stagiaire');if(shield)h=shield;
 leave(S,h);const d={n:h.n,c:h.c,w:S.week,e:pick(CAUSES),s:!!shield};S.dead.push(d);r.dead.push(d);
 S.g=clamp(S.g+(h.c==='stagiaire'?8:h.c==='squelette'?1:13),0,100);
 if(S.up.necro&&h.c!=='squelette'&&luck(NECRO)){r.back.push({id:S.nid++,n:h.n,c:'squelette',l:h.l})}}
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
 return[c.kind==='expe'?[c.who,r.note,r.again?['Encore ? Ils ont déjà fait la même.','Même type de quête que la dernière fois']:r.taste>0?['On veut la suite, et la figurine.','Le public adore ce mélange']:r.taste<0?['Drôle d’endroit pour une histoire pareille.','Le public boude ce mélange']:main]:[c.who,no(1.5+q*5.5+b[2]*.2),main],['La Gazette',no(1+q*4.5+b[2]*.7),gaz],['Les familles',no(n?4-n+(S.up.nda?3:0)+b[2]*.2:8.5),fam],['Le syndicat',no(8-n*2+b[0]*.4-S.g/40),syn]].map(([w,s,x])=>({w,s,t:'«\u00a0'+x[0]+'\u00a0»',h:x[1]}))}
function start(S){const c=S.contracts[S.ci],T=alive(S,{team:S.team}),sab=S.g>=70&&Math.random()<.4,B=eff(S),M=S.meth.find(x=>x.id===S.mid);if(sab)B[0]=0;if(M)M.f=Math.max(.3,M.f-.06);S.gold-=cost(S);const e=[...EV.keys()].sort(()=>Math.random()-.5).slice(0,2);
 S.run={c,tc:T.map(h=>h.c),tq:T.map(h=>h.c[0]+h.c[1]+h.l).join(' ')+(M?' k'+M.p.join(''):''),pb:[...S.b],team:[...S.team],n:S.team.length,cls:[...new Set(alive(S,{team:S.team}).map(h=>h.c))],b:B,sab,diag:diagnose(S,c,T,B,sab),cost:cost(S),dq:0,or:0,rep:0,dead:[],back:[],ev:e,i:0,res:null,
  base:ratio(S,c,T,B,h=>aff(h,c))};S.run.ph='walk';S.run.say=chat(S,S.run,false);S.view='quest'}
function choose(S,k){const r=S.run,o=EV[r.ev[r.i]].o[k],x=o[2];(r.ch=r.ch||[]).push([r.ev[r.i],k]);r.dq+=x.q||0;r.or+=x.or||0;r.rep+=x.rep||0;S.g=clamp(S.g+(x.g||0),0,100);
 let d=r.dead.length;const a=alive(S,r);if(x.kill&&a.length&&Math.random()<x.kill)kill(S,r,pick(a));r.res={t:o[1],x,d:r.dead.slice(d)}}
// une mission alterne marche (ph 'walk') et incident (ph 'event'), puis finit devant l'objectif (ph 'end') avant le rapport
function next(S){const r=S.run;const mort=r.res?.d.length>0;r.res=null;r.i++;if(!alive(S,r).length)finish(S);else{r.ph='walk';r.say=chat(S,r,mort)}}
const toReport=S=>{S.view='report'};
function arrive(S){const r=S.run;if(r.i>=2)finish(S);else r.ph='event'}
// réplique de marche : après un mort, sur le lieu, selon la classe, ou passe-partout
function chat(S,r,mort){const T=alive(S,r);if(!T.length)return null;const h=pick(T),x=Math.random(),L=mort&&x<.75?WALK.mort:T.length===1&&x<.6?WALK.seul:x<.4?WALK.lieu[r.c.p]:x<.8?WALK.cls[h.c]:WALK.tous;
 const ok=L.filter(t=>t!==r.say?.t);return{h:h.id,t:pick(ok.length?ok:L)}}
function finish(S){const r=S.run,c=r.c;r.evd=r.dead.length;const expe=c.kind==='expe';let q=(expe?Math.max(0,r.base):clamp(r.base,0,1.5))+r.dq+(Math.random()-.5)*.2;
 if(!alive(S,r).length)q=Math.min(q,.5);
 const clerc=r.cls.includes('clerc')?.75:1;
 for(const h of alive(S,r)){const p=c.risk/2*(.13+.33*Math.max(0,1.15-q))*Math.max(.3,1-.1*r.b[0])*CLS[h.c].risk*clerc*(S.up.potions?POTION:1);if(S.roster.includes(h)&&Math.random()<p)kill(S,r,h)}
 r.q=q;if(expe)judge(S,r,q);r.out=expe?(r.note>=7?2:r.note>=4?1:0):q>=.9?2:q>=.6?1:0;const n=r.dead.length;
 r.pay=expe?0:[0,Math.round(c.pay/2),c.pay][r.out];
 // un objectif bonus ne compte que si la mission n'est pas ratée
 const o=c.obj;r.obj=o?(r.out>0&&!!OBJ[o.k].ok({cls:r.tc||[],b:r.pb||r.b,cost:r.cost,dead:r.dead.length},o)):null;r.bon=r.obj&&o.or||0;
 const real=r.dead.filter(d=>d.c!=='squelette').length;r.ins=real*perDead(S);
 r.wages=S.roster.reduce((a,h)=>a+wage(h),0);r.rent=rentOf(S);r.fees=fees(S);
 r.avis=reviews(S,r);
 r.avg=r.avis.reduce((a,x)=>a+x.s,0)/4;r.drep=Math.round((r.avg-5.8)*1.6)*(c.kind==='noble'||c.kind==='royal'?2:1)-(c.kind==='louche'?4:0)+r.rep+(r.obj&&c.obj.rep||0);if(r.obj&&c.obj.g)S.g=clamp(S.g+c.obj.g,0,100);S.rep=clamp(S.rep+r.drep,0,100);
 r.new=[];for(const k of r.cls)for(const[id,l,v]of[[k+'q'+c.t,TYPES[c.t],CLS[k].q[c.t]],[k+'p'+c.p,PLACES[c.p],CLS[k].p[c.p]]])if(!S.know[id]){S.know[id]=1;r.new.push([CLS[k].n,l,v])}
 for(const h of alive(S,r))h.m=(h.m||0)+1;r.ups=[];if(r.out)for(const h of alive(S,r))if(Math.random()<.3+.25*r.out&&h.l<(h.c==='stagiaire'?3:9)){h.l++;r.ups.push(h.n)}
 S.roster.push(...r.back);r.loan=repay(S);r.inc=collect(S);if(expe)legend(S,r);r.net=r.inc+r.bon+r.pay+r.or+r.ins-r.wages-r.rent-r.fees-r.loan;
 took(S,r.pay+r.bon+Math.max(0,r.or)+r.inc);if(S.ipo){const I=S.ipo;if(r.out===2)I.ok++;if(expe)I.leg=Math.max(I.leg,r.note);mood(S,[-.08,0,.04][r.out]+(expe&&r.note>7?.06:0),r.out?expe&&r.note>7?'Légende':'':'Échec')}
 S.gold+=r.net;S.hist=[...(S.hist||[]),{w:S.week,out:r.out,d:r.dead.length,kind:c.kind||''}].slice(-6);S.done++;if(r.out===2)S.ok++;
 logw(S,'m',c.t,c.p,c.kind,c.risk,c.D,c.pay,Math.round(q*100),r.out,r.dead.length,(r.pb||[]).join(''),r.cost,(r.tq||''),r.ch||[],c.obj?[c.obj.k,+r.obj]:0,r.net);r.ph='end'}
function endWeek(S){S.run=null;S.team=[];S.msg='';S.lmsg='';S.g=clamp(S.g-(S.up.cafe?8:4),0,100);
 if(S.g>=90){S.gold-=100;S.week++;S.g=45;S.strikeW=S.week;S.msg='Grève ! Le personnel a bloqué l’entrée avec des cercueils : 100 po et une semaine perdues.';if(ruled(S)){mood(S,-.2,'Grève');S.ipo.feet--;S.msg+=' Les actionnaires ont scié un pied de votre fauteuil.'}}
 else if(S.g>=50&&Math.random()<1/3){const h=S.roster.filter(h=>wage(h)).sort((a,b)=>b.l-a.l)[0];if(h){leave(S,h);S.g=clamp(S.g-5,0,100);S.msg=`${h.n} (${CLS[h.c].n.toLowerCase()} niv. ${h.l}) démissionne. Sa lettre fait un mot, et il est grossier.`}}
 S.week++;quote(S);const live=S.week<=WEEKS||S.free;
 if(ruled(S)&&S.ipo.feet<1){fired(S);return}
 if(S.gold<0&&live&&(!S.loan||canSell(S)||canCede(S))){S.view='loan';return}
 if(S.gold<0&&canSell(S)){S.gold+=resale(S);S.tails=[]}if(S.gold<0&&canCede(S))cede(S);
 if(S.gold<0){S.view='end';S.end='faillite';S.fin=0;return}if(!live){S.view='end';S.end='bilan';S.fin=0;return}
 openWeek(S)}
// ouvre la semaine, après être passé devant les actionnaires s'ils attendent
function openWeek(S){S.tab='contrats';if(board(S))return;S.view='home';newWeek(S)}
function rest(S){logw(S,'r');took(S,income(S));mood(S,-.03,'Fermé');S.gold+=collect(S)-wages(S)-fees(S)-rentOf(S)-repay(S);S.g=clamp(S.g-12,0,100);endWeek(S)}
// ---------- BOURSE : devenir Multinationale, c'est vendre une part de la guilde ----------
// S.ipo : p cours d'une action (il y en a 100), part gardée par le joueur en %, feet pieds du fauteuil, m humeur du marché (1 = neutre),
// h historique [semaine, cours, cause], goal promesse en cours, next semaine de la prochaine assemblée, rec/ok/out/leg compteurs depuis la promesse.
const TERM=4,HOPE=250,SPREAD=1.2,KEEP=90;// la Baronne ne vend jamais ses 10 %
// cours juste : ce que vaut la guilde, plus ce qu'on espère des semaines restantes
const fair=S=>(gross(S)+HOPE*(S.free?8:Math.max(0,WEEKS+1-S.week)))/100;
const ruled=S=>!!S.ipo;
const gone=S=>{if(S.ipo)S.ipo.out++},took=(S,v)=>{if(S.ipo)S.ipo.rec+=v};
function mood(S,v,why){const I=S.ipo;if(!I)return;I.m=clamp(I.m+v,.5,1.6);if(why&&Math.abs(v)>=Math.abs(I.ev?.[1]||0))I.ev=[why,v]}
function quote(S){const I=S.ipo;if(!I)return;I.p=Math.max(5,Math.round(fair(S)*I.m*(.97+Math.random()*.06)));I.h=[...I.h,[S.week,I.p,I.ev?I.ev[0]:'']].slice(-12);I.ev=null;I.m+=(1-I.m)*.15}
// entrée en bourse : il faut d'abord payer le déménagement, puis le chèque arrive
const ipoCost=S=>S.era<2?ERAS[2].cost:0,ipoPrice=S=>Math.max(5,Math.round(fair({...S,era:2,gold:Math.max(0,S.gold-ipoCost(S))})));
const canIpo=S=>S.era>0&&!S.ipo&&S.gold>=ipoCost(S);
function goPublic(S,sold){const p=ipoPrice(S);logw(S,'i',sold,p);S.gold+=p*sold-ipoCost(S);if(S.era<2){S.era=2;S.moved=S.week}
 S.ipo={p,part:100-sold,feet:3,m:1,h:[[S.week,p,'']],goal:null,next:S.week+1,rec:0,ok:0,out:0,leg:0,op:0,fw:0,bl:0,lk:''};S.view='home'}
// vendre ou racheter 10 %, une opération par semaine ; chaque opération pousse un peu le cours
const back10=S=>Math.round(S.ipo.p*10*SPREAD),free1=S=>S.ipo.op!==S.week;
const canCede=S=>!!S.ipo&&S.ipo.part>10&&S.gold+S.ipo.p*10>=0;
function cede(S,k=1){const I=S.ipo;logw(S,'c',I.p);S.gold+=Math.round(I.p*10*k);I.part-=10;I.op=S.week;mood(S,-.05);I.p=Math.max(5,Math.round(I.p*.96))}
function rebuy(S){const I=S.ipo;logw(S,'q',I.p);S.gold-=back10(S);I.part+=10;I.op=S.week;mood(S,.05);I.p=Math.round(I.p*1.04)}
// vendre 10 % en catastrophe, quand la caisse est vide
function rescue(S){const v=S.ipo.p*10;cede(S);S.msg=`Vous avez vendu 10 % de la guilde pour ${v} po. Il vous en reste ${S.ipo.part} %.`;openWeek(S)}
// assemblée : deux actionnaires proposent, le joueur choisit ; sous 50 %, ils choisissent
const goalPay=S=>Math.round(worth(S,24+S.week*4+S.week*S.week*.2+S.era*20)/10)*10;
function propose(S){const I=S.ipo,L=Object.keys(GOALS).filter(k=>k!==I.lk&&(!GOALS[k].if||GOALS[k].if(S))).sort(()=>Math.random()-.5),o=[];
 for(const k of L)if(o.length<2&&!o.some(x=>GOALS[x.k].who===GOALS[k].who)){const G=GOALS[k];o.push({k,n:G.n(S),or:Math.round(goalPay(S)*G.or/10)*10,up:G.up,w:S.week+TERM})}
 I.offers=I.part<50?o.slice(0,1):o}
function board(S){const I=S.ipo;if(!ruled(S))return false;
 if(I.goal&&S.week>=I.goal.w){const g=I.goal,v=GOALS[g.k].now(S),ok=GOALS[g.k].low?v<=g.n:v>=g.n;I.goal=null;I.next=S.week;I.lk=g.k;I.ver={...g,v,ok};logw(S,'j',g.k,g.n,v,+ok);
  if(ok){I.bl=0;S.gold+=g.or;mood(S,g.up,'Promesse tenue')}else mood(S,-.15,'Promesse ratée');S.view='verdict';return true}
 if(!I.goal&&S.week>=I.next&&(S.free||S.week+TERM<=WEEKS)){propose(S);S.view='agm';return true}
 return false}
function promise(S,i){const I=S.ipo;I.goal=I.offers[i];I.offers=null;I.rec=I.ok=I.out=I.leg=0;logw(S,'g',I.goal.k,I.goal.n);openWeek(S)}
// après un échec : désigner le meilleur titulaire, ou perdre un pied
const scape=S=>S.ipo.bl?null:tits(S)[0];// une seule fois, jusqu'à la prochaine promesse tenue
function blame(S){const h=scape(S);logw(S,'b',h.l);leave(S,h);S.g=clamp(S.g+15,0,100);S.ipo.bl=1;S.msg=`${h.n} a été remercié à votre place. Son pot de départ a été annulé.`;S.ipo.ver=null;openWeek(S)}
function assume(S){S.ipo.feet--;S.ipo.ver=null;if(S.ipo.feet<1)fired(S);else openWeek(S)}
function fired(S){S.view='end';S.end='remercie';S.fin=0}
// partie avancée pour essayer la bourse
function demoBourse(back){const S=demoGame(back);S.roster.push(hero(S,'voleur',5),hero(S,'mage',5));Object.assign(S,{week:15,era:1,gold:820,rep:56,g:26,tab:'achats',proj:null,rec:150,exn:1});S.news={k:'news',t:'Trois personnes très bien habillées visitent vos locaux. Elles demandent où sont les sorties.'};S.log=[];S.view='home';return S}
