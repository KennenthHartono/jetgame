// Pintu masuk: muat modul, siapkan dunia, lalu jalankan loop.
const fail=t=>{document.getElementById('load').textContent=t;document.getElementById('fade').classList.remove('on')};
let core;try{core=await import('./core.js')}catch(e){fail('Game ini butuh WebGL 2, dan browser ini tidak bisa menjalankannya. Coba Chrome, Edge, atau Firefox terbaru.');throw e}
const {clamp,G,R,scene,cam}=core;
try{
const world=await import('./world.js'),post=await import('./post.js'),game=await import('./game.js'),ui=await import('./ui.js');
world.setEnv('senja');game.setJet();for(let i=0;i<19;i++)world.terrain(game.P.s,99);
const resize=()=>{post.resize();ui.hudSize()};resize();addEventListener('resize',resize);
let last=0,dt=1/60;
const tick=d=>{ui.gamepad();if(!G.paused)game.step(d);post.render(game.P,game.jet,d,ui.getHurt());ui.hud(d)};
for(let i=0;i<3;i++)tick(1/60);
await new Promise(r=>setTimeout(r));ui.ready();
window.jetSenja={...game,...world,post,ui,tick,G,want:core.want,T:core.T};
const loop=t=>{if(window.__hold)return;requestAnimationFrame(loop);const raw=(t-last)/1000;last=t;if(document.hidden)return;dt=clamp(raw,.001,.05);tick(dt);post.autoScale(raw)};
requestAnimationFrame(t=>{last=t;loop(t)});
}catch(e){fail('Game gagal dimuat. Muat ulang halaman ini.');throw e}
