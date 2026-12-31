// ---------- CONTENUS : tout ce qui se lit dans le jeu (quêtes, incidents, actualités, événements, avis) ----------
// Chargé après engine.js, dont il utilise les fonctions (fx, luck, bury, join…).

const TYPES=['Escorte','Donjon','Extermination','Cambriolage','Diplomatie','Enquête'];
const PLACES=['Forêt','Marais','Crypte','Montagne','Ville'];
// q = affinité par type de quête, p = affinité par lieu (cachées, révélées en jouant)
const CLS={
 guerrier:{n:'Guerrier',q:[1,1,2,-1,-1,-1],p:[0,0,0,1,-1],risk:.8},
 mage:{n:'Mage',q:[0,1,1,0,-1,2],p:[0,1,0,-1,0],risk:1.1},
 voleur:{n:'Voleur',q:[-1,1,-1,2,0,1],p:[1,-1,0,0,1],risk:.9},
 barde:{n:'Barde',q:[1,-1,-1,0,2,1],p:[0,-1,-1,0,1],risk:1.2},
 clerc:{n:'Clerc',q:[2,0,0,-1,1,0],p:[0,-1,1,0,0],risk:.9},
 stagiaire:{n:'Stagiaire',q:[0,0,-1,0,0,0],p:[0,-1,-1,-1,1],risk:1.4},
 squelette:{n:'Squelette',q:[-1,2,1,0,-2,-1],p:[0,1,2,0,-2],risk:1}};
// poids utiles des budgets [équipement, préparation, communication]
const FOCUS=[[1,2,1],[2,2,0],[3,1,0],[0,3,1],[0,1,3],[0,3,1]];
const BUD=['Équipement','Préparation','Communication'];
const BHINT=['Moins de morts','Moins de surprises','Meilleurs avis'];
const ERAS=[{n:'Taverne miteuse',rent:15,team:3,roster:6},{n:'Guilde locale',rent:40,team:4,roster:9,cost:400},{n:'Multinationale',rent:60,team:5,roster:12,cost:600}];
const UP={
 assurance:{n:'Assurance-vie',c:150,d:'Bénéficiaire : la guilde. Chaque décès rapporte 30 po, contre 10 po de cotisation par semaine.'},
 cafe:{n:'Machine à café',c:120,d:'La grogne baisse deux fois plus vite.'},
 potions:{n:'Potions en gros',c:180,d:'Périmées, mais utiles : presque moitié moins de décès en fin de mission.'},
 nda:{n:'Clause de silence',c:140,d:'Les familles laissent de bien meilleurs avis.'},
 cata:{n:'Catapulte logistique',c:260,d:'Vos équipes arrivent plus vite : +17 % d’efficacité.'},
 necro:{n:'Nécromancien en CDD',c:320,d:'Quatre morts sur dix reprennent le travail, sans salaire.'}};
const NAMES='Gontran,Kevin,Brunehilde,Aldebert,Josiane,Thibaut,Cunégonde,Enguerrand,Sandrine,Perceval,Mélusine,Régis,Isolde,Jean-Eudes,Gudule,Aymeric,Odile,Tancrède,Ginette,Lothaire,Monique,Godefroy,Clothilde,Didier,Hildegarde,Baudouin,Nadège,Childéric,Pépin,Yvette'.split(',');
const CLIENTS=['Baronne de Trouille','Mairie de Bourbier','Marchand Pingrol','Confrérie des Tièdes','Roi Dagobert XII','Mamie Grisemine','Duc de Rabais','Syndicat des Meuniers'];
const PITCH=[
 ['Convoyer un chargement de fromage sensible.','Raccompagner un prince qui se perd tout seul.','Protéger une charrette marquée « Rien de précieux ».'],
 ['Récupérer une relique au niveau -7. L’ascenseur est en panne.','Inventorier un donjon avant travaux.','Retrouver l’équipe précédente, ou ses bottes.'],
 ['Éliminer des rats. Le client précise : « grands ».','Déloger un dragon en fin de bail.','Réduire l’effectif des gobelins du secteur.'],
 ['Reprendre un tableau que le client dit être à lui.','Emprunter une couronne sans date de retour.','Subtiliser la recette d’un ragoût concurrent.'],
 ['Négocier la paix entre deux villages et un puits.','Présenter des excuses à un géant.','Expliquer l’impôt aux trolls.'],
 ['Découvrir qui empoisonne la soupe communale.','Trouver le fantôme qui signe les factures.','Enquêter sur une disparition de disparus.']];
const CAUSES=['A lu le panneau après.','Devait juste porter les sacs.','« C’est sûrement décoratif. »','Avait dit que ça tiendrait.','A testé la potion pour les autres.','Collaborateur investi jusqu’au bout.','N’avait pas suivi la formation.','A voulu caresser la chose.','Regretté par son casier.','Mort comme il a vécu : sous-payé.','A proposé de passer devant.','Son badge fonctionne encore.'];

const CALM=['Personne n’a rien assiégé. C’est louche.','Un dragon est passé. Il cherchait la mairie.','Le stagiaire a retrouvé la clé de la réserve. Elle était dans la réserve.','Quelqu’un a rangé la salle d’armes. On ne retrouve plus les armes.','La boîte à idées contient une idée : supprimer la boîte à idées.','Le puits a rendu un seau. Il en manquait trois.','Réunion sur les réunions. Une suite est prévue.','Un poulet est entré dans l’accueil. Il a été reçu.','Le barde s’entraîne. Tout le monde a soudain une course à faire.','Un client a dit merci. L’affaire est à l’étude.','La plante de l’entrée est morte. Aucune indemnité prévue.','Il a plu. La cave aussi.','Le fantôme du deuxième étage demande s’il y a un deuxième étage.','Journée portes ouvertes. Elles ne ferment plus.','L’épée magique a parlé. Pour ne rien dire.','Le cuisinier a tenté un plat. Le plat s’est défendu.','On a fêté l’anniversaire de quelqu’un. On ne sait plus qui.','Le corbeau postal est en congé. Bonne semaine à tous.'];
const NEWS=[
 {id:'krachou',cd:10,if:S=>ruled(S),t:'La Bourse panique. Personne ne sait pourquoi, mais tout le monde court. L’action baisse.',go:S=>mood(S,-.12,'Panique')},
 {id:'euphorie',cd:10,if:S=>ruled(S),t:'La Bourse est euphorique. Quelqu’un a dit « synergie » à voix haute. L’action monte.',go:S=>mood(S,.12,'Euphorie')},
 {id:'lowcost',t:'La guilde low cost Épée-Discount casse les prix : contrats payés 15 % de moins.',e:{pay:.85}},
 {id:'panique',t:'Panique dans le royaume : contrats payés 25 % de plus.',e:{pay:1.25}},
 {id:'salon',t:'Salon de l’emploi : recrutement à moitié prix.',e:{hire:.5}},
 {id:'tract',t:'Un tract circule en salle de pause. Il est bien écrit.',f:{g:8}},
 {id:'cidre',t:'Dégustation de cidre à l’accueil.',f:{g:-10}},
 {id:'noces',t:'Saison des mariages princiers : les escortes sont payées 35 % de plus.',e:{ty:[0,1.35]}},
 {id:'soldes',t:'Trop de héros, pas assez de dragons : les exterminations sont payées 20 % de moins.',e:{ty:[2,.8]}},
 {id:'collection',t:'Un collectionneur anonyme embauche : les cambriolages sont payés 35 % de plus.',e:{ty:[3,1.35]}},
 {id:'sommet',t:'Sommet de la paix, ambiance tendue : la diplomatie est payée 35 % de plus.',e:{ty:[4,1.35]}},
 {id:'crue',t:'Crue des marais : les missions y sont plus dangereuses, mais mieux payées.',e:{pl:1}},
 {id:'eboule',t:'Éboulements en montagne : les missions y sont plus dangereuses, mais mieux payées.',e:{pl:3}},
 {id:'zombies',t:'Randonnée annuelle des morts-vivants : les cryptes sont plus dangereuses, mais mieux payées.',e:{pl:2}},
 {id:'mages',t:'Congrès des mages : aucun mage à recruter cette semaine.',e:{no:'mage'}},
 {id:'clercs',t:'Pèlerinage : aucun clerc à recruter cette semaine.',e:{no:'clerc'}},
 {id:'loyer',t:'Le propriétaire a découvert le mot « inflation » : loyer +20 po cette semaine.',e:{rent:20}},
 {id:'rhume',t:'Rhume général. Les embuscades ne surprennent plus personne : missions un peu moins réussies.',e:{q:-.08}},
 {id:'lune',t:'Alignement des astres favorable : missions un peu mieux réussies.',e:{q:.08}},
 {id:'ivrogne',t:'Un ivrogne rembourse une dette dont personne ne se souvient.',f:{or:45}},
 {id:'voleurs',t:'La caisse a été visitée cette nuit. Le voleur a laissé un mot d’encouragement.',go:S=>fx(S,{or:-Math.min(40,Math.round(S.gold/4))}),if:S=>S.gold>60},
 {id:'ecole',t:'L’École des Héros ferme. Un élève s’est installé chez vous sans demander.',go:S=>join(S),if:room}];

const REACT=[
 {id:'bulle',cd:10,if:S=>ruled(S)&&S.ipo.m>1.2,t:'Vos actions s’arrachent. Un boulanger a vendu son four pour en acheter deux.',f:{rep:2}},
 {id:'krach',cd:10,if:S=>ruled(S)&&S.ipo.m<.8,t:'Vos actions servent de papier cadeau. Le papier cadeau coûte plus cher.',f:{g:4}},
 {id:'cafe3',cd:14,if:S=>ruled(S),t:'Le Comte a visité les locaux. Il a demandé à quoi servaient les employés. Personne n’a su répondre.',f:{g:3}},
 {id:'record',if:S=>last(S)[0]?.d>1,t:S=>`La Gazette titre : « ${esc(S.name)} : ${last(S)[0].d} morts en une mission. Le stagiaire du mois est vacant. »`,f:{rep:-3}},
 {id:'zero',if:S=>last(S,2).length>1&&last(S,2).every(x=>!x.d),t:'Deux missions sans mort. La Gazette soupçonne une erreur de comptage.',f:{rep:3}},
 {id:'echec',if:S=>last(S)[0]?.out===0,t:'Un barde chante votre dernier échec à la taverne. Le refrain est entraînant.',f:{rep:-2}},
 {id:'serie',cd:10,if:S=>last(S,4).length>3&&last(S,4).every(x=>x.out===2),t:S=>`Quatre succès d’affilée : ${esc(S.name)} devient à la mode. Contrats payés 15 % de plus.`,e:{pay:1.15}},
 {id:'roi',if:S=>last(S)[0]?.kind==='royal'&&last(S)[0].out===2,t:'Sa Majesté recommande vos services entre deux bâillements.',f:{rep:4}},
 {id:'louche',if:S=>last(S)[0]?.kind==='louche',t:'On vous a vu serrer la main d’un homme sans visage. La Gazette publie le portrait.',f:{rep:-2}},
 {id:'greve',if:S=>recent(S,S.strikeW),t:'Vos grévistes ont vendu des écharpes. Le stand a fait plus de bénéfices que vous.',f:{rep:-2,g:-4}},
 {id:'cremaillere',if:S=>recent(S,S.moved),t:'Pendaison de crémaillère dans les nouveaux locaux. La crémaillère a tenu.',f:{g:-8}},
 {id:'chorale',if:S=>recent(S,S.firedW),t:'Vos anciens employés ont fondé une chorale. Elle répète sous vos fenêtres.',f:{g:5}},
 {id:'cimetiere',cd:14,if:S=>S.dead.length>=10,t:S=>`Avec ${S.dead.length} tombes, la mairie vous facture l’entretien du cimetière : loyer +15 po cette semaine.`,e:{rent:15}},
 {id:'metre',cd:12,if:S=>S.loan&&S.loan.left>0,t:'Maître Grattesou a été vu dans vos couloirs. Il mesurait les portes.',f:{g:4}},
 {id:'jouets',if:S=>last(S)[0]?.kind==='expe'&&last(S)[0].out===2,t:'Des enfants jouent à votre dernière expédition. Personne ne veut faire le stagiaire.',f:{rep:3}},
 {id:'flop',if:S=>last(S)[0]?.kind==='expe'&&last(S)[0].out===0,t:'Les invendus de votre dernière légende servent à caler des tables.',f:{rep:-2}},
 {id:'vide',if:S=>S.gold<50&&S.week>2,t:'Le comptable a ouvert le coffre, soupiré, puis refermé le coffre.',f:{}},
 {id:'riche',cd:14,if:S=>S.gold>1500,t:'La Gazette évalue votre fortune. Vos employés savent lire.',f:{g:7}}];

// choix : l libellé, if condition, c coût à avoir en caisse, f applique et renvoie le texte du résultat
// CDI : signer est sûr, l'essai est un pari. Réglé en simulation pour que les deux rapportent autant en moyenne sur une partie
// (profil normal, 5000 parties : écart inférieur à la marge d'erreur). mort, puis niveau 3 + prime, ou niveau 3 + trésor.
const CDI={prix:43,mort:.5,star:.15,prime:30,tresor:150};
function promote(S,h,l){h.c=pick(['guerrier','mage','voleur','barde','clerc']);h.l=l;fx(S,{g:-6})}
const wants=S=>S.roster.find(h=>h.c==='stagiaire'&&h.l>2&&(h.ask||0)<=S.week);
const DEAL=[
 {id:'rachat',cd:12,n:'Une offre d’Épée-Discount',if:S=>ruled(S)&&S.ipo.part>30,set:S=>({m:Math.round(S.ipo.p*14)}),t:(S,n)=>`Votre concurrent veut 10 % de la guilde. Il en offre ${n.m} po, au lieu de ${S.ipo.p*10}. Il apportera ses propres épées. Ne les touchez pas.`,o:[
  {l:(S,n)=>`Vendre 10 % pour ${n.m} po`,f:(S,n)=>{const v=n.m;S.gold+=v-S.ipo.p*10;cede(S);S.news.sum.or+=v;fx(S,{rep:-4});return`Épée-Discount siège à votre table. La table a déjà perdu un pied. Il vous reste ${S.ipo.part} %.`}},
  {l:()=>'Refuser devant la presse',f:S=>{mood(S,.08,'Refus');fx(S,{rep:2});return'« Notre guilde n’est pas à vendre. » L’action monte. C’est à n’y rien comprendre.'}}]},
 // un stagiaire qui atteint le niveau 3 demande un CDI : passe avant les autres événements
 {id:'cdi',prio:1,cd:1,n:'Un stagiaire demande un CDI',if:S=>wants(S),set:S=>({h:wants(S).id}),t:(S,n,h)=>`${h.n} a survécu assez longtemps pour lire son contrat. Il voudrait un salaire, et un casque à sa taille.`,o:[
  {l:()=>`Signer : ${CDI.prix} po`,c:()=>CDI.prix,f:(S,n,h)=>{fx(S,{or:-CDI.prix});promote(S,h,2);return`${h.n} est désormais ${CLS[h.c].n.toLowerCase()}. C’était le seul badge disponible.`}},
  {l:()=>'Affronter le rat de la cave : 1 chance sur 2',f:(S,n,h)=>{const x=Math.random();if(x<CDI.mort){bury(S,h,'N’a pas validé sa période d’essai.');return'Le rat de la cave a été retenu pour le poste.'}
   promote(S,h,3);const top=x>=1-CDI.star;fx(S,{or:top?CDI.tresor:CDI.prime});
   return top?`Le rat dormait sur un trésor ! ${h.n} devient ${CLS[h.c].n.toLowerCase()} niv. 3, et tout le monde veut voir la cave.`:`Le rat a démissionné en laissant ses économies. ${h.n} devient ${CLS[h.c].n.toLowerCase()} niv. 3.`}},
  {l:()=>'Prolonger le stage',f:(S,n,h)=>{if(luck(.6)){h.ask=S.week+5;fx(S,{g:5});return`${h.n} accepte, « pour l’expérience ». Il en a déjà beaucoup.`}leave(S,h);fx(S,{g:5});return`${h.n} est parti chez Épée-Discount. Ils lui ont donné un badge à son nom.`}}]},
 {id:'rancon',n:'Demande de rançon',if:S=>tits(S).length>1,set:S=>{const h=pick(tits(S));return{h:h.id,m:25+15*h.l}},t:(S,n,h)=>`Des gobelins détiennent ${cn(h)}. Leur lettre comporte trois fautes et un doigt, heureusement pas le sien.`,o:[
  {l:(S,n)=>`Payer ${n.m} po`,c:n=>n.m,f:(S,n,h)=>{fx(S,{or:-n.m,g:-4});return`${h.n} est de retour. Les gobelins ont envoyé un reçu.`}},
  {l:()=>'Proposer un stagiaire en échange',if:S=>intern(S),f:(S,n,h)=>{const i=intern(S);leave(S,i);fx(S,{g:7});return`Échange accepté. ${i.n} s’intègre très bien chez les gobelins : il a déjà un salaire.`}},
  {l:()=>'Envoyer le barde négocier',if:(S,n,h)=>S.roster.some(x=>x.c==='barde'&&x!==h),f:(S,n,h)=>{if(luck(.65)){fx(S,{rep:2});return`Trois couplets plus tard, les gobelins supplient ${h.n} de partir.`}fx(S,{or:-n.m});return`Les gobelins ont adoré. Ils gardent le cachet : ${h.n} rentre, la rançon reste.`}},
  {l:()=>'Répondre « Gardez-le »',f:(S,n,h)=>{bury(S,h,'Négociation jugée trop chère.');return`Les gobelins ont insisté, puis renoncé. ${h.n} aussi.`}}]},
 {id:'chantage',n:'Chantage',if:S=>S.dead.length>2,set:S=>({m:50+S.week*3}),t:(S,n)=>`Un ancien stagiaire a gardé tous vos courriers. Il hésite entre la Gazette et ${n.m} po.`,o:[
  {l:(S,n)=>`Payer ${n.m} po`,c:n=>n.m,f:(S,n)=>{fx(S,{or:-n.m});return'Il vous remercie et demande une lettre de recommandation.'}},
  {l:()=>'Le réembaucher',if:room,f:S=>{const h=join(S,2);fx(S,{g:4});return`${h.n} retrouve son poste, et son silence. Pour l’instant, il porte les sacs.`}},
  {l:()=>'Rappeler sa clause de silence',if:S=>S.up.nda,f:S=>{fx(S,{g:3});return'Il a relu son contrat. Il a pâli à la page 40.'}},
  {l:()=>'Le laisser parler',f:S=>{if(luck(.35))return'La Gazette n’a pas voulu de l’histoire : « trop banal ».';fx(S,{rep:-9});return'Six pages, avec illustrations. Vos cheveux sont ratés.'}}]},
 {id:'corbeau',n:'Lettre anonyme',if:S=>S.week>4,set:()=>({m:60}),t:(S,n)=>`« Je sais ce que vous avez fait aux paniers garnis. ${n.m} po sous le vieux chêne. » Vous n’avez rien fait aux paniers. Presque rien.`,o:[
  {l:(S,n)=>`Déposer ${n.m} po`,c:n=>n.m,f:(S,n)=>{fx(S,{or:-n.m});return'L’argent a disparu. Le chêne aussi.'}},
  {l:()=>'Déposer un stagiaire sous le chêne',if:S=>intern(S),f:S=>{const i=intern(S);if(luck(.55)){fx(S,{or:40});return`${i.n} a attrapé le corbeau et lui a fait les poches.`}bury(S,i,'Mission : attendre sous un arbre.');return`On n’a retrouvé que son badge.`}},
  {l:()=>'Ignorer la lettre',f:S=>{if(luck(.5))return'Le corbeau s’était trompé d’adresse. Il s’excuse, par lettre anonyme.';fx(S,{rep:-5,g:4});return'Tout le monde sait, pour les paniers. Il manquait la confiture.'}}]},
 {id:'baron',n:'Un otage encombrant',if:S=>S.hist?.length>1,t:()=>'Votre équipe a ramené le fils d’un baron, par erreur. Il a déjà choisi sa chambre.',o:[
  {l:()=>'Demander une rançon',f:S=>{fx(S,{or:110,rep:-6});return'Le baron a payé sans discuter. Il a même proposé que vous le gardiez.'}},
  {l:()=>'Le rendre avec des excuses',f:S=>{fx(S,{rep:5});return'Le baron vous félicite. Il a l’air déçu.'}},
  {l:()=>'Lui faire signer un stage',if:room,f:S=>{const h=join(S);fx(S,{rep:-2});return`${h.n} est ravi. Il n’avait jamais vu de balai.`}}]},
 {id:'inspection',n:'Inspection du travail',if:S=>S.g>=30||S.dead.length>4,t:S=>`Un inspecteur compte les casques, puis les employés, puis les tombes. Il compte ${S.dead.length} tombes.`,o:[
  {l:()=>'Payer l’amende de 60 po',c:()=>60,f:S=>{fx(S,{or:-60,g:-5});return'Il laisse une affiche sur les gestes qui sauvent. Elle arrive un peu tard.'}},
  {l:()=>'Glisser 30 po dans son dossier',c:()=>30,f:S=>{if(luck(.6)){fx(S,{or:-30});return'Il trouve soudain vos locaux très aérés.'}fx(S,{or:-90,rep:-5});return'Il était incorruptible. C’est tombé sur vous.'}},
  {l:()=>'Dire que ce sont des sculptures',f:S=>{if(luck(.4)){fx(S,{rep:2});return'Il adore. Une exposition est prévue au printemps.'}fx(S,{or:-80,g:5});return'Il a demandé le nom de l’artiste. Vous avez hésité.'}}]},
 {id:'augmentation',n:'Demande d’augmentation',if:S=>tits(S).length,set:S=>{const h=tits(S)[0];return{h:h.id,m:20+10*h.l}},t:(S,n,h)=>`${cn(h)}, demande une prime de ${n.m} po. L’argument tient en un mot : « Sinon ».`,o:[
  {l:(S,n)=>`Verser ${n.m} po`,c:n=>n.m,f:(S,n,h)=>{fx(S,{or:-n.m,g:-7});return`${h.n} sourit. C’est nouveau, et un peu inquiétant.`}},
  {l:()=>'Offrir le titre de « directeur »',f:(S,n,h)=>{if(luck(.55)){fx(S,{g:-2});return`${h.n} est directeur de lui-même. L’équipe est réduite, mais motivée.`}fx(S,{g:9});return'Tout le monde veut être directeur, maintenant.'}},
  {l:()=>'Refuser',f:(S,n,h)=>{if(luck(.35)){leave(S,h);fx(S,{g:4});return`${h.n} est parti. Sa chaise aussi.`}fx(S,{g:7});return`${h.n} reste, mais soupire à voix haute.`}}]},
 {id:'proces',n:'Une famille porte plainte',if:S=>last(S,3).some(x=>x.d),t:()=>'La famille d’un disparu réclame justice. Et la moitié manquante du panier garni.',o:[
  {l:()=>'Régler à l’amiable : 50 po',c:()=>50,f:S=>{fx(S,{or:-50,rep:1});return'Affaire classée. La confiture a beaucoup aidé.'}},
  {l:()=>'Aller au procès',f:S=>{if(luck(.5)){fx(S,{rep:3});return'Gagné ! Le juge a conclu que le défunt « connaissait l’ambiance ».'}fx(S,{or:-100,rep:-5});return'Perdu. Votre avocat était un mannequin d’entraînement.'}},
  {l:()=>'Proposer d’embaucher le cousin',if:room,f:S=>{const h=join(S);fx(S,{rep:-3});return`La famille accepte. ${h.n} commence lundi, à la place encore chaude.`}}]},
 {id:'debauche',n:'Épée-Discount recrute',if:S=>tits(S).length>1,set:S=>{const h=tits(S)[0];return{h:h.id,m:60+30*h.l}},t:(S,n,h)=>`La guilde concurrente propose ${n.m} po pour vous reprendre ${cn(h)}.`,o:[
  {l:(S,n)=>`Le vendre ${n.m} po`,f:(S,n,h)=>{leave(S,h);fx(S,{or:n.m,g:8});return`${h.n} l’a appris par la facture.`}},
  {l:()=>'Leur livrer un stagiaire déguisé',if:S=>intern(S),f:(S,n)=>{const i=intern(S);leave(S,i);if(luck(.55)){fx(S,{or:Math.round(n.m*.7)});return`Ils n’ont rien remarqué. ${i.n} est déjà chef d’équipe.`}fx(S,{rep:-6});return`La fausse barbe a tenu quatre minutes. ${i.n} a préféré rester chez eux.`}},
  {l:()=>'Refuser fièrement',f:(S,n,h)=>{fx(S,{g:-5});return`${h.n} est ému. Il ne connaît pas le montant.`}}]},
 {id:'voyante',n:'Une voyante à l’accueil',if:S=>Object.keys(S.know).length<60,t:()=>'Madame Irma prétend savoir qui est bon à quoi. Elle savait aussi que vous diriez ça.',o:[
  {l:()=>'Payer 25 po',c:()=>25,f:S=>{fx(S,{or:-25});const L=[];for(const k of new Set(S.roster.map(h=>h.c)))for(const z of['q','p'])CLS[k][z].forEach((v,i)=>{if(!S.know[k+z+i])L.push([k,z,i,v])});const g=L.sort(()=>Math.random()-.5).slice(0,3);g.forEach(x=>S.know[x[0]+x[1]+x[2]]=1);return g.length?`Elle a tout vu : ${g.map(x=>`${CLS[x[0]].n} / ${(x[1]==='q'?TYPES:PLACES)[x[2]]} ${x[3]>0?'+':x[3]<0?'−':'='}`).join(', ')}. C’est noté dans le carnet.`:'Elle ne vous apprend rien. Elle l’avait prévu.'}},
  {l:()=>'La renvoyer',f:()=>'« Je m’y attendais », dit-elle depuis la porte.'}]},
 {id:'oeuf',n:'Erreur de livraison',t:()=>'Un œuf de dragon a été déposé à l’accueil. Il est tiède. Il a un avis.',o:[
  {l:()=>'Le vendre',f:S=>{fx(S,{or:60});return'Vendu à un cuisinier. On ne posera pas de question sur l’omelette.'}},
  {l:()=>'Le rendre à sa mère',f:S=>{if(luck(.7)){fx(S,{rep:5});return'La mère est touchée. La grange aussi, mais par une flamme.'}const i=intern(S);if(i){bury(S,i,'A rendu un œuf à une mère inquiète.');fx(S,{rep:5});return`Livraison réussie. ${i.n} n’a pas eu le temps de faire signer le bon.`}fx(S,{rep:5});return'La mère vous remercie, à bonne distance.'}},
  {l:()=>'Le couver',f:S=>{if(luck(.45)){fx(S,{or:140});return'Il a éclos ! Un cirque vous le rachète avant qu’il ne fasse ses dents.'}fx(S,{or:-50,g:6});return'Il a éclos. La salle de pause est désormais en plein air.'}}]},
 {id:'seminaire',n:'Cohésion d’équipe',if:S=>S.g>=25,t:()=>'Le syndicat exige un séminaire. Le mot « bienveillance » a été prononcé deux fois.',o:[
  {l:()=>'Payer un vrai séminaire : 55 po',c:()=>55,f:S=>{fx(S,{or:-55,g:-20});return'Tout le monde a tressé un panier garni. Personne n’a relevé.'}},
  {l:()=>'Les perdre en forêt, gratuitement',f:S=>{const i=intern(S);if(i&&luck(.4)){bury(S,i,'Exercice de confiance : personne derrière.');fx(S,{g:-8});return`L’exercice de confiance a coûté ${i.n}. Les autres sont très soudés.`}fx(S,{g:-10});return'Ils sont rentrés unis, contre vous.'}},
  {l:()=>'Refuser',f:S=>{fx(S,{g:8});return'Le mot « bienveillance » n’a plus été prononcé. D’autres, si.'}}]},
 {id:'taxe',n:'Taxe sur les cercueils',if:S=>S.dead.length>3,set:S=>({m:Math.min(90,S.dead.length*7)}),t:(S,n)=>`Le royaume taxe les gros consommateurs. Vous êtes cité en exemple : ${n.m} po.`,o:[
  {l:(S,n)=>`Payer ${n.m} po`,c:n=>n.m,f:(S,n)=>{fx(S,{or:-n.m});return'Le percepteur vous offre la carte de fidélité.'}},
  {l:()=>'Déclarer des « meubles de jardin »',f:(S,n)=>{if(luck(.5))return'Le percepteur a félicité votre goût pour le jardin.';fx(S,{or:-Math.round(n.m*1.6),rep:-2});return'Il a voulu s’asseoir dessus. Le couvercle s’est ouvert.'}}]}];

// chaque choix : texte, effets possibles {q qualité, or, rep, g grogne, kill}, besoin éventuel d'une classe
const EV=[
 {t:'Un pont signalé « max. 1 personne ».',o:[['Envoyer un éclaireur','Le panneau était optimiste.',{kill:.6,q:.12}],['Faire le détour','Trois jours de marche et de reproches.',{q:-.08,g:4}]]},
 {t:'Le dragon demande à parler à un responsable.',o:[['Lui transmettre vos coordonnées','Il vous enverra un courrier recommandé.',{q:.05,rep:-1}],['Laisser le barde négocier','Ils dînent ensemble jeudi. Mission facilitée.',{q:.25},'barde'],['Désigner un volontaire','L’entretien a été bref et chaleureux.',{kill:.8,q:.1}]]},
 {t:'L’équipe trouve un coffre qui respire.',o:[['L’ouvrir quand même','Il contenait de l’or et des dents.',{or:60,kill:.45}],['Le laisser tranquille','Il a eu l’air déçu.',{}],['Confier ça au voleur','Coffre vidé, chatouillé, refermé.',{or:70},'voleur']]},
 {t:'Un collaborateur réclame une prime de risque.',o:[['Payer 30 po','Motivation retrouvée jusqu’à mardi.',{or:-30,q:.1,g:-5}],['Lui offrir une carte cadeau','Valable dans une échoppe fermée.',{g:8}]]},
 {t:'Il pleut des grenouilles. Elles sont fâchées.',o:[['Continuer sous les grenouilles','Équipe trempée, moral gluant.',{q:.05,g:6}],['S’abriter dans la grotte','La grotte était un ours.',{kill:.35,q:-.03}],['Demander au mage','Il pleut maintenant des crêpes.',{q:.15,g:-6},'mage']]},
 {t:'Une guilde concurrente est déjà sur place.',o:[['Saboter leur matériel','Bilan : leur corde, leur falaise, leur problème.',{q:.15,rep:-3}],['Proposer un partenariat','Ils ont pris 40 % et le mérite.',{q:.1,or:-40,rep:2}]]},
 {t:'La carte de mission est à l’envers.',o:[['Assumer l’itinéraire','Vous découvrez un raccourci, et ses habitants.',{q:.1,kill:.3}],['Demander son chemin','Un berger vous guide. Humiliation totale.',{q:.02,rep:-1}]]},
 {t:'Un blessé ralentit le groupe.',o:[['Continuer sans lui','Productivité en hausse.',{kill:1,q:.18,g:6}],['Le porter','L’équipe est soudée, et en retard.',{q:-.1,g:-6}],['Laisser le clerc agir','Guéri. Facturé, mais guéri.',{q:.08,g:-4},'clerc']]},
 {t:'Le monstre dort. Quelqu’un doit prendre la clé à son cou.',o:[['Tirer à la courte paille','La paille était courte. Lui aussi, maintenant.',{kill:.5,q:.2}],['Attendre qu’il se réveille','Il est du matin. Pas vous.',{q:-.08}]]},
 {t:'Un journaliste de la Gazette suit l’équipe.',o:[['Soigner la mise en scène','Beaux clichés, exploit moyen.',{rep:4,q:-.06}],['Le mettre en première ligne','Il a eu son scoop.',{q:.08,rep:-4}]]},
 {t:'Une porte exige « un sacrifice symbolique ».',o:[['Interpréter librement « symbolique »','La porte a très bien compris.',{kill:1,q:.28}],['Sacrifier la caisse','La porte accepte les espèces.',{or:-45,q:.12}]]},
 {t:'L’ennemi propose de recruter toute votre équipe.',o:[['Contre-offre : 50 po','Ils restent. Par amour, disent-ils.',{or:-50,q:.1,g:-8}],['Rappeler la clause de non-concurrence','Lue à voix haute, elle endort l’ennemi.',{q:.12,g:7}],['Envoyer le guerrier répondre','La réponse était une hache.',{q:.22},'guerrier']]}];


// paliers : [seuil, nom, effet]
const GT=[[0,'Calme','Tout le monde fait semblant d’être heureux.'],[30,'Retards','Équipes 8 % moins efficaces.'],[50,'Démissions','Chaque fin de semaine, 1 risque sur 3 de perdre votre meilleur titulaire.'],[70,'Sabotage','2 missions sur 5 partent sans leur budget équipement.'],[90,'Grève','En fin de semaine : 100 po et une semaine perdues.']];
const RT=[[0,'Louche','Des clients douteux paient très bien. Peu de candidats, tous débutants.'],[25,'Connue','Clients ordinaires, candidats ordinaires.'],[45,'Respectée','Un contrat noble par semaine, candidats plus expérimentés.'],[70,'Illustre','Un contrat royal par semaine, candidats d’élite.']];

const KIND={louche:{n:'Client louche',D:1,pay:1.5,who:['Un homme sans visage','Une boîte postale','Le cousin de quelqu’un'],d:'Paie très bien. Réputation −4, quoi qu’il arrive.'},
 noble:{n:'Contrat noble',D:1.12,pay:1.35,who:['Duchesse de Hautemoue','Comte de la Particule'],d:'Effet des avis sur la réputation doublé.'},
 usurier:{n:'Service pour l’usurier',D:.6,pay:1.2,who:['Maître Grattesou'],d:'Il vous tient, mais il choisit des missions à votre portée.'},
 royal:{n:'Contrat royal',D:1.25,pay:1.6,who:['Sa Majesté Dagobert XII','La Reine mère'],d:'Effet des avis sur la réputation doublé.'}};
// générosité du client : à 0, il ne donne jamais d'or en bonus
const GEN={'Marchand Pingrol':0,'Mairie de Bourbier':.7,'Confrérie des Tièdes':.7,'Duc de Rabais':.7,'Roi Dagobert XII':1.4,'Mamie Grisemine':1.4};

// objectifs bonus : t libellé, m valeur de la récompense, ok(x) avec x={cls,b,cost,dead} ; dead vaut null avant le départ
const OBJ={
 cls:{m:1,t:o=>`un ${CLS[o.c].n.toLowerCase()} dans l’équipe`,ok:(x,o)=>x.cls.includes(o.c)},
 zero:{m:1.6,t:()=>'aucun mort',ok:x=>x.dead===null?null:x.dead===0},
 pro:{m:1.2,t:()=>'aucun stagiaire dans l’équipe',ok:x=>!x.cls.includes('stagiaire')},
 duo:{m:1.5,t:()=>'deux personnes maximum',ok:x=>x.cls.length<=2},
 eco:{m:1.1,t:()=>'trois crans de budget au maximum',ok:x=>x.b[0]+x.b[1]+x.b[2]<=3},
 pub:{m:1,t:()=>'trois crans payés en communication',ok:x=>x.b[2]>=3},
 form:{m:.9,t:()=>'deux stagiaires à former',ok:x=>x.cls.filter(c=>c==='stagiaire').length>1},
 mort:{m:.9,t:()=>'au moins un mort, pour faire vrai',ok:x=>x.dead===null?null:x.dead>0}};

const PARTS=[['Casques réglementaires','Acier presque pur','Armures autonettoyantes'],['Réunion de lancement','Cartographie par pigeon','Boule de cristal partagée'],['Compte rendu illustré','Chansons sponsorisées','Légende préfabriquée']];

const CAUSE={bad:{power:['Une équipe bien trop légère pour ce travail.','Équipe pas assez puissante'],b0:['Ils m’ont emprunté une épée. Et un casque.','Équipement insuffisant pour cette quête'],b1:['Équipe courageuse, mais personne n’avait lu le plan.','Préparation insuffisante pour cette quête'],b2:['Personne ne m’a prévenu de rien.','Communication insuffisante pour cette quête'],late:['Arrivés avec trois jours de retard, en soupirant.','Retards dus à la grogne'],sab:['Leurs épées étaient en mousse.','Équipement saboté'],news:['Toute l’équipe éternuait.','Événement de la semaine'],ev:['Tout allait bien jusqu’à cette décision absurde.','Vos choix pendant les incidents']},
 good:{power:['Ils ont fait ça avant le déjeuner.','Équipe largement assez puissante'],b0:['Quel matériel ! J’ai gardé une hallebarde.','Équipement bien dosé'],b1:['Ils avaient même prévu la pluie.','Préparation bien dosée'],b2:['On m’a tenu au courant toutes les heures.','Communication bien dosée'],news:['Ils brillaient un peu dans le noir.','Événement de la semaine'],ev:['Quel sang-froid face à l’imprévu.','Vos choix pendant les incidents']}};

// ce que disent les personnages en marchant ; une bulle courte, 60 signes au plus
const WALK={
 lieu:[
  ['Cet arbre, on l’a déjà vu trois fois.','Les champignons nous suivent, non ?','Il paraît que la forêt est fermée le mardi.','Quelque chose a craqué. C’était moi.'],
  ['J’avais deux bottes en partant.','Le marais m’a dit bonjour.','Ça sent comme la cantine.','Ne touchez pas les bulles.'],
  ['Il fait bon, pour une tombe.','Qui allume les torches, au fait ?','Le crâne de gauche ressemble au patron.','Parlez moins fort, ils dorment.'],
  ['On ne pouvait pas prendre un contrat plat ?','La chèvre nous juge.','Si je tombe, dites que j’ai sauté.','L’air est pur. Il en manque un peu.'],
  ['On passe devant la taverne. On passe.','Tiens, un avis de recherche. Jolie photo.','Quelqu’un a volé ma bourse. Vide, tant pis.','Souriez, il y a des témoins.']],
 cls:{
  guerrier:['Je peux taper maintenant ?','J’ai aiguisé la mauvaise épée.','Un plan ? J’ai une hache.'],
  mage:['Techniquement, je pourrais nous téléporter.','J’ai lu un livre sur la marche.','Ne marchez pas dans ma lumière.'],
  voleur:['J’ai trouvé ça par terre. Dans un sac. À quelqu’un.','Je n’ai rien pris. Rien de lourd.','Je passe par les toits, si ça gêne.'],
  barde:['J’ai une chanson sur nous. Elle finit mal.','Couplet douze !','Qu’est-ce qui rime avec « embuscade » ?'],
  clerc:['Je bénis l’équipe. Par prudence.','La résurrection n’est pas dans le forfait.','J’ai prié. Ça sonne occupé.'],
  stagiaire:['C’est noté, le stage ?','Je passe devant ? Encore ?','On m’avait parlé d’un bureau.','J’ai les sacs. Tous les sacs.','Ma mère croit que je fais des photocopies.'],
  squelette:['Je n’ai plus mal aux pieds.','C’était mieux de mon vivant. De peu.','J’ai perdu une côte. Continuez.']},
 mort:['Il aurait voulu qu’on garde ses affaires.','Bon. Ça fait plus de sandwichs.','On ralentit ? Non ? D’accord.','Je prends sa place au chaud.','Personne ne marche derrière moi, merci.','C’était qui, déjà ?'],
 seul:['Je suis donc chef d’équipe.','Réunion. Je suis pour.','Le groupe avance bien.'],
 tous:['C’est encore loin ?','Qui a la carte ?','On est payés à l’heure ?','J’ai laissé le feu allumé.','Quelqu’un a prévenu quelqu’un ?']};

// dernière image de la mission : [ratée, à moitié réussie, réussie] pour chaque type de quête
const FIN=[
 ['Le convoi est arrivé. En plusieurs convois.','Le client a reçu la moitié. La bonne moitié, selon nous.','Livré, presque dans les temps. Le fromage a voyagé en première classe.'],
 ['La porte était ouverte. Elle s’est refermée.','La relique est à vous. Son socle aussi, il était collé.','Donjon vidé. Un avis a été laissé à l’entrée.'],
 ['Le monstre remercie la guilde pour le déjeuner.','Le monstre est parti. Il a dit qu’il reviendrait.','Monstre éliminé. Il avait commencé, dit le rapport.'],
 ['L’alarme fonctionne. C’est noté.','Le coffre est à vous. La clé est restée là-bas.','Objet emprunté. Personne n’a demandé quand vous le rendrez.'],
 ['La guerre est déclarée. C’est une forme d’accord.','Un traité est signé. Personne n’a lu la page 2.','La paix est signée. Les deux camps vous détestent également.'],
 ['Le coupable a mené l’enquête avec vous. Il a été très utile.','Mystère résolu à 60 %. Le reste est classé.','Coupable trouvé ! Il a avoué pendant votre pause.']];
const FIN_VIDE='Personne n’est revenu pour raconter. Le client, lui, a bien reçu la facture.';

// noms de légende : un morceau selon la quête, un selon le lieu ; le joueur peut écrire le sien
const LEGEND={
 t:[['Le Convoi','La Dernière Charrette','L’Escorte'],['La Chute','Le Donjon','Les Sept Couloirs'],['Le Massacre','La Grande Purge','Le Festin'],['Le Casse','L’Emprunt','Le Coup'],['Le Traité','La Paix','Les Excuses'],['Le Mystère','L’Énigme','La Disparition']],
 p:[['de la Forêt molle','des Bois qui grattent','du Dernier Sapin'],['du Marais tiède','de la Vase royale','des Deux Bottes'],['de la Crypte à crédit','du Tombeau occupé','des Os rangés'],['du Mont Chauve','de la Chèvre noire','du Col fermé'],['de la Ville basse','du Pont payant','de la Taverne close']]};
const TASTES=['boude','accepte','adore'];

// titre de fin selon la valeur de la guilde
const ENDS=[[0,'Petite entreprise, grand cimetière'],[3500,'PME redoutée des familles'],[6500,'Institution qu’on n’ose pas critiquer'],[10000,'Empire du risque externalisé'],[15000,'Trop gros pour être enterré']];

// ---------- BOURSE ----------
const HOLD={b:{n:'Baronne de Trouille',a:'à la Baronne'},c:{n:'Comte de la Particule',a:'au Comte'},m:{n:'Maître Grattesou',a:'à Maître Grattesou'}};
// promesses : who actionnaire, n cible, now valeur actuelle, low si la cible est un plafond, or part d'un contrat versée en prime, up effet sur le cours
const GOALS={
 rec:{who:'b',n:S=>Math.round(goalPay(S)*2.2/50)*50,now:S=>S.ipo.rec,or:.5,up:.12,t:n=>`Encaisser ${n} po`,u:' po',q:'L’argent, c’est comme le personnel. Ça se renouvelle.',ok:'La Baronne a recompté deux fois. Elle a gardé la différence.',ko:'La Baronne a apporté sa propre scie.'},
 mis:{who:'b',n:()=>2,now:S=>S.ipo.ok,or:.4,up:.12,t:n=>`Réussir ${n} missions`,u:'',q:'On me dit que vous en ratez. Je ne vous crois pas. Pas encore.',ok:'La Baronne applaudit. Avec deux doigts.',ko:'La Baronne a fait encadrer vos échecs. Il a fallu un deuxième mur.'},
 rep:{who:'c',n:S=>Math.min(85,Math.max(35,S.rep+5)),now:S=>S.rep,or:.2,up:.22,t:n=>`Réputation à ${n} ou plus`,u:'',q:'Mes amis lisent la Gazette. Faites en sorte qu’ils me saluent.',ok:'On a salué le Comte à l’opéra. Il en parle encore.',ko:'Le Comte a dû entrer à l’opéra par la cuisine.'},
 leg:{who:'c',if:S=>!S.tails.length||S.tails[0].left.length<3,n:()=>6,now:S=>S.ipo.leg,or:.3,up:.2,t:n=>`Une expédition notée ${n} ou plus`,u:'/10',q:'Je veux une légende. Avec un cheval, si possible.',ok:'Le Comte raconte la légende à table. Il y joue le premier rôle.',ko:'Le Comte avait déjà commandé le cheval.'},
 dep:{who:'m',n:()=>3,now:S=>S.ipo.out,or:.1,up:.22,t:n=>`Se séparer de ${n} employés`,u:'',q:'La méthode est libre. Je ne juge pas.',ok:'Maître Grattesou a barré trois noms. Il a souri au troisième.',ko:'Maître Grattesou a compté les employés. Il en reste.'},
 calme:{who:'m',low:1,n:()=>30,now:S=>S.g,or:.3,up:.12,t:n=>`Grogne à ${n} ou moins`,u:'',q:'Un personnel calme ne demande pas d’augmentation.',ok:'Maître Grattesou n’a entendu personne se plaindre. Il était au grenier.',ko:'Maître Grattesou a reçu une banderole. Elle parlait de lui.'}};
