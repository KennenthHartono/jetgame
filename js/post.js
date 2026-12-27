// Pasca-proses: SSAO, motion blur, bloom, berkas cahaya, flare, gelombang kejut, dan color grade.
import {THREE,V3,R,scene,cam,U,T,SUN,G,clamp,ss,store,touch} from './core.js';
import {sun,env,lights,reflRT,renderReflection} from './world.js';
import {shocks} from './fx.js';
const va=new V3(),vb=new V3();
/* ---------- pasca-proses ---------- */
const HF=THREE.HalfFloatType,mk=(o={})=>new THREE.WebGLRenderTarget(4,4,{type:HF,depthBuffer:false,...o});
let rtS=null;const rtAO=mk({type:THREE.UnsignedByteType}),rtMB=mk(),rtB=[0,1,2,3,4].map(()=>mk()),rtU=[0,1,2,3].map(()=>mk()),rtR=mk();
const qs=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),qm=new THREE.Mesh(new THREE.PlaneGeometry(2,2));qm.frustumCulled=false;qs.add(qm);
const Q=(f,u)=>new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{uT:U.uT,uTime:U.uTime,...u},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;uniform float uT[12];uniform float uTime;float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}\n'+f});
const u=(v=null)=>({value:v}),PXS=new THREE.Vector2(),iP=new THREE.Matrix4(),iVP=new THREE.Matrix4(),pVP=new THREE.Matrix4();
const mAO=Q(`uniform sampler2D tD;uniform mat4 iP;uniform vec2 px;uniform float pf;
// Ambil kedalaman tepat di satu piksel. Buffer ini setengah resolusi, jadi pusat pikselnya jatuh di batas
// piksel penuh; tanpa geseran +.25 pembulatannya goyah dan muncul garis-garis mendatar.
vec3 at(ivec2 i){i=clamp(i,ivec2(0),textureSize(tD,0)-1);vec4 a=iP*vec4((vec2(i)+.5)*px*2.-1.,texelFetch(tD,i,0).r*2.-1.,1.);return a.xyz/a.w;}
vec3 vp(vec2 q){return at(ivec2(floor(q/px+.25)));}
void main(){ivec2 c=ivec2(floor(v/px+.25));float d=texelFetch(tD,c,0).r;if(d>=.99999||uT[3]<.01){gl_FragColor=vec4(1.);return;}vec3 p=at(c);float z=-p.z;
 vec3 l=p-at(c-ivec2(1,0)),r=at(c+ivec2(1,0))-p,b=p-at(c-ivec2(0,1)),t=at(c+ivec2(0,1))-p;
 vec3 n=normalize(cross(abs(l.z)<abs(r.z)?l:r,abs(b.z)<abs(t.z)?b:t));
 float rad=clamp(z*.055,.9,26.),rs=min(rad*pf/z,.16);float a=ign(gl_FragCoord.xy)*6.283,o=0.;
 for(int i=0;i<12;i++){float k=(float(i)+.5)/12.;a+=2.399963;vec3 q=vp(v+vec2(cos(a)*px.x/px.y,sin(a))*rs*k)-p;float L=dot(q,q);o+=max(dot(q,n)-.03*rad-.0012*z,0.)/(sqrt(L)+1e-3)*smoothstep(rad*rad*2.2,0.,L);}
 float ao=clamp(1.-o/12.*2.6,0.,1.);gl_FragColor=vec4(mix(ao,1.,smoothstep(500.,1500.,z)));}`,{tD:u(),iP:u(iP),px:u(new THREE.Vector2),pf:u(1)});
const mMB=Q(`uniform sampler2D tC,tD,tA;uniform mat4 iVP,pVP;uniform vec2 apx;uniform float sh;
vec3 S(vec2 q){return texture2D(tC,q).rgb;}
void main(){vec4 c=texture2D(tC,v);if(!(c.r+c.g+c.b<1e4))c=vec4(1.,.6,.3,0.);float d=texture2D(tD,v).r;vec3 col=c.rgb;
 if(uT[10]>.01&&c.a>.3){vec4 w=iVP*vec4(v*2.-1.,d*2.-1.,1.);vec4 p=pVP*vec4(w.xyz/w.w,1.);vec2 ve=(v-(p.xy/p.w*.5+.5))*sh*uT[10];float L=length(ve);ve*=min(1.,.075/max(L,1e-5));
 if(L>.0008){float j=ign(gl_FragCoord.xy)-.5,n=1.;for(int i=0;i<12;i++){vec2 q=v+ve*((float(i)+j+.5)/12.-.5);vec4 s=texture2D(tC,q);float k=step(.3,s.a)*step(s.r+s.g+s.b,1e4);col+=k>0.?s.rgb:vec3(0.);n+=k;}col/=n;}}
 float a=0.;for(int i=0;i<4;i++)a+=texture2D(tA,v+(vec2(float(i&1),float(i>>1))*2.-1.)*apx).r;a*=.25;
 float lum=dot(col,vec3(.3,.6,.1));gl_FragColor=vec4(col*mix(1.,mix(a,1.,smoothstep(1.2,3.,lum)),uT[3]),1.);}`,{tC:u(),tD:u(),tA:u(rtAO.texture),iVP:u(iVP),pVP:u(pVP),apx:u(new THREE.Vector2),sh:u(.5)});
const mBr=Q(`uniform sampler2D tC,tD;void main(){vec3 c=min(texture2D(tC,v).rgb,vec3(14.));float l=max(c.r,max(c.g,c.b));float s=step(.99999,texture2D(tD,v).r);gl_FragColor=vec4(c*smoothstep(.95,2.2,l),s*min(l,5.));}`,{tC:u(rtMB.texture),tD:u()});
const mDn=Q(`uniform sampler2D tC;uniform vec2 px;void main(){gl_FragColor=(texture2D(tC,v+px*vec2(-.75,-.75))+texture2D(tC,v+px*vec2(.75,-.75))+texture2D(tC,v+px*vec2(-.75,.75))+texture2D(tC,v+px*vec2(.75,.75)))*.25;}`,{tC:u(),px:u(new THREE.Vector2)});
const mUp=Q(`uniform sampler2D tC,tB;uniform vec2 px;void main(){vec4 a=vec4(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)a+=texture2D(tC,v+px*vec2(float(x),float(y)))*(x==0?2.:1.)*(y==0?2.:1.);gl_FragColor=a/16.+texture2D(tB,v);}`,{tC:u(),tB:u(),px:u(new THREE.Vector2)});
const mRay=Q(`uniform sampler2D tC;uniform vec2 sp;uniform float on;void main(){if(on*uT[9]<.01){gl_FragColor=vec4(0.);return;}vec2 d=(sp-v)*.85/36.;vec2 q=v+d*ign(gl_FragCoord.xy);float a=0.,w=1.;for(int i=0;i<36;i++){vec2 c=clamp(q,0.,1.);a+=max(texture2D(tC,c).a-.75,0.)*w;w*=.965;q+=d;}gl_FragColor=vec4(a/36.*on);}`,{tC:u(),sp:u(new THREE.Vector2),on:u(0)});
const mF=Q(`uniform sampler2D tC,tB,tY;uniform vec2 sp;uniform float asp,hurt,ex,occ,rain,boost;uniform vec3 ry3;uniform vec4 shk[4];uniform vec4 heat;uniform sampler2D tN;uniform vec2 px;
vec3 aces(vec3 x){x*=.78;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(max(c,1e-4),vec3(1./2.4))-.055,step(.0031308,c));}
void main(){float g=uT[11];vec2 o=v-.5,w=v;vec3 c;
 for(int i=0;i<4;i++)if(shk[i].w>0.){vec2 d=(v-shk[i].xy)*vec2(asp,1.);float l=length(d),k=exp(-pow((l-shk[i].z)*(26./(.35+shk[i].z)),2.));w-=normalize(d+1e-5)*k*shk[i].w*.05*uT[8];}
 {vec2 d=(v-heat.xy)*vec2(asp,1.);float k=smoothstep(heat.z,0.,length(d*vec2(1.,.55)+vec2(0.,heat.z*.3)))*heat.w*uT[8];w+=(texture2D(tN,v*vec2(3.*asp,3.)+vec2(0.,uTime*1.4)).rg-.5)*k*.011;}
 if(rain>0.){vec2 q=v*vec2(asp,1.)*2.6;q.y+=uTime*.035;vec4 n=texture2D(tN,q*.5);float r=smoothstep(.62,.90,texture2D(tN,q*.9+.2).r);w+=(n.rg-.5)*r*.045*rain*uT[8];}
 vec2 ca=o*dot(o,o)*(.006+hurt*.05+boost*.010)*g;c.r=texture2D(tC,w-ca).r;c.g=texture2D(tC,w).g;c.b=texture2D(tC,w+ca).b;
 vec3 bl=(texture2D(tC,w+vec2(px.x,0.)).rgb+texture2D(tC,w-vec2(px.x,0.)).rgb+texture2D(tC,w+vec2(0.,px.y)).rgb+texture2D(tC,w-vec2(0.,px.y)).rgb)*.25;c=max(c+clamp(c-bl,-.12,.12)*.55*g,0.);
 float ry=texture2D(tY,v).r;float sd=length((v-sp)*vec2(asp,1.));
 c+=texture2D(tB,v).rgb*.10*mix(.35,1.,uT[9]);c+=uT[9]*ry*ry3*(.45+.75*exp(-sd*2.2));
 if(occ>.01){vec3 fl=vec3(0.);for(int i=0;i<4;i++){float f=float(i);vec2 gp=.5-(sp-.5)*(.35+f*.42);float r=.035+.045*fract(f*.618+.2);float l=length((v-gp)*vec2(asp,1.));fl+=(.5+.5*cos(vec3(0.,2.1,4.2)+f*1.7))*smoothstep(r,r*.82,l)*(.35+.65*smoothstep(0.,r,l));}fl+=vec3(.6,.75,1.)*exp(-abs(v.y-sp.y)*130.)*exp(-abs(v.x-sp.x)*3.2)*1.6;c+=fl*ry3*occ*.22*uT[9]*g;}
 vec3 raw=clamp(c*mix(1.,ex,.0),0.,1.);vec3 f=c*1.12*ex;f=aces(f);float l=dot(f,vec3(.25,.65,.1));
 f=mix(f,f*vec3(.86,1.0,1.10)+vec3(0.,.010,.018),smoothstep(.5,.0,l));f=mix(f,f*vec3(1.07,1.,.90),smoothstep(.35,.95,l));
 f=mix(vec3(l),f,1.14);f=mix(f,f*f*(3.-2.*f),.28);f*=1.-.42*smoothstep(.28,.95,length(o*vec2(min(asp,1.5),1.)));
 c=mix(raw,clamp(f,0.,1.),g);c=srgb(c);c+=(ign(gl_FragCoord.xy+fract(uTime*7.)*91.)-.5)*mix(.004,.028,g);gl_FragColor=vec4(c,1.);}`,{tC:u(rtMB.texture),tB:u(rtU[0].texture),tY:u(rtR.texture),sp:u(new THREE.Vector2),asp:u(1),hurt:u(0),ex:u(1),occ:u(0),rain:u(0),boost:u(0),ry3:u(new V3()),shk:u([0,1,2,3].map(()=>new THREE.Vector4())),heat:u(new THREE.Vector4()),tN:U.tN,px:u(new THREE.Vector2)});
function pass(m,rt){qm.material=m;R.setRenderTarget(rt);R.render(qs,qc)}


/* ---------- ukuran & kualitas ---------- */
export const Q_NAMES=['Otomatis','Tinggi','Sedang','Hemat'];
export const gfx={q:store.get('q',0),scale:1,W:1,H:1,fps:60};
const tier=()=>gfx.q||(touch?3:gfx.scale<.62?3:gfx.scale<.85?2:1);
let lastTier=0;
export function resize(){const W=gfx.W=innerWidth,H=gfx.H=innerHeight,t=lastTier=tier();const dpr=Math.min(devicePixelRatio||1,gfx.q===1?2:1.5),k=gfx.q?(t===3?Math.min(1,dpr*.7):dpr*(t===2?.85:1)):dpr*gfx.scale*(touch?.8:1);
 const w=Math.max(2,W*k|0),h=Math.max(2,H*k|0);R.setPixelRatio(1);R.setSize(w,h,false);rtS?.depthTexture.dispose();rtS?.dispose();
 rtS=new THREE.WebGLRenderTarget(w,h,{type:HF,samples:t===1?4:t===2?2:0,depthTexture:new THREE.DepthTexture(w,h,THREE.UnsignedIntType)});
 rtMB.setSize(w,h);const s=d=>[Math.max(1,w/d|0),Math.max(1,h/d|0)];rtAO.setSize(...s(2));rtB.forEach((r,i)=>r.setSize(...s(2<<i)));rtU.forEach((r,i)=>r.setSize(...s(2<<i)));rtR.setSize(...s(4));reflRT.setSize(...s(t===1?1.6:t===2?2:3));
 const sm=t===1?2048:1024;if(sun.shadow.mapSize.x!==sm){sun.shadow.mapSize.set(sm,sm);sun.shadow.map?.dispose();sun.shadow.map=null}
 mAO.uniforms.tD.value=mMB.uniforms.tD.value=mBr.uniforms.tD.value=rtS.depthTexture;mMB.uniforms.tC.value=rtS.texture;mAO.uniforms.px.value.set(1/w,1/h);mMB.uniforms.apx.value.set(1/w,1/h);mF.uniforms.px.value.set(1/w,1/h);cam.aspect=W/H}
let acc=0,cnt=0,warm=90,good=0,since=99,cap=1;
/* Resolusi menyesuaikan sendiri supaya tetap lancar. Frame yang tersendat jauh (kompilasi shader,
   tab di latar belakang) diabaikan, dan resolusi naik lagi begitu ada ruang. */
export function autoScale(raw){if(raw>.1||warm-->0)return;acc+=raw;if(++cnt<45)return;const f=acc/cnt;acc=cnt=0;gfx.fps=Math.round(1/f);if(gfx.q)return;const o=gfx.scale;since++;
 if(f>.0225){good=0;gfx.scale=Math.max(.42,o*(f>.035?.75:.87));if(since<4)cap=gfx.scale}
 else if(f<.0182&&o<cap){if(++good>3){good=since=0;gfx.scale=Math.min(cap,o*1.12)}}else good=0;
 if(Math.abs(o-gfx.scale)>.02)resize()}

/* ---------- satu frame ---------- */
const pCam=new V3(),pR=new THREE.Matrix4(),mA=new THREE.Matrix4(),mB=new THREE.Matrix4();let first=true,fr=0;
export const cutCam=()=>{first=true};
export function render(P,jet,dt,hurt){fr++;lights(P.s,P.u);
 if(T[6]>.01&&(lastTier!==3||fr%2))renderReflection();
 R.shadowMap.autoUpdate=lastTier!==3||fr%2===0;R.setRenderTarget(rtS);R.clear();R.render(scene,cam);
 /* matriks relatif kamera supaya presisi terjaga walau sudah terbang ratusan kilometer */
 iP.copy(cam.projectionMatrixInverse);mA.copy(cam.matrixWorldInverse).setPosition(0,0,0);mB.multiplyMatrices(cam.projectionMatrix,mA);iVP.copy(mB).invert();
 if(first){pR.copy(mB);pCam.copy(cam.position);first=false}pVP.copy(pR).multiply(mA.makeTranslation(cam.position.x-pCam.x,cam.position.y-pCam.y,cam.position.z-pCam.z));
 mAO.uniforms.pf.value=.5/Math.tan(cam.fov*Math.PI/360);mMB.uniforms.sh.value=clamp(.62*(1/60)/Math.max(dt,.004),.15,1.6)*(1+P.boost*.5);
 if(lastTier!==3)pass(mAO,rtAO);else{R.setRenderTarget(rtAO);R.setClearColor(0xffffff,1);R.clear();R.setClearColor(0,0)}
 pass(mMB,rtMB);pass(mBr,rtB[0]);for(let i=1;i<5;i++){mDn.uniforms.tC.value=rtB[i-1].texture;mDn.uniforms.px.value.set(1/rtB[i-1].width,1/rtB[i-1].height);pass(mDn,rtB[i])}
 let s=rtB[4];for(let i=3;i>=0;i--){mUp.uniforms.tC.value=s.texture;mUp.uniforms.tB.value=rtB[i].texture;mUp.uniforms.px.value.set(1/s.width,1/s.height);pass(mUp,rtU[i]);s=rtU[i]}
 va.copy(SUN).multiplyScalar(5000).add(cam.position).project(cam);const sp=mRay.uniforms.sp.value.set(va.x*.5+.5,va.y*.5+.5);vb.set(0,0,-1).applyQuaternion(cam.quaternion);const on=ss(.3,.75,vb.dot(SUN));mRay.uniforms.on.value=T[4]*on+(1-T[4])*.25*on;mRay.uniforms.tC.value=rtB[1].texture;pass(mRay,rtR);
 const f=mF.uniforms;f.sp.value.copy(sp);f.asp.value=cam.aspect;f.ex.value=1+(env.ex-1)*T[4];f.ry3.value.copy(env.ray);f.rain.value=env.def.rain||0;f.boost.value=P.boost;f.hurt.value=hurt;f.occ.value=on*T[4]*(env.def.rain?0:1)*(Math.abs(va.x)<1.1&&Math.abs(va.y)<1.1?1:0);
 for(let i=0;i<4;i++){const q=shocks[i],o=f.shk.value[i];if(!q){o.w=0;continue}const d=q.p.distanceTo(cam.position);va.copy(q.p).project(cam);const r=q.t*150*Math.sqrt(q.z)/Math.max(d,30);o.set(va.x*.5+.5,va.y*.5+.5,r,va.z>1?0:Math.pow(1-q.t/.9,2)*Math.min(1,q.z*70/Math.max(d,40)))}
 va.set(0,0,13).applyMatrix4(jet.matrixWorld);const hd=va.distanceTo(cam.position);va.project(cam);f.heat.value.set(va.x*.5+.5,va.y*.5+.5,Math.min(.5,3.6/hd),jet.visible&&va.z<1?.6+P.boost:0);
 pass(mF,null);pR.copy(mB);pCam.copy(cam.position)}
export {mF};
