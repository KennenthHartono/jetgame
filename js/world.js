// Dunia: langit, cahaya, medan pulau, laut dengan pantulan, cuaca, dan pilihan suasana.
import {THREE,V3,R,scene,cam,SUN,U,COMMON,patch,clamp,ss,rnd,gn,fbm,sr,setSeed,touch,T,G,lerp} from './core.js';
import {houseGeo,craftMat} from './craft.js';
const houseMat=craftMat(0,{mask:1,key:'house'}).m;
const SWELL=`vec3 swell(vec2 p){vec3 r=vec3(0.);vec2 d;float a,k;
 #define SW(dx,dz,K,A,V) d=vec2(dx,dz);k=K;a=dot(d,p)*k+uTime*V;r+=vec3(sin(a)*A,d*k*A*cos(a));
 SW(.6,.8,.045,.55,1.1) SW(-.8,.6,.071,.34,1.5) SW(.2,-.98,.11,.2,2.1) return r;}`;
function seaGeo(){const p=[],x=[],A=112,B=64;for(let j=0;j<=B;j++){const r=j===0?0:4*Math.pow(1.128,j);for(let i=0;i<A;i++){const a=i/A*6.2832;p.push(Math.cos(a)*r,0,Math.sin(a)*r)}}
 for(let j=0;j<B;j++)for(let i=0;i<A;i++){const a=j*A+i,b=j*A+(i+1)%A;x.push(a,b,a+A,b,b+A,a+A)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(x);g.boundingSphere=new THREE.Sphere(new V3(),1e6);return g}
/* ---------- langit ---------- */
const SKYF=COMMON+`varying vec3 vD;uniform float uDisc;uniform vec4 eDisc;
float cl(vec2 p){return texture2D(tN,p).r*.62+texture2D(tN,p*2.7+.3).g*.27+texture2D(tN,p*7.1).r*.13;}
void main(){vec3 d=normalize(vD);vec3 c=skyDir(d);float sd=max(dot(d,uSun),0.);
 if(d.y>.0){vec2 p=d.xz/(d.y+.16)*.085+uTime*.0006;
  float n=cl(p),n2=cl(p+normalize(uSun.xz)*.018);float cov=smoothstep(.0,.12,d.y);
  float a=smoothstep(eP.x,eP.x+.22,n)*cov*tNOISE;
  float lit=clamp(.55+(n-n2)*4.2,0.,1.);
  vec3 flatC=vec3(.93,.95,.98);
  vec3 dusk=mix(eCD,eCL,lit);
  float thin=1.-smoothstep(.5,.86,n);
  dusk+=tSSS*(eG0*7.*pow(sd,5.)*thin*1.1+eCL*thin*.18+uFlash*eCL*2.5*smoothstep(.45,.8,n2));
  c=mix(c,mix(flatC,dusk,tHDRI),a*mix(.85,.92,tHDRI));}
 else c=mix(c,mix(vec3(.25,.45,.6),eH1*.35,tHDRI),smoothstep(0.,-.25,d.y));
 float dk=smoothstep(eDisc.w,eDisc.w+(1.-eDisc.w)*.55,dot(d,uSun));
 if(eP.z>0.){c+=eP.z*tHDRI*step(0.,d.y)*(vec3(.75,.85,1.1)*smoothstep(.93,1.,textureLod(tN,d.xz/(d.y+.55)*1.7,0.).a)*smoothstep(.45,.7,cl(d.xz*.4+d.y))*2.2+vec3(.03,.035,.06)*smoothstep(.42,.7,cl(d.xz*.23+.4)));dk*=.55+.6*texture2D(tN,d.xy*9.).r;}
 float occ=1.-eP.w*.95;c+=occ*uDisc*mix(vec3(.6),eDisc.rgb,tHDRI)*dk;
 gl_FragColor=vec4(c,1.);}`;
const skyMat=d=>new THREE.ShaderMaterial({uniforms:{...U,uDisc:{value:d}},side:THREE.BackSide,depthWrite:false,vertexShader:`varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,fragmentShader:SKYF});
const sky=new THREE.Mesh(new THREE.SphereGeometry(100,48,32),skyMat(1));sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);
/* ---------- cahaya ---------- */
export const sun=new THREE.DirectionalLight(0xffffff,2),hemi=new THREE.HemisphereLight(0xffffff,0x9fb8b0,2),boom=new THREE.PointLight(0xff8a3c,0,420,1.6);
sun.castShadow=true;{const c=sun.shadow.camera,k=360;c.left=c.bottom=-k;c.right=c.top=k;c.near=10;c.far=2600;sun.shadow.mapSize.set(touch?1024:2048,touch?1024:2048);sun.shadow.radius=2.4;sun.shadow.bias=-.0006;sun.shadow.normalBias=1.1}
scene.add(sun,sun.target,hemi,boom);

/* ---------- jalur & medan ---------- */
export const PX=s=>120*Math.sin(s/900)+60*Math.sin(s/410+1);
export const PD=s=>120/900*Math.cos(s/900)+60/410*Math.cos(s/410+1);
export function height(u,s){const x=PX(s)+u,d=Math.abs(u),side=u<0?31:77;
 const amp=.3+.9*ss(-.35,.45,gn(s/1500+side,side*.37)), m=ss(105,430,d+gn(x/170,s/170)*95);
 const r=1-Math.abs(fbm(x/620+side,s/620,4))*2.1, hill=Math.pow(clamp(r,0,1),2.1)*430+60*(.5+gn(x/140,s/140));
 return -16+m*(18+amp*hill)+m*fbm(x/42,s/42,3)*16}
const GROUND=`
uniform sampler2D tR;uniform float uTree;
vec4 tri(sampler2D t,vec3 p,vec3 w){return texture2D(t,p.zy)*w.x+texture2D(t,p.xz)*w.y+texture2D(t,p.xy)*w.z;}
vec3 triN(vec3 p,vec3 n,vec3 w,float k){vec3 a=texture2D(tR,p.zy).xyz*2.-1.,b=texture2D(tR,p.xz).xyz*2.-1.,c=texture2D(tR,p.xy).xyz*2.-1.;
 return normalize(n+k*(vec3(0.,a.y,a.x)*w.x+vec3(b.x,0.,b.y)*w.y+vec3(c.x,c.y,0.)*w.z));}`;
const groundMat=tree=>patch(new THREE.MeshStandardMaterial({roughness:1,metalness:0}),{decl:GROUND+'float rk=0.;float wet=0.;',
 color:`vec3 tw=pow(abs(wN),vec3(4.));tw/=tw.x+tw.y+tw.z;
 vec4 n1=tri(tN,vW*.0045,tw),n2=tri(tN,vW*.031,tw),n3=tri(tN,vW*.17,tw);
 float hgt=vW.y,slope=wN.y;
 vec3 jungle=mix(vec3(.020,.050,.014),vec3(.085,.135,.026),smoothstep(.25,.8,n2.r*.6+n3.g*.5))*(.65+.8*n1.r);
 vec4 st=tri(tN,vW*vec3(.013,.0032,.013),tw),s2=tri(tN,vW*vec3(.05,.011,.05),tw);vec3 rock=mix(vec3(.11,.095,.088),vec3(.40,.35,.30),smoothstep(.25,.8,st.r*.65+s2.g*.35));rock=mix(rock,rock*vec3(.62,.66,.58),smoothstep(.5,.75,n1.g));
 vec3 sand=mix(vec3(.50,.38,.25),vec3(.66,.52,.36),n3.r);
 ${tree?`rk=0.;vec3 al=jungle*(1.1+.9*fract(vW.x*.0+n1.g*3.));cav=mix(.38,1.,smoothstep(-.6,.7,vON.y));`:`
 rk=smoothstep(.78,.60,slope+(n2.r-.5)*.42);rk=max(rk,smoothstep(330.,420.,hgt+n1.r*120.)*.8);
 vec3 al=mix(jungle,rock,rk);float sd1=smoothstep(7.5,2.,hgt+(n2.r-.5)*7.)*smoothstep(.55,.8,slope);al=mix(al,sand,sd1);
 wet=smoothstep(2.6,.4,hgt);al*=mix(1.,.45,wet*(1.-sd1*.5));cav=mix(mix(.5,1.,smoothstep(.25,.6,n2.r*.5+n3.g*.5)),mix(.55,1.,smoothstep(.3,.6,s2.r)),rk);`}
 vec3 fl=${tree?'vec3(.10,.42,.20)':'mix(vec3(.20,.50,.24),vec3(.80,.72,.50),smoothstep(4.,2.,hgt))'};
 if(hgt<0.){float a=exp(hgt*.16);vec3 sea=mix(vec3(.004,.045,.06),vec3(.05,.36,.34),a);al=mix(sea,al,a*a*.45);fl=mix(vec3(.12,.42,.62),vec3(.3,.7,.72),a);}
 diffuseColor.rgb=mix(fl,al,tNOISE);
 ${tree?'':`float fo=smoothstep(-1.9,-.1,hgt)*smoothstep(.75,.1,hgt)*smoothstep(.38,.62,n2.r*.6+n3.r*.5+.12*sin(uTime*1.3+n1.r*30.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.9),fo*tNOISE);`}`,
 rough:`roughnessFactor=mix(.5,mix(${tree?'.72':'mix(.86,.95,rk)'},.22,wet)-.15*(n3.g-.5),tROUGH);`,
 normal:`{float fd=1./(1.+dist*.0012);vec3 nn=triN(vW*vec3(.034,.013,.034),wN,tw,${tree?'1.1':'mix(.7,1.15,rk)/(1.+dist*.0016)'});nn=triN(vW*vec3(.0083,.0037,.0083),nn,tw,.9);${tree?'nn=triN(vW*.16,nn,tw,1.2*fd);':'nn=triN(vW*mix(vec3(.16),vec3(.11,.04,.11),rk),nn,tw,.75*fd*fd);'}
 wN=normalize(mix(wN,nn,tNORM));normal=normalize((viewMatrix*vec4(wN,0.)).xyz);}`,
 emis:`{float bk=pow(max(dot(-wV,uSun),0.),3.);float leaf=${tree?'1.':'(1.-rk)*step(2.,vW.y)'};
 glow+=tSSS*diffuseColor.rgb*leaf*(vec3(2.5,1.7,.3)*bk*(.35+.65*max(dot(wN,uSun)*.5+.5,0.))*mix(.3,.95,tHDRI)+vec3(.12,.12,.02))*mix(vec3(1.),eSp*vec3(1.05,1.5,2.),tHDRI);}`
},{uTree:{value:0}});
const gMat=groundMat(false),tMat=groundMat(true);gMat.userData.key='ground';tMat.userData.key='tree';

export const strips=[];
/* saat bos muncul, pilar di depan disingkirkan supaya arena lapang */
export const flags={pil:true};
export function openArena(s){flags.pil=false;for(const S of strips)S.pil=S.pil.filter(p=>{if(p.s<s+800)return true;p.q.visible=false;return false})}
const COL=touch?110:160,SEG=16,ROW=200,ROWS=19;
const colU=[...Array(COL+1)].map((_,i)=>{const t=i/COL*2-1;return t*330+t*t*t*2300});
const gIdx=[];for(let j=0;j<SEG;j++)for(let i=0;i<COL;i++){const a=j*(COL+1)+i,b=a+1,c=a+COL+1,d=c+1;gIdx.push(a,b,c,b,d,c)}
const treeGeo=(()=>{const g=new THREE.IcosahedronGeometry(1,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.28*gn(x*2.1+5,z*2.1+y*1.7);p.setXYZ(i,x*k,y*k*(y>0?.95:.6)+.35,z*k)}
 const n=p.array.slice();for(let i=0;i<n.length;i+=3){const l=Math.hypot(n[i],n[i+1]-.2,n[i+2]);n[i]/=l;n[i+1]=(n[i+1]-.2)/l;n[i+2]/=l}g.setAttribute('normal',new THREE.BufferAttribute(n,3));return g})();
const TREES=touch?90:210;
// pilar karst
function stackGeo(k){const g=new THREE.CylinderGeometry(1,1,1,22,18,false),p=g.attributes.position;
 for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i)+.5,z=p.getZ(i);const a=Math.atan2(z,x),r=Math.hypot(x,z);
  const prof=(.78+.34*ss(.02,.16,y)-.22*ss(.5,.93,y)-.45*ss(.88,1,y))*(1+.26*gn(Math.cos(a)*1.7+k*7,Math.sin(a)*1.7+y*2.2)+.1*gn(Math.cos(a)*5+k,Math.sin(a)*5+y*7));
  if(r>.01){x=Math.cos(a)*prof*r;z=Math.sin(a)*prof*r}p.setXYZ(i,x,y+(r<.5?.05:0)*(y>.9?1:0),z)}
 // satukan normal di sambungan
 g.deleteAttribute('uv');g.computeVertexNormals();const n=g.attributes.normal,m={};for(let i=0;i<p.count;i++){const q=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(3)).join();(m[q]??=[]).push(i)}
 for(const l of Object.values(m)){const v=new V3();l.forEach(i=>v.add(new V3().fromBufferAttribute(n,i)));v.normalize();l.forEach(i=>n.setXYZ(i,v.x,v.y,v.z))}return g}
const stackG=[1,2,3].map(stackGeo);
const tmpM=new THREE.Matrix4(),tmpQ=new THREE.Quaternion(),tmpE=new THREE.Euler(),va=new V3(),vb=new V3(),vc=new V3();
function makeStrip(){const g=new THREE.BufferGeometry(),n=(COL+1)*(SEG+1);g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setIndex(gIdx);
 const m=new THREE.Mesh(g,gMat);m.castShadow=m.receiveShadow=true;const t=new THREE.InstancedMesh(treeGeo,tMat,TREES);t.castShadow=t.receiveShadow=true;m.add(t);
 const st=[0,1].map(()=>{const q=new THREE.Mesh(stackG[0],gMat);q.castShadow=q.receiveShadow=true;m.add(q);return q});
 const hs=new THREE.InstancedMesh(houseGeo,houseMat,7);hs.castShadow=hs.receiveShadow=true;m.add(hs);scene.add(m);return{m,g,t,hs,st,i:-1,pil:[]}}
function fillHouses(S,s0){let c=0;if(sr()<.42){const sg=sr()<.5?-1:1,b=s0+sr()*120;for(let k=0;k<70&&c<7;k++){const u=sg*(88+sr()*90),s=b+sr()*75,h=height(u,s);if(h<-7||h>-.5)continue;const z=.9+sr()*.4;tmpM.compose(va.set(PX(s)+u,-.4,-(s-s0)),tmpQ.setFromEuler(tmpE.set(0,(sr()-.5)*1.2+(sg>0?-.5:.5),0)),vb.set(z,z,z));S.hs.setMatrixAt(c++,tmpM)}}
 S.hs.count=c;S.hs.instanceMatrix.needsUpdate=true;S.hs.computeBoundingSphere()}
const Hb=new Float32Array((COL+3)*(SEG+3));
function fillStrip(S,i){S.i=i;const s0=i*ROW,pos=S.g.attributes.position.array,nor=S.g.attributes.normal.array,ds=ROW/SEG,W=COL+3;
 const cu=k=>k<0?colU[0]*2-colU[1]:k>COL?colU[COL]*2-colU[COL-1]:colU[k];
 for(let j=-1;j<=SEG+1;j++)for(let k=-1;k<=COL+1;k++)Hb[(j+1)*W+k+1]=height(cu(k),s0+j*ds);
 let q=0;for(let j=0;j<=SEG;j++){const s=s0+j*ds,px=PX(s),dx=PD(s);for(let k=0;k<=COL;k++){const c=(j+1)*W+k+1;pos[q]=px+colU[k];pos[q+1]=Hb[c];pos[q+2]=-(j*ds);
  const hu=(Hb[c+1]-Hb[c-1])/(cu(k+1)-cu(k-1)),hs=(Hb[c+W]-Hb[c-W])/(2*ds)-hu*dx,l=Math.hypot(hu,1,hs);nor[q]=-hu/l;nor[q+1]=1/l;nor[q+2]=hs/l;q+=3}}
 S.g.attributes.position.needsUpdate=S.g.attributes.normal.needsUpdate=true;S.g.computeBoundingSphere();S.m.position.set(0,0,-s0);
 setSeed(i*7919+13);
 let c=0;for(let a=0;a<TREES*3&&c<TREES;a++){const sg=sr()<.5?-1:1,u=sg*(115+sr()*sr()*620),s=s0+sr()*ROW,h=height(u,s);if(h<6||h>300)continue;const h2=height(u+4,s);if(Math.abs(h2-h)>4.2)continue;
  const z=4.5+sr()*5.5;tmpM.compose(va.set(PX(s)+u,h-1,-(s-s0)),tmpQ.setFromEuler(tmpE.set(0,sr()*6.3,0)),vb.set(z,z*(.8+sr()*.6),z));S.t.setMatrixAt(c++,tmpM)}
 S.t.count=c;S.t.instanceMatrix.needsUpdate=true;S.t.computeBoundingSphere();
 fillHouses(S,s0);
 S.pil=[];S.st.forEach((q,n)=>{q.visible=i>4&&flags.pil&&sr()<(n?.45:.6);if(!q.visible)return;const sg=(i+n)%2?1:-1,u=sg*(n?48+sr()*60:95+sr()*90),s=s0+30+sr()*140,r=13+sr()*13,h=55+sr()*85;q.geometry=stackG[sr()*3|0];q.position.set(PX(s)+u,-6,-(s-s0));q.scale.set(r,h+6,r*(.8+sr()*.4));q.rotation.y=sr()*6;S.pil.push({q,u,s,r:r*1.02,h})})}
for(let i=0;i<ROWS;i++)strips.push(makeStrip());
export function terrain(s,max=1){const a=Math.floor((s-260)/ROW);for(let i=a;i<a+ROWS;i++){const S=strips[((i%ROWS)+ROWS)%ROWS];if(S.i!==i){fillStrip(S,i);if(--max<=0)return}}}

/* ---------- laut + pantulan ---------- */
export const reflRT=new THREE.WebGLRenderTarget(512,512,{type:THREE.HalfFloatType}),reflM=new THREE.Matrix4(),vcam=new THREE.PerspectiveCamera();
export const sea=new THREE.Mesh(seaGeo(),new THREE.ShaderMaterial({transparent:true,uniforms:{...U,tRef:{value:reflRT.texture},uRM:{value:reflM}},
 vertexShader:`uniform mat4 uRM;uniform float uTime,uWave;varying vec3 vW;varying vec4 vR;${SWELL}void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vR=uRM*w;w.y+=swell(w.xz).x*uWave/(1.+length(position.xz)*.004);gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:COMMON+SWELL+`uniform sampler2D tRef,tW;uniform float uWave;varying vec3 vW;varying vec4 vR;
 void main(){vec3 v=cameraPosition-vW;float l=length(v);v/=l;
 vec2 p=vW.xz;vec2 a=texture2D(tW,p*.011+uTime*vec2(.012,.02)).xy-.5,b=texture2D(tW,p*.043-uTime*vec2(.03,.017)).xy-.5,c=texture2D(tW,p*.0021+uTime*.003).xy-.5;
 float fd=1./(1.+l*.0035);vec2 w=(a*.55+b*.5*fd+c*.5)*tNORM;float patchy=texture2D(tN,p*.0009).r;w*=mix(1.,.45+1.1*patchy,tNOISE);
 vec3 sw=swell(p);w+=sw.yz*uWave*.55*fd*tNORM;w*=mix(1.,1.45,clamp(uWave-1.,0.,1.));vec3 n=normalize(vec3(w.x*.42,1.,w.y*.42));float ndv=clamp(dot(n,v),0.,1.);
 float F=.025+.975*pow(1.-ndv,mix(3.2,4.6,tREFL));F=min(F,.93);
 vec3 r=reflect(-v,n);r.y=abs(r.y);
 vec3 plain=mix(vec3(.30,.60,.78),skyDir(r)*vec3(.62,.7,.8),tHDRI);
 vec2 q=vR.xy/vR.w;q+=w*vec2(.07,.13)*(.35+.65*fd);vec3 mir=texture2D(tRef,clamp(q,.002,.998)).rgb;
 vec3 rf=mix(plain,min(mir,vec3(4.)),tREFL);
 vec3 deep=mix(vec3(.10,.40,.60),eDp,max(tHDRI,.0)*tNOISE);
 float bk=pow(max(dot(-v,normalize(vec3(uSun.x,0.,uSun.z))),0.),4.);
 deep+=tSSS*eSs*(.10+bk*smoothstep(-.05,.35,a.y+b.y*.7)*1.1)*mix(.3,1.,tHDRI);
 vec3 col=mix(deep,rf,F);
 float sp=max(dot(reflect(-v,normalize(vec3(w.x*.9,1.,w.y*.9))),uSun),0.);
 col+=tHDRI*mix(eSp*.5*pow(sp,18.)*.35,eSp*(9.*pow(sp,260.)*1.2+pow(sp,30.)*.28),tROUGH);
 float cap=smoothstep(.62,.95,texture2D(tN,p*.012+uTime*.006).r*.75+sw.x*.10*uWave+a.x*.5)*smoothstep(1.1,2.,uWave)*fd;col=mix(col,eCL*.9+.1,cap*.75*tNOISE);
 float al=mix(.62,1.,clamp(F*1.5+l*.0006,0.,1.));
 gl_FragColor=vec4(haze(col,vW),al);}`}));
sea.renderOrder=2;scene.add(sea);
const rp=new THREE.Plane(),rv=new THREE.Vector4(),rq=new THREE.Vector4(),rmat=new THREE.Matrix4(),UP=new V3(0,1,0);
export function renderReflection(){rmat.extractRotation(cam.matrixWorld);const p=va.setFromMatrixPosition(cam.matrixWorld);
 const look=vb.set(0,0,-1).applyMatrix4(rmat).add(p);look.y*=-1;vcam.position.set(p.x,-p.y,p.z);vcam.up.set(0,1,0).applyMatrix4(rmat).reflect(UP);vcam.lookAt(look);vcam.near=cam.near;vcam.far=cam.far;vcam.updateMatrixWorld();vcam.projectionMatrix.copy(cam.projectionMatrix);
 reflM.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(vcam.projectionMatrix).multiply(vcam.matrixWorldInverse);
 rp.setFromNormalAndCoplanarPoint(UP,vc.set(0,-.3,0)).applyMatrix4(vcam.matrixWorldInverse);rv.set(rp.normal.x,rp.normal.y,rp.normal.z,rp.constant);const e=vcam.projectionMatrix.elements;
 rq.set((Math.sign(rv.x)+e[8])/e[0],(Math.sign(rv.y)+e[9])/e[5],-1,(1+e[10])/e[14]);rv.multiplyScalar(2/rv.dot(rq));e[2]=rv.x;e[6]=rv.y;e[10]=rv.z+1;e[14]=rv.w;
 sea.visible=false;const au=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;R.setRenderTarget(reflRT);R.clear();R.render(scene,vcam);R.shadowMap.autoUpdate=au;sea.visible=true}


/* ---------- suasana ---------- */
// H: cakrawala, M: tengah langit (sisi matahari, sisi sebaliknya), Z: puncak, G: pendar, CL/CD: awan terang/gelap
export const ENV={
 senja:{sun:[.2,.235,-1],H:[[1.12,.52,.24],[.42,.33,.46]],M:[[.72,.47,.44],[.24,.28,.46]],Z:[.075,.165,.36],G:[[.375,.155,.05],[1.6,.85,.35]],CL:[1.25,.66,.42],CD:[.30,.25,.36],dp:[.006,.060,.075],ss:[.02,.30,.24],disc:[26,13,5,.99955],li:[1,.56,.27],lp:5.2,ex:1,ray:[.62,.30,.13]},
 fajar:{sun:[-.32,.19,-1],H:[[1.05,.56,.46],[.36,.40,.58]],M:[[.60,.46,.62],[.24,.33,.56]],Z:[.085,.19,.42],G:[[.30,.13,.09],[1.5,.8,.55]],CL:[1.22,.74,.68],CD:[.33,.33,.50],dp:[.008,.070,.10],ss:[.03,.27,.27],disc:[24,13,8,.9995],li:[1,.64,.50],lp:4.7,ex:1.02,ray:[.52,.27,.20]},
 siang:{sun:[.35,.8,-1],H:[[.62,.80,.95],[.48,.68,.90]],M:[[.27,.52,.86],[.19,.44,.80]],Z:[.045,.18,.52],G:[[.16,.15,.12],[1.5,1.45,1.3]],CL:[1.30,1.28,1.24],CD:[.52,.60,.74],dp:[.003,.115,.15],ss:[.02,.42,.38],disc:[30,28,24,.9996],li:[1,.94,.83],lp:5.6,ex:.86,ray:[.3,.3,.27],haze:.8},
 badai:{sun:[.25,.5,-1],H:[[.30,.345,.375],[.17,.20,.235]],M:[[.17,.205,.235],[.115,.14,.17]],Z:[.07,.088,.105],G:[[.07,.075,.08],[.1,.11,.12]],CL:[.42,.47,.52],CD:[.075,.09,.11],dp:[.008,.042,.05],ss:[.01,.12,.12],disc:[2,2,2.2,.9995],li:[.68,.80,1],lp:1.7,ex:1.45,ray:[.12,.13,.15],cov:.34,haze:1.7,rain:1,wave:2.1},
 malam:{sun:[-.22,.42,-1],H:[[.075,.115,.19],[.035,.055,.10]],M:[[.032,.055,.11],[.020,.034,.072]],Z:[.007,.013,.034],G:[[.045,.060,.090],[.30,.37,.5]],CL:[.20,.26,.37],CD:[.018,.026,.045],dp:[.002,.014,.026],ss:[.004,.06,.08],disc:[5,5.8,7,.9989],li:[.56,.72,1],lp:1.5,ex:1.3,ray:[.12,.16,.25],stars:1,night:1,haze:.9},
 bara:{sun:[.12,.15,-1],H:[[.80,.20,.07],[.20,.095,.115]],M:[[.30,.115,.10],[.115,.07,.10]],Z:[.040,.030,.058],G:[[.27,.075,.02],[1.5,.5,.17]],CL:[.95,.27,.12],CD:[.095,.05,.065],dp:[.014,.022,.028],ss:[.10,.08,.05],disc:[26,7,2,.9992],li:[1,.46,.24],lp:3.8,ex:1,ray:[.36,.11,.04],cov:.44,haze:1.05,ember:1,night:.6,volcano:1}};
export const env={cur:'senja',ex:1,ray:new V3(),amb:1};
let pm=null,envRT=null;const bakeS=new THREE.Scene();bakeS.add(new THREE.Mesh(new THREE.SphereGeometry(100,48,32),skyMat(0)));
export function setEnv(k){const e=ENV[k];env.cur=k;env.def=e;SUN.set(...e.sun).normalize();const s=(n,a)=>U[n].value.set(...a);
 s('eH0',e.H[0]);s('eH1',e.H[1]);s('eM0',e.M[0]);s('eM1',e.M[1]);s('eZ',e.Z);s('eG0',e.G[0]);s('eG1',e.G[1]);s('eCL',e.CL);s('eCD',e.CD);s('eDp',e.dp);s('eSs',e.ss);s('eDisc',e.disc);s('eSp',e.li);
 U.eP.value.set(e.cov??.5,e.haze??1,e.stars??0,e.rain??0);U.uNight.value=e.night??0;U.uWave.value=e.wave??.9;U.uFlash.value=0;env.ex=e.ex;env.ray.set(...e.ray);
 const sp=U.eSp.value;sp.multiplyScalar(e.lp/5.2);
 const t=[...T];T.fill(1);pm??=new THREE.PMREMGenerator(R);const old=envRT;envRT=pm.fromScene(bakeS,.02,.1,200);scene.environment=envRT.texture;old?.dispose();for(let i=0;i<12;i++)T[i]=t[i];
 cB.setRGB(...e.li);env.lp=e.lp;rain.visible=!!(e.rain||e.ember);rg.instanceCount=e.ember?RN*.45|0:RN;rain.material.uniforms.kind.value=e.ember?1:0;volcano.visible=!!e.volcano}
const cA=new THREE.Color(1,1,1),cB=new THREE.Color();
export function lights(s,u){const h=T[4],f=U.uFlash.value;sky.position.copy(cam.position);sea.position.set(Math.round(cam.position.x),0,Math.round(cam.position.z));
 sun.color.lerpColors(cA,cB,h);sun.intensity=lerp(1.9,env.lp,h);hemi.intensity=lerp(2.1,.22*Math.min(1,env.lp/3)+f*1.6,h);scene.environmentIntensity=h*.95;sun.shadow.intensity=T[5];
 const tx=1.4,cx=Math.round((PX(s+210)+u*.5)/tx)*tx,cz=Math.round(-(s+210)/tx)*tx;sun.target.position.set(cx,20,cz);sun.position.copy(sun.target.position).addScaledVector(SUN,1500);
 volcano.position.set(cam.position.x-1500,-20,cam.position.z-5200)}

/* hujan dan bara: garis-garis kecil yang mengelilingi kamera */
const RN=touch?700:2600,rg=new THREE.InstancedBufferGeometry();rg.index=new THREE.BufferAttribute(new Uint16Array([0,1,2,0,2,3]),1);rg.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,0,0,1,0,0,1,1,0,-1,1,0]),3));
rg.setAttribute('sd',new THREE.InstancedBufferAttribute(Float32Array.from({length:RN*3},Math.random),3));rg.instanceCount=RN;
const rain=new THREE.Mesh(rg,new THREE.ShaderMaterial({side:THREE.DoubleSide,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,uniforms:{...U,off:{value:new V3()},rv:{value:new V3()},kind:{value:0}},
 vertexShader:`attribute vec3 sd;uniform vec3 off,rv;uniform float kind,uTime;varying float a;varying vec2 q;void main(){vec3 B=vec3(90.,60.,110.);vec3 p=mod(sd*B-off,B)-B*vec3(.5,.5,.9);
 if(kind>.5)p+=vec3(sin(uTime*2.+sd.x*40.),cos(uTime*1.7+sd.y*40.),0.)*1.5;vec4 v0=viewMatrix*vec4(p+cameraPosition,1.),v1=viewMatrix*vec4(p+cameraPosition+rv*(kind>.5?.006:.018),1.);
 vec2 d=normalize(v1.xy/-v1.z-v0.xy/-v0.z+1e-5);vec4 v=mix(v0,v1,position.y);v.xy+=vec2(-d.y,d.x)*position.x*(kind>.5?.034:.028);a=smoothstep(6.,17.,-v0.z)*(1.-smoothstep(40.,95.,-v0.z))*step(1.,-v1.z);q=position.xy;gl_Position=projectionMatrix*v;}`,
 fragmentShader:COMMON+`uniform float kind;varying float a;varying vec2 q;void main(){vec3 c=kind>.5?vec3(4.,1.1,.2):eCL*.95+uFlash;gl_FragColor=vec4(c*a*(1.-abs(q.x))*tPART,0.);}`}));
rain.frustumCulled=false;rain.renderOrder=8;scene.add(rain);
/* kilat */
const bp=new Float32Array(26*6),bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(bp,3));{const x=[];for(let i=0;i<25;i++)x.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);bg.setIndex(x)}
const bolt=new THREE.Mesh(bg,new THREE.MeshBasicMaterial({color:new THREE.Color(16,18,26),side:THREE.DoubleSide,fog:false}));bolt.frustumCulled=false;bolt.visible=false;scene.add(bolt);
let nextBolt=3,boltT=0;const ro=new V3();
export function weather(dt,onThunder){const e=env.def;if(!e)return;
 if(rain.visible){const v=rain.material.uniforms.rv.value.set(e.ember?6:4,e.ember?5:-62,G.vel);ro.set((ro.x-v.x*dt)%90,(ro.y-v.y*dt)%60,(ro.z-v.z*dt)%110);rain.material.uniforms.off.value.copy(ro)}
 U.uFlash.value*=Math.exp(-dt*7);boltT-=dt;bolt.visible=boltT>0&&T[4]>.5;
 if(e.rain&&(nextBolt-=dt)<0){nextBolt=rnd(3,8);boltT=.2;U.uFlash.value=rnd(.8,1.5);setTimeout(()=>{U.uFlash.value+=.7},110);const x=cam.position.x+rnd(-1300,1300),z=cam.position.z-rnd(1700,2800);let a=x,b=z;for(let i=0;i<26;i++){const y=900*(1-i/25),w=5*(1-i/30);bp.set([a-w,y,b,a+w,y,b],i*6);a+=rnd(-46,46);b+=rnd(-20,20)}bg.attributes.position.needsUpdate=true;onThunder?.(clamp((x-cam.position.x)/900,-1,1))}}
/* gunung api di kejauhan */
const volcano=(()=>{const g=new THREE.CylinderGeometry(150,2300,1250,72,40,true).translate(0,625,0),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/1250,a=Math.atan2(p.getZ(i),p.getX(i)),r=Math.hypot(p.getX(i),p.getZ(i))*(1-.34*Math.sin(y*3.14))*(1+.14*gn(Math.cos(a)*4+9,Math.sin(a)*4+y*2)+.05*gn(Math.cos(a)*13,Math.sin(a)*13));p.setXYZ(i,Math.cos(a)*r,p.getY(i)+(y>.98?50*gn(Math.cos(a)*3,Math.sin(a)*3):0),Math.sin(a)*r)}g.computeVertexNormals();
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,vertexShader:`varying vec3 vW,vP,vN;void main(){vP=position;vN=normal;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:COMMON+`varying vec3 vW,vP,vN;void main(){float h=vP.y/1250.,a=atan(vP.z,vP.x);float n=texture2D(tN,vec2(a*1.6,h*1.1)).r,m=texture2D(tN,vec2(a*3.2+n*.5,h*.8-uTime*.008)).b;vec3 c=mix(vec3(.05,.03,.035),vec3(.13,.07,.06),n)*(.4+.8*max(dot(normalize(vN),uSun),0.));
 float l=smoothstep(.72,.93,m)*smoothstep(.15,.9,h)*step(.5,n+h*.35);c=mix(vec3(.18,.35,.22),c+vec3(9.,1.5,.15)*l+vec3(3.,.5,.06)*smoothstep(.9,1.,h),tNOISE);vec3 z=haze(c,vW);gl_FragColor=vec4(mix(c,z,.72)+vec3(2.,.3,.03)*l*.5*tNOISE,1.);}`}));m.frustumCulled=false;m.visible=false;scene.add(m);return m})();
/* burung */
const BN=touch?14:34,bird=new THREE.InstancedMesh(new THREE.BufferGeometry(),new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:U,vertexShader:`uniform float uTime;varying vec3 vW;void main(){float id=float(gl_InstanceID);vec3 p=position;p.y+=abs(p.x)*sin(uTime*9.+id*1.7)*.55;vec4 w=modelMatrix*instanceMatrix*vec4(p,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:COMMON+`varying vec3 vW;void main(){gl_FragColor=vec4(haze(mix(vec3(.9),eCL*.35+.02,tHDRI),vW),1.);}`}),BN);
bird.geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array([0,0,-.7,0,0,.5,1.9,0,.3,0,0,.5,0,0,-.7,-1.9,0,.3]),3));bird.frustumCulled=false;scene.add(bird);
const flock={s:-1e9,u:0,y:0};const bm=new THREE.Matrix4();
export function birds(s,dt){if(env.def?.rain||env.def?.night){bird.count=0;return}bird.count=BN;if(flock.s<s-60){flock.s=s+rnd(1300,2600);flock.u=rnd(-90,90);flock.y=rnd(28,95);flock.v=rnd(-7,7)}flock.u+=flock.v*dt;for(let i=0;i<BN;i++){const k=(i+1)>>1,q=i%2?1:-1,z=flock.s-k*4.6+Math.sin(i*3.1)*3;bm.makeRotationY(-flock.v*.15).setPosition(PX(z)+flock.u+q*k*4.2+Math.sin(i*7.7)*2,flock.y+Math.sin(G.now*.8+i)*1.4+Math.sin(i*5)*2,-z);bird.setMatrixAt(i,bm)}bird.instanceMatrix.needsUpdate=true}
export {sky};
