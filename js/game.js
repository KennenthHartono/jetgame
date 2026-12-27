// Logika permainan. Posisi memakai koordinat jalur: s = jarak tempuh, u = geser samping, y = tinggi.
import {THREE,V3,scene,cam,U,T,want,TECH,G,clamp,lerp,ss,rnd,store,calm,touch} from './core.js';
import {PX,PD,height,terrain,strips,setEnv,weather,birds,env,flags,openArena} from './world.js';
import * as C from './craft.js';
import {puff,explode,splash,updFx,Ribbon} from './fx.js';
import {cutCam} from './post.js';
import {sfx,mus} from './audio.js';
import {JETS,PAINTS,UPG,COST,DIFF,MISSIONS,endless,TUT,drones,foes as mkFoes} from './data.js';

const va=new V3(),vb=new V3(),vc=new V3(),tmpM=new THREE.Matrix4(),tmpQ=new THREE.Quaternion();
/* ---------- simpanan ---------- */
export const save=Object.assign({cr:0,up:{gun:0,msl:0,arm:0,bst:0,rep:0},own:[0],jet:0,paint:0,stars:[0,0,0,0,0,0],best:[0,0,0,0,0,0],bestE:0,waveE:0,tut:false,diff:1,done:false},store.get('save',{}));
export const persist=()=>store.set('save',save);
/* ---------- pemain ---------- */
export const P={u:0,y:42,s:1200,vu:0,vy:0,roll:0,pitch:0,yaw:0,hp:100,max:100,mis:4,mmax:4,mt:0,bo:1,boost:0,rt:0,rd:1,rc:0,inv:0,gun:0,spd:170,fo:0,foc:0,hurtT:9,spread:0};
export const cur={x:0,y:.05,sx:0,sy:0},key={},btn={fire:false,boost:false};
export const run={score:0,wave:0,waves:0,kills:0,shots:0,hits:0,combo:0,comboT:0,lives:3,deaths:0,time:0,gates:0,gatesN:0,mission:-1,cargo:null,boss:null,tut:-1,moved:0,boosted:0,fired:0,rolls:0,maxCombo:0};
export const on={radio(){},toast(){},result(){},hud(){},hit(){},demoEnd(){},tut(){}};   // diisi oleh ui.js
export const jet=new THREE.Group();jet.rotation.order='YXZ';scene.add(jet);
const tint={value:new V3(1,1,1)},acc={value:new V3()},jm=C.craftMat(1,{tint,acc});let jb=null,jf=[],J=JETS[0];
export function setJet(k=save.jet,p=save.paint){J=JETS[k];if(jb)jet.remove(jb);jf.forEach(f=>jet.remove(f));jb=new THREE.Mesh(C.playerGeo(k),jm.m);jb.castShadow=jb.receiveShadow=true;jet.add(jb);jf=J.fl.map(f=>C.flame(jet,...f,4));const c=new THREE.Color(PAINTS[p][1]);tint.value.set(c.r,c.g,c.b);c.set(PAINTS[p][2]);acc.value.set(c.r,c.g,c.b)}
const stat=k=>UPG[k].v[save.up[k]];
const ribs=[new Ribbon,new Ribbon];

/* ---------- musuh ---------- */
export const TYPES={
 foe:{g:C.foeGeo,hp:10,r:9,pts:150,z:1.5,sc:1.35,fl:[[0,0,8,.55,4]]},head:{g:C.foeGeo,hp:7,r:9,pts:200,z:1.5,sc:1.35,fl:[[0,0,8,.55,3]]},ace:{g:C.waletAce,hp:46,r:9.5,pts:800,z:2,sc:1.4,fl:[[0,0,8.05,.6,5]]},
 drone:{g:C.droneGeo,hp:3,r:6.5,pts:60,z:1.1,sc:1.6,fl:[[0,.05,2.9,.22,2]]},boat:{g:C.boatGeo,hp:15,r:12,pts:250,z:2,fl:[]},sam:{g:C.samGeo,hp:13,r:10,pts:300,z:2,fl:[]},heli:{g:C.heliGeo,hp:13,r:8.5,pts:220,z:1.5,sc:1.45,fl:[],rotor:1},
 boss:{g:C.bossGeo,hp:360,r:24,pts:4000,z:3.4,fl:[4.5,8.5,-4.5,-8.5].map(x=>[x,-.3,11.4,.9,6])},
 fort:{g:C.fortGeo,hp:260,r:26,pts:9000,z:3.6,fl:[-24,-12,0,12,24].map(x=>[x,-1,37,1.9,11])},turret:{g:C.turretGeo,hp:34,r:8,pts:500,z:1.7,sc:1.35,fl:[]}};
export const foes=[],foeShots=[],missiles=[],pickups=[],pops=[];
const shots=[],wrecks=[],pool={};let queue=[],waveT=0,gap=0,dead=0,ts=1,winT=0,demoI=-1,demoT=0,cargoM=null,L=0;
const toW=(o,v)=>v.set(PX(o.s)+o.u,o.y,-o.s);
const auto=()=>G.mode!=='play'||winT>0;
export function spawnT(t,o){return spawn(t,o)}
function spawn(t,o={}){const d=TYPES[t],k=t==='head'?'foe':t;let m=(pool[k]??=[]).pop();
 if(!m){const c=C.craftMat(t==='ace'?1:0,t==='ace'?{tint:{value:new V3(.16,.15,.19)},acc:{value:new V3(1,.25,.05)}}:{});const me=new THREE.Mesh(d.g,c.m);me.castShadow=true;m=new THREE.Group();m.add(me);m.hit=c.h;d.fl.forEach(f=>C.flame(m,...f));if(d.rotor){const r=new THREE.Mesh(C.rotorGeo,c.m);r.position.y=2.2;m.add(r);m.rot=r}m.rotation.order='YXZ';m.pk=k}
 const b={foe:{s:P.s-25,u:((o.slot||0)%2?1:-1)*rnd(22,40),y:P.y+rnd(8,22)},ace:{s:P.s-30,u:((o.slot||0)%2?1:-1)*30,y:P.y+18},heli:{s:P.s+900,u:((o.slot||0)%2?1:-1)*120,y:26},drone:{s:P.s+1100},boat:{s:P.s+1500,y:3},sam:{s:P.s+1500,y:0},boss:{s:P.s-40,u:0,y:120},fort:{s:P.s+1500,u:0,y:130},head:{s:P.s+1700,u:0,y:50}}[t]||{};
 m.scale.setScalar(d.sc||1);m.visible=true;scene.add(m);const hp=d.hp*(1+L*.07);const f={t,d,m,hp,max:hp,age:0,cd:rnd(1.2,2.8),lock:0,roll:0,ph:rnd(6.28),b:0,slot:0,u:0,y:50,s:P.s+900,vu:0,vy:0,...b,...o};foes.push(f);
 if(t==='fort'){f.parts=[[-27,5.4,4],[27,5.4,4],[-13,6.6,-14],[13,6.6,-14],[-36,6,16],[36,6,16]].map(([x,y,z],i)=>spawn('turret',{par:f,ox:x,oy:y,oz:z,cd:2+i*.5}));f.max0=f.hp+f.parts.reduce((a,p)=>a+p.hp,0)}
 if(t==='boss'||t==='fort')run.boss=f;return f}
function drop(f){const i=foes.indexOf(f);if(i<0)return;scene.remove(f.m);pool[f.m.pk].push(f.m);foes.splice(i,1);if(run.boss===f)run.boss=null}
export const bossHp=()=>{const f=run.boss;return !f?0:f.parts?(f.hp+f.parts.reduce((a,p)=>a+Math.max(0,p.hp),0))/f.max0:f.hp/f.max};
const D=()=>DIFF[save.diff];
const pop=(p,t,c)=>{pops.push({p:p.clone(),t:0,tx:t,c});if(pops.length>14)pops.shift()};
export function kill(f){toW(f,va);if(f.par){va.copy(f.m.position)}const at=va.clone(),air=!['boat','sam','turret'].includes(f.t);run.combo++;run.maxCombo=Math.max(run.maxCombo,run.combo);run.comboT=4;const x=Math.min(run.combo,8),pts=f.d.pts*x;run.score+=pts;run.kills++;P.fo=Math.min(1,P.fo+.07);pop(at,'+'+pts.toLocaleString('id-ID'),x>3);
 if(f.t==='boss'||f.t==='fort'){for(let k=0;k<9;k++)later(k*.16,()=>explode(vb.set(at.x+rnd(-32,32),at.y+rnd(-12,12),cam.position.z-rnd(150,240)).clone(),rnd(1.6,2.8)));ts=.25;P.hp=Math.min(P.max,P.hp+60);foes.filter(q=>q!==f).slice().forEach(q=>{explode(q.m.position.clone(),1);drop(q)});foeShots.length=0;queue=[]}
 explode(at,f.d.z,air?-130:0);
 if(air&&f.d.pts<900&&f.t!=='drone'&&Math.random()<.65){wrecks.push({m:f.m,u:f.u,y:f.y,s:f.s,vu:f.vu*.6+rnd(-14,14),vy:rnd(4,16),vs:P.spd-rnd(20,60),w:rnd(3,7)*(Math.random()<.5?-1:1),a:0});const i=foes.indexOf(f);foes.splice(i,1)}else{if(f.t==='sam'||f.t==='boat')splash(at.x,at.z,2);drop(f)}
 if(run.kills%6===0&&!auto()&&!f.par){const k=P.hp<P.max*.55?'arm':['arm','msl','gun'][run.kills/6%3|0];gate(k,clamp(f.u,-50,50),clamp(f.y,20,75),Math.max(f.s,P.s+420))}}
const PK={arm:[.5,3.4,2.2],msl:[4,1.6,.3],gun:[.5,1.9,4.5],gate:[4.4,2.6,.5]},pg={},ringG=new THREE.TorusGeometry(7,.5,10,44),gateG=new THREE.TorusGeometry(11,.75,10,56);
function gate(k,u,y,s){const m=new THREE.Mesh(k==='gate'?gateG:ringG,pg[k]??=new THREE.ShaderMaterial({uniforms:{c:{value:new V3(...PK[k])}},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 c;varying vec3 p;void main(){float a=atan(p.y,p.x);gl_FragColor=vec4(c*(.45+.75*step(.35,fract(a*1.9099))),0.);}'}));scene.add(m);pickups.push({k,m,u,y,s})}
/* tunda memakai jam permainan, jadi ikut berhenti saat jeda */
const laters=[];const later=(t,f)=>laters.push({t:G.now+t,f});

/* ---------- alur ---------- */
export function clear(){flags.pil=true;for(const f of foes.slice())drop(f);shots.length=foeShots.length=pops.length=laters.length=0;for(const a of[missiles,pickups])a.forEach(x=>scene.remove(x.m)),a.length=0;wrecks.forEach(w=>{scene.remove(w.m);pool[w.m.pk].push(w.m)});wrecks.length=0;queue=[];run.boss=null;if(cargoM)cargoM.visible=false;run.cargo=null}
export function start(mode,id=-1){clear();G.mode=mode;G.paused=false;setJet();
 Object.assign(run,{score:0,wave:0,waves:id>=0?MISSIONS[id].waves.length:0,kills:0,shots:0,hits:0,combo:0,comboT:0,lives:3,deaths:0,time:0,gates:0,gatesN:0,mission:id,tut:-1,moved:0,boosted:0,fired:0,rolls:0,maxCombo:0});
 L=id>=0?id:0;P.max=Math.round(stat('arm')*J.hp);P.mmax=stat('msl')+J.msl;Object.assign(P,{hp:P.max,mis:P.mmax,bo:1,inv:3,rt:0,fo:.3,foc:0,spread:0,hurtT:9});dead=winT=0;ts=1;gap=2.4;jet.visible=true;cur.x=0;cur.y=.05;btn.fire=btn.boost=false;
 const e=id>=0?MISSIONS[id].env:mode==='play'?'senja':env.cur;if(e!==env.cur||!env.def){setEnv(e)}mus.root={senja:45,fajar:47,siang:50,badai:43,malam:42,bara:40}[e];
 if(mode==='play'){camK=0;orb.a=id>=0?rnd(-2.4,-1.6):1.9;if(id>=0&&MISSIONS[id].tut&&!save.tut){run.tut=0;enterTut()}
  if(id>=0&&MISSIONS[id].escort){if(!cargoM){const c=C.craftMat(0);cargoM=new THREE.Mesh(C.cargoGeo,c.m);cargoM.hit=c.h;cargoM.castShadow=true;scene.add(cargoM)}cargoM.visible=true;cargoM.scale.setScalar(1.25);run.cargo={u:20,y:62,s:P.s+90,hp:460,max:460,vu:0,vy:0}}}
 if(mode==='demo'){want.fill(0);demoI=-1;demoT=2.6;on.toast('Tanpa teknik','begini hasil “bikin yang realistis”',2.6);camK=1}cutCam()}
function enterTut(){const t=TUT(touch)[run.tut];if(!t){run.tut=-1;save.tut=true;persist();on.tut(null);gap=1.6;return}on.tut(t.tx,run.tut+1,5);if(t.sp)queue=t.sp();waveT=0}
export function skipTut(){if(run.tut>=0){run.tut=99;enterTut()}}
function nextWave(){const M=run.mission>=0?MISSIONS[run.mission]:null;if(M&&run.wave>=run.waves){win();return}
 const w=M?M.waves[run.wave]:endless(run.wave+1);run.wave++;if(!M){L=Math.min(20,run.wave*.5);if(run.wave>1&&run.wave%4===1&&G.mode==='play'){const k=['senja','malam','siang','badai','fajar','bara'];on.fade?.(()=>{setEnv(k[(run.wave>>2)%6]);cutCam()})}}
 queue=w.sp.map(x=>[...x]);waveT=0;flags.pil=!w.boss;if(w.boss)openArena(P.s);if(w.gates)for(let i=0;i<w.gates;i++){run.gatesN++;const s=P.s+850+i*300;let u=Math.sin(run.wave*2+i*1.1)*48;for(const S of strips)for(const p of S.pil)if(Math.abs(p.s-s)<50&&Math.abs(p.u-u)<p.r+16)u=p.u+(p.u>0?-1:1)*(p.r+20);gate('gate',clamp(u,-62,62),34+Math.sin(i*1.7+run.wave)*20,s)}
 if(G.mode==='play'){if(w.boss)on.toast(w.boss,'Peringatan, sasaran besar',3);else if(!M)on.toast('Gelombang '+run.wave,'',1.6);if(w.r)on.radio(w.r)}}
function win(){if(winT)return;winT=.001;run.tut=-1;foeShots.length=0;on.toast('Misi selesai','',3);sfx.win()}
function finish(ok){const M=run.mission,d=D();let st=0,cr=Math.round(run.score/22*d.cr);
 if(M>=0){if(ok){st=1+(run.deaths===0?1:0)+(run.score>=MISSIONS[M].goal?1:0);const nw=Math.max(0,st-save.stars[M]);cr+=250+nw*200;save.stars[M]=Math.max(save.stars[M],st);save.best[M]=Math.max(save.best[M],run.score);if(M===MISSIONS.length-1)save.done=true}else cr=Math.round(cr*.6)}
 const rec=M<0&&run.score>save.bestE;if(M<0){save.bestE=Math.max(save.bestE,run.score);save.waveE=Math.max(save.waveE,run.wave)}
 save.cr+=cr;persist();const r={ok,st,cr,rec,m:M,...run};clear();G.mode='menu';jet.visible=true;dead=winT=0;ts=1;on.result(r)}
export const quit=()=>{clear();G.mode='menu';dead=winT=0;ts=1;jet.visible=true};
export const starsN=()=>save.stars.reduce((a,b)=>a+b,0);
export const unlocked=i=>i===0||save.stars[i-1]>0;
export function buyUp(k){const l=save.up[k];if(l>=4||save.cr<COST[l])return false;save.cr-=COST[l];save.up[k]++;persist();return true}
export function buyJet(i){if(!save.own.includes(i)){if(save.cr<JETS[i].cost)return false;save.cr-=JETS[i].cost;save.own.push(i)}save.jet=i;persist();setJet();return true}

/* ---------- aksi pemain ---------- */
function hurt(d){if(auto()||P.inv>0||dead||P.rt>0)return;d*=D().dmg;P.hp-=d;P.hurtT=0;P.inv=.3;run.combo=0;G.shake=Math.min(1.5,G.shake+.35+d*.02);on.hit(d);sfx.hit();if(P.hp<=0)die()}
function die(){P.hp=0;dead=.001;ts=.35;jet.visible=false;explode(jet.position.clone(),2,-60);run.deaths++;run.lives--;P.foc=0;btn.boost=false}
export function roll(d){if(P.rc>0||dead||auto())return;P.rt=.65;P.rd=d;P.rc=1.35;run.rolls++;sfx.roll()}
export function focus(){if(P.foc>0||P.fo<.35||dead||auto())return;P.foc=1;sfx.focus();on.toast('Fokus','',.9)}
const mslM=C.craftMat(0,{key:'craft'}).m;
export function fireMissile(){if(P.mis<1||dead||winT)return;const L=foes.filter(f=>f.lock>=1&&!shield(f)).slice(0,P.mis|0);const tg=L.length?L:foes.filter(f=>f.s>P.s&&!shield(f)).sort((a,b)=>a.s-b.s).slice(0,1);if(!tg.length)return;run.fired++;
 tg.forEach((t,i)=>{P.mis--;const m=new THREE.Mesh(C.mslGeo,mslM);m.castShadow=true;scene.add(m);const sg=i%2?1:-1;missiles.push({m,t,u:P.u+sg*4,y:P.y-1,s:P.s,vu:sg*rnd(18,34),vy:rnd(-6,22),vs:P.spd+60,age:0,own:1});t.lock=0});sfx.msl()}
const shield=f=>f.parts&&f.parts.some(p=>p.hp>0);
function foeFire(f,sp=230,sx=0,sy=0){if(f.calm)return;const tg=run.cargo&&f.slot%2===0&&f.t!=='turret'?run.cargo:P,r=f.s-P.s;if(r<30)return;const t=Math.max(.15,Math.abs(f.s-tg.s)/sp);const lead=.55,tu=tg.u+tg.vu*t*lead+sx,ty=tg.y+tg.vy*t*lead+sy;foeShots.push({u:f.u,y:f.y-.5,s:f.s,vu:(tu-f.u)/t,vy:(ty-f.y)/t,vs:P.spd-sp,age:0});if(foeShots.length>210)foeShots.shift()}
function foeMissile(f,sg=1,sc=1.5){if(f.calm)return;const m=new THREE.Mesh(C.mslGeo,mslM);m.scale.setScalar(sc);scene.add(m);missiles.push({m,u:f.u+sg*3*sc,y:f.y+(f.t==='sam'?6:-2),s:f.s-8,vu:sg*18,vy:f.t==='sam'?34:-6,vs:P.spd-50,age:0,own:0});sfx.msl()}

/* ---------- peluru ---------- */
const LM=c=>new THREE.ShaderMaterial({uniforms:{c:{value:new V3(...c)}},vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 c;void main(){gl_FragColor=vec4(c,0.);}'});
const shotM=LM([11,6.5,2]),shotI=new THREE.InstancedMesh(new THREE.CylinderGeometry(.5,.5,1,6).rotateX(Math.PI/2),shotM,200),foeI=new THREE.InstancedMesh(new THREE.SphereGeometry(1,10,8),LM([9,1.1,.5]),220);
for(const m of[shotI,foeI]){m.frustumCulled=false;m.count=0;scene.add(m)}
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2(),aim=new V3();let side=false;

/* ---------- kamera ---------- */
export const orb={a:.6,r:24,h:4,spin:.12,ox:0};let camK=0;
export const setCam=k=>{camK=k};
function camera(dt){const cu=P.u*.80,cy=Math.max(5.5,P.y*.92+9.2-P.pitch*3),cs=P.s-25+P.boost*-4;G.shake*=Math.exp(-dt*4.5);const sk=calm||!save.shake&&save.shake!==undefined?0:G.shake*G.shake*.9+P.boost*.05;
 const chase=(G.mode==='play'&&!winT)||G.mode==='demo';camK=clamp(camK+(chase?dt*.55:-dt*.8),0,1);const k=ss(0,1,camK),lk=P.s+90;
 va.set(PX(cs)+cu,cy,-cs);vb.set(PX(lk)+cu+P.vu*.05,cy-4.5+P.vy*.03,-lk);
 if(k<1){orb.a+=orb.spin*dt;const a=orb.a,x=Math.sin(a)*orb.r,z=Math.cos(a)*orb.r;vc.set(jet.position.x+x,Math.max(4,P.y+orb.h+Math.sin(G.now*.3)*1.5),jet.position.z+z);va.lerp(vc,1-k);vc.copy(jet.position);vc.x+=Math.cos(a)*orb.ox;vc.z-=Math.sin(a)*orb.ox;vc.y+=orb.oy||0;vb.lerp(vc,1-k)}
 cam.position.set(va.x+rnd(-sk,sk),va.y+rnd(-sk,sk),va.z);cam.up.set(Math.sin(P.roll*-.13*k),1,0).normalize();cam.lookAt(vb);
 const fv=(cam.aspect<.8?82:cam.aspect<1.2?70:60)+13*P.boost-6*(P.foc>0?1:0);cam.fov+=(lerp(cam.aspect<.8?64:44,fv,k)-cam.fov)*(1-Math.exp(-dt*9));cam.updateProjectionMatrix();cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert()}

/* ---------- langkah utama ---------- */
export function step(raw){const sl=P.foc>0?.42:1,dt=raw*ts*sl,pd=raw*ts*(P.foc>0?.72:1);G.now+=dt;U.uTime.value=G.now;G.vel=P.spd;for(let i=laters.length;i--;)if(laters[i].t<=G.now){const f=laters[i].f;laters.splice(i,1);f()}
 for(let i=0;i<12;i++)T[i]+=clamp(want[i]-T[i],-raw*3.2,raw*3.2);
 if(auto())pilot(dt);if(G.mode==='demo')demo(dt);
 player(pd,dt);camera(raw);aiming(dt);bullets(dt);rockets(dt);director(dt);for(const f of foes.slice())foeStep(f,dt);things(dt);
 terrain(P.s);birds(P.s,dt);weather(dt,p=>sfx.thunder(p));updFx(dt);
 if(P.foc>0){P.fo-=raw*.2;if(P.fo<=0){P.fo=0;P.foc=0}}
 const pl=G.mode==='play';if(pl&&!dead&&!winT)run.time+=dt;
 if(dead){dead+=raw;if(dead>1.9){dead=0;ts=1;if(run.lives>0&&!(run.cargo&&run.cargo.hp<=0)){Object.assign(P,{hp:P.max,mis:P.mmax,inv:3.5,y:55,vy:0,bo:1});foeShots.length=0;jet.visible=true;on.toast(run.lives+' jet tersisa','',1.6)}else{sfx.lose();finish(false);return}}}else ts+=(1-ts)*Math.min(1,raw*1.3);
 if(winT){winT+=raw;if(winT>4){finish(true);return}}
 mus.k+=(((!pl?.2:run.boss?1:foes.length?.62+.2*Math.min(1,run.combo/6):.36))-mus.k)*Math.min(1,raw*.8);sfx.engine(pl?1:.35,P.boost,P.vy)}

function pilot(dt){let tx=Math.sin(G.now*.5)*.3,ty=Math.sin(G.now*.37)*.2+.02,b=null;for(const f of foes)if(!shield(f)&&f.s>P.s+60&&f.s<P.s+750&&(!b||f.s<b.s))b=f;
 if(b&&G.mode==='demo'){toW(b,va).project(cam);tx=clamp(va.x,-.75,.75);ty=clamp(va.y,-.55,.6);btn.fire=Math.abs(va.x-cur.x)<.12;if(foes.some(f=>f.lock>=1)&&Math.random()<dt*.9)fireMissile()}else btn.fire=false;
 for(const S of strips)for(const p of S.pil){const r=p.s-P.s;if(r>0&&r<460&&Math.abs(p.u-P.u)<p.r+30)tx=p.u>0?-.6:.6}
 const k=1-Math.exp(-dt*3);cur.x+=(tx-cur.x)*k;cur.y+=(ty-cur.y)*k;btn.boost=G.mode==='demo'&&demoI===10}
function demo(dt){P.hp=P.max;demoT-=dt;if(demoT<=0){demoI++;if(demoI<12){want[demoI]=1;on.toast(...TECH[demoI],2.6);demoT=3.3}else if(demoI===12){on.toast('Dua belas teknik','semuanya hidup di browser',4);demoT=5}else{quit();on.demoEnd()}}}
export function stopDemo(){want.fill(1);quit()}

function player(dt,wdt){const kx=(key.KeyD||key.ArrowRight?1:0)-(key.KeyA||key.ArrowLeft?1:0)+cur.sx,ky=(key.KeyW||key.ArrowUp?1:0)-(key.KeyS||key.ArrowDown?1:0)+cur.sy;const ox=cur.x,oy=cur.y;
 if(!auto()&&!dead){cur.x=clamp(cur.x+kx*dt*1.5,-.95,.95);cur.y=clamp(cur.y+ky*dt*1.5,-.9,.9);run.moved+=Math.hypot(P.vu,P.vy)*dt*.03}
 const bk=stat('bst'),bo=(btn.boost||key.ShiftLeft||key.ShiftRight)&&P.bo>.02&&!dead;if(bo)run.boosted+=dt;P.boost+=((bo?1:0)-P.boost)*(1-Math.exp(-dt*4));P.bo=clamp(P.bo+(bo?-dt*.32/bk:dt*.16*bk),0,1);P.spd=J.sp+130*P.boost;P.s+=P.spd*wdt;
 const asp=Math.min(cam.aspect,1.8),tu=clamp(cur.x*78*Math.max(.8,asp/1.7),-74,74),ty=clamp(44+cur.y*46,8,92),h=J.hand,au=(tu-P.u)*h-P.vu*h*.66,ay=(ty-P.y)*h-P.vy*h*.66;P.vu+=au*dt;P.vy+=ay*dt;P.u+=P.vu*dt;P.y+=P.vy*dt;
 P.inv-=dt;P.rc-=dt;P.rt=Math.max(0,P.rt-dt);P.spread-=dt;P.hurtT+=dt;if(P.mis<P.mmax){P.mt+=dt;if(P.mt>3.4-.35*save.up.msl){P.mt=0;P.mis++}}if(P.hurtT>4&&!dead)P.hp=Math.min(P.max,P.hp+stat('rep')*dt);
 const k1=1-Math.exp(-dt*7);P.roll+=(clamp(-P.vu*.022-au*.0016,-1.25,1.25)-P.roll)*k1;P.pitch+=(clamp(P.vy*.010,-.4,.45)-P.pitch)*k1;P.yaw+=(-P.vu*.0042-P.yaw)*k1;
 toW(P,jet.position);jet.position.y+=Math.sin(G.now*2.1)*.12;const spin=P.rt>0?(1-ss(0,1,P.rt/.65))*6.283*P.rd:0;jet.rotation.set(P.pitch,-Math.atan(PD(P.s))+P.yaw,P.roll-spin);jet.updateMatrixWorld();jm.h.value=P.inv>0&&G.mode==='play'&&!winT&&P.inv<3.4?(Math.sin(G.now*40)>.4?.10:0):0;
 jf.forEach((f,i)=>{const r=J.fl[i][3]*(1+.2*P.boost);f.scale.set(r,r,3.2+5.5*P.boost+rnd(.4))});
 for(let i=0;i<2;i++){va.set((i?1:-1)*J.tip[0],J.tip[1],J.tip[2]).applyMatrix4(jet.matrixWorld);ribs[i].push(va,jet.visible?clamp(Math.abs(au)*.004+Math.abs(ay)*.004+P.boost*.5-.06,0,1):0)}
 if(P.y<17&&jet.visible&&height(P.u,P.s)<0)for(let i=0;i<3;i++)puff(3,jet.position.x+rnd(-5,5),.6,jet.position.z+rnd(6,14),rnd(-9,9),rnd(5,15)*(1.6-P.y/17),-P.spd*.35,rnd(.7,1.5),.7,rnd(3,6),.75,1.3);
 if(jet.visible&&P.hp<P.max*.35&&!auto()&&Math.random()<dt*38)puff(0,jet.position.x+rnd(-1,1),jet.position.y,jet.position.z+7,0,3,-60,1.2,1,5,.7,1);
 if(Math.random()<dt*2.2){const s=P.s+rnd(900,1300),q=rnd(-170,170);puff(4,PX(s)+q,rnd(70,190),-s,0,0,0,14,38,70,.42,.1)}
 if(env.def?.volcano&&Math.random()<dt*3)puff(0,cam.position.x-1500+rnd(-60,60),1230,cam.position.z-5200,rnd(10,60),rnd(20,60),-170,16,170,620,.9,.02);
 if(!dead){const h=height(P.u,P.s+6);if(P.y<h+3){P.y=h+3;P.vy=Math.max(P.vy,25);hurt(12)}for(const S of strips)for(const p of S.pil)if(Math.abs(p.s-P.s)<p.r*.8+4&&Math.abs(p.u-P.u)<p.r+2.5&&P.y<p.h){hurt(34);P.inv=Math.max(P.inv,1);P.vu+=(P.u<p.u?-1:1)*70;break}}
 run.comboT-=wdt;if(run.comboT<0)run.combo=0}

function aiming(dt){ndc.set(cur.x,cur.y);ray.setFromCamera(ndc,cam);const as0=D().aim;let near=520,asF=null,ab=.075*as0;
 for(const f of foes){if(f.s<P.s+40){f.lock=0;f.sd=undefined;continue}va.copy(f.m.position);const d=va.distanceTo(cam.position);va.project(cam);const e=Math.hypot((va.x-cur.x)*cam.aspect,va.y-cur.y);f.sx=va.x;f.sy=va.y;f.sd=d;if(shield(f)){f.lock=0;continue}
  if(e<.34*Math.sqrt(as0)&&d<950&&f.lock<1){f.lock+=dt*2.4;if(f.lock>=1&&G.mode==='play')sfx.lock()}else if(e>.5)f.lock=0;const lim=ab+f.d.r/d*.8;if(e<lim){ab=e;asF=f;near=d}}
 ray.ray.at(near,aim);let u=aim.x-PX(-aim.z),y=aim.y,s=-aim.z;if(asF){u=asF.u+asF.vu*.25;y=asF.y+asF.vy*.25;s=asF.s}
 P.gun-=dt/(P.foc>0?.42:1);const fire=btn.fire||key.Space||(touch&&G.mode==='play');if(fire&&P.gun<=0&&!dead&&!winT){P.gun=.075;side=!side;const x=(side?1:-1)*J.gun,ds=Math.max(60,s-P.s-6),v=1000,t=ds/v;const add=(du,dy)=>{run.shots++;shots.push({u:P.u+x,y:P.y-.1,s:P.s+7,vu:(u-P.u-x)/t+du,vy:(y-P.y)/t+dy,vs:v+P.spd,age:0,dm:stat('gun')*J.dmg*(P.foc>0?1.5:1)})};add(0,0);if(P.spread>0){add(38,0);add(-38,0)}while(shots.length>190)shots.shift();sfx.gun()}}

function bullets(dt){let n=0;shotM.uniforms.c.value.set(...(P.foc>0?[4,9,13]:P.spread>0?[3,7,13]:[11,6.5,2]));
 for(let i=shots.length;i--;){const b=shots[i];b.age+=dt;const st=b.vs*dt;b.u+=b.vu*dt;b.y+=b.vy*dt;b.s+=st;let g=b.age>1.3;
  if(!g)for(const f of foes){const big=f.t==='boss'||f.t==='fort';if(Math.abs(b.s-st/2-f.s)<st/2+f.d.r*.8&&Math.hypot((b.u-f.u)*(big?.62:1),(b.y-f.y)*(big?1.8:1))<f.d.r){g=true;run.hits++;toW(b,va);puff(2,va.x,va.y,va.z,rnd(-30,30),rnd(-10,40),rnd(-80,-160),.3,.4,.1);if(shield(f)){sfx.ping();break}f.hp-=b.dm;f.m.hit.value=.5;f.hm=G.now;puff(1,va.x,va.y,va.z,0,0,-150,.18,.8,2.2,1,1);if(f.hp<=0)kill(f);break}}
  if(!g&&(b.y<0||b.s>P.s+60&&b.y<height(b.u,b.s))){g=true;toW(b,va);const w=b.y<=.5;for(let q=0;q<3;q++)puff(w?3:0,va.x,Math.max(.5,va.y),va.z,rnd(-4,4),rnd(8,24),rnd(-4,4),.9,.8,3.4,.8,1)}
  if(g){shots.splice(i,1);continue}toW(b,va);vb.set(b.vu+PD(b.s)*b.vs,b.vy,-b.vs).normalize();tmpM.compose(va,tmpQ.setFromUnitVectors(vc.set(0,0,-1),vb),vb.set(.2,.2,11));shotI.setMatrixAt(n++,tmpM)}shotI.count=n;shotI.instanceMatrix.needsUpdate=true;
 n=0;const cg=run.cargo;for(let i=foeShots.length;i--;){const b=foeShots[i];b.age+=dt;const st=b.vs*dt;b.u+=b.vu*dt;b.y+=b.vy*dt;b.s+=st;const r=b.s-P.s;if(r<-20||b.age>6||b.y<0){foeShots.splice(i,1);continue}const dd=Math.hypot(b.u-P.u,(b.y-P.y)*1.3);
  if(Math.abs(r)<6&&dd<3){foeShots.splice(i,1);hurt(8);continue}if(!b.gz&&Math.abs(r)<5&&dd<9&&!auto()&&!dead){b.gz=1;P.fo=Math.min(1,P.fo+.025);run.score+=10;sfx.graze()}
  if(cg&&Math.abs(b.s-cg.s)<14&&Math.hypot(b.u-cg.u,(b.y-cg.y)*2)<11){foeShots.splice(i,1);cargoHit(3);continue}
  toW(b,va);const z=.75+.12*Math.sin(G.now*30+i);tmpM.makeScale(z,z,z*2.6).setPosition(va);foeI.setMatrixAt(n++,tmpM)}foeI.count=n;foeI.instanceMatrix.needsUpdate=true}
function cargoHit(d){const c=run.cargo;if(!c||c.hp<=0||winT)return;c.hp-=d*D().dmg;cargoM.hit.value=.4;if(c.hp<=0){explode(cargoM.position.clone(),3);cargoM.visible=false;on.toast('Kargo jatuh','Misi gagal',3);dead=.001;run.lives=0;ts=.4}}

function rockets(dt){let warn=1e9;for(let i=missiles.length;i--;){const m=missiles[i];m.age+=dt;const t=m.own?m.t:P,live=m.own?foes.includes(t):!dead&&P.rt<=0;m.vs+=((m.own?640:P.spd-125)-m.vs)*dt*(m.own?2.4:1);
  if(live&&m.age>.18){const tt=Math.max(.08,Math.abs((t.s-m.s)/(m.vs-(m.own?P.spd*.9:P.spd)))),k=1-Math.exp(-dt*(m.own?7:1.5));m.vu+=((t.u-m.u)/tt-m.vu)*k;m.vy+=((t.y-m.y)/tt-m.vy)*k}
  m.u+=m.vu*dt;m.y+=m.vy*dt;m.s+=m.vs*dt;toW(m,m.m.position);vb.set(m.vu+PD(m.s)*m.vs,m.vy,-m.vs).normalize();if(!m.own)vb.set((P.u-m.u),(P.y-m.y),m.s-P.s).normalize();m.m.quaternion.setFromUnitVectors(vc.set(0,0,-1),vb);
  const px=m.m.position,bk=m.own?1:-1;for(let q=0;q<2;q++)puff(3,px.x+rnd(-.2,.2),px.y,px.z+2*bk+q*m.vs*dt*.5,rnd(-1.5,1.5),rnd(-1,2),-20,rnd(.9,1.5),.5,2.8,.6,1);puff(1,px.x,px.y,px.z+2*bk,0,0,-m.vs*.8,.09,.9,.3,1,.1);
  if(!m.own)warn=Math.min(warn,m.s-P.s);let g=m.age>7||m.y<0||(m.own&&!live&&m.age>1.2);
  if((m.own?live:!dead)&&Math.abs(m.s-t.s)<Math.abs(m.vs-P.spd*(m.own?0:1))*dt+8&&Math.hypot(m.u-t.u,m.y-t.y)<(m.own?t.d.r+5:4)){g=true;if(m.own){t.hp-=14*(1+.12*save.up.msl);t.m.hit.value=1;explode(px.clone(),.7);if(t.hp<=0)kill(t)}else{explode(px.clone(),.6);hurt(22)}}
  if(!m.own&&!g)for(let j=shots.length;j--;){const b=shots[j];if(Math.abs(b.s-m.s)<16&&Math.hypot(b.u-m.u,b.y-m.y)<5.5){g=true;explode(px.clone(),.6);run.score+=40;pop(px,'+40');shots.splice(j,1);break}}
  if(g||m.s<P.s-30){if(m.y<0)splash(px.x,px.z,1);scene.remove(m.m);missiles.splice(i,1)}}
 run.warn=warn;if(warn<700&&G.mode==='play'&&!dead){run.wb=(run.wb||0)-dt;if(run.wb<0){run.wb=clamp(warn/900,.22,.8);sfx.warn()}}}

function director(dt){waveT+=dt;for(let i=queue.length;i--;)if(queue[i][0]<waveT){const[,t,o]=queue[i];queue.splice(i,1);spawn(t,o)}
 if(dead||winT)return;if(run.tut>=0){const t=TUT(touch)[run.tut];if(t.ok(run)){run.tut++;run.kills=0;sfx.ok();enterTut()}else if(t.sp&&!queue.length&&!foes.length){queue=t.sp();waveT=0}return}
 if(G.mode==='menu')return;if(!queue.length&&!foes.length&&!pickups.some(p=>p.k==='gate')){gap-=dt;if(gap<0){gap=G.mode==='demo'?.6:1.5;nextWave()}}}

function foeStep(f,dt){if(!foes.includes(f))return;f.age+=dt;const a=f.age,ou=f.u,oy=f.y,agr=D().fire/(1+L*.07),r=f.s-P.s,k=q=>1-Math.exp(-dt*q);f.cd-=dt;let yaw=0,air=true;
 if(f.t==='foe'||f.t==='ace'){const ace=f.t==='ace',out=!ace&&a>19,wr=out?1400:(ace?165:150)+f.slot*34;f.s+=(P.spd+clamp((wr-r)*.9,-60,out?200:150))*dt;let tu=Math.sin(a*(ace?1.15:.75)+f.ph)*(58+f.slot*6)+P.u*.25,ty=54+Math.sin(a*1.13+f.ph*2)*28+(out?a*6:0);if(ace&&f.hm===G.now-dt)f.dg=1;
  if(a>.7){f.u+=(tu-f.u)*k(ace?2.4:1.5);f.y+=(ty-f.y)*k(ace?2:1.5)}if(f.cd<0&&r>90&&!out){foeFire(f,ace?260:230);f.b++;f.cd=f.b%(ace?6:4)?.15:rnd(1.5,2.8)*agr;if(ace&&f.b%12===0)foeMissile(f,f.slot%2?1:-1)}if(r>1300){drop(f);return}}
 else if(f.t==='drone'){f.s+=(P.spd-125)*dt;const i=f.i||0,n=f.n||6;if(f.pat===1){f.u=Math.sin(a*.8+i*.45)*56;f.y=46+Math.cos(a*.6+i*.3)*20}else if(f.pat===2){const w=i-(n-1)/2;f.u=w*13+Math.sin(a*.7)*24;f.y=62-Math.abs(w)*6+Math.sin(a)*14}else{const an=a*1.25+i*6.283/n;f.u=Math.sin(a*.33+1)*25+Math.cos(an)*34;f.y=50+Math.sin(an)*22}if(f.cd<0&&r<700){foeFire(f,250);f.cd=rnd(2.4,4.5)*agr}}
 else if(f.t==='head'){f.s-=70*dt;yaw=Math.PI;f.u+=Math.cos(a*1.1+f.ph)*22*dt;f.y+=Math.sin(a*.9+f.ph)*12*dt;if(f.cd<0&&r<1000){foeFire(f,430);f.b++;f.cd=f.b%3?.14:1.5*agr}}
 else if(f.t==='heli'){const wr=170+f.slot*36,out=a>24;f.s+=(P.spd+clamp((wr-r)*.6,-160,out?-60:120))*dt;f.u+=(Math.sin(a*.55+f.ph)*(62-f.slot*6)-f.u)*k(1.1);f.y+=(22+f.slot*9+Math.sin(a*.8+f.ph)*8-f.y)*k(1);f.m.rot.rotation.y=G.now*34;yaw=Math.PI*.92;if(f.cd<0&&r<520){foeFire(f,240,rnd(-6,6),rnd(-4,4));f.b++;f.cd=f.b%5?.12:rnd(1.6,2.6)*agr}if(f.y<34&&Math.random()<dt*24)puff(3,PX(f.s)+f.u+rnd(-9,9),.6,-f.s+rnd(-9,9),rnd(-14,14),rnd(1,5),-60,1.1,1.4,5,.45,1.2)}
 else if(f.t==='boat'){air=false;f.s+=12*dt;f.y=3+Math.sin(a*1.5)*.3*(1+U.uWave.value);if(f.cd<0&&r<1100){foeFire(f,300,rnd(-9,9),rnd(-6,6));f.cd=.5*agr+.12}if(Math.random()<dt*30)puff(3,f.m.position.x+rnd(-2,2),.8,f.m.position.z+13,rnd(-3,3),rnd(1,4),5,1.6,1.2,4.5,.6,1)}
 else if(f.t==='sam'){air=false;f.y=Math.sin(a*1.2)*.25;yaw=0;if(f.cd<0&&r<1050&&r>260){foeMissile(f,f.b++%2?1:-1);f.cd=2.6*agr}}
 else if(f.t==='turret'){air=false;const p=f.par;if(!foes.includes(p)){drop(f);return}f.u=p.u+f.ox;f.y=p.y+f.oy;f.s=p.s-f.oz;if(p.age>6&&f.cd<0){foeFire(f,235,rnd(-7,7),rnd(-5,5));f.b++;f.cd=f.b%4?.18:rnd(2.2,3.6)*agr}}
 else if(f.t==='boss'){f.s+=(P.spd+clamp((225-r)*.7,-60,110))*dt;f.u+=(Math.sin(a*.42)*58-f.u)*k(.7);f.y+=(66+Math.sin(a*.6)*16-f.y)*k(.7);
  if(a>4&&f.cd<0){const p=(a/6|0)%3;if(p===0){for(let q=-3;q<=3;q++)foeFire(f,210,q*13,0);f.cd=1.5*agr}else if(p===1){const g=a*4;foeFire(f,200,Math.cos(g)*24,Math.sin(g)*17);foeFire(f,200,-Math.cos(g)*24,-Math.sin(g)*17);f.cd=.13}else{foeMissile(f,-4,1.7);foeMissile(f,4,1.7);f.cd=2.3*agr}}
  if(f.hp<f.max*.5&&Math.random()<dt*22){toW(f,va);puff(0,va.x+rnd(-12,12),va.y,va.z+8,0,3,-90,1.8,2,9,.7,1)}}
 else{f.s+=(P.spd+clamp((215-r)*.55,-330,90))*dt;f.u+=(Math.sin(a*.3)*34-f.u)*k(.5);f.y+=(78+Math.sin(a*.45)*12-f.y)*k(.5);const op=!shield(f);if(op&&!f.op){f.op=1;f.cd=2;on.toast('Inti terbuka','Tembak badannya',2.2);for(let i=0;i<4;i++)later(i*.2,()=>{if(foes.includes(f))explode(vb.set(f.m.position.x+rnd(-25,25),f.y+6,f.m.position.z+rnd(-10,20)).clone(),1.6)})}
  if(op&&f.cd<0){const p=(a/5|0)%3;if(p===0){const g=a*3;for(let q=0;q<4;q++)foeFire(f,190,Math.cos(g+q*1.571)*30,Math.sin(g+q*1.571)*22);f.cd=.17}else if(p===1){for(let q=-5;q<=5;q++)foeFire(f,215,q*11,Math.abs(q)*3-8);f.cd=1.15*agr}else{for(const s of[-6,0,6])foeMissile(f,s||1,1.8);f.cd=2.4*agr}}
  if(op&&Math.random()<dt*30){puff(Math.random()<.3?1:0,f.m.position.x+rnd(-25,25),f.y+6,f.m.position.z+rnd(-10,30),0,4,-90,1.8,2,10,.7,1)}}
 f.vu=(f.u-ou)/Math.max(dt,1e-4);f.vy=(f.y-oy)/Math.max(dt,1e-4);if(f.t!=='turret'&&(f.s<P.s-60||f.age>75&&f.t!=='boss'&&f.t!=='fort')){drop(f);return}
 toW(f,f.m.position);if(f.par){f.m.position.set(f.par.m.position.x+f.ox,f.y,f.par.m.position.z+f.oz)}const big=f.t==='boss'||f.t==='fort';f.roll+=(clamp(-f.vu*(big?.008:.03),-1.2,1.2)-f.roll)*k(5);
 f.m.rotation.set(air?clamp(f.vy*.008*(yaw?-1:1),-.4,.4)-(f.t==='heli'?.12:0):f.t==='boat'?Math.sin(a*1.5)*.03:0,-Math.atan(PD(f.s))+yaw-(air?f.vu*.003:0),air?(yaw?-1:1)*f.roll*(f.t==='fort'?.4:1):f.t==='boat'?Math.sin(a)*.05*(1+U.uWave.value):0);f.m.hit.value*=Math.exp(-dt*14);
 if(air&&!auto()&&!dead&&Math.abs(f.s-P.s)<9&&Math.hypot(f.u-P.u,f.y-P.y)<f.d.r*.7&&a>1.5){hurt(25);kill(f)}}

function things(dt){
 for(let i=wrecks.length;i--;){const w=wrecks[i];w.a+=dt;w.vy-=38*dt;w.u+=w.vu*dt;w.y+=w.vy*dt;w.s+=w.vs*dt;w.vs*=1-dt*.25;toW(w,w.m.position);w.m.rotation.x-=dt*.5;w.m.rotation.z+=w.w*dt;const p=w.m.position;for(let q=0;q<2;q++)puff(q&&Math.random()<.5?1:0,p.x+rnd(-1,1),p.y,p.z+rnd(-2,2),0,4,-w.vs*.6,rnd(.8,1.7),1.4,6,.85,1);
  const g=height(w.u,w.s);if(w.y<Math.max(0,g)||w.a>6){if(g<0)splash(p.x,p.z,2.6);explode(p.clone(),1.2,0);scene.remove(w.m);pool[w.m.pk].push(w.m);wrecks.splice(i,1)}}
 for(let i=pickups.length;i--;){const p=pickups[i];toW(p,p.m.position);p.m.rotation.z+=dt*.8;const r=p.s-P.s,g=p.k==='gate';if(Math.abs(r)<Math.max(7,P.spd*dt)&&Math.hypot(p.u-P.u,p.y-P.y)<(g?13:12)&&!dead){
   if(g){run.gates++;run.combo++;run.comboT=4;const v=100*Math.min(run.combo,8);run.score+=v;P.bo=Math.min(1,P.bo+.12);sfx.gate(run.gates);pop(jet.position,'+'+v,1)}else{sfx.ok();run.score+=100;if(p.k==='arm'){P.hp=Math.min(P.max,P.hp+P.max*.35);on.toast('Armor pulih','',1)}else if(p.k==='msl'){P.mis=P.mmax;on.toast('Rudal penuh','',1)}else{P.spread=12;on.toast('Tembakan tiga arah','',1)}}
   for(let q=0;q<14;q++){const a=q/14*6.283;puff(2,p.m.position.x+Math.cos(a)*8,p.m.position.y+Math.sin(a)*8,p.m.position.z,Math.cos(a)*30,Math.sin(a)*30,-P.spd,.6,.3,.1)}}else if(r>-20)continue;else if(g)run.combo=0;scene.remove(p.m);pickups.splice(i,1)}
 for(let i=pops.length;i--;)if((pops[i].t+=dt)>1.1)pops.splice(i,1);
 const c=run.cargo;if(c&&c.hp>0){const a=G.now;c.s=P.s+92-P.boost*30;const u=Math.sin(a*.22)*36,y=62+Math.sin(a*.31)*12;let av=0;for(const S of strips)for(const p of S.pil){const r=p.s-c.s;if(r>-20&&r<380&&Math.abs(p.u-c.u)<p.r+30)av=p.u>c.u?-60:60}const k=1-Math.exp(-dt*.9);const ou=c.u,oy=c.y;c.u+=(clamp(u+av,-62,62)-c.u)*k;c.y+=(y-c.y)*k;c.vu=(c.u-ou)/dt;c.vy=(c.y-oy)/dt;toW(c,cargoM.position);cargoM.rotation.set(c.vy*.006,-Math.atan(PD(c.s)),clamp(-c.vu*.02,-.5,.5));cargoM.hit.value*=Math.exp(-dt*12);if(c.hp<c.max*.45&&Math.random()<dt*24)puff(0,cargoM.position.x+7,cargoM.position.y+2,cargoM.position.z+3,0,2,-90,1.5,1.4,7,.7,1)}}
export const isDead=()=>dead>0,isWin=()=>winT>0;
export {J as curJet};
