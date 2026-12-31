// Contrôle avant publication : node sim/verif.js
// 1. aucun fichier sensible ni clé dans le dépôt ; 2. chaque fichier servi existe ; 3. des parties entières se jouent sans erreur.
const fs=require('fs'),path=require('path'),{execSync}=require('child_process'),root=path.join(__dirname,'..');
let ko=0;const fail=m=>{ko++;console.error('ERREUR',m)};
const files=execSync('git ls-files --cached --others --exclude-standard',{cwd:root}).toString().trim().split('\n');
const SECRET=[/-----BEGIN [A-Z ]*PRIVATE KEY-----/,/gh[pousr]_[A-Za-z0-9]{30,}/,/github_pat_[A-Za-z0-9_]{30,}/,/sk-[A-Za-z0-9_-]{24,}/,/AKIA[0-9A-Z]{16}/,/AIza[0-9A-Za-z_-]{35}/,/xox[abpr]-[A-Za-z0-9-]{10,}/];
for(const f of files){if(/(^|\/)\.env|\.(pem|key|p12|keystore|jks)$/.test(f))fail('fichier sensible : '+f);
 if(!/\.png$/.test(f)){const t=fs.readFileSync(path.join(root,f),'utf8');if(SECRET.some(r=>r.test(t)))fail('clé possible dans '+f)}}
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
for(const f of JSON.parse(sw.match(/FILES=(\[.*?\])/)[1].replace(/'/g,'"')))if(f!=='./'&&!fs.existsSync(path.join(root,f)))fail('fichier du service worker absent : '+f);
for(const m of fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/(?:src|href)="([^":]+)"/g)){if(!fs.existsSync(path.join(root,m[1])))fail('fichier de la page absent : '+m[1]);if(!sw.includes('./'+m[1]))fail('fichier non disponible hors ligne : '+m[1])}
JSON.parse(fs.readFileSync(path.join(root,'manifest.webmanifest'),'utf8'));
try{const E=require('./robots.js')();for(const n of['debutant','normal','expert'])for(let i=0;i<60;i++){const r=E.play(n,i%2?{max:2}:{});if(!Number.isFinite(r.gold+r.rep))fail('valeur invalide ('+n+')')}}catch(e){fail(e.stack)}
console.log(ko?ko+' problème(s)':'Tout est bon : '+files.length+' fichiers contrôlés, 180 parties jouées.');process.exit(ko?1:0);
