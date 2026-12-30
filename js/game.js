/* ══════════════════════════════════════════════════════════════
   LE COQ FRANCIS — MASTERMIND : règles, wallet, compétition, interface
   et mise en scène (quand Francis réagit, et comment).
   ══════════════════════════════════════════════════════════════ */
'use strict';
const WALLET_PAGE = 'https://franclecoq.github.io/Wallet/connect-wallet.html';
const BACKEND     = 'https://mubqtnqulpyehkgubhnh.supabase.co/functions/v1';
const COMP_LIVES  = 3;

const tg = window.Telegram?.WebApp;
const el = id => document.getElementById(id);

/* ---------- Cadenas en SVG inline ----------
   L'émoji 🔓 (cadenas ouvert) s'affiche mal selon les plateformes (Telegram/iOS/Android).
   On dessine donc les cadenas en SVG, comme dans les autres jeux Francis, pour un rendu identique partout. */
const LOCK_OPEN = '<svg width="20" height="22" viewBox="0 0 30 34" xmlns="http://www.w3.org/2000/svg" style="vertical-align:middle">'+
  '<path d="M8 15 V10 a7 7 0 0 1 13.5 -2.6" fill="none" stroke="#bbf7d0" stroke-width="3.2" stroke-linecap="round"/>'+
  '<rect x="4" y="15" width="22" height="16" rx="3" fill="#bbf7d0"/>'+
  '<circle cx="15" cy="22" r="2.6" fill="#14532d"/>'+
  '<rect x="13.7" y="22" width="2.6" height="5.5" rx="1.3" fill="#14532d"/>'+
  '</svg>';
const LOCK_CLOSED = '<svg width="20" height="22" viewBox="0 0 30 34" xmlns="http://www.w3.org/2000/svg" style="vertical-align:middle">'+
  '<path d="M8.5 15 V10 a6.5 6.5 0 0 1 13 0 V15" fill="none" stroke="#fde68a" stroke-width="3.2" stroke-linecap="round"/>'+
  '<rect x="4" y="15" width="22" height="16" rx="3" fill="#fde68a"/>'+
  '<circle cx="15" cy="22" r="2.6" fill="#78350f"/>'+
  '<rect x="13.7" y="22" width="2.6" height="5.5" rx="1.3" fill="#78350f"/>'+
  '</svg>';

/* couleurs à plat, pour les pastilles et le mode sans 3D (même ordre que EGGS) */
const COLORS = ['#f0202c','#ff8410','#ffd21c','#1fae3f','#1c86f2','#7a35e0','#ff5fb0','#fff3dc'];

/* ---------- i18n ---------- */
const I18N = {
  fr:{
    tagline:'LE COQ FRANCIS', comp:'COMPÉTITION', free:'JEU LIBRE', wallet:'CONNECT WALLET',
    compTitle:'COMPÉTITION', compSub:'Casse le code, gravis les échelons et gagne des $FRANC virtuels !',
    resume:'REPRENDRE', neww:'NOUVELLE PARTIE', best:'TOP 3 SCORES',
    freeTitle:'JEU LIBRE', freeSub:'Choisis ta difficulté',
    erase:'Gomme', hint:'Indice', submit:'Valider', menu:'Menu', retour:'Retour',
    lives:'VIES', franc:'$FRANC', time:'TEMPS', tries:'ESSAIS', level:'NIVEAU',
    noScores:'Aucun score pour le moment.\nJoue pour entrer dans le TOP 3 !',
    lvl:['Facile','Normal','Difficile','Expert'],
    lockedTitle:'RÉSERVÉ AUX HOLDERS',
    lockedComp:'Le mode <b>Compétition</b> est réservé aux détenteurs de <b>$FRANC</b>.<br>Connecte ton wallet pour débloquer !',
    lockedLvl:'Ce niveau est réservé aux détenteurs de <b>$FRANC</b>.<br>Connecte ton wallet pour le débloquer !',
    btnConnect:'\uD83D\uDC5B Connecter le wallet', btnClose:'Fermer',
    bravo:'BRAVO !', winText:'Cocorico ! Tu as cassé le code !',
    loseTitle:'PERDU', loseTextU:'Code non trouvé ! Francis est triste...',
    gameOver:'GAME OVER', gameOverText:'Plus de vies ! Mais quel parcours, champion !',
    nextLvl:'Niveau suivant débloqué !', allDone:'Tu as terminé tous les niveaux ! Légende !',
    replay:'Rejouer', nextLevel:'Niveau suivant', backMenu:'Retour au menu', toMenu:'Menu',
    secretWas:'Le code était :',
    hintUsed:'\uD83D\uDCA1 Indice utilisé (-200 $FRANC)', noHintNeeded:'Aucune case à révéler',
    noFranc:'\u274C Pas assez de $FRANC pour un indice', maxHints:'\u274C Limite de 2 indices atteinte',
    fillRow:'\u26A0\uFE0F Remplis toutes les cases avant de valider',
    walletFranc:'\u2705 <b>$FRANC détecté !</b>', walletNo:'\u26A0\uFE0F Wallet connecté \u2014 aucun $FRANC',
    walletNone:'\uD83D\uDC5B Wallet non connecté',
    wConnected:'\u2705 Connecté', wNoFranc:'\u26A0\uFE0F Connecté \u2014 aucun $FRANC', wNotConnected:'Non connecté',
    newScore:'\uD83C\uDF89 Score enregistré',
    legend:'<span><i class="dot good"></i>bonne place</span><span><i class="dot near"></i>bonne couleur, mauvaise place</span>',
    slots:'%N œufs', triesN:'%N essais', slot:'Case %N', empty:'vide', colors:['rouge','orange','jaune','vert','bleu','violet','rose','crème'],
    say:{
      start:['Mon code est sous les bérets !','Devine mes œufs, champion !','Personne ne trouvera… ou toi ?'], back:['Te revoilà ! On continue ?'],
      zero:['Rien du tout ?!','Zéro pointé !','Aucune bonne couleur !'], cold:['Non, non, non…','Mmh, pas mieux.','Cherche encore !'], same:['Bof… pareil.','Ni mieux, ni pire.'],
      warm:['Tu chauffes !','Pas mal du tout !','Ça se précise !'], hot:['Ouh là, tu brûles !!','Si près du but !!'], mixed:['Bonnes couleurs, mauvais ordre !'],
      few:['Plus que %N essais…'], last:['Dernier essai ! Je tremble…'], win:['COCORICO !!'], lose:['Snif… dommage…'], hint:['Chut ! Entre nous…'],
      wake:['Hein ?! Quoi ?!'], tap:['Cot cot !','Eh ! Mes plumes !','On se concentre !','Le code ? Jamais !'], fill:['Il manque un œuf !'], peek:['Hi hi hi…','Tu donnes ta langue au coq ?'], ready:['Allez, valide !'], sneeze:['Atchoum !'], sleep:['Zzz…']
    }
  },
  en:{
    tagline:'LE COQ FRANCIS', comp:'COMPETITION', free:'FREE PLAY', wallet:'CONNECT WALLET',
    compTitle:'COMPETITION', compSub:'Crack the code, climb the ranks and earn virtual $FRANC!',
    resume:'RESUME', neww:'NEW GAME', best:'TOP 3 SCORES',
    freeTitle:'FREE PLAY', freeSub:'Choose your difficulty',
    erase:'Erase', hint:'Hint', submit:'Submit', menu:'Menu', retour:'Back',
    lives:'LIVES', franc:'$FRANC', time:'TIME', tries:'TRIES', level:'LEVEL',
    noScores:'No score yet.\nPlay to enter the TOP 3!',
    lvl:['Easy','Normal','Hard','Expert'],
    lockedTitle:'HOLDERS ONLY',
    lockedComp:'<b>Competition</b> mode is reserved for <b>$FRANC</b> holders.<br>Connect your wallet to unlock!',
    lockedLvl:'This level is reserved for <b>$FRANC</b> holders.<br>Connect your wallet to unlock!',
    btnConnect:'\uD83D\uDC5B Connect wallet', btnClose:'Close',
    bravo:'BRAVO!', winText:'Cock-a-doodle-doo! You cracked the code!',
    loseTitle:'GAME LOST', loseTextU:'Code not found! Francis is sad...',
    gameOver:'GAME OVER', gameOverText:'Out of lives! What a run, champion!',
    nextLvl:'Next level unlocked!', allDone:'You finished every level! Legend!',
    replay:'Replay', nextLevel:'Next level', backMenu:'Back to menu', toMenu:'Menu',
    secretWas:'The code was:',
    hintUsed:'\uD83D\uDCA1 Hint used (-200 $FRANC)', noHintNeeded:'Nothing to reveal',
    noFranc:'\u274C Not enough $FRANC for a hint', maxHints:'\u274C 2-hint limit reached',
    fillRow:'\u26A0\uFE0F Fill every slot before submitting',
    walletFranc:'\u2705 <b>$FRANC detected!</b>', walletNo:'\u26A0\uFE0F Wallet connected \u2014 no $FRANC',
    walletNone:'\uD83D\uDC5B Wallet not connected',
    wConnected:'\u2705 Connected', wNoFranc:'\u26A0\uFE0F Connected \u2014 no $FRANC', wNotConnected:'Not connected',
    newScore:'\uD83C\uDF89 Score saved',
    legend:'<span><i class="dot good"></i>right spot</span><span><i class="dot near"></i>right color, wrong spot</span>',
    slots:'%N eggs', triesN:'%N tries', slot:'Slot %N', empty:'empty', colors:['red','orange','yellow','green','blue','purple','pink','cream'],
    say:{
      start:['My code is under the berets!','Guess my eggs, champion!','Nobody will find it… or you?'], back:['You are back! Shall we?'],
      zero:['Nothing at all?!','Big fat zero!','Not one right color!'], cold:['No, no, no…','Hmm, not better.','Keep looking!'], same:['Meh… same.','No better, no worse.'],
      warm:['Getting warmer!','Not bad at all!','It is taking shape!'], hot:['Ooh, you are burning!!','So close!!'], mixed:['Right colors, wrong order!'],
      few:['Only %N tries left…'], last:['Last try! I am shaking…'], win:['COCK-A-DOODLE-DOO!!'], lose:['Sniff… too bad…'], hint:['Shh! Between us…'],
      wake:['Huh?! What?!'], tap:['Cluck cluck!','Hey! My feathers!','Focus, please!','The code? Never!'], fill:['One egg is missing!'], peek:['Hee hee hee…','Give up yet?'], ready:['Go on, submit!'], sneeze:['Achoo!'], sleep:['Zzz…']
    }
  }
};
let lang = localStorage.getItem('flcmm_lang') || 'fr';
function t(k){return I18N[lang][k]}

/* ---------- Difficulty config ----------
   slots = code length, colors = palette size, tries = attempts allowed */
const LEVELS = [
  {name:0, slots:4, colors:6, tries:12, dup:false, holderOnly:false, stars:'\u2B50',                 baseScore:1000},
  {name:1, slots:4, colors:6, tries:10, dup:true,  holderOnly:false, stars:'\u2B50\u2B50',           baseScore:1500},
  {name:2, slots:4, colors:8, tries:10, dup:true,  holderOnly:true,  stars:'\u2B50\u2B50\u2B50',     baseScore:2400},
  {name:3, slots:5, colors:8, tries:10, dup:true,  holderOnly:true,  stars:'\u2B50\u2B50\u2B50\u2B50',baseScore:3400},
];

/* ---------- Holder state ---------- */
let isHolder = JSON.parse(localStorage.getItem('flcmm_holder') || 'false');
let walletLinked = JSON.parse(localStorage.getItem('flcmm_walletLinked') || 'false');
let francBalance = Number(localStorage.getItem('flcmm_balance') || 0);
let unlockReason = localStorage.getItem('flcmm_reason') || null;  // "solana" | "ton" | "stars" | null

/* ---------- Persistent competition $FRANC bank ----------
   Starts at 200 $FRANC once. Never below 0.
   Code cracked = +600 $FRANC flat. Hint = -200 $FRANC. Max 2 hints/game. */
const HINT_COST   = 200;
const GRID_REWARD = 600;
const MAX_HINTS   = 2;
function getFranc(){
  const stored=localStorage.getItem('flcmm_compPoints');
  if(stored===null){ localStorage.setItem('flcmm_compPoints','200'); return 200; }
  return Math.max(0, parseInt(stored,10)||0);
}
function setFranc(v){ localStorage.setItem('flcmm_compPoints', String(Math.max(0, Math.round(v)))); }
function addFranc(delta){ const nv=Math.max(0, getFranc()+delta); setFranc(nv); return nv; }

/* =====================================================================
   GAME STATE
   ===================================================================== */
let G = null;
function makeSecret(lv){
  const code=[];
  for(let i=0;i<lv.slots;i++){
    let c;
    do{ c=(Math.random()*lv.colors)|0; }while(!lv.dup && code.includes(c));
    code.push(c);
  }
  return code;
}
function freshGame(mode, levelIndex){
  const lv=LEVELS[levelIndex];
  return {
    mode,                       // 'comp' | 'free'
    levelIndex,
    slots:lv.slots, colors:lv.colors, maxTries:lv.tries, dup:lv.dup,
    secret:makeSecret(lv),
    guesses:[],                 // [{pegs:[...], black, white}]
    current:new Array(lv.slots).fill(null),
    selIndex:0,
    justScored:null,           // index of the row to animate once after a submit
    hintsUsed:0,
    revealed:new Array(lv.slots).fill(false),
    startTime:Date.now(),
    elapsed:0,
    lives: mode==='comp'?COMP_LIVES:null,
    francEarned: 0,
  };
}
let timerInt=null;

/* =====================================================================
   SCREEN MGMT
   ===================================================================== */
const SCREENS=['screenMenu','screenComp','screenFree','screenGame'];
/* « flow » change dès qu'on quitte ou relance une partie : une mise en scène en cours
   ne peut donc jamais ouvrir sa fenêtre par-dessus l'écran suivant. */
let flow=0;
function later(ms, fn){ const f=flow; setTimeout(()=>{ if(f===flow) fn(); }, ms); }
function show(id){
  SCREENS.forEach(s=>el(s).classList.toggle('hidden', s!==id));
  document.body.dataset.screen = id==='screenGame' ? 'game' : 'menu';
  if(id!=='screenGame'){ flow++; stopTimer(); Stage.rest(); }
  Stage.frame();
}

/* =====================================================================
   LANGUAGE
   ===================================================================== */
function setLang(l){
  lang=l; localStorage.setItem('flcmm_lang',l); document.documentElement.lang=l;
  el('flagFR').classList.toggle('active', l==='fr');
  el('flagEN').classList.toggle('active', l==='en');
  applyLang();
}
function applyLang(){
  const T={tagline:'tagline',lblComp:'comp',lblFree:'free',lblWallet:'wallet',compTitle:'compTitle',compSub:'compSub',lblResume:'resume',lblNew:'neww',lblBest:'best',
    freeTitle:'freeTitle',freeSub:'freeSub',lblErase:'erase',lblHint:'hint',lblSubmit:'submit',lblTime:'time',lblLives:'lives'};
  for(const id in T) el(id).textContent=t(T[id]);
  el('backComp1').setAttribute('aria-label',t('retour')); el('backFree').setAttribute('aria-label',t('retour')); el('backGame').setAttribute('aria-label',t('menu'));
  el('legend').innerHTML=t('legend');
  renderScores(); renderLevelList(); renderCompLock(); renderWalletStatus();
}

/* =====================================================================
   WALLET / HOLDER DETECTION
   ===================================================================== */
async function detectHolder(){
  if(tg?.initData){
    try{
      const res=await fetch(BACKEND+'/check-franc',{
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({initData:tg.initData})
      });
      const d=await res.json();
      walletLinked = !!(d && d.walletLinked);

      // Verdict de déblocage : nouveau backend → d.unlocked,
      // ancien backend → fallback hasFranc. Les deux marchent.
      isHolder = !!(d && (d.unlocked ?? (d.walletLinked && d.hasFranc)));

      // Raison du déblocage : "solana" | "ton" | "stars" | null
      unlockReason = (d && d.reason) || (isHolder ? 'solana' : null);

      // Solde réel (0 pour un déblocage via Stars)
      francBalance = isHolder ? Number(d.balance || 0) : 0;

      localStorage.setItem('flcmm_holder',JSON.stringify(isHolder));
      localStorage.setItem('flcmm_balance',String(francBalance));
      localStorage.setItem('flcmm_walletLinked',JSON.stringify(walletLinked));
      localStorage.setItem('flcmm_reason', unlockReason || '');
    }catch(e){}
  }
  renderCompLock(); renderWalletStatus(); renderLevelList();
}
function renderWalletStatus(){
  const sub=document.getElementById('walletSub');
  const lock=document.getElementById('walletLock');
  const btn=document.getElementById('btnWallet');
  if(!sub||!lock||!btn)return;
  // color follows $FRANC state: green + open ONLY if holder, else orange + closed
  btn.classList.remove('green','orange');
  if(isHolder){
    lock.innerHTML=LOCK_OPEN;
    btn.classList.add('green');
    sub.className='wallet-sub ok';

    if(unlockReason==='stars'){
      sub.textContent='Unlocked via \u2B50';
    } else {
      const sym = unlockReason==='ton' ? '\uD83D\uDC8E' : '\u25CE';   // 💎 TON · ◎ Solana
      const bal = francBalance ? Number(francBalance).toLocaleString() : '?';
      sub.textContent=`${t('wConnected')} ${sym} \u00B7 ${bal} $FRANC`;
    }
  } else if(walletLinked){
    sub.className='wallet-sub warn';
    sub.textContent=t('wNoFranc');
    lock.innerHTML=LOCK_CLOSED;
    btn.classList.add('orange');
  } else {
    sub.className='wallet-sub warn';
    sub.textContent=t('wNotConnected');
    lock.innerHTML=LOCK_CLOSED;
    btn.classList.add('orange');
  }
}
function renderCompLock(){
  const btn=el('btnComp'); btn.classList.toggle('green',isHolder); btn.classList.toggle('orange',!isHolder);
  el('compLock').innerHTML=isHolder?LOCK_OPEN:LOCK_CLOSED;
}
function goConnectWallet(){
  window.location.href=WALLET_PAGE;
}

/* =====================================================================
   COMPETITION
   ===================================================================== */
function openCompetition(){
  if(!isHolder){ showLockModal('comp'); return; }
  el('btnResume').style.display = loadCompSave()? 'flex':'none';
  renderScores(); show('screenComp');
}
function newCompetition(){ clearCompSave(); G=freshGame('comp',0); startGame(); }
function resumeCompetition(){
  const saved=loadCompSave();
  if(!saved){newCompetition();return;}
  G=saved; G.startTime=Date.now()-(G.elapsed||0);
  const last=G.guesses[G.guesses.length-1];
  // round already finished before the app was closed: reward / life already settled
  if(last && last.black===G.slots) G.phase='won';
  else if(G.guesses.length>=G.maxTries) G.phase='lost';
  startGame(true);
  if(G.phase){ stopTimer(); Stage.finish(G.phase==='won', G.phase==='won'?showCompWin:showCompRetry); }
}
function loadCompSave(){ try{const s=JSON.parse(localStorage.getItem('flcmm_compSave')||'null'); return s&&s.lives>0?s:null;}catch(e){return null;} }
function saveComp(){ if(!G||G.mode!=='comp')return; localStorage.setItem('flcmm_compSave',JSON.stringify(G)); }
function clearCompSave(){localStorage.removeItem('flcmm_compSave');}
function persist(){ if(G&&G.mode==='comp'){ G.elapsed=Date.now()-G.startTime; saveComp(); } }

/* ---- Scores (top 3) ---- */
function getScores(){try{return JSON.parse(localStorage.getItem('flcmm_scores')||'[]');}catch(e){return [];}}
function saveScore(franc, levelsCleared){
  const arr=getScores();
  arr.push({score:franc, levels:levelsCleared, franc, date:Date.now()});
  arr.sort((a,b)=>b.score-a.score);
  localStorage.setItem('flcmm_scores',JSON.stringify(arr.slice(0,3)));
}
function renderScores(){
  const box=el('scoresList'); const arr=getScores();
  if(arr.length===0){box.innerHTML=`<div class="no-scores">${t('noScores').replace('\n','<br>')}</div>`;return;}
  const medals=['\uD83E\uDD47','\uD83E\uDD48','\uD83E\uDD49'];
  box.innerHTML=arr.map((s,i)=>{
    const d=new Date(s.date); const ds=d.toLocaleDateString(lang==='fr'?'fr-FR':'en-GB',{day:'2-digit',month:'2-digit'});
    return `<div class="score-row"><span class="rank">${medals[i]}</span><span><span class="val">${(s.franc||s.score).toLocaleString()} $FRANC</span><br>
      <span class="meta">${s.levels} ${t('level').toLowerCase()}${s.levels>1?(lang==='fr'?'x':'s'):''} \u00B7 ${ds}</span></span></div>`;
  }).join('');
}

/* =====================================================================
   FREE PLAY LEVELS
   ===================================================================== */
function renderLevelList(){
  const list=el('levelList'); list.innerHTML='';
  LEVELS.forEach((lv,i)=>{
    const unlocked = !lv.holderOnly || isHolder;
    const btn=document.createElement('button');
    btn.className='lvl '+(unlocked?'unlocked':'lockedb');
    btn.innerHTML=`<b>${t('lvl')[i]} <i>${lv.stars}</i></b><small>${t('slots').replace('%N',lv.slots)} \u00B7 ${t('triesN').replace('%N',lv.tries)}
      <span>${COLORS.slice(0,lv.colors).map(c=>`<i class="eg" style="background:${c}"></i>`).join('')}</span></small>
      <span class="lk">${unlocked?LOCK_OPEN:LOCK_CLOSED}</span>`;
    btn.onclick=()=>{ if(!unlocked){showLockModal('lvl');return;} G=freshGame('free',i); startGame(); };
    list.appendChild(btn);
  });
}

/* =====================================================================
   START / RENDER GAME
   ===================================================================== */
function startGame(resumed){
  flow++;
  el('toolHint').style.display = (G.mode==='comp')?'flex':'none';
  el('compHud').classList.toggle('hidden', G.mode!=='comp');
  G.selIndex=0; G.best=-1;
  for(const g of G.guesses) G.best=Math.max(G.best, g.black*2+g.white);
  el('lvlBadge').textContent = `${t('lvl')[G.levelIndex]} \u00B7 ${G.slots}\u00D7${G.colors}`;
  el('pips').innerHTML='<i></i>'.repeat(G.maxTries);
  buildPad(); buildSlots(); renderHUD(); renderRow();
  show('screenGame'); Stage.start(resumed); startTimer();
}

function buildPad(){
  const pad=el('pad'); pad.innerHTML='';
  for(let c=0;c<G.colors;c++){
    const b=document.createElement('button');
    b.className='pad-peg'; b.setAttribute('aria-label',t('colors')[c]); b.innerHTML=Stage.eggImg(c);
    b.onclick=()=>{ placeColor(c, b); };
    pad.appendChild(b);
  }
}
/* Boutons transparents posés sur les cases 3D de la rangée en cours */
function buildSlots(){
  const box=el('slots'); box.innerHTML='';
  for(let i=0;i<G.slots;i++){ const b=document.createElement('button'); b.className='slot'; b.onclick=()=>{ if(!G||G.phase)return; G.selIndex=i; Stage.select(i); renderRow(); }; box.appendChild(b); }
}

let shownFranc=null;
function renderHUD(){
  const left=G.maxTries-G.guesses.length;
  el('triesNum').textContent=`${left}/${G.maxTries}`;
  el('triesNum').parentNode.classList.toggle('low', left<=3 && !G.phase);
  [...el('pips').children].forEach((p,i)=>p.classList.toggle('used', i>=left));
  if(G.mode==='comp'){
    const f=getFranc(); el('livesNum').textContent='\u2764\uFE0F'.repeat(Math.max(0,G.lives))||'0'; el('francNum').textContent=f.toLocaleString();
    if(shownFranc!==null && f>shownFranc) pulse(el('francNum').parentNode,'up'); shownFranc=f;
  }
}
function pulse(e,c){ e.classList.remove(c); void e.offsetWidth; e.classList.add(c); }
/* État des boutons de la rangée en cours */
function renderRow(){
  const full=!G.phase && G.current.every(p=>p!=null);
  el('toolSubmit').classList.toggle('on', full);
  el('toolErase').classList.toggle('off', !!G.phase || G.current[G.selIndex]==null);
  el('toolHint').classList.toggle('off', !!G.phase || G.hintsUsed>=MAX_HINTS);
  [...el('slots').children].forEach((b,i)=>{ b.setAttribute('aria-label', `${t('slot').replace('%N',i+1)} : ${G.current[i]==null?t('empty'):t('colors')[G.current[i]]}`); b.setAttribute('aria-pressed', i===G.selIndex); b.disabled=!!G.phase; });
  Stage.row(full);
}

function placeColor(color, from){
  if(!G||G.phase) return;
  const at=G.selIndex;
  G.current[at]=color;
  // auto-advance to the next still-empty slot so successive taps fill left to right;
  // if the row is full, keep the current selection so the player can keep correcting it
  for(let k=1;k<=G.slots;k++){
    const idx=(G.selIndex+k)%G.slots;
    if(G.current[idx]==null){ G.selIndex=idx; break; }
  }
  Stage.place(at, color, from); renderRow();
}
function eraseSel(){ if(!G||G.phase||G.current[G.selIndex]==null)return; G.current[G.selIndex]=null; Stage.erase(G.selIndex); renderRow(); }

/* scoring of a guess: black = right color+pos, white = right color wrong pos */
function scoreGuess(guess, secret){
  let black=0, white=0;
  const s=secret.slice(), g=guess.slice();
  for(let i=0;i<g.length;i++){ if(g[i]===s[i]){black++; s[i]=-1; g[i]=-2;} }
  for(let i=0;i<g.length;i++){
    if(g[i]<0)continue;
    const j=s.indexOf(g[i]);
    if(j>=0){white++; s[j]=-1;}
  }
  return {black, white};
}

function submitGuess(){
  if(!G||G.phase) return;
  if(G.current.some(p=>p==null)){ toast(t('fillRow')); Stage.missing(G.current.findIndex(p=>p==null)); return; }
  const fb=scoreGuess(G.current, G.secret), g={pegs:G.current.slice(), black:fb.black, white:fb.white};
  G.guesses.push(g);
  G.current=new Array(G.slots).fill(null); G.selIndex=0;
  if(G.mode==='comp')persist();
  const won=fb.black===G.slots, lost=!won && G.guesses.length>=G.maxTries;
  // Le résultat est réglé et enregistré tout de suite ; l'animation ne fait que le raconter.
  const end = won ? onWin() : lost ? onLose() : null;
  if(!end) renderHUD();
  renderRow(); Stage.submit(g, won, lost, end);
}

/* =====================================================================
   HINT (competition only) — reveals one secret peg in next guess
   ===================================================================== */
function buyHint(){
  if(!G||G.mode!=='comp'||G.phase)return;
  if(G.hintsUsed>=MAX_HINTS){ toast(t('maxHints')); Stage.refuse(); return; }
  if(getFranc()<HINT_COST){ toast(t('noFranc')); Stage.refuse(); return; }
  // find a slot not yet revealed
  const candidates=[];
  for(let i=0;i<G.slots;i++) if(!G.revealed[i]) candidates.push(i);
  if(candidates.length===0){ toast(t('noHintNeeded')); return; }
  const idx=candidates[(Math.random()*candidates.length)|0];
  G.revealed[idx]=true; G.current[idx]=G.secret[idx];
  addFranc(-HINT_COST); G.hintsUsed++;
  toast(t('hintUsed')); Stage.hint(idx, G.secret[idx]); renderHUD(); renderRow(); persist();
}

/* =====================================================================
   TIMER
   ===================================================================== */
function startTimer(){ stopTimer(); timerInt=setInterval(tick,1000); tick(); }
function stopTimer(){ if(timerInt){clearInterval(timerInt);timerInt=null;} }
function tick(){
  if(!G)return;
  const sec=Math.floor((Date.now()-G.startTime)/1000);
  el('timeNum').textContent=`${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}`;
}

/* =====================================================================
   WIN / LOSE
   ===================================================================== */
/* 'won' | 'lost' once a round is over: the reward or the life is settled and saved
   right away, so closing and resuming only shows the choice again. */
function showCompWin(){
  stopTimer(); renderHUD();
  const hasNext=G.levelIndex < LEVELS.length-1;
  showModal({
    cls:'win', title:t('bravo'),
    score:`+${GRID_REWARD} $FRANC`,
    text: hasNext ? t('nextLvl') : t('allDone'),
    btn1: hasNext ? t('nextLevel') : t('backMenu'),
    btn2: t('toMenu'),
    action1: hasNext ? ()=>{ G=advanceComp(G); closeModal(); startGame(); persist(); } : ()=>finishCompetition(),
    action2: ()=>finishCompetition()
  });
}
function showCompRetry(){
  stopTimer(); renderHUD();
  showModal({
    cls:'lose', title:t('loseTitle'),
    secret:true, text:t('loseTextU'),
    btn1:t('replay'), btn2:t('toMenu'),
    action1:()=>{ const lvl=G.levelIndex, lives=G.lives, fe=G.francEarned;
      G=freshGame('comp',lvl); G.lives=lives; G.francEarned=fe; closeModal(); startGame(); persist(); },
    action2:()=>finishCompetition()
  });
}
/* onWin / onLose règlent la partie et renvoient la fenêtre à ouvrir après l'animation */
function onWin(){
  G.phase='won';
  stopTimer(); G.elapsed=Date.now()-G.startTime;
  if(G.mode==='comp'){
    addFranc(GRID_REWARD); G.francEarned=(G.francEarned||0)+GRID_REWARD;
    persist();
    return showCompWin;
  }
  return ()=>showModal({
    cls:'win', title:t('bravo'), text:t('winText'),
    btn1:t('replay'), btn2:t('backMenu'),
    action1:()=>{G=freshGame('free',G.levelIndex); closeModal(); startGame();},
    action2:()=>{closeModal(); show('screenFree');}
  });
}
function advanceComp(prev){
  const ng=freshGame('comp', prev.levelIndex+1);
  ng.lives=prev.lives; ng.francEarned=prev.francEarned;
  return ng;
}

function onLose(){
  G.phase='lost';
  stopTimer();
  if(G.mode==='comp'){
    G.lives--;
    if(G.lives>0){ persist(); return ()=>{ flashLifeLost(); showCompRetry(); }; } // retry same level with a new secret
    return onGameOver();
  }
  return ()=>showModal({
    cls:'lose', title:t('loseTitle'),
    secret:true, text:t('loseTextU'),
    btn1:t('replay'), btn2:t('backMenu'),
    action1:()=>{G=freshGame('free',G.levelIndex); closeModal(); startGame();},
    action2:()=>{closeModal(); show('screenFree');}
  });
}

function onGameOver(){
  const francRun=(G.francEarned||0);
  const levelsCleared=Math.max(1,G.levelIndex);
  saveScore(francRun, levelsCleared); clearCompSave();
  return ()=>{ flashLifeLost(); renderHUD(); showModal({
    cls:'lose', title:t('gameOver'),
    score:`${francRun.toLocaleString()} $FRANC`, secret:true,
    text:t('gameOverText'),
    btn1:t('replay'), btn2:t('backMenu'),
    action1:()=>{closeModal(); newCompetition();},
    action2:()=>{closeModal(); renderScores(); show('screenComp'); el('btnResume').style.display='none';}
  }); };
}

function finishCompetition(){
  const francRun=(G.francEarned||0);
  const levelsCleared=Math.max(1, G.levelIndex + (G.phase==='won'?1:0));
  saveScore(francRun, levelsCleared); clearCompSave();
  closeModal();
  toast(`${t('newScore')} \u00B7 ${francRun.toLocaleString()} $FRANC`);
  renderScores(); show('screenComp');
  el('btnResume').style.display='none';
}

function flashLifeLost(){
  const f=el('lifeFlash'); el('lifeTxt').textContent='\u22121 \uD83D\uDC94';
  pulse(f,'show'); setTimeout(()=>f.classList.remove('show'),1100); renderHUD(); pulse(el('livesNum').parentNode,'down');
}

/* =====================================================================
   MODALS
   ===================================================================== */
let _a1=null,_a2=null;
function showModal({cls,title,score,text,btn1,btn2,action1,action2,secret,lock}){
  el('modalLock').innerHTML=lock?LOCK_CLOSED:'';
  const tt=el('modalTitle'); tt.className=cls||''; tt.textContent=title;
  const sc=el('modalScore'); sc.classList.toggle('hidden',!score); sc.textContent=score||'';
  const ms=el('modalSecret'); ms.classList.toggle('hidden',!(secret&&G)); ms.innerHTML=secret&&G?G.secret.map(c=>Stage.eggImg(c)).join(''):'';
  el('modalText').innerHTML = secret ? `${t('secretWas')} ${G.secret.map(c=>t('colors')[c]).join(', ')}.<br>${text}` : text;
  el('modalBtn1').textContent=btn1;
  el('modalBtn2').textContent=btn2;
  _a1=action1; _a2=action2;
  const o=el('modalOverlay'); o.classList.toggle('lockd',!!lock); o.classList.add('show');
  if(!lock) document.body.dataset.screen='end';
  Stage.frame();
}
function closeModal(){ el('modalOverlay').classList.remove('show'); if(document.body.dataset.screen==='end') document.body.dataset.screen='game'; }
function modalAction1(){if(_a1)_a1();}
function modalAction2(){if(_a2)_a2();}
function showLockModal(kind){
  Stage.refuse();
  showModal({
    lock:true, cls:'locked', title:t('lockedTitle'),
    text: kind==='comp'? t('lockedComp') : t('lockedLvl'),
    btn1:t('btnConnect'), btn2:t('btnClose'),
    action1:()=>{closeModal(); goConnectWallet();},
    action2:()=>closeModal()
  });
}

/* =====================================================================
   QUIT
   ===================================================================== */
function quitGame(){
  if(G && G.mode==='comp'){ if(G.lives>0) persist(); show('screenMenu'); }
  else { show('screenFree'); }
}

/* =====================================================================
   TOAST
   ===================================================================== */
let toastT=null;
function toast(msg){
  const e=el('toast');
  e.textContent=msg; e.classList.add('show');
  clearTimeout(toastT); toastT=setTimeout(()=>e.classList.remove('show'),2200);
}
