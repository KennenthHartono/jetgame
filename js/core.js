// Fondasi bersama: util, noise, tekstur prosedural, uniform, dan penambal material.
import * as THREE from '../vendor/three.module.min.js';
export {THREE};
export const $=i=>document.getElementById(i);
export const store={get(k,d){try{return JSON.parse(localStorage.getItem('jetsenja.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('jetsenja.'+k,JSON.stringify(v))}catch{}}};
export const calm=matchMedia('(prefers-reduced-motion:reduce)').matches, touch=matchMedia('(pointer:coarse)').matches;

/* 12 teknik grafis. want = sakelar, T = nilai yang memudar halus menuju want */
export const TECH=[
['Procedural noise','warna polos jadi hutan, batu, dan pasir'],
['Normal map','panel jet dan ombak terasa timbul'],
['Roughness map','kaca mengilap, batu tidak'],
['Ambient occlusion','celah dan lekukan jadi gelap'],
['HDRI sky','langit senja ikut menerangi'],
['Soft shadows','pulau menjatuhkan bayangan'],
['Planar reflection','laut jadi cermin'],
['Subsurface scattering','cahaya tembus daun, awan, dan ombak'],
['Particles','ledakan, asap, dan cipratan air'],
['Volumetric light','berkas matahari di udara'],
['Motion blur','sekarang terasa ngebut'],
['Color grade','dari game jadi film']];
export const want=new Array(12).fill(1), T=new Array(12).fill(1);

/* status bersama lintas modul */
export const G={now:0,shake:0,mode:'menu',paused:false,vel:170};

export const clamp=(x,a,b)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t, ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
export const V3=THREE.Vector3;
let seed=7;export const setSeed=v=>{seed=v%2147483647||1;for(let k=0;k<5;k++)sr()};
export const sr=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const perm=new Uint8Array(512);{const p=[...Array(256).keys()];for(let i=255;i;i--){const j=sr()*(i+1)|0;[p[i],p[j]]=[p[j],p[i]]}for(let i=0;i<512;i++)perm[i]=p[i&255]}
// gradient noise 2D, bisa diulang (per) untuk tekstur
const GD=[[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]];
export function gn(x,y,per=256){const X=Math.floor(x),Y=Math.floor(y),fx=x-X,fy=y-Y,m=v=>((v%per)+per)%per&255;
 const x0=m(X),x1=m(X+1),y0=m(Y),y1=m(Y+1),u=fx*fx*fx*(fx*(fx*6-15)+10),v=fy*fy*fy*(fy*(fy*6-15)+10);
 const g=(a,b,dx,dy)=>{const q=GD[perm[perm[a]+b]&7];return q[0]*dx+q[1]*dy};
 return 1.4*lerp(lerp(g(x0,y0,fx,fy),g(x1,y0,fx-1,fy),u),lerp(g(x0,y1,fx,fy-1),g(x1,y1,fx-1,fy-1),u),v)}
export const fbm=(x,y,o,per)=>{let a=.5,s=0;for(let i=0;i<o;i++){s+=a*gn(x,y,per);x*=2;y*=2;per&&(per*=2);a*=.5}return s};


/* ---------- renderer ---------- */
export const R=new THREE.WebGLRenderer({canvas:$('gl'),antialias:false,powerPreference:'high-performance'});
R.autoClear=false;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.toneMapping=THREE.NoToneMapping;
export const scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(62,1,.6,9000);
export const SUN=new V3(.2,.235,-1).normalize();

/* ---------- tekstur prosedural ---------- */
function dataTex(n,f,srgb){const d=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const c=f(x,y),i=(y*n+x)*4;for(let k=0;k<4;k++)d[i+k]=clamp(c[k],0,1)*255}
 const t=new THREE.DataTexture(d,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
const N=256;
export const noiseTex=dataTex(N,(x,y)=>{const u=x/N,v=y/N;return[.5+fbm(u*4,v*4,6,4)*.95,.5+fbm(u*8+3,v*8+3,5,8)*.95,1-Math.abs(fbm(u*6+9,v*6+1,5,6))*2.4,sr()]});
function normalTex(n,h,k){const H=new Float32Array(n*n);for(let y=0;y<n;y++)for(let x=0;x<n;x++)H[y*n+x]=h(x/n,y/n,x,y);
 const g=(x,y)=>H[((y+n)%n)*n+(x+n)%n];return dataTex(n,(x,y)=>{const dx=(g(x-1,y)-g(x+1,y))*k,dy=(g(x,y-1)-g(x,y+1))*k,l=Math.hypot(dx,dy,1);return[dx/l*.5+.5,dy/l*.5+.5,1/l*.5+.5,g(x,y)]})}
export const rockN=normalTex(N,(u,v)=>{const wx=fbm(u*3+7,v*3,3,3)*.35,wy=fbm(u*3,v*3+5,3,3)*.35;let h=0,a=.5,f=4;for(let i=0;i<5;i++){h+=a*(1-Math.abs(gn((u+wx)*f+i*3,(v+wy)*f,f)));a*=.52;f*=2}return h},8);
export const waveN=normalTex(N,(u,v)=>.5+.5*(1-Math.abs(gn(u*7,v*9,63)))*.5+.35*fbm(u*9,v*9,4,9),7);
// panel jet: garis sambungan, keling, tambalan
const PN=512,pc=document.createElement('canvas');pc.width=pc.height=PN;
{const c=pc.getContext('2d',{willReadFrequently:true});c.fillStyle='rgb(200,128,0)';c.fillRect(0,0,PN,PN);
 const split=(x,y,w,h,d)=>{if(d&&(w>120||h>120)){const k=.35+sr()*.3;w>h?(split(x,y,w*k|0,h,d-1),split(x+(w*k|0),y,w-(w*k|0),h,d-1)):(split(x,y,w,h*k|0,d-1),split(x,y+(h*k|0),w,h-(h*k|0),d-1));return}
  c.fillStyle=`rgb(200,${100+sr()*56|0},0)`;c.fillRect(x,y,w,h);c.strokeStyle='rgb(40,110,255)';c.lineWidth=2;c.strokeRect(x+.5,y+.5,w,h);
  c.fillStyle='rgb(150,120,90)';for(let i=8;i<w-4;i+=11){c.fillRect(x+i,y+5,2,2);c.fillRect(x+i,y+h-7,2,2)}for(let i=8;i<h-4;i+=11){c.fillRect(x+5,y+i,2,2);c.fillRect(x+w-7,y+i,2,2)}};
 split(0,0,PN,PN,7)}
const pd=pc.getContext('2d').getImageData(0,0,PN,PN).data;
export const panelN=normalTex(PN,(u,v,x,y)=>pd[(y*PN+x)*4]/255,2.2);
export const panelA=dataTex(PN,(x,y)=>{const i=(y*PN+x)*4;return[pd[i+1]/255,pd[i+2]/255,.5+fbm(x/PN*5,y/PN*16,5,80)*.9,1]});


/* ---------- uniform & GLSL bersama ---------- */
const col=()=>({value:new V3(1,1,1)});
export const U={uT:{value:T},uSun:{value:SUN},uTime:{value:0},uFlash:{value:0},uNight:{value:0},uWave:{value:1},tN:{value:noiseTex},tR:{value:rockN},tW:{value:waveN},tPN:{value:panelN},tPA:{value:panelA},
 eH0:col(),eH1:col(),eM0:col(),eM1:col(),eZ:col(),eG0:col(),eG1:col(),eCL:col(),eCD:col(),eDp:col(),eSs:col(),eSp:col(),eP:{value:new THREE.Vector4(.5,1,0,0)},eDisc:{value:new THREE.Vector4(26,13,5,.99955)}};
export const COMMON=`
uniform float uT[12];uniform vec3 uSun;uniform float uTime,uFlash;uniform sampler2D tN;
uniform vec3 eH0,eH1,eM0,eM1,eZ,eG0,eG1,eCL,eCD,eDp,eSs,eSp;uniform vec4 eP; // eP: ambang awan, kabut, bintang, hujan
#define tNOISE uT[0]
#define tNORM uT[1]
#define tROUGH uT[2]
#define tAO uT[3]
#define tHDRI uT[4]
#define tREFL uT[6]
#define tSSS uT[7]
#define tPART uT[8]
#define tVOL uT[9]
const vec3 FLATSKY=vec3(.40,.66,.88);
vec3 skyBase(vec3 d){float h=max(d.y,0.),sd=max(dot(d,uSun),0.);
 float side=pow(clamp(dot(normalize(vec3(d.x,0.,d.z)+1e-5),normalize(vec3(uSun.x,0.,uSun.z)))*.5+.5,0.,1.),1.6);
 vec3 hor=mix(eH1,eH0,side),mid=mix(eM1,eM0,side);
 vec3 c=mix(hor,mid,smoothstep(0.,.24,h));c=mix(c,eZ,smoothstep(.1,.72,h));
 c+=eG0*pow(sd,9.)+eG1*pow(sd,90.);return c+uFlash*vec3(.34,.38,.5)*(.4+.6*h);}
vec3 skyDir(vec3 d){return mix(FLATSKY*(1.-.25*max(d.y,0.)),skyBase(d),tHDRI);}
vec3 haze(vec3 c,vec3 w){vec3 v=w-cameraPosition;float l=length(v);vec3 d=v/l;
 float low=exp(-max(w.y,0.)*.0035);float f=1.-exp(-pow(l*eP.y*mix(.00026,.00034,tVOL)*(.55+.75*low),1.35));
 vec3 fc=skyDir(normalize(vec3(d.x,max(d.y,.015),d.z)));float sd=max(dot(d,uSun),0.);
 fc+=tVOL*tHDRI*eG0*pow(sd,6.)*.48;return mix(c,fc,clamp(f,0.,1.));}
`;
export function patch(m,{fog='',vert='',vdecl='',decl='',color='',rough='',normal='',emis='',mask=1},uni={}){
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,uni);
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\nvarying vec3 vW;varying vec3 vNw;varying vec3 vO;varying vec3 vON;${vdecl}`)
  .replace('#include <project_vertex>',`#include <project_vertex>
  {vec4 q=vec4(transformed,1.);vec3 nn=objectNormal;
  #ifdef USE_INSTANCING
  q=instanceMatrix*q;nn=mat3(instanceMatrix)*nn;
  #endif
  vO=transformed;vON=objectNormal;vW=(modelMatrix*q).xyz;vNw=normalize(mat3(modelMatrix)*nn);${vert}}`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vW;varying vec3 vNw;varying vec3 vO;varying vec3 vON;${COMMON}${decl}`)
  .replace('#include <map_fragment>',`vec3 wN=normalize(vNw);vec3 wV=normalize(cameraPosition-vW);float dist=length(cameraPosition-vW);float cav=1.;vec3 glow=vec3(0.);${color}`)
  .replace('#include <roughnessmap_fragment>',`float roughnessFactor=roughness;${rough}`)
  .replace('#include <normal_fragment_maps>',normal)
  .replace('#include <emissivemap_fragment>',emis+'totalEmissiveRadiance+=glow;')
  .replace('#include <opaque_fragment>','outgoingLight*=mix(1.,cav,tAO);\n#include <opaque_fragment>\n{vec3 hz=haze(gl_FragColor.rgb,vW);gl_FragColor.rgb=mix(gl_FragColor.rgb,hz,'+(fog||'1.')+');}')
  .replace('#include <fog_fragment>',`gl_FragColor.a=${mask.toFixed(1)};`)};
 m.customProgramCacheKey=()=>m.userData.key;return m}

