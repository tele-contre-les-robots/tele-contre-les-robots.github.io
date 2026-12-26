// Compteur de parties et classement (Firestore, sans compte, sans cookie, sans texte libre)
{
const B='https://firestore.googleapis.com/v1/projects/tele-contre-les-robots/databases/(default)/documents',
 D='projects/tele-contre-les-robots/databases/(default)/documents';
const NOMS=['Robot','Dragon','Pixel','Ninja','Pirate','Comète','Tigre','Faucon','Panda','Volcan','Requin','Lynx','Titan','Cactus','Koala','Phénix'],
 ADJ=['Turbo','Bleu','Géant','Cosmique','Rapide','Magique','Rigolo','Électrique','Doré','Masqué','Malin','Givré','Invisible','Sonique','Mystère','Super'];
const post=async(u,b)=>{const r=await fetch(B+u,{method:'POST',body:JSON.stringify(b)});if(!r.ok)throw new Error(r.status);return r.json()};
const lire=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},ecrire=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const points=(l,k,d)=>l*1000+Math.min(499,k)+Math.max(0,500-4*Math.floor(d/l));
const partie=()=>post(':commit',{writes:[{transform:{document:D+'/compteurs/total',fieldTransforms:[{fieldPath:'n',increment:{integerValue:'1'}}]}}]}).catch(()=>{});
// joueurs uniques : +1 la première fois qu'un appareil ouvre un jeu (g = 1, 2, 3 ; 0 = page d'accueil). Aucun identifiant envoyé.
async function visite(g){const k='tele-vu-'+g;if(navigator.webdriver||lire(k,0))return;
 try{localStorage.setItem(k,'1')}catch{return} // sans mémoire locale, on ne compte pas plutôt que de compter plusieurs fois
 try{await post(':commit',{writes:[{transform:{document:D+'/compteurs/visites'+g,fieldTransforms:[{fieldPath:'n',increment:{integerValue:'1'}}]}}]})}catch{try{localStorage.removeItem(k)}catch{}}}
const total=async(nom='total')=>{const r=await fetch(B+'/compteurs/'+nom);if(r.status==404)return 0;if(!r.ok)throw new Error(r.status);return +(await r.json()).fields.n.integerValue};
const requete=(g,q)=>post(':runQuery',{structuredQuery:{from:[{collectionId:'scores'+g}],...q}}).then(a=>a.filter(x=>x.document).map(x=>x.document));
async function top(g){const a=await requete(g,{orderBy:[{field:{fieldPath:'s'},direction:'DESCENDING'}],limit:50}),vu=new Set;
 return a.map(d=>({p:d.fields.p.stringValue,s:+d.fields.s.integerValue,l:+d.fields.l.integerValue})).filter(x=>!vu.has(x.p)&&vu.add(x.p)).slice(0,20)}
function envoyer(g,x){const id=Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join('');
 return post(':commit',{writes:[{update:{name:D+'/scores'+g+'/'+id,fields:{p:{stringValue:x.p},s:{integerValue:''+x.s},l:{integerValue:''+x.l},k:{integerValue:''+x.k},d:{integerValue:''+x.d}}},
  updateTransforms:[{fieldPath:'t',setToServerValue:'REQUEST_TIME'}],currentDocument:{exists:false}}]})}
// efface les scores de plus de 12 mois
async function menage(g){try{const a=await requete(g,{where:{fieldFilter:{field:{fieldPath:'t'},op:'LESS_THAN',value:{timestampValue:new Date(Date.now()-366*864e5).toISOString()}}},limit:10});
 for(const d of a)await fetch('https://firestore.googleapis.com/v1/'+d.name,{method:'DELETE'})}catch{}}
async function liste(ol,g,moi){ol.replaceChildren(el('li','info','…'));
 try{const a=await top(g);ol.replaceChildren(...a.length?a.map(x=>{const li=el('li',moi==x.p?'moi':'');li.append(el('b','',x.p),el('span','',(x.l>60?'Fini !':'Niv. '+x.l)+' · '+x.s.toLocaleString('fr-FR')));return li}):[el('li','info','Personne pour l’instant : sois le premier ! / Be the first!')])}
 catch{ol.replaceChildren(el('li','info','Classement indisponible pour le moment. / Leaderboard unavailable right now.'))}}
const CSS=`.classement{list-style:none;margin:0;padding:0;counter-reset:r}.classement li{display:flex;gap:10px;align-items:baseline;padding:8px 2px;border-top:2px solid #2b273318;font-size:16px;counter-increment:r}
.classement li:first-child{border-top:0}.classement li:not(.info)::before{content:counter(r);font-weight:900;min-width:1.6em;color:#c4155a}.classement b{flex:1;font-weight:900}.classement span{white-space:nowrap;font-variant-numeric:tabular-nums}.classement .moi{background:#ffc629;border-radius:10px;padding-inline:8px}
#dscore{border:0;border-radius:26px;background:#fff6e6;color:#2b2733;padding:18px;width:min(94vw,430px);max-height:92vh;overflow:auto;touch-action:pan-y;overscroll-behavior:contain;font:700 16px/1.4 Nunito,system-ui,sans-serif;text-align:left}
#dscore [hidden]{display:none!important}#dscore::backdrop{background:#2b2733b0}#dscore *{touch-action:pan-y}#dscore h2{font:400 28px/1.1 "Lilita One",Nunito,sans-serif;margin:0 0 8px}#dscore p{margin:0 0 10px}#dscore .petit{font-size:14px}#dscore a{color:#1257c4}
#dscore .choix{display:flex;gap:6px;margin-bottom:8px}#dscore select{flex:1;min-width:0;min-height:46px;border-radius:12px;border:2px solid #2b273340;background:#fff;color:inherit;font:inherit;padding:0 6px}#dscore select:last-child{flex:0 0 72px}
#dscore button{display:block;width:100%;min-height:48px;border-radius:16px;border:0;font:400 19px/1.1 "Lilita One",Nunito,sans-serif;margin-bottom:8px;background:#e6dccb;color:#2b2733;cursor:pointer}#dscore button.fort{background:#ff3d81;color:#fff}#dscore button:disabled{opacity:.6}`;
document.head.append(el('style','',CSS));
const opt=(a,v)=>{const s=el('select');for(const x of a){const o=el('option','',x);o.value=x;s.append(o)}s.value=v;return s},au=a=>a[Math.random()*a.length|0],NUM=Array.from({length:99},(_,i)=>''+(i+1));
function choix(){const v=/^(\S+) (\S+) (\d+)$/.exec(lire('tele-pseudo',''))||[0,au(NOMS),au(ADJ),au(NUM)],c=el('div','choix'),s=[opt(NOMS,v[1]),opt(ADJ,v[2]),opt(NUM,v[3])];
 ['Nom','Adjectif','Numéro'].forEach((n,i)=>s[i].setAttribute('aria-label',n));c.append(...s);const h=el('button','','Au hasard / Random');h.type='button';h.onclick=()=>{s[0].value=au(NOMS);s[1].value=au(ADJ);s[2].value=au(NUM)};return{c,h,lu:()=>s.map(e=>e.value).join(' ')}}
// choisir son pseudo avant de jouer ; rien n'est envoyé, il reste sur l'appareil
function pseudo(fait,oblige){document.getElementById('dscore')?.remove();const d=el('dialog');d.id='dscore';const k=choix(),b=el('button','fort',oblige?'C’est parti ! / Let’s go!':'C’est mon pseudo !'),f=el('button','','Fermer');
 b.onclick=()=>{ecrire('tele-pseudo',k.lu());d.close();fait?.()};f.onclick=()=>d.close();d.onclose=()=>d.remove();if(oblige){f.hidden=true;d.addEventListener('cancel',e=>e.preventDefault());d.addEventListener('keydown',e=>{if(e.key=='Escape')e.preventDefault()})}
 d.append(el('h2','',oblige?'Choisis ton pseudo pour jouer':'Choisis ton pseudo'),el('p','','Compose-le avec les trois listes. / Pick your nickname from the three lists.'),k.c,k.h,b,f);document.body.append(d);d.showModal()}
const monPseudo=()=>lire('tele-pseudo','');
// g = jeu (1 ou 2), x = {l,k,d} pour proposer d'enregistrer un score
function ouvrir(g,x){document.getElementById('dscore')?.remove();const d=el('dialog');d.id='dscore';const ol=el('ol','classement');let moi=lire('tele-pseudo','');
 if(x){x.s=points(x.l,x.k,x.d);const q=el('div');q.append(el('h2','','Ton score : '+x.s.toLocaleString('fr-FR')),el('p','','Ton pseudo de joueur :'));
  const K=choix(),{c,h}=K,qui=el('h2','',moi),chg=el('button','','Changer de pseudo');if(moi){c.hidden=h.hidden=true;chg.onclick=()=>{c.hidden=h.hidden=false;qui.hidden=chg.hidden=true}}else qui.hidden=chg.hidden=true;
  const b=el('button','fort','Envoyer mon score'),m=el('p','petit','Ton pseudo et ton score seront visibles par tout le monde. ');const a=el('a','','Vie privée');a.href='/vie-privee/';a.target='_blank';m.append(a);
  b.onclick=async()=>{b.disabled=true;b.textContent='Envoi…';moi=K.lu();try{await envoyer(g,{...x,p:moi});ecrire('tele-pseudo',moi);x.fait?.();q.replaceChildren(el('h2','','Bravo '+moi+' !'),el('p','','Ton score de '+x.s.toLocaleString('fr-FR')+' est enregistré.'));liste(ol,g,moi)}catch{b.disabled=false;b.textContent='Réessayer';m.textContent='L’envoi n’a pas marché. Vérifie ta connexion.'}};
  q.append(qui,c,h,b,chg,m);d.append(q)}
 const f=el('button','','Fermer');f.onclick=()=>d.close();d.onclose=()=>d.remove();d.append(el('h2','','Top 20'),ol,f);document.body.append(d);d.showModal();liste(ol,g,moi)}
window.Scores={visite,pseudo,monPseudo,partie,total,top,liste,menage,ouvrir,points,envoyer,NOMS,ADJ};
}
