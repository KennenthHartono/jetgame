// Menu, HUD, dan masukan (mouse, keyboard, sentuh, gamepad).
import {$,G,TECH,want,clamp,store,touch} from './core.js';
import {ENV} from './world.js';
import {gfx,Q_NAMES,resize} from './post.js';
import {sfx,vol,setVol} from './audio.js';
import {JETS,PAINTS,UPG,COST,DIFF,MISSIONS} from './data.js';
import * as g from './game.js';
const {save,P,cur,key,btn,run,foes,on,orb}=g;
const nf=n=>Math.round(n).toLocaleString('id-ID'),stars=n=>'★'.repeat(n)+`<u>${'★'.repeat(3-n)}</u>`;
if(touch)document.body.classList.add('touch');

/* ---------- pesan ---------- */
let mT;on.toast=(a,b='',t=2)=>{const m=$('msg');m.children[0].textContent=a;m.children[1].textContent=b;m.classList.add('on');clearTimeout(mT);mT=setTimeout(()=>m.classList.remove('on'),t*1000)};
let rT;on.radio=t=>{$('radio').lastChild.textContent=t;$('radio').classList.add('on');clearTimeout(rT);rT=setTimeout(()=>$('radio').classList.remove('on'),4600);sfx.tone(980,980,.05,.05);sfx.tone(1300,1300,.05,.05,'square',.07)};
on.tut=(t,i,n)=>{$('tut').hidden=!t;if(t)$('tut').firstChild.textContent=t};$('skip').onclick=e=>{g.skipTut();e.currentTarget.blur()};
let hurtV=0;on.hit=d=>hurtV=Math.min(1,.55+d*.02);
export const getHurt=()=>hurtV;
on.fade=f=>{$('fade').classList.add('on');setTimeout(()=>{f();$('fade').classList.remove('on')},380)};

/* ---------- navigasi ---------- */
let scr='menu',back='menu';
export function show(id){if(id==='back')id=back;if(id==='lab'||id==='set')back=scr==='pause'?'pause':scr==='lab'||scr==='set'?back:'menu';scr=id;for(const s of document.querySelectorAll('.scr'))s.hidden=s.id!=='s-'+id;
 const wide=innerWidth>640;Object.assign(orb,id==='hangar'?{r:wide?25:27,h:5,ox:wide?6.5:0,oy:wide?0:-6,spin:.35}:{r:wide?30:27,h:4.5,ox:wide?-9:0,oy:wide?0:-4,spin:.1});
 if(id==='menu')menu();if(id==='misi')cards();if(id==='hangar')hangar();if(id==='set')settings();if(id==='lab')sync();
 $('play').hidden=G.mode!=='play'||id!==null;document.body.classList.toggle('fly',G.mode==='play'&&id===null);$('msg').classList.remove('on')}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;sfx.init();sfx.click();if(b.dataset.go)show(b.dataset.go)});
const nextM=()=>{let i=save.stars.findIndex(s=>!s);return i<0?MISSIONS.length-1:i};
function menu(){const i=nextM(),n=g.starsN();$('go').textContent=n===0?'Mulai terbang':save.done?'Main lagi: '+MISSIONS[i].nm:`Lanjut misi ${i+1}: ${MISSIONS[i].nm}`;$('load').textContent=n===0?'Terbang rendah di antara pulau karst dan rebut kembali selatnya.':save.done?'Selat sudah aman. Kejar semua bintang atau coba mode tanpa akhir.':MISSIONS[i].brief;$('mStar').textContent='★ '+n+'/18';$('mCr').textContent=nf(save.cr)+' kredit'}
export function ready(){$('go').disabled=false;show('menu');$('fade').classList.remove('on')}
let lastM=-1;
function fly(id){lastM=id;$('fade').classList.add('on');setTimeout(()=>{g.start('play',id);show(null);$('radio').classList.remove('on');$('tut').hidden=run.tut<0;$('fade').classList.remove('on');$('bP').blur();hudKey='';on.toast(id<0?'Tanpa akhir':MISSIONS[id].nm,id<0?'Bertahan selama mungkin':MISSIONS[id].brief,3.4)},360)}
$('go').onclick=()=>fly(nextM());$('bEnd').onclick=()=>fly(-1);
/* kartu misi: pemandangan kecil dari warna suasananya */
const css=(a,k=1)=>{const f=x=>Math.round(255*Math.pow(clamp(x*k/(1+x*k*.35),0,1),1/2.2));return`rgb(${f(a[0])},${f(a[1])},${f(a[2])})`};
function scene(e,i){const E=ENV[e],x=150-E.sun[0]*180,y=118-E.sun[1]*105,k=e==='malam'?2.2:1,h=(a,b,w,o)=>`<path d="M${a} 128c2-${b*.5} ${w*.12}-${b} ${w*.42}-${b}s${w*.5} ${b*.45} ${w*.58} ${b}z" fill="${css(E.CD,o*(e==='siang'?.16:e==='malam'?1.6:.3))}"/>`;
 return`<svg viewBox="0 0 300 150" aria-hidden="true"><defs><linearGradient id="g${i}" x2="0" y2="1"><stop stop-color="${css(E.Z,k)}"/><stop offset=".55" stop-color="${css(E.M[0],k)}"/><stop offset=".85" stop-color="${css(E.H[0],k)}"/></linearGradient></defs><rect width="300" height="150" fill="url(#g${i})"/>${e==='badai'?'<path d="M196 0l-14 38 12-3-18 44 8-34-11 3 9-48z" fill="#eef2ff"/>':`<circle cx="${x}" cy="${y}" r="${e==='malam'?11:15}" fill="${css(E.disc.slice(0,3))}"/>`}${e==='bara'?`<path d="M10 128l66-88 12 4 14-3 74 87z" fill="${css(E.CD,1.2)}"/><path d="M84 44l6 26-9 20 12 36" stroke="#ff7a2a" stroke-width="3" fill="none"/>`:''}${h(-20,66,110,1.5)}${h(200,80,130,1.3)}${h(104,38,42,1.1)}${h(170,30,34,.9)}<rect y="127" width="300" height="23" fill="${css(E.dp,2)}"/><path d="M${x-26} 131h52M${x-15} 137h34M${x-22} 143h30" stroke="${css(E.H[0],k)}" stroke-width="2.4" opacity=".75"/></svg>`}
function cards(){$('cards').innerHTML=MISSIONS.map((m,i)=>{const o=g.unlocked(i);return`<button class="card" data-m="${i}" ${o?'':'disabled'}>${scene(m.env,i)}<div><b>${i+1}. ${m.nm}</b><p>${o?m.brief:'Selesaikan misi '+i+' untuk membuka.'}</p>${o?`<span class="st">${stars(save.stars[i])}</span> <small>${save.best[i]?'Terbaik '+nf(save.best[i])+' · ':''}bintang skor ${nf(m.goal)}</small>`:''}</div></button>`}).join('');for(const b of $('cards').children)b.onclick=()=>fly(+b.dataset.m)}
/* hangar */
function hangar(){$('hCr').textContent=nf(save.cr);const dot=n=>[1,2,3,4,5].map(i=>`<s class="${i<=n?'o':''}"></s>`).join('');
 $('jets').innerHTML=JETS.map((j,i)=>`<button class="jet" aria-pressed="${save.jet===i}" data-j="${i}"><b>${j.nm}</b><em>${save.jet===i?'Dipakai':save.own.includes(i)?'Pakai':nf(j.cost)+' kredit'}</em><p>${j.ds}</p><div><span>Cepat ${dot(j.st[0])}</span><span>Kuat ${dot(j.st[1])}</span><span>Senjata ${dot(j.st[2])}</span></div></button>`).join('');
 for(const b of $('jets').children){const i=+b.dataset.j;b.onclick=()=>{if(g.buyJet(i))sfx.buy();else on.toast('Kredit kurang','Mainkan misi untuk menambah',1.6);hangar()};b.onpointerenter=()=>g.setJet(i);b.onpointerleave=()=>g.setJet()}
 $('paints').innerHTML=PAINTS.map((p,i)=>`<button aria-pressed="${save.paint===i}" aria-label="${p[0]}" title="${p[0]}" style="background-image:linear-gradient(135deg,${p[1]} 58%,${p[2]} 58%)"></button>`).join('');[...$('paints').children].forEach((b,i)=>b.onclick=()=>{save.paint=i;g.persist();g.setJet();hangar()});
 $('ups').innerHTML=Object.entries(UPG).map(([k,x])=>{const l=save.up[k],m=l>=4;return`<div class="up"><div><b>${x.nm}</b><small>${x.f(x.v[l])}${m?'':' → '+x.f(x.v[l+1])} · ${x.ds}</small><span>${[1,2,3,4].map(i=>`<i class="${i<=l?'o':''}"></i>`).join('')}</span></div><button data-u="${k}" aria-label="Upgrade ${x.nm}" ${m||save.cr<COST[l]?'disabled':''}>${m?'Penuh':nf(COST[l])}</button></div>`}).join('');for(const b of $('ups').querySelectorAll('button'))b.onclick=()=>{if(g.buyUp(b.dataset.u))sfx.buy();hangar()}}
/* teknik */
$('list').innerHTML=TECH.map((t,i)=>`<button class="t" role="switch" id="t${i}"><kbd>${'1234567890-='[i]}</kbd><span>${t[0]}<small>${t[1]}</small></span><i></i></button>`).join('');
function sync(){want.forEach((w,i)=>$('t'+i).setAttribute('aria-checked',!!w))}
const toggle=(i,s)=>{want[i]=want[i]?0:1;sync();if(s)on.toast(TECH[i][0],want[i]?TECH[i][1]:'dimatikan',1.5)};
TECH.forEach((_,i)=>$('t'+i).onclick=()=>toggle(i));$('all1').onclick=()=>{want.fill(1);sync()};$('all0').onclick=()=>{want.fill(0);sync()};
$('demo').onclick=()=>{if(G.paused)g.quit();G.paused=false;show(null);g.start('demo')};on.demoEnd=()=>show('menu');
/* pengaturan */
function seg(id,names,get,set){$(id).innerHTML=names.map((n,i)=>`<button aria-pressed="${get()===i}">${n}</button>`).join('');[...$(id).children].forEach((b,i)=>b.onclick=()=>{set(i);seg(id,names,get,set)})}
let inv=store.get('inv',false),fps=store.get('fps',false);save.shake??=true;
function settings(){$('vm').value=vol.mus;$('vs').value=vol.sfx;seg('diff',DIFF.map(d=>d.nm),()=>save.diff,i=>{save.diff=i;g.persist()});seg('qual',Q_NAMES,()=>gfx.q,i=>{gfx.q=i;gfx.scale=1;store.set('q',i);resize();hudSize()});sws();$('reset').textContent='Hapus progres'}
function sws(){for(const[i,v]of[['shk',save.shake],['inv',inv],['fps',fps]])$(i).setAttribute('aria-checked',v);$('fpsv').hidden=!fps}sws();
$('vm').oninput=e=>{sfx.init();setVol('mus',+e.target.value)};$('vs').oninput=e=>{sfx.init();setVol('sfx',+e.target.value)};$('vs').onchange=()=>sfx.ok();
$('shk').onclick=()=>{save.shake=!save.shake;g.persist();sws()};$('inv').onclick=()=>{inv=!inv;store.set('inv',inv);sws()};$('fps').onclick=()=>{fps=!fps;store.set('fps',fps);sws()};
$('full').onclick=()=>{const d=document;(d.fullscreenElement?d.exitFullscreen():d.documentElement.requestFullscreen?.())?.catch?.(()=>{$('full').textContent='Layar penuh tidak didukung di sini'})};
$('reset').onclick=e=>{const b=e.currentTarget;if(b.dataset.s){delete b.dataset.s;Object.assign(save,{cr:0,up:{gun:0,msl:0,arm:0,bst:0,rep:0},own:[0],jet:0,paint:0,stars:[0,0,0,0,0,0],best:[0,0,0,0,0,0],bestE:0,waveE:0,tut:false,done:false});g.persist();g.setJet();b.textContent='Progres sudah dihapus'}else{b.dataset.s=1;b.textContent='Yakin? Tekan sekali lagi'}};
$('keys').innerHTML=(touch?[['Geser jari','arahkan, tembakan otomatis'],['Rudal','menembak sasaran terkunci'],['Guling','kebal sesaat'],['Fokus','waktu melambat']]:[['Mouse / WASD','arahkan'],['Klik kiri / Spasi','tembak'],['Klik kanan / F','rudal'],['Shift','boost'],['Q / E','berguling, kebal sesaat'],['R','fokus, waktu melambat'],['1 sampai =','ganti teknik grafis'],['P / Esc','jeda'],['H','sembunyikan HUD'],['Gamepad','stik kiri, RT, X, LT, LB/RB, Y']]).map(k=>`<b>${k[0]}</b><span>${k[1]}</span>`).join('');
/* jeda & hasil */
export function pause(v){if(G.mode!=='play'||g.isDead()||g.isWin()||G.paused===v)return;G.paused=v;btn.fire=btn.boost=false;for(const k in key)key[k]=false;show(v?'pause':null);if(v)sfx.engine(0,0,0)}
$('bP').onclick=()=>pause(true);$('res').onclick=()=>pause(false);$('again').onclick=()=>fly(lastM);$('out').onclick=()=>{g.quit();G.paused=false;show('menu')};
on.result=r=>{const e=r.m<0;show('result');$('radio').classList.remove('on');$('rT').textContent=e?(r.rec?'Rekor baru':'Akhir perjalanan'):r.ok?(r.m===5?'Selat merdeka':'Misi selesai'):'Misi gagal';
 $('rP').textContent=e?`Bertahan sampai gelombang ${r.wave}. Terbaikmu ${nf(save.bestE)}.`:r.ok?(r.m===5?'Benteng Bara jatuh ke kawah. Terima kasih sudah terbang.':MISSIONS[r.m].nm+' aman.'):r.cargo&&r.cargo.hp<=0?'Kargonya jatuh. Tembak dulu musuh yang mengincarnya.':'Upgrade jet di hangar, atau pilih kesulitan Santai di pengaturan.';
 $('rS').hidden=e||!r.ok;$('rS').innerHTML=stars(r.st);const T=r.time|0,rows=[['Skor',nf(r.score)],['Kredit','+'+nf(r.cr)],['Dijatuhkan',r.kills],['Akurasi',r.shots?Math.round(Math.min(1,r.hits/r.shots)*100)+'%':'–'],['Beruntun terbaik','×'+r.maxCombo],['Waktu',(T/60|0)+':'+String(T%60).padStart(2,'0')]];if(r.gatesN)rows.push(['Gerbang',r.gates+'/'+r.gatesN]);if(!e&&r.ok&&r.st<3)rows.push(['Bintang berikutnya',r.deaths?'tanpa jatuh':nf(MISSIONS[r.m].goal)]);
 $('rD').innerHTML=rows.map(x=>`<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('');const n=!e&&r.ok&&r.m<5;$('rN').textContent=n?`Lanjut: ${MISSIONS[r.m+1].nm}`:e||!r.ok?'Coba lagi':'Coba mode tanpa akhir';$('rN').onclick=()=>fly(n?r.m+1:e||!r.ok?r.m:-1);$('rA').hidden=!n&&(e||!r.ok);$('rA').onclick=()=>fly(r.m)};

/* ---------- masukan ---------- */
const DK=['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Digit8','Digit9','Digit0','Minus','Equal'];let hide=false;
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.target.tagName==='INPUT')return;const fly=G.mode==='play'&&!G.paused;if(!fly&&e.target.closest?.('button')&&/^(Space|Enter)$/.test(e.code))return;
 if(fly)key[e.code]=true;if(fly&&/^(Space|Arrow|Tab)/.test(e.code))e.preventDefault();if(e.repeat)return;const i=DK.indexOf(e.code);if(i>=0)toggle(i,scr===null);
 if(e.code==='KeyP'||e.code==='Escape'){if(G.mode==='demo'){g.stopDemo();show('menu')}else if(fly)pause(true);else if(scr==='pause')pause(false);else if(scr==='lab'||scr==='set')show('back');else if(scr==='misi'||scr==='hangar')show('menu')}
 if(e.code==='KeyH'&&scr===null){hide=!hide;$('play').style.visibility=hide?'hidden':''}
 if(fly){if(e.code==='KeyF')g.fireMissile();if(e.code==='KeyQ')g.roll(-1);if(e.code==='KeyE')g.roll(1);if(e.code==='KeyR')g.focus()}});
addEventListener('keyup',e=>key[e.code]=false);
let tp=null;const flying=()=>G.mode==='play'&&!G.paused&&!g.isWin();
$('gl').addEventListener('pointerdown',e=>{if(!flying())return;if(e.pointerType==='touch'){tp={id:e.pointerId,x:e.clientX,y:e.clientY};return}if(e.button===2)g.fireMissile();else btn.fire=true});
addEventListener('pointermove',e=>{if(!flying())return;if(e.pointerType==='touch'){if(tp&&tp.id===e.pointerId){cur.x=clamp(cur.x+(e.clientX-tp.x)/Math.min(innerWidth,520)*2.6,-.95,.95);cur.y=clamp(cur.y-(inv?-1:1)*(e.clientY-tp.y)/Math.min(innerHeight,620)*2.6,-.9,.9);tp.x=e.clientX;tp.y=e.clientY}}else{cur.x=clamp(e.clientX/innerWidth*2-1,-1,1);cur.y=clamp(1-e.clientY/innerHeight*2,-1,1)}});
addEventListener('pointerup',e=>{if(tp?.id===e.pointerId)tp=null;else if(e.pointerType!=='touch')btn.fire=false});addEventListener('pointercancel',()=>tp=null);addEventListener('contextmenu',e=>e.preventDefault());
$('tM').onpointerdown=()=>g.fireMissile();$('tR').onpointerdown=()=>g.roll(cur.x<P.u/78?-1:1);$('tF').onpointerdown=()=>g.focus();$('tB').onpointerdown=()=>btn.boost=true;for(const x of['onpointerup','onpointercancel','onpointerleave'])$('tB')[x]=()=>btn.boost=false;
addEventListener('blur',()=>{for(const k in key)key[k]=false;pause(true)});document.addEventListener('visibilitychange',()=>{sfx.suspend(document.hidden);if(document.hidden)pause(true)});
const pb={};let padF=false;
export function gamepad(){const p=[...(navigator.getGamepads?.()||[])].find(Boolean);if(!p){cur.sx=cur.sy=0;return}const dz=v=>Math.abs(v)<.16?0:v,hit=i=>{const d=!!p.buttons[i]?.pressed,r=d&&!pb[i];pb[i]=d;return r},dn=i=>(p.buttons[i]?.value||0)>.3;cur.sx=dz(p.axes[0])*1.5;cur.sy=-dz(p.axes[1])*1.5*(inv?-1:1);
 const st=hit(9),a=hit(0),x=hit(2),y=hit(3),l=hit(4),r=hit(5),up=hit(12),dw=hit(13),bb=hit(1);
 if(flying()&&!G.paused){const f=dn(7)||p.buttons[0]?.pressed;if(f!==padF){btn.fire=padF=f}btn.boost=dn(6);if(x)g.fireMissile();if(y)g.focus();if(l)g.roll(-1);if(r)g.roll(1);if(st)pause(true)}
 else{cur.sx=cur.sy=0;const s=document.querySelector('.scr:not([hidden])');if(!s)return;const B=[...s.querySelectorAll('button:not(:disabled)')].filter(b=>b.offsetParent),i=B.indexOf(document.activeElement);if(dw||up)B[(i+(dw?1:-1)+B.length)%B.length]?.focus();if(a)(i>=0?B[i]:s.querySelector('.pri'))?.click();if(st&&scr==='pause')pause(false);if(bb)s.querySelector('header button')?.click()}}

/* ---------- HUD ---------- */
const cv=$('hud'),x=cv.getContext('2d');let W=1,H=1;export function hudSize(){W=innerWidth;H=innerHeight;const d=Math.min(devicePixelRatio||1,2);cv.width=W*d;cv.height=H*d;x.setTransform(d,0,0,d,0,0)}
const JI='<svg viewBox="0 0 32 32" class="C"><path d="M16 3l2.500 10L29 21v2l-10-2-.8 5 3 2v1H10.800v-1l3-2-.8-5L3 23v-2l10.500-8z"/></svg>';
const sc=(id,v)=>{(typeof id==='string'?$(id):id).querySelector('i').style.transform=`scaleX(${clamp(v,0,1).toFixed(3)})`};let hudKey='',scv=0;
import {cam,V3} from './core.js';const pv=new V3();
export function hud(dt){hurtV=Math.max(0,hurtV-dt*2.4);$('hurt').style.opacity=Math.max(hurtV,G.mode==='play'&&!g.isDead()&&P.hp<P.max*.3?.22+.12*Math.sin(G.now*6):0);if(fps)$('fpsv').textContent=gfx.fps+' FPS · resolusi '+Math.round(gfx.scale*100)+'%';
 x.clearRect(0,0,W,H);if(G.mode!=='play'||g.isWin())return;scv+=(run.score-scv)*Math.min(1,dt*10);$('score').textContent=nf(Math.abs(run.score-scv)<2?run.score:scv);
 sc('hp',P.hp/P.max);$('hp').classList.toggle('low',P.hp<P.max*.35);sc('bo',P.bo);sc('fo',P.fo);$('fo').classList.toggle('rdy',P.fo>=.35);$('tF').classList.toggle('rdy',P.fo>=.35);
 const k=[run.wave,run.waves,run.combo,P.mis|0,P.mmax,run.lives,!!run.boss,run.gates,run.gatesN,run.tut,P.fo>=.35].join();if(k!==hudKey){hudKey=k;$('obj').textContent=run.tut>=0?'Latihan '+(run.tut+1)+' dari 5':(run.waves?`Gelombang ${run.wave} dari ${run.waves}`:'Gelombang '+run.wave)+(run.gatesN?` · gerbang ${run.gates}/${run.gatesN}`:'');$('combo').textContent=run.combo>1?'×'+Math.min(run.combo,8)+(run.combo>8?' (maks.)':''):'';
  $('mis').innerHTML='<i class="on"></i>'.repeat(P.mis|0)+'<i></i>'.repeat(Math.max(0,P.mmax-(P.mis|0)));$('lives').innerHTML=JI.replace('C','').repeat(Math.max(0,run.lives))+JI.replace('C','x').repeat(3-Math.max(0,run.lives));$('fl').textContent=P.fo>=.35?(touch?'Fokus siap':'Fokus siap, tekan R'):'Fokus'}
 const B=run.boss;$('boss').hidden=!B;if(B){$('boss').firstChild.textContent=B.t==='fort'?'Benteng Bara':'Pengebom induk';sc($('boss'),g.bossHp())}$('cargo').hidden=!run.cargo;if(run.cargo)sc($('cargo'),run.cargo.hp/run.cargo.max);
 if(hide||g.isDead())return;const X=a=>(a*.5+.5)*W,Y=a=>(.5-a*.5)*H;x.lineWidth=2;x.textAlign='center';x.shadowColor='rgba(6,20,24,.85)';x.shadowBlur=4;
 for(const f of foes){if(f.sd===undefined||Math.abs(f.sx)>1.15||f.s<P.s+40)continue;const L=f.lock>=1,sh=f.parts&&f.parts.some(p=>p.hp>0);if(sh)continue;pv.copy(f.m.position).project(cam);const a=X(pv.x),b=Y(pv.y),r=clamp(f.d.r/f.sd*H*1.05,12,92),k=r*.38;x.strokeStyle=L?'#ff5b3a':'#fff8f0';x.globalAlpha=L?1:.62;x.beginPath();for(const[p,q]of[[-1,-1],[1,-1],[1,1],[-1,1]]){x.moveTo(a+p*r,b+q*(r-k));x.lineTo(a+p*r,b+q*r);x.lineTo(a+p*(r-k),b+q*r)}x.stroke();
  if(f.hp<f.max&&f.d.pts<4000){x.fillStyle='rgba(6,20,24,.7)';x.fillRect(a-r,b-r-9,r*2,4);x.fillStyle='#fff8f0';x.fillRect(a-r,b-r-9,r*2*clamp(f.hp/f.max,0,1),4)}
  if(!f.par&&f.sd<560&&(L||f.sd<330)){x.font='500 14px "Saira Semi Condensed",sans-serif';x.fillStyle='#fff8f0';x.fillText(Math.round(f.s-P.s)+' m',a,b+r+16)}}
 x.globalAlpha=1;
 /* peringatan rudal */
 for(const m of g.missiles)if(!m.own){pv.copy(m.m.position).project(cam);const a=X(clamp(pv.x,-.92,.92)),b=Y(clamp(pv.y,-.9,.85)),r=15+5*Math.sin(G.now*18);x.strokeStyle='#ff5b3a';x.lineWidth=3;x.beginPath();x.moveTo(a,b-r);x.lineTo(a+r*.95,b+r*.7);x.lineTo(a-r*.95,b+r*.7);x.closePath();x.stroke()}
 if(run.warn<650){x.font='700 22px "Saira Semi Condensed",sans-serif';x.fillStyle='#ff5b3a';if(Math.sin(G.now*14)>-.3)x.fillText('Rudal '+Math.max(0,Math.round(run.warn))+' m',W/2,H*.68)}
 for(const p of g.pops){pv.copy(p.p).project(cam);if(pv.z>1)continue;x.globalAlpha=clamp(2.2-p.t*2,0,1);x.font=`700 ${p.c?24:18}px "Saira Semi Condensed",sans-serif`;x.fillStyle=p.c?'#ffc861':'#fff8f0';x.fillText(p.tx,X(pv.x),Y(pv.y)-p.t*46-14)}x.globalAlpha=1;
 /* bidikan */
 const a=X(cur.x),b=Y(cur.y),hm=foes.some(f=>G.now-f.hm<.07);x.lineWidth=2;x.strokeStyle='#fff8f0';x.beginPath();x.arc(a,b,17,0,7);for(let i=0;i<4;i++){const t=i*Math.PI/2;x.moveTo(a+Math.cos(t)*12,b+Math.sin(t)*12);x.lineTo(a+Math.cos(t)*25,b+Math.sin(t)*25)}x.stroke();if(hm){x.strokeStyle='#ff5b3a';x.lineWidth=3;x.beginPath();for(let i=0;i<4;i++){const t=i*Math.PI/2+.785;x.moveTo(a+Math.cos(t)*8,b+Math.sin(t)*8);x.lineTo(a+Math.cos(t)*16,b+Math.sin(t)*16)}x.stroke()}x.fillStyle='#ff5b3a';x.beginPath();x.arc(a,b,2.6,0,7);x.fill();x.shadowBlur=0}
