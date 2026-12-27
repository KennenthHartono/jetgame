// Efek: partikel, ledakan, puing, gelombang kejut, dan pita uap.
import {THREE,V3,scene,cam,U,COMMON,rnd,clamp,touch,G} from './core.js';
import {boom,height,PX} from './world.js';
import {build,box,craftMat} from './craft.js';
import {sfx} from './audio.js';
const va=new V3(),vb=new V3();
/* gelombang kejut layar: xyz dunia, umur, kekuatan */
export const shocks=[];
function shock(p,z){shocks.push({p:p.clone(),t:0,z});if(shocks.length>4)shocks.shift()}
/* puing */
const DN=touch?30:70,dg=build([[box(1.6,.14,1.1),'#5a4a42',.5,.6],[box(.5,.3,1.5,.4,.1,.3),'#2a2726',.6,.5]]),dm=new THREE.InstancedMesh(dg,craftMat(0,{key:'debris'}).m,DN),ds=[];dm.frustumCulled=false;dm.count=0;scene.add(dm);
const q=new THREE.Quaternion(),e=new THREE.Euler(),m4=new THREE.Matrix4();
function debris(p,z,vz){for(let i=0;i<5+z*3;i++){if(ds.length>=DN)ds.shift();const[a,b,c]=sph(rnd(18,60));ds.push({p:p.clone(),v:new V3(a,b+12,c+vz),r:rnd(6),w:rnd(5,16),s:rnd(.5,1.2)*z,t:0,f:Math.random()<.45})}}
export function updFx(dt){for(const s of shocks)s.t+=dt;while(shocks[0]?.t>.9)shocks.shift();
 for(let i=ds.length;i--;){const d=ds[i];d.t+=dt;d.v.y-=32*dt;d.v.multiplyScalar(1-dt*.35);d.p.addScaledVector(d.v,dt);if(d.f&&Math.random()<dt*45)puff(Math.random()<.3?1:0,d.p.x,d.p.y,d.p.z,0,1,d.v.z*.5,.9,.7*d.s,2.4*d.s,.6);if(d.p.y<0){for(let k=0;k<3;k++)puff(3,d.p.x,.5,d.p.z,rnd(-4,4),rnd(8,18),rnd(-4,4),.9,.7,3*d.s,.8,1);ds.splice(i,1)}else if(d.t>5)ds.splice(i,1)}
 dm.count=ds.length;ds.forEach((d,i)=>dm.setMatrixAt(i,m4.compose(d.p,q.setFromEuler(e.set(d.r+d.t*d.w,d.t*d.w*.7,d.r)),vb.setScalar(d.s))));dm.instanceMatrix.needsUpdate=true;
 boom.intensity*=Math.exp(-dt*9)}
export function splash(x,z,k=1){for(let i=0;i<10*k;i++)puff(3,x+rnd(-3,3)*k,.6,z+rnd(-3,3)*k,rnd(-9,9),rnd(14,46)*Math.sqrt(k),rnd(-9,9),rnd(1.2,2.2),1.5*k,rnd(5,10)*k,.85,1.2)}
/* ---------- partikel ---------- */
const PM=touch?1500:3600,pg=new THREE.InstancedBufferGeometry();pg.index=new THREE.BufferAttribute(new Uint16Array([0,1,2,0,2,3]),1);pg.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));
const pA=['aP','aV','aL','aK'].map((n,i)=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(PM*(i<2?3:4)),i<2?3:4);a.setUsage(THREE.DynamicDrawUsage);pg.setAttribute(n,a);return a});pg.instanceCount=PM;pA[2].array.fill(-99);
const parts=new THREE.Mesh(pg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:U,
 vertexShader:`attribute vec3 aP,aV;attribute vec4 aL,aK;uniform float uTime;uniform float uT[12];varying vec2 vU;varying vec4 vK;varying float vA;varying vec3 vW;varying vec3 vR,vUp;
 void main(){float t=uTime-aL.x;vA=t/aL.y;vK=aK;vU=position.xy;float off=1.-uT[8];
 if(vA<0.||vA>=1.||(uT[8]<.5&&(aK.y>.22||aK.x>3.5))){gl_Position=vec4(2.,2.,2.,1.);return;}
 float dr=max(aK.w,.01);vec3 p=aP+aV*(1.-exp(-dr*t))/dr;p.y+=(aK.x==2.?-9.:aK.x==3.?-11.:aK.x==0.?1.2:0.)*t*t*.5;
 float s=mix(aL.z,aL.w,1.-pow(1.-vA,2.2));if(uT[8]<.5)s=min(s*.35,2.4)*(1.-vA*.6);
 vR=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);vUp=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
 vec4 m=viewMatrix*vec4(p,1.);float a=aK.y*6.28+(aK.x==0.?t*.35*(aK.y-.5):0.);vec2 q=position.xy;
 if(aK.x==2.&&uT[8]>=.5){vec3 v=mat3(viewMatrix)*(aV*exp(-dr*t)+vec3(0.,-9.*t,0.));vec2 d=normalize(v.xy+1e-4);q=d*q.y*4.5+vec2(-d.y,d.x)*q.x;}else q=mat2(cos(a),sin(a),-sin(a),cos(a))*q;
 m.xy+=q*s;vW=p;gl_Position=projectionMatrix*m;}`,
 fragmentShader:COMMON+`varying vec2 vU;varying vec4 vK;varying float vA;varying vec3 vW,vR,vUp;
 void main(){float d=length(vU);if(tPART<.5){if(d>1.)discard;vec3 n=normalize(vU.x*vR+vU.y*vUp+sqrt(1.-d*d)*cross(vR,vUp));vec3 c=(vK.x==1.?vec3(1.,.55,.15):vK.x==2.?vec3(1.,.85,.3):vec3(.92))*(.62+.38*max(n.y,0.));gl_FragColor=vec4(haze(c,vW),1.);return;}
 float ph=vK.y*37.;vec2 q=vU*.17+vec2(ph,ph*1.7);float n=texture2D(tN,q).r*.6+texture2D(tN,q*2.3+vA*.06).g*.4;float dc=length(cameraPosition-vW);float nr=smoothstep(4.,22.,dc);
 if(vK.x==2.){float a=smoothstep(1.,0.,d)*(1.-vA);gl_FragColor=vec4(vec3(9.,4.2,1.1)*a,0.);return;}
 float e=smoothstep(1.,.15,d+(n-.5)*1.25);
 if(vK.x==1.){float h=(1.-vA);vec3 c=mix(vec3(1.4,.16,.02),vec3(8.,3.6,1.),smoothstep(.25,.8,e*h*1.25));float a=e*smoothstep(0.,.35,h);gl_FragColor=vec4(c*a*h,a*.55*(1.-h*.6))*nr;return;}
 float sd=max(dot(normalize(vW-cameraPosition),uSun),0.);float lit=clamp(.5+.5*dot(normalize(vU.x*vR+vU.y*vUp+.4*cross(vR,vUp)),uSun)+(n-.5)*.9,0.,1.);
 float al=vK.z*e*pow(1.-vA,1.3)*smoothstep(0.,.05,vA);
 vec3 dark=vK.x==0.?mix(vec3(.30,.32,.35),eCD*.28,tHDRI):mix(vec3(.7,.78,.84),eCD*1.15,tHDRI),li=vK.x==0.?mix(vec3(.6),eCL*.5,tHDRI):mix(vec3(.95),eCL*1.15+.05,tHDRI);
 vec3 c=mix(dark,li,lit);c+=tSSS*tHDRI*eG0*6.4*pow(sd,6.)*(1.-e*.75)*(vK.x==0.?.6:1.);
 if(vK.x==0.)c+=vec3(3.,.9,.2)*pow(max(1.-vA*5.,0.),2.);
 gl_FragColor=vec4(haze(c,vW)*al,al)*nr;}`}));
parts.frustumCulled=false;parts.renderOrder=6;scene.add(parts);
let pi=0;
export function puff(k,x,y,z,vx,vy,vz,life,s0,s1,al=1,drag=1.5){const i=pi;pi=(pi+1)%PM;pA[0].setXYZ(i,x,y,z);pA[1].setXYZ(i,vx,vy,vz);pA[2].setXYZW(i,G.now,life,s0,s1);pA[3].setXYZW(i,k,Math.random(),al,drag);for(const a of pA)a.needsUpdate=true}
const sph=(k)=>{const a=rnd(6.283),z=rnd(-1,1),r=Math.sqrt(1-z*z);return[Math.cos(a)*r*k,z*k,Math.sin(a)*r*k]};
export function explode(p,z=1,vz=-120){shock(p,z);if(z>.9)debris(p,Math.min(z,3),vz);const n=Math.ceil((touch?8:13)*Math.min(z,2.6));for(let i=0;i<n;i++){let[a,b,c]=sph(rnd(10,34)*z);puff(1,p.x+a*.05,p.y+b*.05,p.z+c*.05,a,b,c+vz*.7,rnd(.35,.8)*Math.sqrt(z),2*z,rnd(5,9)*z,1,2.6);[a,b,c]=sph(rnd(6,24)*z);puff(0,p.x,p.y,p.z,a,b+4,c+vz*.55,rnd(1.6,3.4),3*z,rnd(9,17)*z,.8,1.9)}
 for(let i=0;i<n*1.6;i++){const[a,b,c]=sph(rnd(40,120)*Math.sqrt(z));puff(2,p.x,p.y,p.z,a,b,c+vz,rnd(.5,1.3),.35*z,.12,1,.9)}
 boom.position.copy(p);boom.intensity=26000*z;G.shake=Math.min(1.4,G.shake+z*.35*clamp(1-(p.distanceTo(cam.position)-40)/500,.1,1));sfx.boom(z,p)}
/* pita uap ujung sayap */
export class Ribbon{constructor(n=36){this.n=n;this.p=[];this.g=new THREE.BufferGeometry();this.a=new THREE.BufferAttribute(new Float32Array(n*6),3);this.b=new THREE.BufferAttribute(new Float32Array(n*2),1);this.g.setAttribute('position',this.a);this.g.setAttribute('k',this.b);const x=[];for(let i=0;i<n-1;i++)x.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);this.g.setIndex(x);
  this.m=new THREE.Mesh(this.g,Ribbon.mat);this.m.frustumCulled=false;this.m.renderOrder=5;scene.add(this.m)}
 push(p,k){this.p.unshift({x:p.x,y:p.y,z:p.z,k});if(this.p.length>this.n)this.p.pop();const o=cam.position.z;for(let i=0;i<this.n;i++){const q=this.p[Math.min(i,this.p.length-1)],w=.05+i*.012;this.a.setXYZ(i*2,q.x-w,q.y,q.z-o);this.a.setXYZ(i*2+1,q.x+w,q.y+w*.3,q.z-o);this.b.array[i*2]=this.b.array[i*2+1]=q.k*(1-i/this.n)}this.m.position.z=o;this.a.needsUpdate=this.b.needsUpdate=true}}
Ribbon.mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:U,vertexShader:`attribute float k;varying float vK;void main(){vK=k;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:COMMON+`varying float vK;void main(){gl_FragColor=vec4(mix(vec3(.95),eCL*.7+.25,tHDRI),vK*.5*tPART);}`});
