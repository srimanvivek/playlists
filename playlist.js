const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const store={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const file=(folder,n)=>!n?'':(n.includes('/')||/^https?:/.test(n))?n:folder+n;
const fmt=s=>isFinite(s)?Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'):'0:00';
const KEY=CONFIG.web3formsKey||'76706314-d93a-4d8a-ad1a-676b2dcc36ca';   // same Web3Forms key as the Let's talk form

/* ---------- The vibes. Colours and effects are in playlist.css ---------- */
const THEMES={
  cyber:{n:'Cyber Grid',emoji:'🛰️',vis:'bars',amp:.7,tag:'> CYBER_GRID // online',hint:'Pick a playlist and press play',sw:['#00e5ff','#ff8a3d']},
  matrix:{n:'Matrix Terminal',emoji:'💻',vis:'matrix',tag:'> root@vivek:~# play --loud',hint:'Follow the white rabbit',sw:['#00ff5a','#b6ffcb']},
  synthwave:{n:'Synthwave Sunset',emoji:'🌆',vis:'bars',amp:.34,tag:'> OUTRUN_1984.sys',hint:'Drive into the sunset',sw:['#ff3ea5','#2de2e6']},
  party:{n:'Neon Party',emoji:'🪩',vis:'bars',amp:.8,tag:'> PARTY_MODE: ON',hint:'Lights, bass, repeat',sw:['#ff2bd6','#00e5ff']},
  bihari:{n:'Bihari Tech',emoji:'🥁',vis:'rings',amp:1,tag:'> BIHAR.EXE // loading banger...',hint:'Volume badha do!',sw:['#ff9a2f','#35c759']},
  chill:{n:'Chill Aurora',emoji:'🌙',vis:'wave',amp:1,tag:'> CHILL.sys // low power mode',hint:'Slow down and breathe',sw:['#5eead4','#a5b4fc']},
  retro:{n:'Retro CRT',emoji:'📼',vis:'blocks',amp:1,tag:'> REWIND.vhs // old is gold',hint:'Press play and travel back',sw:['#ffb347','#ff7a45']},
  circuit:{n:'Circuit Board',emoji:'🔌',vis:'scope',amp:1,tag:'> PCB_v1.0 // signal OK',hint:'Powered by Arduino vibes',sw:['#ffd24a','#38ff9c']},
  vinyl:{n:'Vinyl Turntable',emoji:'🎶',vis:'wave',amp:1,tag:'33⅓ RPM // analog warmth',hint:'Drop the needle',sw:['#e8b04a','#d96c3f']},
  cassette:{n:'Cassette Deck',emoji:'📼',vis:'bars',amp:.3,tag:'SIDE A // press play',hint:'Rewind, play, repeat',sw:['#ff7a2f','#f2d14b']},
  gameboy:{n:'Pixel Handheld',emoji:'👾',vis:'pixel',amp:1,tag:'INSERT COIN',hint:'Press start',sw:['#9bbc0f','#0f380f']},
  radar:{n:'Sonar Ops',emoji:'📡',vis:'rings',amp:.8,tag:'> SONAR_OPS // scanning...',hint:'Scanning for bangers',sw:['#2de2e6','#ffcf4a']},
  terminal:{n:'Terminal Player',emoji:'⌨️',vis:'bars',amp:.5,tag:'bash — player',hint:'type play to start',sw:['#7ee787','#79c0ff']},
  boombox:{n:'Boombox',emoji:'📻',vis:'bars',amp:.45,tag:'> BOOMBOX // bass check',hint:'Feel the bass',sw:['#ff4757','#ffd32a']},
  comic:{n:'Comic Pop',emoji:'💥',vis:'bars',amp:.5,tag:'ISSUE #1 // NOW PLAYING',hint:'Kapow! Press play',sw:['#ff3b30','#1e63ff']},
  love:{n:'Love Letter',emoji:'💞',vis:'heart',amp:1,tag:'♥ dil se dil tak ♥',hint:'Pyaar wale gaane',sw:['#ff5c8a','#ff9ec0']},
  paper:{n:'Clean Light',emoji:'☁️',vis:'wave',amp:1,tag:'now playing',hint:'Simple and bright',sw:['#6c5ce7','#ff6b9d']},
  radio:{n:'Radio Tuner',emoji:'📻',vis:'none',tag:'FM STEREO // tune the dial',hint:'Drag the needle to tune a song',sw:['#ffb74d','#e53935']},
  cli:{n:'Command Line',emoji:'⌨️',vis:'none',tag:'',hint:'',sw:['#33ff66','#ffcc00']},
  dj:{n:'DJ Console',emoji:'🎚️',vis:'none',tag:'DECK A // scratch the platter',hint:'Drag the platter to scrub. Turn the knobs for EQ.',sw:['#00d9ff','#ff2d95']}
};
const ALIAS={tech:'cyber',nostalgic:'retro',pixel:'gameboy'};   // older names in CONFIG still work
const tkey=k=>THEMES[ALIAS[k]||k]?(ALIAS[k]||k):'cyber';

/* Extra artwork that some themes draw (the CSS shows it only for those themes) */
const ART={
  vinyl:()=>'<div class="vinyl"></div><i class="arm"></i>',
  cassette:()=>'<div class="cas"><div class="lab" id="lab"></div><div class="win"><div class="reel"></div><div class="reel"></div></div></div>',
  radar:()=>'<div class="rad">'+[[22,30],[68,24],[40,66],[74,62],[30,48]].map((p,i)=>`<i class="blip" style="left:${p[0]}%;top:${p[1]}%;animation-delay:${-i*.35}s"></i>`).join('')+'</div>',
  terminal:()=>'<pre id="asc"></pre>',
  boombox:()=>'<div class="bb"><div class="spk"><i></i></div><div class="mid">'+'<i></i>'.repeat(5)+'</div><div class="spk"><i></i></div></div>',
  comic:()=>'<div class="burst" id="burst">POW!</div>',
  love:()=>'<div class="pol"><div class="ph">💞</div><em id="polcap"></em></div>'
};
const POW=['POW!','BOOM!','ZAP!','WOW!','YEAH!','BAM!'];

/* ---------- Layout themes: completely different screens with their own interaction ---------- */
const BASSY=['boombox','dj'];
let artSig='';
const LAYOUT={
  radio:()=>{const L=songs(),n=Math.max(L.length,1),pos=i=>(i+.5)/n*100,fq=p=>(88+p/100*20).toFixed(1);
    return `<div class="rdo"><div class="dial${L.length>9?' many':''}" id="dial"><div class="scale"></div>${L.map((s,i)=>`<span class="stn ${i==si?'on':''}" style="left:${pos(i)}%"><b>${fq(pos(i))}</b><em>${i+1}</em></span>`).join('')}<i class="ndl" id="ndl" style="left:${pos(si)}%"></i></div>
     <div class="rrow"><div class="rknob" id="rknob" style="--r:${pos(si)/100*270-135}deg"></div><div class="rfreq" id="rfreq">FM ${fq(pos(si))}</div><div class="rlamp ${playing?'on':''}"></div></div></div>`},
  cli:()=>`<div class="cli"><div class="clog" id="clog"></div><div class="cin"><b>$</b><input id="cmd" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="type a command, e.g. help" aria-label="Command"></div></div>`,
  dj:()=>{const L=songs(),n=Math.max(L.length,1),cur=L[si],nx=L[(si+1)%n],kv=[EQ.cus[0],EQ.cus[2],EQ.cus[3]];
    return `<div class="djw"><div class="dk"><div class="plat ${playing?'spin':''}" id="plat"><div class="plab">A</div></div><small>${cur?esc(sname(cur,si)):'no song'}</small></div>
     <div class="mix"><div class="kns">${['BASS','MID','TREBLE'].map((nm,i)=>`<div class="kn"><div class="knob" data-k="${i}" style="--r:${kv[i]/12*135}deg"></div><span>${nm}</span></div>`).join('')}</div><input type="range" class="vf" id="djv" min="0" max="100" value="${$('#vol').value}" aria-label="Volume fader"></div>
     <div class="dk b"><div class="plat dim"><div class="plab">B</div></div><small>next: ${nx?esc(sname(nx,(si+1)%n)):'-'}</small></div></div>`}
};
function drawArt(){
  const k=curTheme();if(!LAYOUT[k])return;
  const sig=k==='cli'?'cli':k+'|'+songs().map((s,i)=>sname(s,i)).join('|')+'|'+si+'|'+playing;
  if(sig===artSig)return;artSig=sig;artEl.innerHTML=LAYOUT[k]();
  if(k==='cli'&&!$('#clog').textContent)clog('Vivek player. Type "help" to see the commands.\n');
}
/* Radio needle, DJ knobs and DJ platter all use dragging */
let drag=null;
const ang=(e,el)=>{const r=el.getBoundingClientRect();return Math.atan2(e.clientY-(r.top+r.height/2),e.clientX-(r.left+r.width/2))*180/Math.PI};
const needleX=e=>{const r=$('#dial').getBoundingClientRect();return Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100))};
function moveNeedle(e){const x=needleX(e);$('#ndl').style.left=x+'%';$('#rknob').style.setProperty('--r',(x/100*270-135)+'deg');$('#rfreq').textContent='FM '+(88+x/100*20).toFixed(1)}
const knobVal=k=>[EQ.cus[0],EQ.cus[2],EQ.cus[3]][k];
function setKnob(k,v){
  v=Math.round(v*2)/2;if(k==0){EQ.cus[0]=v;EQ.cus[1]=v*.5}else if(k==1)EQ.cus[2]=v;else{EQ.cus[3]=v*.7;EQ.cus[4]=v}
  store.set('eqc',JSON.stringify(EQ.cus));if(EQ.mode!=='custom')setMode('custom');else applyEQ();
}
document.addEventListener('pointerdown',e=>{
  let x;
  if(e.target.closest('#dial')){drag={k:'dial'};$('#dial').classList.add('tune');moveNeedle(e)}
  else if(x=e.target.closest('.knob')){drag={k:'knob',el:x,y:e.clientY,v:knobVal(+x.dataset.k)};e.preventDefault()}
  else if(x=e.target.closest('#plat')){drag={k:'plat',a:ang(e,x)};x.classList.add('scratch')}
});
document.addEventListener('pointermove',e=>{
  if(!drag)return;
  if(drag.k==='dial')moveNeedle(e);
  else if(drag.k==='knob'){const v=Math.max(-12,Math.min(12,drag.v+(drag.y-e.clientY)/5));drag.el.style.setProperty('--r',v/12*135+'deg');setKnob(+drag.el.dataset.k,v)}
  else if(drag.k==='plat'){const p=$('#plat');if(!p)return;const a=ang(e,p),d=((a-drag.a+540)%360)-180;drag.a=a;if(au.duration)au.currentTime=Math.max(0,Math.min(au.duration,au.currentTime+d/360*3))}
});
const endDrag=e=>{
  if(!drag)return;const d=drag;drag=null;
  if(d.k==='dial'){const x=needleX(e),n=songs().length,i=Math.min(n-1,Math.max(0,Math.floor(x/100*n)));const dl=$('#dial');dl&&dl.classList.remove('tune');if(n&&i!==si)load(i,true);else{artSig='';ui()}}
  if(d.k==='plat'){const p=$('#plat');p&&p.classList.remove('scratch')}
};
document.addEventListener('pointerup',endDrag);document.addEventListener('pointercancel',endDrag);
document.addEventListener('input',e=>{if(e.target.id==='djv')setVol(+e.target.value)});
/* Command line theme: type real commands */
const clog=t=>{const l=$('#clog');if(!l)return;l.textContent+=t+'\n';l.scrollTop=l.scrollHeight};
const CLI={
  help:()=>'ls | play [n] | pause | next | prev | seek <sec>\nvol <0-100> | mute | eq <preset> [0-100]\nplaylist [n] | shuffle | reset | theme <name>\nsave [n] | clear\n\neffects: '+Object.keys(PRE).join(' ')+'\nthemes: auto '+Object.keys(THEMES).join(' '),
  ls:()=>songs().map((s,i)=>`${i==si?'>':' '} ${String(i+1).padStart(2,'0')}  ${sname(s,i)}`).join('\n')||'(no songs yet)',
  play:a=>{if(a[0]){const n=+a[0]-1;if(!songs()[n])return 'no such song';load(n,true);return '▶ '+sname(songs()[n],n)}start();return '▶ playing'},
  pause:()=>{au.pause();playing=false;ui();return '⏸ paused'},
  next:()=>{next();return '⏭ next'},prev:()=>{prev();return '⏮ previous'},
  seek:a=>{au.currentTime=Math.max(0,+a[0]||0);return 'seek '+Math.round(au.currentTime)+'s'},
  vol:a=>{if(a[0]!==undefined)setVol(+a[0]);return 'volume '+$('#vol').value+'%'},
  mute:()=>{setVol(+$('#vol').value>0?0:lastVol||70);return 'volume '+$('#vol').value+'%'},
  eq:a=>{const id=(a[0]||'').toLowerCase();if(!PRE[id])return 'effects: '+Object.keys(PRE).join(' ');if(a[1]!==undefined){EQ.int=Math.max(0,Math.min(100,+a[1]||0));store.set('eqi',EQ.int)}setMode(id);return 'effect: '+PRE[id].n+(id=='normal'||id=='custom'?'':' @ '+EQ.int+'%')},
  playlist:a=>{if(a[0]){const i=+a[0]-1;if(!PL[i])return 'no such playlist';setPlaylist(i,playing);return 'playlist: '+PL[i].name}return PL.map((p,i)=>`${i==pi?'>':' '} ${i+1}  ${p.name}`).join('\n')},
  shuffle:()=>{shuffleOrd();return 'order shuffled'},reset:()=>{resetOrd();return 'order reset'},
  theme:a=>{const id=(a[0]||'').toLowerCase();if(id==='auto')pick='auto';else if(THEMES[id])pick=id;else return 'themes: auto '+Object.keys(THEMES).join(' ');store.set('theme',pick);applyTheme();ui();return 'theme: '+pick},
  save:a=>{download(a[0]?+a[0]-1:si);return 'saving...'},
  clear:()=>{$('#clog').textContent='';return ''}
};
document.addEventListener('keydown',e=>{
  if(e.key!=='Enter'||e.target.id!=='cmd')return;
  const v=e.target.value.trim();e.target.value='';if(!v)return;clog('$ '+v);
  const parts=v.split(/\s+/),f=CLI[parts[0].toLowerCase()],r=f?f(parts.slice(1)):'command not found: '+parts[0]+' (try help)';if(r)clog(r);
});


const BASE_PL=CONFIG.playlists||[],au=$('#au');
const ALLNAME=CONFIG.allSongsName||'All Songs';
let PL=[];
const plKey=p=>(p&&(p.id||p.name))||'';
const songKey=s=>s.src||s.title||'';
function loadCustom(){try{const a=JSON.parse(store.get('custom')||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}}
function saveCustom(a){store.set('custom',JSON.stringify(a))}
function allSongList(){                                  // every song from every playlist, once each
  const seen=new Set(),all=[];
  BASE_PL.forEach(p=>(p.songs||[]).forEach(s=>{const k=songKey(s);if(k&&!seen.has(k)){seen.add(k);all.push(s)}}));
  return all;
}
function loadLikes(){try{const a=JSON.parse(store.get('likes')||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}}
let LIKES=loadLikes();                                   // song keys, in the order they were liked
const isLiked=s=>!!(s&&s.src&&LIKES.includes(songKey(s)));
function likedSongs(){const map=new Map(allSongList().map(s=>[songKey(s),s]));return LIKES.map(k=>map.get(k)).filter(Boolean)}
function syncLiked(){const L=PL.find(p=>p.liked);if(L)L.songs=likedSongs()}
function buildLists(){
  const all=allSongList(),map=new Map(all.map(s=>[songKey(s),s]));
  const custom=loadCustom().map(c=>({id:c.id,name:c.name,theme:'vinyl',custom:true,keys:c.keys,songs:c.keys.map(k=>map.get(k)).filter(Boolean)}));
  PL=[...BASE_PL,{id:'liked',name:'Liked Songs',theme:'love',liked:true,songs:likedSongs()},...custom,{name:ALLNAME,theme:'cyber',all:true,songs:all}];
}
buildLists();
let pi=0,si=0,playing=false,seeking=false,status='',ord=[];
const base=()=>(PL[pi]&&PL[pi].songs)||[];
const songs=()=>ord.map(i=>base()[i]).filter(Boolean);
const sname=(s,i)=>(s.title&&s.title.trim())||(s.src||'').replace(/^.*\//,'').replace(/\.[^.]+$/,'')||'Song '+(i+1);
const ordKey=()=>'ord:'+(plKey(PL[pi])||pi);
function loadOrd(){                                   // saved song order for this playlist
  const n=base().length;let o=null;try{o=JSON.parse(store.get(ordKey())||'null')}catch(e){}
  if(!Array.isArray(o)||o.length!==n||new Set(o).size!==n||!o.every(x=>Number.isInteger(x)&&x>=0&&x<n))o=[...Array(n).keys()];
  ord=o;
}
$('#back').href=CONFIG.home||'index.html';

/* ---------- Page parts added here, so index5.html stays small ---------- */
$('#ddP').insertAdjacentHTML('beforebegin',
 `<div class="dd" id="ddT"><button class="ddb mono" id="tbtn" aria-haspopup="listbox">🎨 <span class="lbl">Theme</span> ▾</button><div class="ddl" id="tlist"></div></div>
  <div class="dd" id="ddO"><button class="ddb mono" id="obtn" aria-haspopup="listbox">🔈 <span class="lbl">Output</span> ▾</button><div class="ddl" id="olist"></div></div>`);
$('#screen').insertAdjacentHTML('afterbegin','<div class="fx"><i></i><i></i><i></i></div>');
$('#screen').insertAdjacentHTML('beforeend','<div class="hud"></div>');
$('#screen').insertAdjacentHTML('beforeend','<div class="quote" id="quote"><span></span></div>');
$('#screen').insertAdjacentHTML('beforeend',`<div class="scbar"><button class="sbtn pill" id="searchb" aria-expanded="false" title="Search for a song">🔍 Search</button><button class="sbtn pill" id="deckb" aria-expanded="false" title="Choose the part of the song and the next song">✂ Trim &amp; Next</button><button class="sbtn" id="likeb" aria-label="Like this song" aria-pressed="false">♡</button><button class="sbtn" id="fsb" aria-label="Full screen" title="Full screen"></button></div>`);
$('#disc').insertAdjacentHTML('afterend','<div class="art" id="art"></div>');
const BANDS=[80,250,1000,3500,10000],BL=['80','250','1k','3.5k','10k'];
$('.ctrl').innerHTML=`
 <div class="gl">
  <div class="dd up" id="ddS"><button class="tb" id="sbtn"><i>☰</i><span>Songs</span></button><div class="ddl" id="slist"></div></div>
  <div class="dd up" id="ddR"><button class="tb" id="rbtn"><i>↕</i><span>Order</span></button><div class="ddl" id="rlist"></div></div>
  <div class="dd up" id="ddRp"><button class="tb" id="rpbtn"><i id="rpico">🔁</i><span>Repeat</span></button><div class="ddl" id="rplist"></div></div>
 </div>
 <div class="main">
  <button class="cb" id="prev" aria-label="Previous">⏮</button>
  <button class="cb big" id="play" aria-label="Play or pause">▶</button>
  <button class="cb" id="next" aria-label="Next">⏭</button>
 </div>
 <div class="gr">
  <div class="dd up" id="ddV"><button class="tb" id="vbtn"><i id="vico">🔊</i><span id="vpct">70%</span></button>
   <div class="ddl volcard" id="vcard">
    <div class="vtop"><b class="vbig" id="vbig">70%</b><button class="mini" id="vmute">Mute</button></div>
    <div class="vrow"><button class="cb sm" id="vdn" aria-label="Volume down">−</button><input type="range" class="vrange" id="vol" min="0" max="100" value="70" aria-label="Volume"><button class="cb sm" id="vup" aria-label="Volume up">+</button></div>
    <div class="presets">${[0,25,50,75,100].map(v=>`<button class="mini" data-v="${v}">${v}</button>`).join('')}</div>
    <p class="note" id="vnote" style="display:none">On this device the volume is controlled with the phone's own volume buttons.</p>
   </div></div>
  <div class="dd up" id="ddE"><button class="tb" id="ebtn"><i>🎚️</i><span id="ename">Effects</span></button><div class="ddl eqcard" id="elist"></div></div>
  <button class="tb" id="dbtn" title="Download this song"><i>⬇</i><span>Save</span></button>
 </div>`;
document.body.insertAdjacentHTML('beforeend',
 `<div class="side"><button class="sbt" id="helpb" title="How to use this page"><i>❓</i><span>Help</span></button><button class="sbt" id="fbb" title="Send feedback"><i>💬</i><span>Feedback</span></button></div>
  <div class="fbcard" id="fbc"><button id="fbx" aria-label="Close">✕</button><h3>Feedback or idea</h3><p>Tell me what you think. Your name is optional, so you can stay anonymous.</p>
   <form id="fbf"><input type="text" name="name" placeholder="Name (optional)" maxlength="60" autocomplete="off"><textarea name="message" placeholder="Write your feedback or suggestion here..." required maxlength="1500"></textarea>
   <input type="checkbox" name="botcheck" style="display:none" tabindex="-1" autocomplete="off"><button class="send" type="submit">Send</button><p id="fbs" class="mono"></p></form></div>`);

/* ---------- Themes: auto (follows the playlist) or picked by the visitor ---------- */
let pick=store.get('theme')||'auto',c1='#00e5ff',c2='#ff8a3d',artEl=$('#art'),ascEl=null,boomOn=false;
const curTheme=()=>pick!=='auto'&&THEMES[pick]?pick:tkey((PL[pi]||{}).theme);
function applyTheme(){
  const k=curTheme();document.body.dataset.theme=k;
  const cs=getComputedStyle(document.body);c1=cs.getPropertyValue('--c1').trim();c2=cs.getPropertyValue('--c2').trim();
  artSig='';artEl.innerHTML=ART[k]?ART[k]():'';ascEl=$('#asc');boomOn=BASSY.includes(k);if(typeof deckRedraw==='function')setTimeout(deckRedraw,0);
  $('#tlist').innerHTML=`<p class="hd">Pick a vibe</p><button class="it ${pick==='auto'?'on':''}" data-t="auto"><b>✨</b><span>Auto (match playlist)</span></button>`+
   Object.entries(THEMES).map(([id,t])=>`<button class="it ${pick===id?'on':''}" data-t="${id}"><span class="sw"><u style="background:${t.sw[0]}"></u><u style="background:${t.sw[1]}"></u></span><span>${t.emoji} ${t.n}</span></button>`).join('');
}

/* ---------- Screen updates ---------- */
function ui(){
  const k=curTheme(),T=THEMES[k],s=songs()[si],nm=s?sname(s,si):'No songs yet';
  if(document.body.dataset.theme!==k)applyTheme();
  $('#pname').textContent=(PL[pi]||{}).name||'No playlist';
  $('#tag').textContent=T.tag;$('#emo').textContent=T.emoji;$('#title').textContent=nm;
  const lab=$('#lab'),pc=$('#polcap'),bu=$('#burst');if(lab)lab.textContent=nm;if(pc)pc.textContent=nm;if(bu)bu.textContent=POW[si%POW.length];
  $('#play').textContent=playing?'⏸':'▶';
  $('#screen').classList.toggle('playing',playing);document.body.classList.toggle('playing',playing);
  if(!status)$('#sub').textContent=s?`${(PL[pi]||{}).name} | song ${si+1} of ${songs().length}`:T.hint;
  document.title=(playing&&s?'▶ '+nm+' | ':'')+'Playlist | Vivek';
  $('#slist').innerHTML=songs().map((x,i)=>`<div class="it ${i==si?'on':''}" data-i="${i}" role="button"><b>${String(i+1).padStart(2,'0')}</b><span>${esc(sname(x,i))}</span><button class="rb" data-dl="${i}" title="Download" aria-label="Download">⬇</button><i>${i==si&&playing?'▶':''}</i></div>`).join('')||((PL[pi]||{}).liked?'<p class="empty">Tap the ♡ on any song and it shows up here.</p>':'<p class="empty">No songs yet. Add them in the CONFIG block of index.html.</p>');
  $('#rlist').innerHTML=`<p class="hd">Change the song order</p>`+songs().map((x,i)=>`<div class="rr ${i==si?'on':''}"><b>${String(i+1).padStart(2,'0')}</b><span>${esc(sname(x,i))}</span><button class="rb" data-up="${i}" ${i==0?'disabled':''} aria-label="Move up">▲</button><button class="rb" data-dn="${i}" ${i==songs().length-1?'disabled':''} aria-label="Move down">▼</button></div>`).join('')+
   `<div class="orow"><button class="mini" id="rshuf">🔀 Shuffle</button><button class="mini" id="rrst">↺ Reset order</button></div><p class="note">Your order is saved on this device.</p>`;
  $('#plist').innerHTML=PL.map((p,i)=>`<div class="it ${i==pi?'on':''}" data-p="${i}" role="button"><b>${p.all?'🎵':p.liked?'❤️':p.custom?'⭐':THEMES[tkey(p.theme)].emoji}</b><span>${esc(p.name)}</span><small>${(p.songs||[]).length} songs</small>${p.custom?`<button class="rb" data-cpe="${esc(p.id)}" title="Edit" aria-label="Edit playlist">✎</button><button class="rb" data-cpd="${esc(p.id)}" title="Delete" aria-label="Delete playlist">🗑</button>`:''}</div>`).join('')+`<div class="orow"><button class="mini pri" id="cpnew">➕ Create custom playlist</button></div>`;
  const lb=$('#likeb');if(lb){const on=isLiked(s);lb.classList.toggle('on',on);lb.textContent=on?'♥':'♡';lb.disabled=!(s&&s.src);lb.setAttribute('aria-pressed',on);const tt=on?'Remove from Liked Songs':'Like this song';lb.title=tt;lb.setAttribute('aria-label',tt)}
  $('#rpico').textContent=REP.find(r=>r.id===rep).e;
  $('#rplist').innerHTML='<p class="hd">When a song ends</p>'+REP.map(r=>`<button class="it rp ${rep===r.id?'on':''}" data-rp="${r.id}"><b>${r.e}</b><span><strong>${r.n}</strong><small>${r.d}</small></span>${rep===r.id?'<i>✓</i>':''}</button>`).join('');
  drawArt();syncEQui();deckRender();
  if('mediaSession' in navigator&&s){
    navigator.mediaSession.metadata=new MediaMetadata({title:nm,artist:(PL[pi]||{}).name||'',album:'Vivek | Playlist'});
    navigator.mediaSession.playbackState=playing?'playing':'paused';
  }
}
function setStatus(t){status=t;$('#sub').textContent=t}
function flash(t){setStatus(t);setTimeout(()=>{if(status===t){status='';ui()}},t.length>40?6000:3200)}

/* ---------- Player ---------- */
function load(i,go){
  const list=songs();if(!list.length){au.removeAttribute('src');playing=false;syncSrc();ui();return}
  si=(i+list.length)%list.length;status='';fired=false;needIn=true;nextPick=null;if(typeof newQuote==='function')newQuote();
  const src=file(CONFIG.songFolder,list[si].src);
  if(src)au.src=src;else au.removeAttribute('src');
  au.load();playing=false;syncSrc();ui();
  if(go)start();
}
function start(){
  if(!au.getAttribute('src')){setStatus('No file set for this song yet');ui();return}
  if(EQ.mode!=='normal'&&!au._eq&&!EQ.busy&&!EQ.failed){          // a saved effect: switch it on first, then play
    enableEQ().then(ok=>{if(!ok){EQ.mode='normal';EQ.failed=true;store.set('eqm','normal')}applyEQ();doPlay()});return}
  doPlay();
}
function doPlay(){
  if(au._eq&&au._eq.ctx.resume)au._eq.ctx.resume();
  const p=au.play();
  if(p&&p.then)p.then(()=>{playing=true;status='';ui()}).catch(()=>{playing=false;setStatus('Cannot play this song right now');ui()});
}
function toggle(){if(playing){au.pause();playing=false;ui()}else start()}
const next=()=>{const p=nextPick!=null?ord.indexOf(nextPick):-1;load(p>=0?p:si+1,true)};     // the song picked in the Up next card, else the following one
const prev=()=>{const c=clipOf(songs()[si]),a=c?c.a:0;if(au.currentTime>a+3){au.currentTime=a}else load(si-1,true)};
function setPlaylist(i,go){syncLiked();nextPick=null;pi=i;store.set('pl',plKey(PL[i]));loadOrd();load(0,go)}

/* ---------- Repeat: what happens when a song ends ---------- */
const REP=[
  {id:'one',e:'🔂',n:'Repeat this song',d:'The same song plays again and again.'},
  {id:'list',e:'🔁',n:'Loop this playlist',d:'Songs play one after another. After the last song, the first one starts again.'},
  {id:'all',e:'⏭️',n:'Go on to the next playlist',d:'No limit: when the playlist ends, the next playlist starts by itself.'}
];
let rep=REP.some(r=>r.id===store.get('rep'))?store.get('rep'):'list';
const playable=p=>(p.songs||[]).some(s=>s&&s.src);
function nextPlaylist(){for(let k=1;k<=PL.length;k++){const j=(pi+k)%PL.length;if(playable(PL[j]))return j}return pi}
function setRepeat(m){rep=m;store.set('rep',m);ui();flash(REP.find(r=>r.id===m).n)}
let fired=false,needIn=false,nextPick=null;               // nextPick = the song chosen in the Up next card (its place in the saved order)
function restartClip(){const c=clipOf(songs()[si]);fired=false;au.currentTime=c?c.a:0;start()}
function songDone(){                                         // a song reached its end (or the end of the part chosen for it)
  if(fired)return;fired=true;
  const n=songs().length;
  if(nextPick!=null&&ord.indexOf(nextPick)>=0){next();return}
  if(rep==='one'||n<2&&rep==='list'){restartClip();return}
  if(rep==='all'&&si>=n-1){
    const j=nextPlaylist();
    if(j===pi){n>1?next():restartClip()}
    else{setPlaylist(j,false);const f=songs().findIndex(s=>s&&s.src);load(f<0?0:f,true);flash('▶ Next playlist: '+PL[j].name)}
    return}
  next();                                            // next song starts by itself
}
au.addEventListener('ended',songDone);

/* ---------- Like + Full screen ---------- */
function toggleLike(){
  const s=songs()[si];if(!s||!s.src){flash('Nothing to like yet');return}
  const k=songKey(s),i=LIKES.indexOf(k);
  if(i<0){LIKES.push(k);flash('♥ Added to Liked Songs')}else{LIKES.splice(i,1);flash('Removed from Liked Songs')}
  store.set('likes',JSON.stringify(LIKES));
  if(!(PL[pi]||{}).liked)syncLiked();                // inside Liked Songs the list stays as it is until you leave it
  ui();const b=$('#likeb');b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');
}
const fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement;
const FS_IN='<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',FS_OUT='<svg viewBox="0 0 24 24"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';
function fsUi(){const on=!!fsEl(),b=$('#fsb');b.innerHTML=on?FS_OUT:FS_IN;b.title=b.ariaLabel=on?'Exit full screen':'Full screen'}
function toggleFS(){
  const d=document.documentElement;
  if(fsEl()){(document.exitFullscreen||document.webkitExitFullscreen).call(document);return}
  const r=d.requestFullscreen||d.webkitRequestFullscreen;
  if(!r){flash('Full screen is not supported on this browser');return}
  const p=r.call(d);if(p&&p.catch)p.catch(()=>flash('Full screen was blocked by the browser'));
}
if(!(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen))$('#fsb').style.display='none';
document.addEventListener('fullscreenchange',fsUi);document.addEventListener('webkitfullscreenchange',fsUi);fsUi();
au.addEventListener('error',()=>{if(EQ.busy)return;if(au.getAttribute('src')){playing=false;setStatus('Song file not found: '+(au.getAttribute('src')||'').replace(/^.*\//,''));ui()}});
au.addEventListener('pause',()=>{if(EQ.busy)return;if(playing&&!au.ended&&au.paused&&document.visibilityState==='visible'){playing=false;ui()}});
au.addEventListener('timeupdate',()=>{if(!seeking&&au.duration){const v=au.currentTime/au.duration*1000;$('#seek').value=v;$('#seek').style.setProperty('--p',v/10+'%')}$('#cur').textContent=fmt(au.currentTime)});
au.addEventListener('loadedmetadata',()=>$('#dur').textContent=fmt(au.duration));
$('#seek').addEventListener('input',e=>{seeking=true;e.target.style.setProperty('--p',e.target.value/10+'%');if(au.duration)au.currentTime=e.target.value/1000*au.duration});
$('#seek').addEventListener('change',()=>seeking=false);

/* ---------- Reorder, download ---------- */
function saveOrd(){store.set(ordKey(),JSON.stringify(ord))}
function keepCur(f){const cur=ord[si];f();si=Math.max(0,ord.indexOf(cur));saveOrd();ui()}
function move(i,d){const j=i+d;if(j<0||j>=ord.length)return;keepCur(()=>{[ord[i],ord[j]]=[ord[j],ord[i]]})}
function shuffleOrd(){keepCur(()=>{for(let i=ord.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ord[i],ord[j]]=[ord[j],ord[i]]}})}
function resetOrd(){keepCur(()=>{ord=[...Array(base().length).keys()]})}
function dlLink(u,n){const a=document.createElement('a');a.href=u;a.download=n;document.body.appendChild(a);a.click();a.remove()}
async function download(i){                           // the saved file is named with the title shown on screen
  const s=songs()[i];if(!s)return;const src=file(CONFIG.songFolder,s.src);
  if(!src){flash('No file set for this song yet');return}
  const ext=(src.split('?')[0].match(/\.[a-z0-9]{2,4}$/i)||['.mp3'])[0];
  const name=(sname(s,i).replace(/[\\/:*?"<>|]+/g,'').trim()||'song')+ext;
  if(location.protocol==='file:'){flash('Downloads work once the site is online (https)');return}
  flash('Downloading: '+name);
  try{
    const r=await fetch(src,{cache:'force-cache'});if(!r.ok)throw new Error('HTTP '+r.status);
    const u=URL.createObjectURL(await r.blob());dlLink(u,name);setTimeout(()=>URL.revokeObjectURL(u),10000);flash('Saved as: '+name);
  }catch(e){
    let cross=false;try{cross=new URL(src,location.href).origin!==location.origin}catch(x){cross=true}
    flash(cross?"This song is on another website, so the browser can't save it. Keep it in your songs folder.":'Song file not found');
  }
}

/* ---------- Volume ---------- */
let lastVol=70;
const setVol=v=>{v=Math.max(0,Math.min(100,Math.round(v)));au.volume=v/100;const r=$('#vol');r.value=v;r.style.setProperty('--p',v+'%');
  $('#vbig').textContent=$('#vpct').textContent=v+'%';$('#vico').textContent=v==0?'🔇':v<34?'🔈':v<67?'🔉':'🔊';
  $('#vmute').textContent=v==0?'Unmute':'Mute';store.set('vol',v);if(v)lastVol=v;const dj=$('#djv');if(dj){dj.value=v;dj.style.setProperty('--p',v+'%')}};
$('#vol').oninput=e=>setVol(+e.target.value);
$('#vdn').onclick=()=>setVol(+$('#vol').value-10);
$('#vup').onclick=()=>setVol(+$('#vol').value+10);
$('#vmute').onclick=()=>setVol(+$('#vol').value>0?0:lastVol||70);
$$('[data-v]').forEach(b=>b.onclick=()=>setVol(+b.dataset.v));
setVol(store.get('vol')!==null?+store.get('vol'):70);
if(Math.abs(au.volume-(+$('#vol').value/100))>.02)$('#vnote').style.display='block';   // e.g. iPhone ignores page volume

/* ---------- Sound output: one device, or several at once ---------- */
/* One audio element can only talk to one device, so every extra device gets its own
   copy of the song that is kept in sync with the main one. */
const canSink='setSinkId' in HTMLMediaElement.prototype&&!!(navigator.mediaDevices&&navigator.mediaDevices.enumerateDevices);
const OUT={devs:[],extra:[],sel:new Set(JSON.parse(store.get('out')||'["default"]')),ext:new Map(),main:'default',hint:false};
const eachExt=f=>OUT.ext.forEach(f);
const voices=()=>{const v=[{el:au,id:OUT.main}];OUT.ext.forEach((a,id)=>v.push({el:a,id}));return v};
function syncSrc(){eachExt(a=>{if(au.getAttribute('src')){a.src=au.src;a.load()}else a.removeAttribute('src')})}
au.addEventListener('play',()=>eachExt(a=>{a.currentTime=au.currentTime;a.play().catch(()=>{})}));
au.addEventListener('pause',()=>eachExt(a=>a.pause()));
au.addEventListener('seeked',()=>eachExt(a=>a.currentTime=au.currentTime));
au.addEventListener('volumechange',()=>eachExt(a=>a.volume=au.volume));
au.addEventListener('timeupdate',()=>eachExt(a=>{if(Math.abs(a.currentTime-au.currentTime)>.3)a.currentTime=au.currentTime}));
const devId=d=>d.deviceId||'default';
const devIcon=l=>/head|ear|bud|pod|bluetooth|bt |airdop/i.test(l)?'🎧':/speaker|boom|jbl|sound|hdmi|tv|car/i.test(l)?'🔊':/phone|handset/i.test(l)?'📱':'🔈';
function setSink(c,id){if(c&&c.ctx.setSinkId)c.ctx.setSinkId(id==='default'?'':id).catch(()=>{})}
async function applyOut(){
  if(!canSink)return;
  let ids=[...OUT.sel].filter(id=>id==='default'||OUT.devs.some(d=>devId(d)===id));if(!ids.length)ids=['default'];
  OUT.main=ids[0];
  try{await au.setSinkId(ids[0]==='default'?'':ids[0])}catch(e){}
  setSink(au._eq,ids[0]);
  const rest=ids.slice(1);
  OUT.ext.forEach((a,id)=>{if(!rest.includes(id)){a.pause();a.removeAttribute('src');if(a._eq)a._eq.ctx.close();OUT.ext.delete(id)}});
  for(const id of rest){
    if(OUT.ext.has(id))continue;
    const a=new Audio();if(EQ.cors)a.crossOrigin='anonymous';try{await a.setSinkId(id)}catch(e){continue}
    a.volume=au.volume;if(au.getAttribute('src')){a.src=au.src;a.currentTime=au.currentTime;if(!au.paused)a.play().catch(()=>{})}
    OUT.ext.set(id,a);if(au._eq)wireExtra(a,id);
  }
}
async function listDevices(){
  if(canSink){try{OUT.devs=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='audiooutput')}catch(e){OUT.devs=[]}}
  OUT.extra.forEach(d=>{if(!OUT.devs.some(x=>devId(x)===d.deviceId))OUT.devs.push(d)});   // devices the visitor picked in the browser's own picker
  renderOut();applyOut();
}
function renderOut(){
  if(!canSink){
    $('#olist').innerHTML=`<p class="hd">Sound output</p><p class="note">This browser can't pick an output device. Use your phone's own sound panel instead: swipe down, tap the audio output switcher, and choose Bluetooth, earphones or the speaker.</p>`;return}
  const named=OUT.devs.some(d=>d.label),list=OUT.devs.length?OUT.devs:[{deviceId:'default',label:''}];
  $('#olist').innerHTML=`<p class="hd">Play on (tick one or more)</p>`+list.map((d,i)=>{
    const id=devId(d),l=d.label||(id==='default'?'System default (follows your Bluetooth)':'Audio output '+(i+1));
    return `<label class="it"><input type="checkbox" data-d="${esc(id)}" ${OUT.sel.has(id)?'checked':''}><b>${devIcon(l)}</b><span>${esc(l)}</span></label>`}).join('')+
   `<div class="orow"><button class="mini pri" id="ofd">${named?'➕ Add another device':'🔍 Find Bluetooth & other devices'}</button></div>
    <p class="note">${OUT.hint?'Only one output was found. On most phones Bluetooth is handled by the phone itself, so "System default" already plays through it. To use the speaker and Bluetooth together, use your phone\'s Dual Audio or multi-output setting. On a laptop with Chrome or Edge, tap the button above and pick each device.':'Tick two or more to play on several devices at the same time. Bluetooth is a little slower than wired, so you may hear a small echo.'}</p>
    <div class="orow"><button class="mini" id="orf">↻ Refresh</button></div>`;
}
async function findDevices(){                          // asks the browser to show the other devices
  try{
    if(navigator.mediaDevices.selectAudioOutput){
      const d=await navigator.mediaDevices.selectAudioOutput();
      if(d&&d.deviceId){OUT.sel.add(d.deviceId);OUT.extra.push({deviceId:d.deviceId,label:d.label,kind:'audiooutput'})}
    }else{const s=await navigator.mediaDevices.getUserMedia({audio:true});s.getTracks().forEach(t=>t.stop())}
  }catch(e){}
  await listDevices();
  OUT.hint=OUT.devs.filter(d=>devId(d)!=='default'&&devId(d)!=='communications').length===0;
  store.set('out',JSON.stringify([...OUT.sel]));renderOut();applyOut();
}
if(canSink&&navigator.mediaDevices.addEventListener)navigator.mediaDevices.addEventListener('devicechange',listDevices);

/* ---------- Sound effects / equalizer (Web Audio) ---------- */
/* How it stays safe: the music is only sent through the effects after the browser has
   confirmed it is allowed to (a CORS-checked reload of the same song). If anything fails,
   the music keeps playing normally and you get a short message instead of silence. */
const AC=window.AudioContext||window.webkitAudioContext;
const PRE={
  normal:{n:'Normal',e:'⚪',g:[0,0,0,0,0]},
  bass:{n:'Bass Boost',e:'🔊',g:[10,5,0,0,0],bx:.5,mk:-3},
  mega:{n:'Mega Bass',e:'💥',g:[15,8,1,-2,-3],bx:1,mk:-6},
  treble:{n:'Treble',e:'✨',g:[-3,-1,0,6,10]},
  vocal:{n:'Vocal',e:'🎤',g:[-5,-1,4,6,2]},
  rock:{n:'Rock',e:'🎸',g:[6,3,-4,4,6]},
  pop:{n:'Pop',e:'🎧',g:[-2,3,5,3,-2]},
  dance:{n:'Dance',e:'🪩',g:[9,4,-1,3,6],bx:.4,mk:-4},
  lofi:{n:'Lo-fi',e:'📻',g:[4,3,-1,-6,-10],lp:3800},
  radio:{n:'Old Radio',e:'📟',g:[-9,-4,7,5,-8],hp:450,lp:3400},
  echo:{n:'Echo',e:'🏔️',g:[0,0,0,0,0],echo:.55},
  reverb:{n:'Hall Reverb',e:'🏛️',g:[0,0,0,0,0],rev:.7},
  d8:{n:'8D Audio',e:'🌀',g:[0,0,0,0,0],pan:1,rev:.2},
  custom:{n:'Custom',e:'🎛️'}
};
const EQ={mode:PRE[store.get('eqm')]?store.get('eqm'):'normal',int:store.get('eqi')!==null?+store.get('eqi'):70,cus:(()=>{try{const a=JSON.parse(store.get('eqc'));if(a.length===5)return a}catch(e){}return[0,0,0,0,0]})(),note:'',busy:false,cors:false,failed:false,quiet:0};
$('#elist').innerHTML=`<p class="hd">Sound effects</p>
 <canvas id="espec" class="espec" width="320" height="56"></canvas>
 <div class="modes">${Object.entries(PRE).map(([id,m])=>`<button class="chip" data-m="${id}">${m.e} ${m.n}</button>`).join('')}</div>
 <div class="irow"><span>Intensity</span><input type="range" id="eint" min="0" max="100"><b id="eip"></b></div>
 <div class="cus">${BL.map((l,i)=>`<div><input type="range" data-b="${i}" min="-12" max="12" step="1" aria-label="${l} Hz"><span>${l}</span></div>`).join('')}</div>
 <p class="note" id="enote"></p>
 <div class="orow"><button class="mini" id="erst">Reset to Normal</button></div>`;
function impulse(ctx){const n=Math.floor(ctx.sampleRate*1.8),b=ctx.createBuffer(2,n,ctx.sampleRate);
  for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.5)}return b}
function chain(ctx,src){                                   // the whole effects rack
  const f=(t,fr)=>{const b=ctx.createBiquadFilter();b.type=t;b.frequency.value=fr;return b},g=v=>{const x=ctx.createGain();x.gain.value=v;return x},n={src};
  n.hp=f('highpass',10);n.lp=f('lowpass',22000);
  n.b=BANDS.map((fr,i)=>f(i==0?'lowshelf':i==4?'highshelf':'peaking',fr));
  n.bl=f('lowpass',140);n.ws=ctx.createWaveShaper();                        // bass exciter: makes bass audible even on small phone speakers
  n.ws.curve=(()=>{const c=new Float32Array(1024);for(let i=0;i<1024;i++)c[i]=Math.tanh(3*(i/512-1));return c})();n.bw=g(0);
  n.dly=ctx.createDelay(1);n.dly.delayTime.value=.34;n.fb=g(.42);n.we=g(0);
  n.cv=ctx.createConvolver();n.cv.buffer=impulse(ctx);n.wr=g(0);
  n.pan=ctx.createStereoPanner();n.lfo=ctx.createOscillator();n.lfo.frequency.value=.13;n.dep=g(0);
  n.mk=g(1);n.cmp=ctx.createDynamicsCompressor();n.cmp.threshold.value=-3;n.cmp.knee.value=3;n.cmp.ratio.value=20;n.cmp.attack.value=.003;n.cmp.release.value=.15;   // acts as a limiter: stops clipping without squashing the effect
  n.an=ctx.createAnalyser();n.an.fftSize=256;
  src.connect(n.hp);n.hp.connect(n.lp);n.lp.connect(n.b[0]);for(let i=0;i<4;i++)n.b[i].connect(n.b[i+1]);
  const last=n.b[4];last.connect(n.pan);
  last.connect(n.bl);n.bl.connect(n.ws);n.ws.connect(n.bw);n.bw.connect(n.pan);
  last.connect(n.dly);n.dly.connect(n.fb);n.fb.connect(n.dly);n.dly.connect(n.we);n.we.connect(n.pan);
  last.connect(n.cv);n.cv.connect(n.wr);n.wr.connect(n.pan);
  n.lfo.connect(n.dep);n.dep.connect(n.pan.pan);n.lfo.start();
  n.pan.connect(n.mk);n.mk.connect(n.cmp);n.cmp.connect(ctx.destination);n.cmp.connect(n.an);
  return n;
}
function setChain(n,ctx,P,instant){
  const t=ctx.currentTime,s=(p,x)=>instant?(p.value=x):p.setTargetAtTime(x,t,.04);
  n.b.forEach((b,i)=>s(b.gain,P.g[i]));s(n.lp.frequency,P.lp);s(n.hp.frequency,P.hp);
  s(n.we.gain,P.echo);s(n.wr.gain,P.rev);s(n.bw.gain,P.bx);s(n.dep.gain,P.pan);s(n.mk.gain,P.mk);
}
function eqParams(){
  const m=PRE[EQ.mode]||PRE.normal,custom=EQ.mode==='custom',k=custom?1:EQ.int/100;
  return{g:custom?EQ.cus:(m.g||[0,0,0,0,0]).map(x=>x*k),lp:m.lp?22000*Math.pow(m.lp/22000,k):22000,hp:m.hp?10*Math.pow(m.hp/10,k):10,
    echo:(m.echo||0)*k,rev:(m.rev||0)*k,pan:(m.pan||0)*k,bx:custom?Math.max(0,EQ.cus[0]-4)/12*.6:(m.bx||0)*k*.9,mk:Math.pow(10,((m.mk||0)*k)/20)};
}
function wire(el,id,ctx){
  if(el._eq)return el._eq;
  const src=ctx.createMediaElementSource(el);el._eq={ctx,n:chain(ctx,src)};setSink(el._eq,id);return el._eq;
}
function corsReload(el){                                   // reload the song with the browser's permission check turned on
  return new Promise(res=>{
    const src=el.getAttribute('src');
    if(!src){el.crossOrigin='anonymous';return res(true)}
    const t=el.currentTime;let done=false,tm=0;
    const fin=ok=>{if(done)return;done=true;clearTimeout(tm);el.removeEventListener('loadedmetadata',good);el.removeEventListener('error',bad);
      if(!ok){el.removeAttribute('crossorigin');el.src=src;el.load()}
      try{el.currentTime=t}catch(e){}res(ok)};
    const good=()=>fin(true),bad=()=>fin(false);tm=setTimeout(bad,7000);
    el.addEventListener('loadedmetadata',good);el.addEventListener('error',bad);
    el.crossOrigin='anonymous';el.src=src;el.load();
  });
}
async function enableEQ(){
  if(au._eq)return true;
  if(!AC){EQ.note='This browser does not support sound effects.';return false}
  if(location.protocol==='file:'){EQ.note='Sound effects need the page to be online (https) or on a local server. Browsers block them when the page is opened as a file from your computer.';return false}
  EQ.busy=true;const was=playing;let ctx=null;
  try{
    ctx=new AC();if(ctx.resume)ctx.resume();                // made inside your tap, so the browser lets it run
    if(!await corsReload(au)){EQ.note="This song can't be processed: its file is on another website that doesn't allow it. Keep your songs in the songs folder to use effects.";ctx.close();return false}
    wire(au,OUT.main,ctx);
    for(const [id,a] of OUT.ext){const c2=new AC();if(await corsReload(a))wire(a,id,c2);else c2.close()}
    EQ.cors=true;EQ.note='';
    return true;
  }catch(e){EQ.note='Sound effects could not start on this device.';try{ctx&&ctx.close()}catch(x){}return false}
  finally{
    if(was&&au.paused){try{await au.play()}catch(e){}playing=!au.paused}     // the reload paused it: always carry on playing
    EQ.busy=false;ui();
  }
}
async function wireExtra(a,id){
  if(!AC)return;const c=new AC();
  if(await corsReload(a)){wire(a,id,c);applyEQ();if(!au.paused){a.currentTime=au.currentTime;a.play().catch(()=>{})}}else c.close();
}
function applyEQ(){const P=eqParams();voices().forEach(v=>{const c=v.el._eq;if(c)setChain(c.n,c.ctx,P)})}
async function setMode(id){
  EQ.mode=id;store.set('eqm',id);EQ.failed=false;
  if(id!=='normal'&&!au._eq&&!EQ.busy){
    syncEQui();
    const ok=await enableEQ();
    if(!ok){EQ.mode='normal';EQ.failed=true;store.set('eqm','normal');if(EQ.note)flash(EQ.note)}
  }
  applyEQ();syncEQui();
}
function syncEQui(){
  const card=$('#elist');if(!card)return;
  $$('.chip',card).forEach(c=>c.classList.toggle('on',c.dataset.m===EQ.mode));
  card.classList.toggle('custom',EQ.mode==='custom');
  const r=$('#eint');r.value=EQ.int;r.style.setProperty('--p',EQ.int+'%');$('#eip').textContent=EQ.int+'%';
  $$('.cus input',card).forEach((x,i)=>x.value=EQ.cus[i]);
  $('#ename').textContent=EQ.mode==='normal'?'Effects':PRE[EQ.mode].n;
  $('#enote').textContent=EQ.busy?'Switching effects on...':(EQ.note||(au._eq?'Effects are on. Slide the intensity to make it softer or stronger.':'Pick a style, then slide the intensity.'));
}
$('#eint').addEventListener('input',e=>{EQ.int=+e.target.value;store.set('eqi',EQ.int);applyEQ();syncEQui()});
$$('.cus input').forEach(x=>x.addEventListener('input',e=>{EQ.cus[+e.target.dataset.b]=+e.target.value;store.set('eqc',JSON.stringify(EQ.cus));if(EQ.mode!=='custom')setMode('custom');else applyEQ()}));
$('#erst').onclick=()=>setMode('normal');
document.addEventListener('pointerdown',()=>voices().forEach(v=>{const c=v.el._eq;if(c&&c.ctx.state==='suspended')c.ctx.resume()}),{passive:true});
setInterval(()=>{                                          // safety net: if effects ever go silent, bypass them
  const c=au._eq;if(!c||!playing||au.paused||EQ.busy)return;
  if(c.ctx.state==='suspended'){c.ctx.resume();return}
  const d=new Uint8Array(c.n.an.fftSize);c.n.an.getByteTimeDomainData(d);let dev=0;for(const v of d)dev=Math.max(dev,Math.abs(v-128));
  EQ.quiet=dev<=1?EQ.quiet+1:0;
  if(EQ.quiet>=6&&au.currentTime>3){
    try{c.n.src.disconnect();c.n.src.connect(c.ctx.destination)}catch(e){}
    EQ.mode='normal';EQ.failed=true;EQ.quiet=0;store.set('eqm','normal');EQ.note='Effects were switched off because no sound was passing through them on this device.';applyEQ();syncEQui();flash(EQ.note);
  }
},1000);


const HELP=`<button id="hx" aria-label="Close">✕</button>
<h2>How to use this page</h2><p class="lead">Every button explained in two minutes.</p>
<h3>Quick start</h3><ol><li>Tap <b>Playlist</b> (top) and pick a mood.</li><li>Press the big <b>▶</b>, or tap <b>☰ Songs</b> to choose a song.</li><li>When a song ends, what plays next follows your <b>Repeat</b> choice.</li></ol>
<h3>Main controls</h3><div class="hg"><div><b>⏮ ⏭</b>Previous and next song. Previous restarts the song first if it has played for 3 seconds.</div><div><b>▶ ⏸</b>Play and pause.</div><div><b>Progress bar</b>Drag to jump anywhere in the song.</div><div><b>☰ Songs</b>All songs of this playlist. Tap one to play it.</div></div>
<h3>Like, repeat and full screen</h3><div class="hg"><div><b>♡ Like</b>The heart at the top right of the screen. Every song you like goes into the <b>❤️ Liked Songs</b> playlist.</div><div><b>⛶ Full screen</b>Fills the whole screen. Tap it again to come back.</div><div><b>🔂 Repeat this song</b>The same song plays again and again.</div><div><b>🔁 Loop this playlist</b>Songs play in order and the first song starts after the last one.</div><div><b>⏭️ Next playlist</b>When a playlist ends, the next playlist starts by itself.</div></div><p>Tap <b>🔁 Repeat</b> at the bottom to choose.</p>
<h3>Opening intro</h3><p>A short animated welcome plays when you open the page. Tap the screen for sparkles and sound, or press Skip. <button class="mini" id="replayIntro" type="button">🎬 Play the intro again</button></p>
<h3>Search and quotes</h3><p>Tap <b>🔍 Search</b> on the screen and start typing. Songs that begin with your letters appear at once, and the list gets shorter with every letter. Tap a song (or press Enter for the first one) to play it. A new quote shows with every song.</p>
<h3>Song part and Up next</h3><p>Tap <b>✂ Trim &amp; Next</b> at the top right of the screen to open a small panel (it stays hidden until you open it, and <b>✕</b> closes it). It shows the waveform of the song. Drag the two handles (<b>IN</b> and <b>OUT</b>) to choose which part you want, and only that part will play. Tap the graph to jump inside the song. <b>IN</b> and <b>OUT</b> buttons set a handle at the playing moment, and <b>Full song</b> removes your choice. Every song remembers its own part on this device.</p><p>The <b>Up next</b> tab shows the song that comes next. Tap <b>⇄ Change</b> to pick a different next song without touching the one that is playing, and set the part of that song too.</p>
<h3>Change the song order</h3><p>Tap <b>↕ Order</b>, then use ▲ and ▼. <b>🔀 Shuffle</b> mixes the order and <b>↺ Reset</b> restores it. Your order is saved on this device.</p>
<h3>Volume</h3><p>Tap <b>🔊</b> for the volume card: big slider, − and +, quick presets and Mute. iPhones don't let websites change the volume, so use the side buttons there.</p>
<h3>Sound effects (equalizer)</h3><p>Tap <b>🎚️ Effects</b>, pick a style, and slide <b>Intensity</b>. The little graph shows the live sound so you can see it working.</p>
<div class="hg"><div><b>Bass Boost, Mega Bass</b>Deep, heavy bass. It also adds punch you can hear on small phone speakers.</div><div><b>Treble, Vocal</b>Brighter sound, or a stronger singer.</div><div><b>Rock, Pop, Dance</b>Ready-made sound shapes.</div><div><b>Lo-fi, Old Radio</b>A warm vintage sound.</div><div><b>Echo, Hall Reverb</b>Adds space, like a big hall.</div><div><b>8D Audio</b>Sound circles around your head. Use earphones.</div><div><b>Custom</b>Five sliders from deep bass (80) to high treble (10k).</div></div>
<p class="tip">Effects only work with songs from this site's own songs folder, and when the page is opened online (not as a file from a computer). If they can't start, you get a message and the music keeps playing normally.</p>
<h3>Sound output</h3><p>Tap <b>🔈 Output</b> to choose where the sound plays. Tick one device, or several to play on all of them together. If you only see "System default", tap <b>Find Bluetooth and other devices</b>.</p>
<p class="tip">On phones, Bluetooth is connected by the phone itself, so "System default" already plays through it. For speaker plus Bluetooth together, use your phone's Dual Audio setting. Choosing outputs inside the page works best on a laptop with Chrome or Edge.</p>
<h3>Download</h3><p>Tap <b>⬇ Save</b> (or the ⬇ next to a song) and the song downloads with the name shown on screen. It works for songs kept in this site's songs folder.</p>
<h3>Custom playlists and All Songs</h3><p>Open <b>Playlist</b> and tap <b>➕ Create custom playlist</b>. Type a name, tick the songs you like from every playlist, and save. Your playlists appear in the list with ✎ to edit and 🗑 to delete. <b>🎵 All Songs</b> is always the last playlist and holds every song from every playlist.</p>
<h3>Themes</h3><p>Tap <b>🎨 Theme</b>. <b>Auto</b> gives each playlist its own look. Some themes are completely different screens:</p>
<div class="hg"><div><b>📻 Radio Tuner</b>Drag the needle across the dial to tune a song.</div><div><b>⌨️ Command Line</b>Type commands like <code>play 2</code>, <code>vol 60</code>, <code>eq mega 80</code>. Type <code>help</code>.</div><div><b>🎚️ DJ Console</b>Drag the platter to scrub the song. Turn the knobs for bass, mid and treble. Move the fader for volume.</div></div>
<h3>Background play</h3><p>Music keeps playing when you switch apps or turn off the screen, and you get play, pause and skip on the lock screen. It stops only when you close the browser. If it ever stops with the screen off while an effect is on, set the effect back to Normal.</p>
<h3>Feedback</h3><p>Tap <b>💬 Feedback</b> on the side. Your name is optional, so you can stay anonymous.</p>
<h3>Laptop shortcuts</h3><p><code>Space</code> play or pause, <code>←</code> <code>→</code> go back or forward 5 seconds, <code>↑</code> <code>↓</code> volume, <code>Esc</code> close menus. To change the song, use the ⏮ ⏭ buttons or the media keys on your keyboard.</p>`;
document.body.insertAdjacentHTML('beforeend',`<div class="helpov" id="help"><div class="hbox">${HELP}</div></div>`);
$('#helpb').onclick=()=>{closeDD();$('#fbc').classList.remove('open');$('#help').classList.add('open')};

/* ---------- Custom playlists: pick your own songs from everything in the code ---------- */
document.body.insertAdjacentHTML('beforeend',`<div class="cpov" id="cp"><div class="cpbox"><button id="cpx" aria-label="Close">✕</button>
 <h3 id="cpt">Create your playlist</h3><p class="cpsub">Give it a name and tick the songs you want. It is saved on this device.</p>
 <input type="text" id="cpn" placeholder="Playlist name" maxlength="40" autocomplete="off">
 <div class="orow"><button class="mini" id="cpall">Select all</button><button class="mini" id="cpnone">Clear</button></div>
 <div class="cplist" id="cpl"></div><p class="note" id="cpm"></p>
 <div class="orow"><button class="mini" id="cpc">Cancel</button><button class="mini pri" id="cps">Save playlist</button></div></div></div>`);
let cpEdit='';
function cpCount(){const n=$$('#cpl input:checked').length;$('#cpm').textContent=n?`${n} song${n==1?'':'s'} selected`:'Tick at least one song.'}
function openCP(id){
  cpEdit=id;const c=id?loadCustom().find(x=>x.id===id):null,keep=new Set(c?c.keys:[]);
  $('#cpt').textContent=c?'Edit your playlist':'Create your playlist';$('#cpn').value=c?c.name:'';
  const seen=new Set();
  $('#cpl').innerHTML=BASE_PL.map(p=>{
    const items=(p.songs||[]).filter(s=>{const k=songKey(s);if(!k||seen.has(k))return false;seen.add(k);return true});
    return items.length?`<p class="cph">${esc(p.name)}</p>`+items.map(s=>`<label class="cpi"><input type="checkbox" value="${esc(songKey(s))}" ${keep.has(songKey(s))?'checked':''}><span>${esc(sname(s,0))}</span></label>`).join(''):'';
  }).join('')||'<p class="empty">No songs found in the CONFIG yet.</p>';
  closeDD();cpCount();$('#cp').classList.add('open');
}
$('#cpl').addEventListener('change',cpCount);
$('#cps').onclick=()=>{
  const keys=$$('#cpl input:checked').map(i=>i.value);
  if(!keys.length){$('#cpm').textContent='Tick at least one song first.';return}
  const name=($('#cpn').value||'').trim()||'My Playlist',all=loadCustom();
  let id=cpEdit;
  if(id){const c=all.find(x=>x.id===id);if(c){c.name=name;c.keys=keys}}else{id='c'+Date.now();all.push({id,name,keys})}
  saveCustom(all);buildLists();$('#cp').classList.remove('open');
  setPlaylist(PL.findIndex(p=>p.id===id),false);
};
function delCP(id){
  const c=loadCustom().find(x=>x.id===id);if(!c||!confirm('Delete the playlist "'+c.name+'"?'))return;
  const cur=plKey(PL[pi]);saveCustom(loadCustom().filter(x=>x.id!==id));buildLists();
  const i=PL.findIndex(p=>plKey(p)===cur);setPlaylist(i<0?0:i,false);closeDD();
}

/* ---------- Feedback card (goes to your email through Web3Forms) ---------- */
$('#fbb').onclick=()=>{closeDD();$('#fbc').classList.toggle('open')};
$('#fbx').onclick=()=>$('#fbc').classList.remove('open');
$('#fbf').addEventListener('submit',async e=>{
  e.preventDefault();const f=e.target,s=$('#fbs'),b=$('.send',f),fd=new FormData(f);
  fd.set('access_key',KEY);fd.set('subject','Playlist page feedback');fd.set('from_name','Playlist Feedback');fd.set('page','Playlist');
  if(!(fd.get('name')||'').trim())fd.set('name','Anonymous');
  b.disabled=true;s.style.color='var(--mut)';s.textContent='Sending...';
  try{const r=await fetch('https://api.web3forms.com/submit',{method:'POST',headers:{Accept:'application/json'},body:fd}),d=await r.json();
    if(d.success){s.style.color='#5dff9c';s.textContent='Thank you! Your message reached me.';f.reset();setTimeout(()=>$('#fbc').classList.remove('open'),2200)}else throw 0}
  catch(err){s.style.color='#ff7a7a';s.textContent='Could not send. Please try again later.'}
  b.disabled=false;
});

/* ---------- Buttons, dropdowns, keyboard ---------- */
$('#play').onclick=toggle;$('#next').onclick=next;$('#prev').onclick=prev;$('#dbtn').onclick=()=>download(si);
const closeDD=except=>$$('.dd').forEach(d=>d!==except&&d.classList.remove('open'));
[['#pbtn','#ddP'],['#sbtn','#ddS'],['#tbtn','#ddT'],['#obtn','#ddO'],['#rbtn','#ddR'],['#rpbtn','#ddRp'],['#vbtn','#ddV'],['#ebtn','#ddE']].forEach(([b,d])=>$(b).onclick=()=>{closeDD($(d));$(d).classList.toggle('open');$('#fbc').classList.remove('open')});
document.addEventListener('click',e=>{
  const g=s=>e.target.closest(s);let x;
  if(x=g('[data-dl]')){download(+x.dataset.dl);return}
  if(g('#replayIntro')){$('#help').classList.remove('open');playIntro(true);return}
  if(x=g('[data-sr]'))return playFound(+x.dataset.sr);
  if(x=g('[data-mk]'))return markClip(x.dataset.mk);
  if(x=g('[data-rs]'))return resetClip(+x.dataset.rs);
  if(x=g('[data-np]')){pickNext(+x.dataset.np);closeDD();return}
  if(g('#npauto')){pickNext(-1);closeDD();return}
  if(g('#likeb'))return toggleLike();
  if(g('#fsb'))return toggleFS();
  if(x=g('[data-rp]')){setRepeat(x.dataset.rp);closeDD();return}
  if(g('#hx')||(e.target.id==='help'))return $('#help').classList.remove('open');
  if(x=g('[data-up]'))return move(+x.dataset.up,-1);
  if(x=g('[data-dn]'))return move(+x.dataset.dn,1);
  if(g('#rshuf'))return shuffleOrd();
  if(g('#rrst'))return resetOrd();
  if(x=g('[data-m]'))return setMode(x.dataset.m);
  if(g('#ofd'))return findDevices();
  if(g('#orf'))return listDevices();
  if(x=g('[data-cpe]'))return openCP(x.dataset.cpe);
  if(x=g('[data-cpd]'))return delCP(x.dataset.cpd);
  if(g('#cpnew'))return openCP('');
  if(g('#cpx')||g('#cpc')||e.target.id==='cp')return $('#cp').classList.remove('open');
  if(g('#cpall'))return $$('#cpl input').forEach(i=>i.checked=true),cpCount();
  if(g('#cpnone'))return $$('#cpl input').forEach(i=>i.checked=false),cpCount();
  const it=g('.it');
  if(it&&it.dataset.p!==undefined){setPlaylist(+it.dataset.p,playing);closeDD()}
  else if(it&&it.dataset.i!==undefined){load(+it.dataset.i,true);closeDD()}
  else if(it&&it.dataset.t!==undefined){pick=it.dataset.t;store.set('theme',pick);applyTheme();ui();closeDD()}
  else{if(!g('.dd'))closeDD();if(!g('.fbcard')&&!g('#fbb'))$('#fbc').classList.remove('open')}
});
document.addEventListener('change',e=>{
  const c=e.target.closest('input[data-d]');if(!c)return;
  if(c.checked)OUT.sel.add(c.dataset.d);else if(OUT.sel.size>1)OUT.sel.delete(c.dataset.d);else c.checked=true;
  store.set('out',JSON.stringify([...OUT.sel]));applyOut();
});
function seekBy(d){                                   // ← and → skip inside the song, they do not change the song
  if(!au.duration||!au.getAttribute('src'))return;
  au.currentTime=Math.max(0,Math.min(au.duration,au.currentTime+d));
  flash(d>0?'⏩ +'+d+'s':'⏪ −'+(-d)+'s');
}
addEventListener('keydown',e=>{
  if(e.key==='Escape'){closeDD();closePanels();$('#fbc').classList.remove('open');$('#help').classList.remove('open');return}
  const a=document.activeElement,t=a&&a.tagName;
  if((t==='TEXTAREA')||(t==='INPUT'&&!/range|checkbox/.test(a.type)))return;
  if(e.code==='Space'){e.preventDefault();toggle()}
  else if(e.key==='ArrowRight'){e.preventDefault();seekBy(5)}else if(e.key==='ArrowLeft'){e.preventDefault();seekBy(-5)}
  else if(e.key==='ArrowUp'){e.preventDefault();setVol(+$('#vol').value+10)}
  else if(e.key==='ArrowDown'){e.preventDefault();setVol(+$('#vol').value-10)}
});

/* ---------- Background play + lock-screen controls ---------- */
if('mediaSession' in navigator){
  const ms=(a,f)=>{try{navigator.mediaSession.setActionHandler(a,f)}catch(e){}};
  ms('play',()=>start());ms('pause',()=>{au.pause();playing=false;ui()});
  ms('previoustrack',prev);ms('nexttrack',next);
  ms('seekto',d=>{if(d.seekTime!=null)au.currentTime=d.seekTime});
}
document.addEventListener('visibilitychange',()=>{if(au._eq&&playing&&au._eq.ctx.state==='suspended')au._eq.ctx.resume()});

/* ---------- Visualizer: every theme has its own ---------- */
const cv=$('#vis'),cx=cv.getContext('2d');let W=0,H=0,E=.1,t=0,lastAsc=0;
function fit(){const r=cv.parentElement.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);W=cv.width=Math.max(1,r.width*d);H=cv.height=Math.max(1,r.height*d)}
addEventListener('resize',fit);fit();
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const lvl=(i,k=.7)=>.04+E*(.3+.7*Math.abs(Math.sin(t*3+i*k)*Math.cos(t*1.7+i*.31)));
const CH='ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾅﾆﾇﾈ0123456789:=*+<>'.split('');
function heart(x,y,s){cx.beginPath();for(let a=0;a<=6.3;a+=.15){const px=16*Math.pow(Math.sin(a),3),py=-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a));a?cx.lineTo(x+px*s,y+py*s):cx.moveTo(x+px*s,y+py*s)}cx.closePath()}
function frame(now){
  deckTick();
  E+=((playing?1:.1)-E)*.05;t+=.016*(calm?.3:1)*(.4+E*1.6);
  cx.clearRect(0,0,W,H);const k=curTheme(),T=THEMES[k],mode=T.vis,amp=T.amp||1;cx.globalAlpha=.85;
  if(mode==='none'){}
  else if(mode==='bars'){
    const n=Math.max(16,Math.floor(W/(W>900?26:20))),bw=W/n,g=cx.createLinearGradient(0,H,0,H*.2);g.addColorStop(0,c1);g.addColorStop(1,c2);cx.fillStyle=g;
    for(let i=0;i<n;i++){const h=lvl(i)*H*amp;cx.fillRect(i*bw+bw*.15,H-h,bw*.7,h)}
  }else if(mode==='wave'){
    cx.lineWidth=3;for(let j=0;j<3;j++){cx.strokeStyle=j%2?c2:c1;cx.globalAlpha=.55-j*.12;cx.beginPath();
      for(let x=0;x<=W;x+=8){const y=H*(.58+j*.07)+Math.sin(x/W*6+t*(1+j*.4)+j)*H*.07*(.3+E)+Math.sin(x/W*13-t*2)*H*.02*E;x?cx.lineTo(x,y):cx.moveTo(x,y)}cx.stroke()}
  }else if(mode==='rings'){
    cx.lineWidth=3;const mx=W/2,my=H*.46,base=Math.min(W,H)*.2,m=Math.min(W,H);
    for(let j=0;j<6;j++){cx.strokeStyle=j%2?c2:c1;cx.globalAlpha=(.7-j*.09)*amp;cx.setLineDash(j%2?[10,12]:[]);cx.beginPath();cx.arc(mx,my,base+j*m*.07+lvl(j,1.3)*m*.12,0,7);cx.stroke()}
    cx.setLineDash([]);
    for(let i=0;i<10;i++){const a=t*(1.2+E)+i*.628,r=base*1.7+Math.sin(t*3+i)*10;cx.fillStyle=i%2?c1:c2;cx.globalAlpha=.9*amp;cx.beginPath();cx.arc(mx+Math.cos(a)*r*1.6,my+Math.sin(a)*r,4,0,7);cx.fill()}
  }else if(mode==='blocks'){
    const n=Math.max(10,Math.floor(W/46)),bw=W/n,bh=Math.max(8,H/30);
    for(let i=0;i<n;i++){const h=Math.floor(lvl(i,.9)*28);for(let j=0;j<h;j++){cx.fillStyle=j>20?c2:c1;cx.globalAlpha=.8;cx.fillRect(i*bw+bw*.15,H-(j+1)*bh*1.15,bw*.7,bh)}}
  }else if(mode==='pixel'){
    const n=Math.max(8,Math.floor(W/70)),bw=W/n,sz=Math.min(bw*.8,40),rows=Math.max(3,Math.floor(H*.55/(sz+4)));
    for(let i=0;i<n;i++){const h=Math.floor(lvl(i,1.1)*rows*1.3);for(let j=0;j<h;j++){cx.fillStyle=j>rows*.7?c2:c1;cx.globalAlpha=.85;cx.fillRect(i*bw+(bw-sz)/2,H-(j+1)*(sz+4),sz,sz)}}
  }else if(mode==='scope'){
    cx.strokeStyle=c1;cx.globalAlpha=.14;cx.lineWidth=1;
    for(let x=0;x<=W;x+=W/12){cx.beginPath();cx.moveTo(x,0);cx.lineTo(x,H);cx.stroke()}
    for(let y=0;y<=H;y+=H/8){cx.beginPath();cx.moveTo(0,y);cx.lineTo(W,y);cx.stroke()}
    cx.strokeStyle=c2;cx.globalAlpha=.95;cx.lineWidth=2.5;cx.shadowColor=c2;cx.shadowBlur=14;cx.beginPath();
    for(let x=0;x<=W;x+=4){const u=x/W,y=H*.62+(Math.sin(u*18+t*6)*.5+Math.sin(u*41-t*9)*.3+Math.sin(u*7+t*2)*.4)*H*.13*(.15+E);x?cx.lineTo(x,y):cx.moveTo(x,y)}
    cx.stroke();cx.shadowBlur=0;
  }else if(mode==='heart'){
    const m=Math.min(W,H),s=m/34*(1+E*.1*Math.sin(t*10)+lvl(0)*.12);
    cx.fillStyle=c1;cx.strokeStyle=c1;cx.lineWidth=3;cx.globalAlpha=.22;heart(W/2,H*.5,s);cx.fill();cx.globalAlpha=.7;cx.stroke();
    for(let i=0;i<14;i++){const x=((i*137)%100)/100*W,y=H-((t*45*(1+i%3)+i*80)%(H+40)),z=m/260*(1+i%4*.5);cx.fillStyle=i%2?c1:c2;cx.globalAlpha=.5;heart(x,y,z);cx.fill()}
  }else{                                  /* matrix code rain */
    const s=Math.max(14,Math.round(W/46)),cols=Math.ceil(W/s),rows=Math.ceil(H/s);cx.font=s+'px monospace';cx.textAlign='center';
    for(let i=0;i<cols;i++){
      const head=(t*(7+(i%7))*(.6+E)+i*37)%(rows+16);
      for(let j=0;j<16;j++){const r=Math.floor(head-j);if(r<0||r>rows)continue;
        cx.globalAlpha=(1-j/16)*(.25+.75*Math.min(1,lvl(i)*1.6));cx.fillStyle=j===0?'#e8fff0':c1;
        cx.fillText(CH[(i*7+r*3+Math.floor(t*3))%CH.length],i*s+s/2,r*s)}
    }
  }
  cx.globalAlpha=1;
  if(ascEl&&now-lastAsc>90){lastAsc=now;                      // terminal theme: text equalizer
    const cols=Math.max(12,Math.min(34,Math.floor((ascEl.parentElement.clientWidth||320)/15))),rows=5;let out='';
    const hs=Array.from({length:cols},(_,i)=>Math.round(lvl(i,.8)*rows*1.4));
    for(let r=rows;r>=1;r--)out+=hs.map(h=>h>=r?'█':' ').join('')+'\n';
    ascEl.textContent=out+'▔'.repeat(cols);
  }
  if(boomOn&&artEl)artEl.style.setProperty('--bass',(playing?E*lvl(0,.5)*1.6:0).toFixed(2));
  if($('#ddE').classList.contains('open')){                       // live spectrum inside the Effects card
    const c=$('#espec'),x=c.getContext('2d'),an=au._eq&&au._eq.n.an;x.clearRect(0,0,c.width,c.height);
    if(an){const d=new Uint8Array(an.frequencyBinCount);an.getByteFrequencyData(d);const n=32,w=c.width/n;x.fillStyle=c1;
      for(let i=0;i<n;i++){const v=d[Math.floor(Math.pow(i/n,1.8)*d.length*.75)+1]/255;x.fillRect(i*w+2,c.height-v*c.height,w-4,v*c.height)}}
    else{x.fillStyle='#7f93b5';x.font='11px monospace';x.fillText('Live spectrum shows here when an effect is on',8,32)}
  }
  requestAnimationFrame(frame);
}


/* ---------- Song parts (wave graph), Up next card ---------- */
const CLIPS=(()=>{try{const o=JSON.parse(store.get('clips')||'{}');return o&&typeof o==='object'?o:{}}catch(e){return{}}})();
function clipOf(s){const c=s&&s.src&&CLIPS[songKey(s)];return Array.isArray(c)&&c.length===2&&c[1]>c[0]?{a:+c[0],b:+c[1]}:null}
function saveClip(s,a,b,d){const k=songKey(s);if(a<=.4&&b>=d-.4)delete CLIPS[k];else CLIPS[k]=[+a.toFixed(2),+b.toFixed(2)];store.set('clips',JSON.stringify(CLIPS))}
const NB=120;let _ac=null;
const WAVES=new Map();let wq=Promise.resolve();
function pseudoPeaks(key){let h=2166136261;for(const ch of key){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}
  const r=()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return((h>>>0)%1000)/1000},p=[];let v=.5;
  for(let i=0;i<NB;i++){v=v*.65+r()*.7;const env=Math.min(1,.4+i/10,.4+(NB-i)/14);p.push(Math.max(.12,Math.min(1,v*env)))}return p}
const metaDur=src=>new Promise(res=>{const a=new Audio();let d=false;const f=v=>{if(d)return;d=true;a.src='';res(v)};a.preload='metadata';
  a.onloadedmetadata=()=>f(isFinite(a.duration)?a.duration:0);a.onerror=()=>f(0);setTimeout(()=>f(0),6000);a.src=src});
async function decodeWave(src,k){
  try{
    if(location.protocol==='file:')throw 0;
    const r=await fetch(src);if(!r.ok)throw 0;
    const buf=await r.arrayBuffer();_ac=_ac||new AC();
    const ab=await new Promise((res,rej)=>{const p=_ac.decodeAudioData(buf,res,rej);if(p&&p.catch)p.catch(rej)});
    const d=ab.getChannelData(0),seg=Math.floor(d.length/NB),step=Math.max(1,Math.floor(seg/250)),pk=[];let mx=0;
    for(let i=0;i<NB;i++){let m=0;for(let q=i*seg;q<(i+1)*seg;q+=step){const v=Math.abs(d[q]);if(v>m)m=v}pk.push(m);if(m>mx)mx=m}
    return{dur:ab.duration,peaks:pk.map(v=>Math.max(.08,Math.pow(v/(mx||1),.75)))}
  }catch(e){
    const dur=await metaDur(src);return dur?{dur,peaks:pseudoPeaks(k)}:null;
  }
}
function getWave(s){
  const k=songKey(s);if(WAVES.has(k))return WAVES.get(k);
  const src=file(CONFIG.songFolder,s.src),job=()=>decodeWave(src,k),pr=wq.then(job,job);
  wq=pr.catch(()=>{});WAVES.set(k,pr);return pr;
}
const BAR_STYLE={gameboy:'block',retro:'block',circuit:'block',matrix:'block',cli:'block',terminal:'block',love:'round',chill:'round',vinyl:'round',paper:'round',cassette:'round',radar:'line',dj:'line',radio:'line',synthwave:'mirror',cyber:'mirror',party:'mirror'};
const RW=[];let dragW=null;
function place(w){
  if(!w.dur)return;const Wd=w.el.clientWidth||1;
  [[w.hin,w.a,'IN '],[w.hout,w.b,'OUT ']].forEach(([h,t,l])=>{
    const x=t/w.dur*Wd;h.style.left=(t/w.dur*100)+'%';const em=h.firstChild;em.textContent=l+fmt(t);
    em.style.marginLeft=(Math.max(34,Math.min(Wd-34,x))-x)+'px'});
}
function drawW(w){
  const cv=w.cv,Wd=cv.clientWidth,Hd=cv.clientHeight;if(!Wd||!Hd)return;
  const dp=Math.min(devicePixelRatio||1,2);if(cv.width!==Math.round(Wd*dp)||cv.height!==Math.round(Hd*dp)){cv.width=Math.round(Wd*dp);cv.height=Math.round(Hd*dp)}
  const g=cv.getContext('2d');g.setTransform(dp,0,0,dp,0,0);g.clearRect(0,0,Wd,Hd);
  if(!w.peaks||!w.dur)return;
  const bw=Wd/NB,sh=BAR_STYLE[curTheme()]||'bar';
  for(let i=0;i<NB;i++){const t=(i+.5)/NB*w.dur,on=t>=w.a&&t<=w.b,h=Math.max(3,w.peaks[i]*Hd*.94),x=i*bw+bw*.18,bwid=bw*.64,y=(Hd-h)/2;
    g.fillStyle=on?c1:'rgba(150,160,185,.38)';
    if(sh==='block'){const sg=6;for(let yy=y;yy<y+h-1;yy+=sg)g.fillRect(x,yy,bwid,sg-2)}          // chunky pixel blocks
    else if(sh==='round'){g.beginPath();g.roundRect?g.roundRect(x,y,bwid,h,bwid/2):g.rect(x,y,bwid,h);g.fill()}
    else if(sh==='line'){g.fillRect(x+bwid*.35,y,Math.max(1,bwid*.3),h)}
    else if(sh==='mirror'){g.fillRect(x,Hd/2-h/2,bwid,h/2-1);g.globalAlpha=.45;g.fillRect(x,Hd/2+1,bwid,h/2-1);g.globalAlpha=1}
    else g.fillRect(x,y,bwid,h)}
}
function lens(){RW.forEach((w,i)=>{const e=$('#dlen'+i);if(!e)return;
  e.textContent=!w.dur?'':(w.a<=.4&&w.b>=w.dur-.4)?'Full song '+fmt(w.dur):'Playing '+fmt(w.b-w.a)+' of '+fmt(w.dur)})}
function bindW(w,s){
  const k=s?songKey(s):'';if(w.key===k&&(w.dur||!s))return;
  w.key=k;w.s=s;w.dur=0;w.peaks=null;w.el.classList.add('off');
  if(!s||!s.src){w.msg.textContent=s?'No file set for this song yet':'';drawW(w);lens();return}
  w.msg.textContent='Reading the song…';
  getWave(s).then(r=>{
    if(w.key!==k)return;
    let dur=r&&r.dur,pk=r&&r.peaks;if(!dur&&w.now&&au.duration)dur=au.duration;if(dur&&!pk)pk=pseudoPeaks(k);
    if(!dur){w.msg.textContent='Part picker is not available for this song';return}
    const c=clipOf(s);w.dur=dur;w.peaks=pk;w.a=c?Math.min(c.a,dur):0;w.b=c?Math.min(c.b,dur):dur;
    w.el.classList.remove('off');w.msg.textContent='';place(w);drawW(w);lens();
  });
}
function syncClips(){RW.forEach(w=>{if(!w.s||!w.dur)return;const c=clipOf(w.s);w.a=c?Math.min(c.a,w.dur):0;w.b=c?Math.min(c.b,w.dur):w.dur;place(w);drawW(w)});lens()}
function commitClip(w){
  saveClip(w.s,w.a,w.b,w.dur);syncClips();
  if(w.now){const t=au.currentTime;if(t<w.a-.2)au.currentTime=w.a;else if(t>w.b&&w.b<w.dur-.3)songDone()}
}
const tAt=(w,e)=>{const r=w.cv.getBoundingClientRect();return Math.max(0,Math.min(1,(e.clientX-r.left)/(r.width||1)))*w.dur};
function mkRW(id,now){
  const el=$('#'+id);el.innerHTML='<canvas></canvas><i class="rph"></i><div class="hdl" data-w="a"><em></em></div><div class="hdl" data-w="b"><em></em></div><p class="rmsg"></p>';
  const w={el,now,cv:$('canvas',el),ph:$('.rph',el),hin:$$('.hdl',el)[0],hout:$$('.hdl',el)[1],msg:$('.rmsg',el),key:'',s:null,dur:0,peaks:null,a:0,b:0};
  const gap=()=>Math.min(3,w.dur/4);
  el.addEventListener('pointerdown',e=>{
    const h=e.target.closest('.hdl');
    if(h&&w.dur){dragW={w,k:h.dataset.w};try{h.setPointerCapture(e.pointerId)}catch(x){}e.preventDefault();return}
    if(now&&w.dur&&e.target===w.cv){au.currentTime=tAt(w,e)}                       // tap on the graph = jump there
  });
  el.addEventListener('pointermove',e=>{
    if(!dragW||dragW.w!==w)return;const t=Math.round(tAt(w,e)*10)/10;
    if(dragW.k==='a')w.a=Math.max(0,Math.min(t,w.b-gap()));else w.b=Math.min(w.dur,Math.max(t,w.a+gap()));
    place(w);drawW(w);lens();
  });
  const end=()=>{if(!dragW||dragW.w!==w)return;dragW=null;commitClip(w)};
  el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
  return w;
}
function markClip(which){
  const w=RW[0];if(!w||!w.dur)return;const t=Math.round(au.currentTime*10)/10,g=Math.min(3,w.dur/4);
  if(which==='in')w.a=Math.max(0,Math.min(t,w.b-g));else w.b=Math.min(w.dur,Math.max(t,w.a+g));
  place(w);drawW(w);lens();commitClip(w);
}
function resetClip(i){const w=RW[i];if(!w||!w.dur)return;w.a=0;w.b=w.dur;place(w);drawW(w);lens();commitClip(w)}
function pickNext(pos){nextPick=pos<0?null:ord[pos];$('#dcx').classList.remove('picking');ui()}
function peekNext(){
  const L=songs(),n=L.length;if(!n)return null;
  if(nextPick!=null){const p=ord.indexOf(nextPick);if(p>=0)return{s:L[p],pos:p,picked:true}}
  if(rep==='one')return{s:L[si],pos:si,same:true};
  if(si+1<n)return{s:L[si+1],pos:si+1};
  if(rep==='all'){const j=nextPlaylist();if(j!==pi){const q=(PL[j].songs||[]).find(x=>x&&x.src);if(q)return{s:q,pos:0,pl:PL[j].name}}}
  return{s:L[0],pos:0}
}
function deckRender(){
  if(!RW.length)return;
  const L=songs(),s=L[si],pk=peekNext();
  $('#dnm').textContent=s?sname(s,si):'No song';
  const open=$('#deck').classList.contains('open');
  if(open)bindW(RW[0],s);
  const same=!!(pk&&pk.same);
  $('#dcx').classList.toggle('same',same);
  $('#dtx').textContent=!pk?'UP NEXT':pk.picked?'NEXT · YOUR PICK':pk.pl?'NEXT PLAYLIST':same?'REPEAT ON':'NEXT';
  $('#dnx').textContent=!pk?'Nothing queued':same?'This song plays again':(pk.pl?pk.pl+' · ':'')+sname(pk.s,pk.pos);
  if(open)bindW(RW[1],pk&&!same?pk.s:null);
  $('#nlist').innerHTML='<p class="hd">Choose the next song (this one keeps playing)</p>'+L.map((x,i)=>`<div class="it ${pk&&pk.picked&&pk.pos===i?'on':''}" data-np="${i}" role="button"><b>${String(i+1).padStart(2,'0')}</b><span>${esc(sname(x,i))}</span><i>${i==si?'▶ now':''}</i></div>`).join('')+
    (nextPick!=null?'<div class="orow"><button class="mini" id="npauto">↺ Back to normal order</button></div>':'')+'';
}
function deckRedraw(){RW.forEach(w=>{place(w);drawW(w)})}
function deckTick(){const w=RW[0];if(w&&w.dur&&w.key)w.ph.style.left=Math.min(100,(au.currentTime||0)/w.dur*100)+'%'}
function clipTick(){                                           // stop at the end of the chosen part
  if(!playing||fired||dragW)return;
  const c=clipOf(songs()[si]);if(!c||!au.duration)return;
  if(c.b<au.duration-.3&&au.currentTime>=c.b-.05)songDone();
}
setInterval(clipTick,100);
au.addEventListener('timeupdate',clipTick);
au.addEventListener('loadedmetadata',()=>{if(!needIn)return;needIn=false;const c=clipOf(songs()[si]);if(c&&c.a>0){try{au.currentTime=c.a}catch(e){}}});
$('#screen').insertAdjacentHTML('beforeend',`<section class="deck" id="deck" data-tab="0" aria-label="Trim and next song">
 <div class="dbar"><span class="dtabs"><button data-dt="0" class="on">✂ Trim this</button><button data-dt="1">⏭ Up next</button></span><button id="dclose" aria-label="Close">✕</button></div>
 <div class="dcard" id="dcn"><div class="dh"><em class="dtag">NOW</em><span class="dnm" id="dnm"></span></div>
  <div class="rng" id="rg0"></div>
  <div class="dft"><span class="dlen" id="dlen0"></span><button class="mini" data-mk="in">⇤ IN</button><button class="mini" data-mk="out">OUT ⇥</button><button class="mini" data-rs="0">Full</button></div></div>
 <div class="dcard" id="dcx"><div class="dh"><em class="dtag" id="dtx">NEXT</em><span class="dnm" id="dnx"></span><button class="mini" id="nbtn">⇄ Change</button></div>
  <div class="rng" id="rg1"></div>
  <div class="dft"><span class="dlen" id="dlen1"></span><button class="mini" data-rs="1">Full</button></div>
  <div class="nl" id="nlist"></div></div>
</section>`);
RW.push(mkRW('rg0',true),mkRW('rg1',false));
(function(){const d=$('#deck'),btn=$('#deckb');
  const set=o=>{if(o)closePanels('#deck');d.classList.toggle('open',o);btn.classList.toggle('on',o);btn.setAttribute('aria-expanded',o);if(o){deckRender();setTimeout(deckRedraw,0)}};
  btn.onclick=()=>set(!d.classList.contains('open'));$('#dclose').onclick=()=>set(false);
  $$('[data-dt]',d).forEach(b=>b.onclick=()=>{d.dataset.tab=b.dataset.dt;$$('[data-dt]',d).forEach(x=>x.classList.toggle('on',x===b));setTimeout(deckRedraw,0)});
  $('#nbtn').onclick=()=>$('#dcx').classList.toggle('picking');
  if(window.ResizeObserver)new ResizeObserver(deckRedraw).observe(d);
})();


/* ---------- A fresh quote with every song ---------- */
const QUOTES={
 gen:["Sur lag jaaye to har din ek gaana ban jaata hai.","Some songs don't play in your ears. They play in your memories.","Volume thoda badhao, tension thoda ghatao.","Silence is where the next song gets ready.","Ek gaana, ek yaad, aur din ban gaya.","Headphones on, world on mute.","Every playlist is a diary written in melodies.","Dil ka mood badle to playlist badal do.","A good song is a small holiday for your mind.","Jo lafz kehne se reh gaye, gaane ne keh diye.","Rhythm is just life keeping time.","Aaj ka mood: repeat.","Beat pe chal, baaki sab kal.","Press play and let the day sort itself out.","Kuch dhunein ghar jaisi lagti hain.","Ek dhun hi kaafi hai raasta badalne ke liye.","The right song at the right time is a quiet kind of magic.","Gaana chalta rahe, safar kat jaata hai."],
 party:["Floor tera, beat meri. Ab bas naachna baaki hai.","Sound up, worries down, party on.","Jab bass girta hai, tension bhi gir jaati hai.","Aaj raat ka ek hi rule: rukna nahi.","Good vibes only, and one great drop.","Pair thirakne lage to samajh lo gaana sahi laga hai.","Dance like the speaker owes you money.","Yeh gaana nahi, poori mehfil ka mood hai."],
 desi:["Mitti ki khushboo aur dhol ki thaap, wahi asli desh hai.","Bhasha apni, thaath apna, gaana bhi apna.","Gaon ka gaana, dil ka thikana.","Jahan boli meethi ho, wahan sur apne aap lag jaate hain.","Dholak baje to dil bhi saath chal pade.","Apni mitti ke gaane sabse alag nasha dete hain.","Pardes mein bhi ghar yaad aa jaaye, wahi geet sachcha.","Bhor ka gaana, maa ki awaaz, aur chai ki bhaap."],
 love:["Kuch baatein shabdon mein nahi, dhun mein kahi jaati hain.","Tumhari yaad ka apna ek gaana hai.","Jo dil mein hai, woh chorus ban kar lautta hai.","Pyaar ek dhun hai jo dheere dheere yaad ho jaati hai.","Some feelings only make sense when a song is playing.","Unsaid words always find their melody.","Ek khamoshi, ek gaana, aur teri yaad.","Love is the verse you keep humming without knowing."],
 chill:["Saans lo, sur suno, sab theek ho jaayega.","Slow down. The song isn't going anywhere.","Kabhi kabhi sukoon bas ek dhun door hota hai.","Let the melody carry what your shoulders can't.","Ek lamba kash, ek halka sa gaana.","Calm is a song with no hurry.","Chai, baarish aur ek purana gaana.","Aaram se, gaana abhi poora nahi hua."],
 nost:["Purane gaane ghadi ki sui peeche mod dete hain.","Kuch gaane time machine hote hain.","Yaadon ka volume hamesha full hota hai.","Woh din, woh dhun, dono laut kar nahi aate, par yaad rehte hain.","Old songs don't age. We do.","Cassette ghoomi aur bachpan yaad aa gaya.","Every old song has a version of you inside it.","Kal ki dhun, aaj ki muskaan."],
 papa:["Papa ke gaane, jahan se humne pehla sur seekha.","Kuch dhunein papa jaisi hoti hain: shaant, par hamesha saath.","Papa ki pasand mein ek poori duniya basti hai.","Purane geet, papa ka saath, aur chai ka pyaala.","Jo gaane papa gungunate the, wahi ghar ki awaaz the.","Papa ki playlist: sabse purani, sabse apni.","Dhun wahi hai, bas ab yaad ban gayi.","Every song Papa loved is a little hug in sound."],
 gem:["Sabse accha gaana wahi hota hai jo sabko pata nahi.","Hidden gems don't shout. They wait.","Bheed se door, sur ke kareeb.","Rare songs, rarer feeling."]
};
function quotePool(){
  const n=((PL[pi]||{}).name||'').toLowerCase(),m=[];
  if(/party|bass|dopamine|dance/.test(n))m.push('party');
  if(/bhojpuri|bihari|desi/.test(n))m.push('desi');
  if(/love|unsaid|romance/.test(n))m.push('love');
  if(/chill|relax|calm/.test(n))m.push('chill');
  if(/nostalgi|old|retro/.test(n))m.push('nost');
  if(/papa|pita|father/.test(n))m.push('papa');
  if(/gem|unpopular/.test(n))m.push('gem');
  return m.flatMap(k=>QUOTES[k]);
}
function newQuote(){
  const el=$('#quote');if(!el)return;
  const mood=quotePool(),all=(mood.length&&Math.random()<.75)?mood:QUOTES.gen.concat(mood);
  let rec=[];try{rec=JSON.parse(store.get('qrec')||'[]')}catch(e){}
  let fresh=all.filter(q=>!rec.includes(q));if(!fresh.length)fresh=all.filter(q=>q!==rec[rec.length-1]);if(!fresh.length)fresh=all;
  const q=fresh[Math.floor(Math.random()*fresh.length)];
  rec.push(q);store.set('qrec',JSON.stringify(rec.slice(-14)));
  el.classList.add('sw');setTimeout(()=>{$('span',el).textContent='“'+q+'”';el.classList.remove('sw')},180);
}

/* ---------- Search: songs appear as you type the first letters ---------- */
function searchRank(q){
  q=q.trim().toLowerCase();
  const list=allSongList().filter(s=>s&&s.src).map(s=>({s,name:sname(s,0)}));
  if(!q)return list.sort((a,b)=>a.name.localeCompare(b.name)).slice(0,80).map(r=>({...r,at:0,len:0}));
  const out=[];
  for(const r of list){
    const n=r.name.toLowerCase();let rank=-1,at=0;
    if(n.startsWith(q))rank=0;
    else{const re=/[\s\-_.,(&]+/g;let m;while((m=re.exec(n))){const p=m.index+m[0].length;if(n.startsWith(q,p)){rank=1;at=p;break}}}
    if(rank>=0)out.push({...r,rank,at,len:q.length})
  }
  return out.sort((a,b)=>a.rank-b.rank||a.name.localeCompare(b.name));
}
let SR=[];
function renderSearch(){
  const q=$('#sq').value;SR=searchRank(q);
  $('#sres').innerHTML=SR.length?SR.map((r,i)=>{
    const n=r.name,h=r.len?esc(n.slice(0,r.at))+'<mark>'+esc(n.slice(r.at,r.at+r.len))+'</mark>'+esc(n.slice(r.at+r.len)):esc(n);
    const sep=(r.rank===1&&(i===0||SR[i-1].rank===0))?'<p class="hd">Other words starting with “'+esc(q.trim())+'”</p>':'';
    return sep+`<div class="it" data-sr="${i}" role="button"><b>${String(i+1).padStart(2,'0')}</b><span>${h}</span></div>`}).join(''):'<p class="note">No song starts with “'+esc(q.trim())+'”.</p>';
}
function playFound(i){
  const r=SR[i];if(!r)return;const k=songKey(r.s);
  const has=p=>(p.songs||[]).some(x=>x&&songKey(x)===k);
  let j=has(PL[pi])?pi:PL.findIndex(p=>!p.all&&!p.liked&&has(p));if(j<0)j=PL.findIndex(has);if(j<0)return;
  if(j!==pi)setPlaylist(j,false);
  const idx=songs().findIndex(x=>x&&songKey(x)===k);load(idx<0?0:idx,true);closePanels();
}
function closePanels(except){
  [['#deck','#deckb'],['#srch','#searchb']].forEach(([p,b])=>{if(except===p)return;$(p).classList.remove('open');$(b).classList.remove('on');$(b).setAttribute('aria-expanded',false)});
}
$('#screen').insertAdjacentHTML('beforeend',`<section class="deck" id="srch" aria-label="Search songs"><div class="dbar"><input id="sq" type="search" placeholder="Type the first letters of a song…" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"><button id="sclose" aria-label="Close search">✕</button></div><div class="nl" id="sres"></div></section>`);
(function(){const p=$('#srch'),b=$('#searchb');
  const set=o=>{if(o)closePanels('#srch');p.classList.toggle('open',o);b.classList.toggle('on',o);b.setAttribute('aria-expanded',o);if(o){$('#sq').value='';renderSearch();setTimeout(()=>$('#sq').focus(),50)}else $('#sq').blur()};
  b.onclick=()=>set(!p.classList.contains('open'));$('#sclose').onclick=()=>set(false);
  $('#sq').addEventListener('input',renderSearch);
  $('#sq').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();playFound(0)}else if(e.key==='Escape'){set(false)}});
})();


/* ---------- Opening intro: a dotted lotus blooms over water, the beat drops, then you enter (about 30 seconds) ---------- */
function playIntro(force){
  const reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!force&&(reduce||CONFIG.intro===false))return;
  if(document.getElementById('intro'))return;
(function(){
const LINE1='Lights down. Volume up.',LINE2='Tonight, the playlist runs the party.',BPM=118;
const SPEED=window.__introSpeed||1;
const root=document.createElement('div');root.id='intro';root.setAttribute('role','dialog');root.setAttribute('aria-label','Playlist intro');
root.innerHTML=`<canvas class="in-cv" id="in-cv"></canvas>
<div class="in-lines"><p id="in-l1"></p><p id="in-l2"></p></div>
<div class="in-act" id="in-act"><button id="in-enter" type="button">Enter Playlist <b>→</b></button><button id="in-replay" type="button">↻ Replay intro</button><p class="in-count" id="in-count"></p></div>
<button id="in-skip" class="in-tb" type="button">Skip ›</button>
<button id="in-snd" class="in-tb" type="button" aria-pressed="false">🔈 Sound off</button>
<p class="in-hint" id="in-hint">Tap for confetti &nbsp;•&nbsp; hold to feel the bass &nbsp;•&nbsp; move to tilt the lotus</p>
<div class="in-flash" id="in-flash"></div>`;
document.body.appendChild(root);
const $=s=>root.querySelector(s);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k,ease=x=>1-Math.pow(1-x,3),rnd=Math.random;
const cv=$('#in-cv'),g=cv.getContext('2d'),stage=root;
let W=0,H=0,dpr=1,cx=0,wy=0,R=0,fy=0,mob=false;
const BEAT=60/BPM,STEP=BEAT/4,tD=9.5;              // tD = the moment the beat drops

/* ---------- text ---------- */
const words=s=>s.split(' ').map((w,i)=>`<span style="--i:${i}">${w}</span>`).join(' ');
$('#in-l1').innerHTML=words(LINE1);$('#in-l2').innerHTML=words(LINE2);

/* ---------- lotus built from dots (line-art petals, like the reference) ---------- */
const NL=5,PETALS=[8,10,12,14,16],LR=[1,.86,.72,.58,.44],OPEN=[.08,.2,.36,.55,.78],LHUE=[310,335,288,342,40],TWS=[1,-1,1,-1,1];
let N=0,lay,U,V,CA,SA,TW,BK,SZ,PH,KD;
const BL=new Float32Array(NL);
function build(){
  const S=mob?22:34,raw=[];
  for(let l=0;l<NL;l++)for(let p=0;p<PETALS[l];p++){
    const a=2*Math.PI*p/PETALS[l]+l*.33;
    for(let e=-1;e<=1;e+=2)for(let j=0;j<S;j++){
      const u=Math.pow((j+.5)/S,.92),tip=u>.86;
      raw.push({l,a,u,v:e*(.96+rnd()*.04),b:tip&&rnd()<.7?24:Math.round(((LHUE[l]+(rnd()-.5)*18+360)%360)/15)%24,s:.9+rnd()*.7+(tip?.5:0),kd:0});
    }
    for(let k=0;k<5;k++)raw.push({l,a,u:.15+k*.17+rnd()*.05,v:(rnd()-.5)*.1,b:Math.round(LHUE[l]/15)%24,s:.7,kd:1});
    for(let k=0;k<6;k++)raw.push({l,a,u:.1+rnd()*.85,v:(rnd()*2-1)*.85,b:rnd()<.3?24:rnd()<.5?Math.round(((LHUE[l]+40)%360)/15)%24:Math.round(LHUE[l]/15)%24,s:.6+rnd()*.7,kd:2});
  }
  raw.sort((p,q)=>p.b-q.b);N=raw.length;
  lay=new Uint8Array(N);U=new Float32Array(N);V=new Float32Array(N);CA=new Float32Array(N);SA=new Float32Array(N);TW=new Float32Array(N);BK=new Uint8Array(N);SZ=new Float32Array(N);PH=new Float32Array(N);KD=new Uint8Array(N);
  raw.forEach((p,i)=>{lay[i]=p.l;U[i]=p.u;V[i]=p.v;CA[i]=Math.cos(p.a);SA[i]=Math.sin(p.a);TW[i]=TWS[p.l];BK[i]=p.b;SZ[i]=p.s;PH[i]=rnd();KD[i]=p.kd});
}
const CORE=Array.from({length:230},(_,k)=>({r:Math.sqrt(k/230),a:k*2.39996,s:.8+rnd()*1.1,w:rnd()<.2}));

/* ---------- background, party layer, pointer ---------- */
let stars=[],bars=[],beams=[],confetti=[],rings=[];
function sceneInit(){
  stars=Array.from({length:mob?120:230},()=>({x:rnd(),y:rnd(),r:.4+rnd()*.9,p:rnd()*6.3,a:.2+rnd()*.35}));
  const nb=mob?26:46;bars=Array.from({length:nb},(_,i)=>({f:i/(nb-1),p:rnd()*6.3,q:.7+rnd()*.9}));
  beams=Array.from({length:7},(_,i)=>({b:(i-3)*.34,p:rnd()*6.3,h:[320,190,45,300,200,330,50][i]}));
}
const P={x:.5,y:.5,px:-999,py:-999,down:false,t0:0,charge:0};
const PAL=[320,335,190,45,285,160];

function fit(){
  mob=innerWidth<700;dpr=Math.min(devicePixelRatio||1,mob?1.5:2);W=innerWidth;H=innerHeight;
  cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
  cx=W/2;wy=H*(W<H?.7:.72);R=Math.min(W*.4,H*.3);fy=wy-R*.02;
  stage.style.setProperty('--ly',(wy/H*100)+'%');
  build();sceneInit();
}
fit();
let rzT=0;const onResize=()=>{clearTimeout(rzT);rzT=setTimeout(fit,120)};addEventListener('resize',onResize);

/* ---------- sound: everything is synthesised in the browser ---------- */
let ac=null,master=null,bus=null,noiseBuf=null,snd=false,asked=false,preDone=false,stepIdx=0,schedTimer=0,t=0;
const PENT=[440,523.25,587.33,659.25,784,880,1046.5,1174.7,1318.5];
function aInit(){
  if(ac)return;try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  const comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=5;
  master=ac.createGain();master.gain.value=0;master.connect(comp);comp.connect(ac.destination);bus=ac.createGain();bus.connect(master);
  const d=ac.createDelay(1),fb=ac.createGain(),wet=ac.createGain();d.delayTime.value=BEAT*.75;fb.gain.value=.34;wet.gain.value=.3;
  master.connect(d);d.connect(fb);fb.connect(d);d.connect(wet);wet.connect(comp);
  noiseBuf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const nd=noiseBuf.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=rnd()*2-1;
}
const T0=at=>ac.currentTime+Math.max(0,at);
function newBus(){if(!ac)return;const old=bus;try{old.gain.setTargetAtTime(0,ac.currentTime,.04)}catch(e){}setTimeout(()=>{try{old.disconnect()}catch(e){}},600);bus=ac.createGain();bus.connect(master)}
function tone(f,at,dur,type,vol,att,dest){const o=ac.createOscillator(),gn=ac.createGain(),t0=T0(at);o.type=type||'sine';o.frequency.value=f;
  gn.gain.setValueAtTime(.0001,t0);gn.gain.exponentialRampToValueAtTime(vol,t0+(att||.01));gn.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.connect(gn);gn.connect(dest||bus);o.start(t0);o.stop(t0+dur+.05)}
function kick(at,vol){const o=ac.createOscillator(),gn=ac.createGain(),t0=T0(at);o.frequency.setValueAtTime(155,t0);o.frequency.exponentialRampToValueAtTime(44,t0+.13);
  gn.gain.setValueAtTime(vol,t0);gn.gain.exponentialRampToValueAtTime(.0001,t0+.38);o.connect(gn);gn.connect(bus);o.start(t0);o.stop(t0+.4)}
function noise(at,dur,type,f0,f1,vol,Q){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),gn=ac.createGain(),t0=T0(at);s.buffer=noiseBuf;f.type=type;f.Q.value=Q||.8;
  f.frequency.setValueAtTime(f0,t0);if(f1!==f0)f.frequency.exponentialRampToValueAtTime(f1,t0+dur);
  gn.gain.setValueAtTime(.0001,t0);gn.gain.exponentialRampToValueAtTime(vol,t0+Math.min(.02,dur/3));gn.gain.exponentialRampToValueAtTime(.0001,t0+dur);s.connect(f);f.connect(gn);gn.connect(bus);s.start(t0,rnd());s.stop(t0+dur+.05)}
const clap=(at,v)=>{for(let k=0;k<3;k++)noise(at+k*.011,.13,'bandpass',1500,1500,v,1.2)};
const hat=(at,v,open)=>noise(at,open?.16:.045,'highpass',7500,7500,v,.7);
function bass(f,at,dur,vol){const o=ac.createOscillator(),fl=ac.createBiquadFilter(),gn=ac.createGain(),t0=T0(at);o.type='sawtooth';o.frequency.value=f;fl.type='lowpass';fl.frequency.setValueAtTime(900,t0);fl.frequency.exponentialRampToValueAtTime(160,t0+dur);
  gn.gain.setValueAtTime(.0001,t0);gn.gain.exponentialRampToValueAtTime(vol,t0+.01);gn.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.connect(fl);fl.connect(gn);gn.connect(bus);o.start(t0);o.stop(t0+dur+.05)}
/* everything before the drop: pad, bloom chimes, soft heartbeat, riser */
const PRE=[];
PRE.push([.8,a=>[110,164.8,220,261.6].forEach(f=>tone(f,a,10,'sine',.05,2.5))]);
for(let i=0;i<13;i++)PRE.push([1.6+i*.55,a=>tone(PENT[[0,2,4,3,5,4,6,5,7,6,8,7,5][i]],a,1.9,'triangle',.085,.01)]);
for(let k=0;k<5;k++)PRE.push([4+k,a=>kick(a,.3)]);
PRE.push([8,a=>noise(a,1.5,'bandpass',300,6500,.3,.9)]);
[0,.5,1,1.25,1.5,1.625,1.75,1.875].forEach((o,i)=>PRE.push([8+o,a=>noise(a,.05,'highpass',6000,6000,.06+i*.02)]));
PRE.push([tD,a=>{kick(a,1);tone(48,a,1.4,'sine',.5,.01);noise(a,1.8,'highpass',4500,2500,.28,.5);clap(a+.005,.4)}]);
/* the groove after the drop (16 steps per bar) */
const ROOT=[55,55,43.65,49],CHORD=[[220,261.6,329.6],[220,261.6,329.6],[174.6,220,261.6],[196,246.9,293.7]],ARP=[0,2,3,4,5,4,3,2];
function groove(s,at){
  const ps=s%16,bar=Math.floor(s/16)%4;
  if(ps%4===0)kick(at,.9);
  if(ps===4||ps===12)clap(at,.42);
  if(ps%4===2)hat(at,.13,true);else if(ps%2===1)hat(at,.045,false);
  if([0,3,6,8,11,14].includes(ps))bass(ROOT[bar],at,.2,.24);
  if(ps%2===0)tone(PENT[ARP[(ps/2)%8]+(bar===3?1:0)],at,.4,'triangle',.06,.005);
  if(ps===0)CHORD[bar].forEach(f=>tone(f,at,BEAT*4,'sine',.035,.3));
}
function schedule(){
  if(!snd||!ac)return;
  const horizon=t+.4;
  while(tD+stepIdx*STEP<horizon){const tt=tD+stepIdx*STEP;if(tt>=t-.02)groove(stepIdx,tt-t);stepIdx++}
}
function setSnd(on){
  snd=on;const b=$('#in-snd');b.textContent=on?'🔊 Sound on':'🔈 Sound off';b.setAttribute('aria-pressed',on);
  if(on){aInit();if(!ac)return;ac.resume&&ac.resume();
    if(!preDone){preDone=true;PRE.forEach(([tt,fn])=>{if(tt>=t-.03)fn(Math.max(0,tt-t))})}
    stepIdx=Math.max(0,Math.ceil((t-tD)/STEP));master.gain.setTargetAtTime(.6,ac.currentTime,.05);
    clearInterval(schedTimer);schedTimer=setInterval(schedule,80);schedule()}
  else if(master){master.gain.setTargetAtTime(0,ac.currentTime,.05)}
}
const chime=()=>{if(snd&&ac)tone(PENT[Math.floor(rnd()*9)],0,1.5,'triangle',.14,.01)};

/* ---------- story ---------- */
let enterShown=false,ended=false,diving=false,spin=0,lastBeat=-1,beatN=0,flash=0,kickEnv=0,shake=0,ei=0,raf=0,last=performance.now();
const show=(sel,c)=>()=>$(sel).classList.add(c||'show');
const AUTO=30,CHOICE=15;
const EV=[
  {t:2,f:show('#in-hint')},
  {t:5,f:show('#in-l1')},
  {t:7,f:()=>$('#in-hint').classList.remove('show')},
  {t:tD,f:()=>{drop()}},
  {t:tD+.4,f:show('#in-l2')},
  {t:CHOICE,f:()=>{enterShown=true;show('#in-act')()}},
  {t:AUTO,f:()=>enter()}
];
function drop(){
  flash=1;shake=1;
  rings.push({x:cx,y:fy-R*.15,t0:t,k:2.2},{x:cx,y:wy,t0:t+.08,k:1.6});
  burst(cx,fy-R*.2,170,1.3);
}
function burst(x,y,n,power){
  for(let i=0;i<n;i++){const a=-Math.PI/2+(rnd()-.5)*2.6,sp=(120+rnd()*420)*power*(R/200);
    confetti.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,ph:rnd()*6.3,h:PAL[Math.floor(rnd()*PAL.length)],life:0,max:1.8+rnd()*1.8,s:1.6+rnd()*2.2,sp:rnd()<.3})}
}

/* ---------- input ---------- */
const firstTap=()=>{if(!asked){asked=true;setSnd(true)}};
stage.addEventListener('pointermove',e=>{P.x=e.clientX/W;P.y=e.clientY/H;P.px=e.clientX;P.py=e.clientY;if(rnd()<.5&&t>1)confetti.push({x:e.clientX,y:e.clientY,vx:(rnd()-.5)*40,vy:-20-rnd()*40,ph:rnd()*6.3,h:PAL[Math.floor(rnd()*PAL.length)],life:0,max:.7,s:1.4,sp:true})});
stage.addEventListener('pointerleave',()=>{P.px=P.py=-999});
stage.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;P.down=true;P.t0=t;P.px=e.clientX;P.py=e.clientY;firstTap();
  rings.push({x:e.clientX,y:e.clientY,t0:t,k:.8});burst(e.clientX,e.clientY,26,.55);chime();if(snd&&ac&&t>tD)clap(0,.3)});
const up=()=>{if(!P.down)return;P.down=false;if(P.charge>.45){flash=.6;rings.push({x:cx,y:fy-R*.15,t0:t,k:1.8});burst(cx,fy-R*.2,90,1);if(snd&&ac){kick(0,.9);clap(.02,.4);[0,3,5,7].forEach((n,k)=>tone(PENT[n],k*.06,1.4,'triangle',.12,.01))}}};
stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
$('#in-snd').onclick=()=>{asked=true;setSnd(!snd)};
function jumpToChoice(){
  if(diving||t>=CHOICE)return;t=CHOICE;
  while(ei<EV.length&&EV[ei].t<=t){if(EV[ei].t===tD)flash=.4;else EV[ei].f();ei++}
  $('#in-l1').classList.add('show');$('#in-l2').classList.add('show');$('#in-hint').classList.remove('show');
  if(snd&&ac)stepIdx=Math.max(0,Math.ceil((t-tD)/STEP));
}
function restart(){
  if(diving)return;
  t=0;ei=0;spin=0;lastBeat=-1;beatN=0;flash=0;kickEnv=0;shake=0;confetti.length=0;rings.length=0;enterShown=false;
  ['#in-l1','#in-l2','#in-act','#in-hint'].forEach(s=>$(s).classList.remove('show'));$('#in-count').textContent='';
  if(snd&&ac){newBus();preDone=true;PRE.forEach(([tt,fn])=>fn(Math.max(0,tt)));stepIdx=0}else preDone=false;
}
$('#in-skip').onclick=jumpToChoice;
$('#in-enter').onclick=()=>enter();
$('#in-replay').onclick=restart;
addEventListener('keydown',onKey,true);
function onKey(e){
  if(e.key==='Escape'){e.stopPropagation();e.preventDefault();jumpToChoice()}
  else if((e.key==='Enter'||e.key===' ')&&enterShown){e.stopPropagation();e.preventDefault();enter()}
  else if(e.key===' '||e.key.indexOf('Arrow')===0||e.key==='Enter')e.stopPropagation();
}
function enter(){
  if(diving)return;diving=true;root.classList.add('diving');$('#in-count').textContent='';
  if(ac&&master){master.gain.setTargetAtTime(0,ac.currentTime+1.2,.3);tone(PENT[0],0,2,'sine',.15,.01);tone(PENT[5],.05,2,'sine',.1,.01)}
  setTimeout(()=>root.classList.add('leave'),2000);
  setTimeout(()=>{cancelAnimationFrame(raf);ended=true;clearInterval(schedTimer);removeEventListener('keydown',onKey,true);removeEventListener('resize',onResize);try{ac&&ac.close()}catch(e){}root.remove()},2900);
}

/* ---------- drawing ---------- */
const sprites={};
function glow(h){h=Math.round(h/15)*15%360;if(sprites[h])return sprites[h];const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),gr=x.createRadialGradient(32,32,0,32,32,32);
  gr.addColorStop(0,`hsla(${h},100%,90%,1)`);gr.addColorStop(.3,`hsla(${h},100%,64%,.4)`);gr.addColorStop(1,`hsla(${h},100%,55%,0)`);x.fillStyle=gr;x.fillRect(0,0,64,64);return sprites[h]=c}
const fillFor=b=>b===24?'hsl(320,100%,92%)':`hsl(${b*15},95%,${b>=2&&b<=4?72:68}%)`;

function draw(dt){
  const grow=ease(clamp((t-.8)/3.4)),bt=clamp((t-1.6)/7);
  for(let l=0;l<NL;l++)BL[l]=ease(clamp((bt-l*.1)/.55));
  /* beat */
  let bk=-1,post=t>=tD;
  if(post)bk=tD+Math.floor((t-tD)/BEAT)*BEAT;else if(t>=4&&t<8.2)bk=4+Math.floor(t-4);
  if(bk>=0&&bk!==lastBeat){lastBeat=bk;beatN++;if(post){kickEnv=1;confetti.push(...Array.from({length:6},()=>({x:cx+(rnd()-.5)*R*1.4,y:fy-R*.2,vx:(rnd()-.5)*90,vy:-120-rnd()*180,ph:rnd()*6.3,h:PAL[Math.floor(rnd()*PAL.length)],life:0,max:1.4+rnd(),s:1.4+rnd()*1.6,sp:true})));if(beatN%2===0)rings.push({x:cx,y:wy,t0:t,k:.8})}else rings.push({x:cx,y:wy,t0:t,k:.6})}
  const pulse=bk>=0?Math.exp(-(t-bk)*(post?6.5:4.5))*(post?1:.5):0;
  kickEnv*=Math.exp(-dt*6);flash*=Math.exp(-dt*3.2);shake*=Math.exp(-dt*5);
  P.charge=P.down&&t-P.t0>.25?Math.min(1,P.charge+dt*1.2):Math.max(0,P.charge-dt*2);
  const party=ease(clamp((t-tD)/1.2)),pre=clamp((t-8)/1.5)*.35,pk=Math.max(party,pre);
  const en=(.25+.75*Math.max(kickEnv,pulse))*(1+P.charge*.9);
  spin+=dt*(.12+P.charge*1.1+party*.1);
  const rot=spin+(P.x-.5)*.8,elev=.4+(P.y-.5)*.2,cR=Math.cos(rot),sR=Math.sin(rot),cE=Math.cos(elev),sE=Math.sin(elev);
  const sc=(.3+.7*grow)*(1+.04*pulse+.05*P.charge)*(1+.02*kickEnv);
  const cam=1+.05*ease(clamp(t/14))+.035*shake;
  /* background */
  g.setTransform(dpr,0,0,dpr,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;
  const bg=g.createLinearGradient(0,0,0,wy);bg.addColorStop(0,'#01010a');bg.addColorStop(.6,'#040320');bg.addColorStop(1,'#0a0634');g.fillStyle=bg;g.fillRect(0,0,W,H);
  g.save();g.translate(cx,wy*.8);g.scale(cam,cam);g.translate(-cx,-wy*.8);
  if(shake>.05)g.translate((rnd()-.5)*8*shake,(rnd()-.5)*8*shake);
  const sa=clamp(t/1.4);g.fillStyle='#fff';
  for(const s of stars){g.globalAlpha=sa*s.a*(.5+.5*Math.sin(t*1.4+s.p));g.fillRect(s.x*W,s.y*wy*.98,s.r,s.r)}
  /* glow behind the lotus */
  const hg=g.createRadialGradient(cx,fy-R*.2,0,cx,fy-R*.2,R*2.4);hg.addColorStop(0,`rgba(255,70,170,${(.12+.22*bt+.2*kickEnv)*grow})`);hg.addColorStop(1,'rgba(120,40,255,0)');
  g.globalAlpha=1;g.fillStyle=hg;g.fillRect(0,0,W,wy);
  /* water */
  const wg=g.createLinearGradient(0,wy,0,H);wg.addColorStop(0,'#0b0732');wg.addColorStop(1,'#010008');g.fillStyle=wg;g.fillRect(0,wy,W,H-wy);
  g.globalCompositeOperation='lighter';
  g.globalAlpha=.35+.4*bt;g.fillStyle='hsl(320,100%,75%)';g.fillRect(cx-R*1.6,wy-.5,R*3.2,1);
  /* laser beams made of dots */
  if(pk>.02){for(const b of beams){const an=-Math.PI/2+b.b+Math.sin(t*.8+b.p)*.28*(.4+party),x0=cx,y0=fy-R*.25,len=R*(1.8+.8*en)*pk;
      g.fillStyle=`hsl(${b.h},100%,70%)`;for(let d=R*.35;d<len;d+=9){const k=1-d/len;g.globalAlpha=k*.55*pk;g.fillRect(x0+Math.cos(an)*d,y0+Math.sin(an)*d,1.6,1.6)}}}
  /* stage equaliser: columns of dots along the horizon */
  if(pk>.02){const nb=bars.length,bw=(W*.94)/nb,gap=mob?7:8;
    for(let i=0;i<nb;i++){const b=bars[i],x=W*.03+i*bw+bw*.5,edge=Math.abs(b.f-.5)*2,
        v=(.5+.5*Math.sin(t*3.1*b.q+b.p))*(.5+.5*Math.sin(t*1.7+b.p*1.7)),hgt=R*1.0*(.2+.8*edge*edge+.15)*(.2+v*en*1.5)*pk,n=Math.floor(hgt/gap);
      for(let d=0;d<n;d++){const k=d/Math.max(1,n),hue=lerp(320,195,k),y=wy-4-d*gap;g.fillStyle=`hsl(${hue},100%,${62+k*14}%)`;
        g.globalAlpha=(.55+.45*(1-k));g.fillRect(x,y,2.4,2.4);g.globalAlpha=.15*(1-k);g.fillRect(x,wy+4+d*gap*.8,2,2)}}}
  /* water ripples */
  for(let i=rings.length-1;i>=0;i--){const r=rings[i],a=t-r.t0;if(a<0)continue;if(a>3){rings.splice(i,1);continue}
    const rad=a*R*.7*r.k,n=Math.max(26,Math.floor(rad*.5)),al=.6*(1-a/3)*Math.min(1,r.k),onWater=Math.abs(r.y-wy)<4,sy=onWater?.12:.8;
    g.fillStyle=`hsl(${onWater?320:200},100%,75%)`;g.globalAlpha=al;
    for(let k=0;k<n;k++){const an=k/n*6.283+a*.5;g.fillRect(r.x+Math.cos(an)*rad,r.y+Math.sin(an)*rad*sy,1.6,1.6)}}
  /* orbiting halo of dots around the lotus */
  if(party>.02){for(let ring=0;ring<2;ring++){const rx=R*(1.3+ring*.32),ry=rx*(.17+.05*ring),n=ring?110:80,dir=ring?-1:1;
      for(let k=0;k<n;k++){const an=k/n*6.283+t*(.4+ring*.15)*dir,fr=Math.sin(an)>0,x=cx+Math.cos(an)*rx,y=fy-R*.12+Math.sin(an)*ry;
        g.fillStyle=ring?'hsl(190,100%,72%)':'hsl(320,100%,78%)';g.globalAlpha=party*(fr?.85:.35)*(.6+.4*Math.sin(t*3+k));g.fillRect(x,y,fr?2.2:1.4,fr?2.2:1.4)}}}
  /* ---- the lotus ---- */
  const aAll=clamp((t-.6)/1.6),dsz=dpr>1.5?1:1.1;let lb=-1;
  const flip=(sx,sy,sz,al)=>{if(sy<wy+8){g.globalAlpha=al*.2;g.fillRect(sx+Math.sin(sy*.07+t*3)*1.6,wy+(wy-sy)*.92,sz,sz*1.3)}};
  const baseY=fy+(1-grow)*R*.25;
  for(let i=0;i<N;i++){
    const l=lay[i],bl=BL[l],Rl=R*LR[l]*sc,u=U[i],len=lerp(.5,1,bl)*Rl*(1+.014*Math.sin(u*15-t*5.5+l)*(.3+pulse+P.charge)),rho=u*len;
    const th=lerp(1.3,OPEN[l],bl)+.5*u*(1-.4*bl),cr=rho*Math.cos(th),h=rho*Math.sin(th);
    const wd=Rl*.2*Math.sin(Math.PI*Math.pow(u,.78))*lerp(.55,1,bl),lat=V[i]*wd+TW[i]*Rl*.26*u*u*(.25+.75*bl)*(1-.35*bl);
    const X=cr*CA[i]-lat*SA[i],Z=cr*SA[i]+lat*CA[i],X2=X*cR-Z*sR,Z2=X*sR+Z*cR,sx=cx+X2,sy=baseY-h*cE+Z2*sE;
    const tw=.45+.55*(.5+.5*Math.sin(t*(KD[i]===2?4:2.2)+PH[i]*6.283)),sp=Math.pow(Math.max(0,Math.sin(t*1.7+PH[i]*40)),24);
    const al=Math.min(1,aAll*(.3+.5*tw)*(KD[i]===1?.45:KD[i]===2?.6:1)*(1+.5*pulse+.45*kickEnv+.4*P.charge)+sp*.7);
    if(BK[i]!==lb){lb=BK[i];g.fillStyle=fillFor(lb)}
    const sz=SZ[i]*(.8+.5*u)*dsz*(1+sp*1.2);g.globalAlpha=al;g.fillRect(sx,sy,sz,sz);flip(sx,sy,sz,al);
  }
  /* golden heart */
  const cb=BL[3];g.fillStyle='hsl(44,100%,70%)';
  for(const c of CORE){const rr=c.r*R*.19*lerp(.4,1,cb)*sc*(1+.3*pulse),an=c.a+spin*.7,hh=R*.07*(1-c.r*c.r)*cb+R*.015,x0=rr*Math.cos(an),z0=rr*Math.sin(an),X2=x0*cR-z0*sR,Z2=x0*sR+z0*cR,sy=baseY-hh*cE+Z2*sE;
    if(c.w)g.fillStyle='hsl(50,100%,92%)';g.globalAlpha=Math.min(1,aAll*(.7+.3*pulse+.5*kickEnv));g.fillRect(cx+X2,sy,c.s*1.2,c.s*1.2);flip(cx+X2,sy,c.s,.7);if(c.w)g.fillStyle='hsl(44,100%,70%)'}
  const gr=R*(.45+.4*bt+.15*pulse+.3*kickEnv+.25*P.charge);g.globalAlpha=Math.min(1,.26*aAll*(.5+.5*bt));g.drawImage(glow(320),cx-gr,baseY-R*.12-gr,gr*2,gr*2);
  /* confetti, sparkles */
  for(let i=confetti.length-1;i>=0;i--){const c=confetti[i];c.life+=dt;if(c.life>c.max){confetti.splice(i,1);continue}
    c.vy+=(c.sp?30:260)*dt*(R/200);c.vx*=.992;c.x+=c.vx*dt+Math.sin(c.life*5+c.ph)*20*dt;c.y+=c.vy*dt;const k=1-c.life/c.max;
    g.globalAlpha=Math.min(1,k*1.4);
    if(c.sp){const z=c.s*4*(.4+k);g.drawImage(glow(c.h),c.x-z,c.y-z,z*2,z*2)}
    else{g.fillStyle=`hsl(${c.h},100%,70%)`;const w=c.s*(.4+.9*Math.abs(Math.sin(c.life*9+c.ph)));g.fillRect(c.x-w/2,c.y-c.s/2,w,c.s*1.4)}}
  g.restore();
  g.globalAlpha=1;g.globalCompositeOperation='source-over';
  const vg=g.createRadialGradient(cx,H*.55,Math.min(W,H)*.35,cx,H*.55,Math.max(W,H)*.8);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.6)');g.fillStyle=vg;g.fillRect(0,0,W,H);
  $('#in-flash').style.opacity=diving?'':Math.min(.55,flash*.55);
}
function loop(now){
  if(ended)return;
  const dt=Math.min(.05,(now-last)/1000)*SPEED;last=now;t+=dt;
  while(ei<EV.length&&EV[ei].t<=t)EV[ei++].f();
  if(enterShown&&!diving){const s=Math.max(0,Math.ceil(AUTO-t)),el=$('#in-count');if(el._s!==s){el._s=s;el.textContent='Opening the playlist in '+s+'s'}}
  draw(dt);raf=requestAnimationFrame(loop);
}
requestAnimationFrame(n=>{last=n;loop(n)});
})();
}

/* ---------- Start ---------- */
pi=Math.max(0,PL.findIndex(p=>plKey(p)===store.get('pl')));loadOrd();
applyTheme();load(0,false);renderOut();listDevices();syncEQui();frame(0);playIntro(false);
