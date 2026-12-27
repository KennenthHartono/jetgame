// Semua pesawat, kapal, dan bangunan dibuat dari kode: loft badan, sayap, nozzle, lalu digabung jadi satu geometri.
import {THREE,V3,U,COMMON,patch,lerp} from './core.js';
const va=new V3(),vb=new V3();
/* ---------- pembuat pesawat ---------- */
export function loft(secs,n=24){const pos=[],idx=[];for(const[z,cx,cy,w,h,e=2]of secs)for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a);pos.push(cx+Math.sign(c)*Math.pow(Math.abs(c),2/e)*w,cy+Math.sign(s)*Math.pow(Math.abs(s),2/e)*h,z)}
 for(let j=0;j<secs.length-1;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;idx.push(a,b,c,b,d,c)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const N=g.attributes.normal;for(let j=0;j<secs.length;j++){const a=j*(n+1),b=a+n;va.fromBufferAttribute(N,a).add(vb.fromBufferAttribute(N,b)).normalize();N.setXYZ(a,va.x,va.y,va.z);N.setXYZ(b,va.x,va.y,va.z)}return g}
// a,b: ujung pangkal & ujung luar {x,y,z0,z1,t}
function wing(a,b,m=6,mir){const prof=[[0,0],[.06,.55],[.25,1],[.55,.9],[.8,.45],[1,.04]],pos=[],idx=[],n=prof.length*2;const sp=va.set(b.x-a.x,b.y-a.y,0).normalize(),nx=-sp.y,ny=sp.x;
 for(let j=0;j<=m;j++){const t=j/m,x=lerp(a.x,b.x,t),y=lerp(a.y,b.y,t),z0=lerp(a.z0,b.z0,t),z1=lerp(a.z1,b.z1,t),h=lerp(a.t,b.t,t);for(const s of[1,-1])for(const[c,k]of prof)pos.push(x+nx*k*h*s,y+ny*k*h*s,lerp(z0,z1,c))}
 const P=prof.length;for(let j=0;j<m;j++)for(let s=0;s<2;s++)for(let i=0;i<P-1;i++){const q=j*n+s*P+i,r=q+n;s?idx.push(q,q+1,r,q+1,r+1,r):idx.push(q,r,q+1,q+1,r,r+1)}
 for(let i=0;i<P-1;i++){const q=m*n+i,r=q+P;idx.push(q,r,q+1,q+1,r,r+1)}
 let g=new THREE.BufferGeometry();if(mir){for(let i=0;i<pos.length;i+=3)pos[i]*=-1;for(let i=0;i<idx.length;i+=3)[idx[i],idx[i+1]]=[idx[i+1],idx[i]]}g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g}
const W2=(a,b,m)=>[wing(a,b,m),wing(a,b,m,true)];
export function build(parts){const P=[],N=[],C=[],M=[];for(const[g0,col,ro=.45,me=.35,gl=0,at]of parts)for(const g1 of[g0].flat()){const g=g1.index?g1.toNonIndexed():g1.clone();if(at)g.translate(...at);const c=new THREE.Color(col);P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++){C.push(c.r,c.g,c.b);M.push(ro,me,gl)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('aM',new THREE.Float32BufferAttribute(M,3));g.computeBoundingSphere();return g}
const cyl=(r1,r2,z0,z1,n=22,open=true)=>{const g=new THREE.CylinderGeometry(r1,r2,z1-z0,n,1,open);g.rotateX(-Math.PI/2);g.translate(0,0,(z0+z1)/2);return g};
const disc=(r,z)=>new THREE.CircleGeometry(r,22).translate(0,0,z);
export const box=(w,h,d,x=0,y=0,z=0)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z);
const nozzle=(x,y,z,r)=>[[cyl(r*.98,r*1.05,z,z+.35),'#3a3a3d',.35,.85,0,[x,y,0]],[cyl(r*.76,r*.98,z+.35,z+1.25,18),'#5a514b',.32,.95,0,[x,y,0]],[cyl(r*.60,r*.72,z+.1,z+1.22,18).scale(-1,1,1),'#1a1412',.6,.6,.35,[x,y,0]],[cyl(r*.76,r*.70,z+1.2,z+1.27,18),'#8a7a6e',.3,.95,0,[x,y,0]],[disc(r*.72,z+.25),'#ff9a50',.6,0,1,[x,y,0]]];
const msl=(x,y,z,c='#e9e6df')=>[[loft([[z-1.6,0,0,.01,.01],[z-1.35,0,0,.09,.09],[z-1,0,0,.12,.12],[z+1.3,0,0,.12,.12],[z+1.31,0,0,.01,.01]],10),c,.4,.2,0,[x,y,0]],[[box(.62,.03,.35,0,0,z+1),box(.03,.62,.35,0,0,z+1),box(.5,.03,.25,0,0,z-.5)],'#b9b5ad',.4,.3,0,[x,y,0]]];
const GR='#b3bbbd',DK='#76828a';
const elangGeo=()=>build([
 [loft([[-9.4,0,-.02,.02,.02],[-9,0,-.02,.1,.1],[-8,0,0,.29,.3],[-6.6,0,.05,.52,.55],[-5,0,.1,.7,.78],[-3.2,0,.16,.86,.9],[-1.2,0,.14,1.25,.82,2.5],[1.5,0,.08,1.55,.68,2.7],[4.5,0,.04,1.5,.55,2.8],[7,0,0,1.0,.36,2.6],[8.6,0,0,.28,.16]]),GR],
 [loft([[-9.42,0,-.02,.015,.015],[-9.02,0,-.02,.105,.105],[-8,0,0,.295,.305],[-7.9,0,0,.285,.295]]),'#3c4448',.5,.1],
 [loft([[-6.2,0,.5,.05,.05],[-5.7,0,.68,.34,.3],[-4.8,0,.88,.5,.48],[-3.7,0,.96,.52,.5],[-2.4,0,.88,.42,.36],[-1,0,.76,.18,.12]],20),'#1b1208',.06,.55],
 ...[1,-1].flatMap(k=>[[loft([[-2.6,k*1.35,-.32,.5,.58,6],[-1,k*1.32,-.34,.62,.66,5],[2,k*1.05,-.28,.76,.72,3],[5.5,k*.95,-.12,.8,.76,2.2],[8,k*.95,-.05,.76,.76]]),GR],[box(.9,1.02,.05,k*1.35,-.32,-2.58),'#0b0c0d',.9,0],...nozzle(k*.95,-.05,8,.76)]),
 [W2({x:.7,y:.2,z0:-5.6,z1:.5,t:.07},{x:2.1,y:.12,z0:-1.6,z1:.5,t:.06},4),GR],
 [W2({x:1.3,y:.1,z0:-1.9,z1:5.2,t:.17},{x:6.3,y:-.05,z0:3,z1:5.5,t:.05},8),GR],
 [W2({x:1.5,y:-.05,z0:5.6,z1:9.2,t:.09},{x:4.3,y:-.2,z0:8,z1:9.9,t:.035},5),DK],
 [W2({x:1.45,y:.45,z0:3.4,z1:7.7,t:.1},{x:2.35,y:2.35,z0:5.35,z1:8.15,t:.06},5),GR],
 [W2({x:2.35,y:2.35,z0:5.35,z1:8.15,t:.06},{x:2.55,y:2.77,z0:5.78,z1:8.25,t:.055},1),'#c81f18',.4,.1],
 [W2({x:2.55,y:2.77,z0:5.78,z1:8.25,t:.055},{x:2.75,y:3.19,z0:6.21,z1:8.35,t:.05},1),'#f4f1ea',.4,.1],
 [W2({x:2.75,y:3.19,z0:6.21,z1:8.35,t:.05},{x:2.9,y:3.5,z0:6.55,z1:8.4,t:.03},1),DK],
 ...[1,-1].flatMap(k=>[...msl(k*6.4,-.05,3.9),...msl(k*4.3,-.62,3.3),...msl(k*2.9,-.62,2.6),[box(.09,.5,1.3,k*4.3,-.3,3.4),DK],[box(.09,.5,1.3,k*2.9,-.3,2.7),DK]])]);
const EC='#6d3b2c',ED='#2c2725';
export const foeGeo=build([
 [loft([[-8.4,0,0,.02,.02],[-7.4,0,0,.25,.25],[-5.4,0,.05,.6,.6],[-3,0,.1,.85,.85],[1,0,.1,1.05,.95],[5,0,.05,.95,.9],[7.2,0,0,.82,.82]]),EC],
 [loft([[-5.6,0,.5,.05,.05],[-4.6,0,.75,.38,.38],[-3.3,0,.85,.42,.42],[-1.2,0,.8,.2,.2]],16),'#150d08',.08,.5],
 [W2({x:.7,y:0,z0:-3.4,z1:6.4,t:.17},{x:5.4,y:-.1,z0:4.6,z1:6.6,t:.04},8),EC],[W2({x:4.2,y:-.07,z0:3,z1:6.52,t:.07},{x:5.45,y:-.1,z0:4.64,z1:6.62,t:.045},2),'#e2b23a',.5,.1],
 [W2({x:.6,y:.1,z0:-5.4,z1:-3.9,t:.05},{x:2.5,y:.2,z0:-4.2,z1:-3.6,t:.02},3),ED],
 [wing({x:0,y:.8,z0:2.2,z1:7,t:.1},{x:.001,y:3.7,z0:5.6,z1:7.6,t:.04},5),ED],...nozzle(0,0,7.1,.82)]);
export const droneGeo=build([[loft([[-2.6,0,0,.02,.02],[-1.8,0,.05,.5,.28],[0,0,.1,.8,.42],[2,0,.05,.6,.3],[2.6,0,0,.3,.2]],14),ED],[W2({x:.4,y:0,z0:-1.4,z1:2.2,t:.12},{x:4,y:.25,z0:1.8,z1:2.9,t:.04},4),'#4a4f50'],[W2({x:3.1,y:.19,z0:1.1,z1:2.75,t:.055},{x:4.02,y:.25,z0:1.82,z1:2.92,t:.042},1),'#ff5b3a',.5,.1],[new THREE.SphereGeometry(.26,10,8).translate(0,.05,-2.1),'#ff3a20',.3,0,1],...nozzle(0,.05,2,.32)]);
export const boatGeo=build([[loft([[-15,0,2.4,.1,.7,3],[-11,0,1.3,1.7,1.9,3],[-4,0,1,2.9,2,4],[8,0,1,3,2,4],[13,0,1,2.7,2,4],[13.05,0,1,.1,.1]],18),'#5c6668',.6,.3],[box(4,2.4,8,0,4,3),'#838c8c',.6,.2],[box(3.2,1.8,4,0,6,1.6),'#959d9b',.6,.2],[box(3.3,.6,.2,0,6.2,-.5),'#101416',.1,.5],[cyl(.12,.16,-4,4,8,false).rotateX(Math.PI/2),'#40474a',.5,.5,0,[0,10,2.6]],[box(3.4,.2,.3,0,11,2.6),'#40474a'],[new THREE.CylinderGeometry(1.1,1.3,1.3,14).translate(0,3.6,-6),'#4b5456',.5,.5],[box(.25,.25,3.6,.35,4,-8),'#2b3032',.4,.8],[box(.25,.25,3.6,-.35,4,-8),'#2b3032',.4,.8],[box(6,.35,.3,0,1.6,13),'#c33',.6,0]]);
export const bossGeo=build([[loft([[-16,0,.3,.2,.2],[-13,0,.6,2,1.5],[-7,0,1,3.6,2.7],[3,0,.9,4.2,2.6],[11,0,.4,3,1.4],[15,0,0,.6,.3]],28),'#4b4a4c'],[W2({x:2,y:.3,z0:-11,z1:11,t:1.3},{x:13,y:.6,z0:-1,z1:9,t:.8},6),'#4b4a4c'],[W2({x:13,y:.6,z0:-1,z1:9,t:.8},{x:33,y:1.8,z0:9,z1:14,t:.15},8),'#3b3a3d'],[W2({x:29,y:1.55,z0:7,z1:13,t:.35},{x:33.1,y:1.8,z0:9,z1:14.1,t:.18},1),'#e2b23a',.5,.1],[loft([[-13.6,0,1.6,.1,.1],[-12,0,2.1,1.1,.7],[-9.5,0,2.9,1.3,.8],[-7,0,3.2,.6,.4]],16),'#160e08',.06,.5],[W2({x:6,y:1,z0:5,z1:12,t:.3},{x:9,y:7,z0:10,z1:14,t:.12},4),'#3b3a3d'],
 ...[4.5,8.5,-4.5,-8.5].flatMap(x=>[[loft([[-3,x,-.7,1.1,1.0,5],[4,x,-.6,1.3,1.3],[10.4,x,-.3,1.25,1.25]],18),'#3b3a3d'],[box(1.9,1.7,.1,x,-.7,-2.98),'#080808',.9,0],...nozzle(x,-.3,10.4,1.25)])]);
export const mslGeo=build(msl(0,0,0).map(p=>p));
const CRAFT={mask:0,fog:'.55',vdecl:'attribute vec3 aM;varying vec3 vM;',vert:'vM=aM;',decl:'varying vec3 vM;uniform mat3 normalMatrix;uniform sampler2D tPN,tPA;uniform float uHit,uCamo,uNight;uniform vec3 uTint,uAcc;vec4 pa;',
 color:`vec3 tw=pow(abs(vON),vec3(6.));tw/=tw.x+tw.y+tw.z;const float pk=.115;
 pa=texture2D(tPA,vO.zy*pk)*tw.x+texture2D(tPA,vO.xz*pk)*tw.y+texture2D(tPA,vO.xy*pk)*tw.z;
 float nb=texture2D(tN,vO.xz*.045+vO.y*.03).r;float paint=1.-step(.8,vM.y);float gls=step(vM.x,.1);
 vec3 bc=vColor;if(uCamo>.5){if(abs(bc.r-bc.g)<.1&&abs(bc.g-bc.b)<.12&&gls<.5&&bc.r>.1)bc*=uTint;else if(bc.r>.5&&bc.g<.05)bc=uAcc;}vec3 dc=bc*mix(1.,mix(.55,1.,smoothstep(.485,.515,nb)),uCamo*paint*(1.-gls)*step(abs(vColor.r-vColor.g),.12));
 dc*=mix(1.,(.72+.5*pa.r)*(1.-.32*pa.g)*(.78+.45*pa.b),1.-gls);
 dc=mix(dc,dc*.45,smoothstep(3.,9.,vO.z)*smoothstep(.45,.75,pa.b)*paint*uCamo);
 diffuseColor.rgb=mix(bc,dc,tNOISE);glow=vM.z*vColor*mix(1.3,3.6,tHDRI)*mix(1.,uNight,step(vM.z,.6)*step(.45,vM.z))+uHit*vec3(3.,1.6,.9);`,
 rough:`roughnessFactor=mix(.5,clamp(vM.x+(pa.b-.5)*.35*(1.-gls)-(pa.r-.5)*.25*(1.-gls),.04,1.),tROUGH);`,
 normal:`{vec3 a=texture2D(tPN,vO.zy*pk).xyz*2.-1.,b=texture2D(tPN,vO.xz*pk).xyz*2.-1.,c=texture2D(tPN,vO.xy*pk).xyz*2.-1.;
 vec3 dn=(vec3(0.,a.y,a.x)*tw.x+vec3(b.x,0.,b.y)*tw.y+vec3(c.x,c.y,0.)*tw.z)*(1.-step(vM.x,.1));normal=normalize(normal+tNORM*.3*normalMatrix*dn);}`};
export function craftMat(camo=1,{mask=0,tint=null,acc=null,key='craft'}={}){const h={value:0};const m=patch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:1,side:THREE.DoubleSide}),{...CRAFT,mask},{uHit:h,uCamo:{value:camo},uTint:tint||{value:new V3(1,1,1)},uAcc:acc||{value:new V3(.578,.014,.009)}});
 const o=m.onBeforeCompile;m.onBeforeCompile=s=>{o(s);s.fragmentShader=s.fragmentShader.replace('#include <metalnessmap_fragment>','float metalnessFactor=mix(.1,vM.y,tROUGH);')};m.userData.key=key;return{m,h}}
/* api afterburner */
const flameG=new THREE.CylinderGeometry(.08,1,1,18,12,true).rotateX(Math.PI/2).translate(0,0,.5);
const flameM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,uniforms:U,vertexShader:`varying vec3 vP;varying vec3 vNv;varying vec3 vVv;void main(){vP=position;vNv=normalMatrix*normal;vec4 m=modelViewMatrix*vec4(position,1.);vVv=-m.xyz;gl_Position=projectionMatrix*m;}`,
 fragmentShader:COMMON+`varying vec3 vP,vNv,vVv;void main(){float z=clamp(vP.z,0.,1.);float r=abs(dot(normalize(vNv),normalize(vVv)));float d=.55+.45*sin(z*30.-1.);float k=pow(1.-z,1.6)*(.3+.7*r)*(1.+d*.9*(1.-z));k*=.86+.14*sin(uTime*90.+z*20.);
 vec3 c=mix(vec3(1.3,.42,.10),vec3(.55,.75,1.6),pow(1.-z,5.)*.8);gl_FragColor=vec4(c*k*mix(.7,1.5,tHDRI),0.);}`});
export const flame=(o,x,y,z,r,l)=>{const m=new THREE.Mesh(flameG,flameM);m.position.set(x,y,z);m.scale.set(r,r,l);m.renderOrder=5;o.add(m);return m};

const waletGeo=()=>build([
 [loft([[-9,0,-.05,.02,.02],[-8.6,0,-.04,.11,.11],[-7.2,0,0,.36,.36],[-5.2,0,.08,.66,.7],[-3,0,.12,.86,.92],[0,0,.08,1.05,.9,2.3],[4,0,.03,1.0,.85],[7,0,0,.86,.84]]),GR],
 [loft([[-6,0,.46,.05,.05],[-5.3,0,.68,.34,.32],[-4.2,0,.92,.48,.48],[-3,0,.92,.44,.42],[-1.4,0,.8,.2,.16]],20),'#1b1208',.06,.55],
 ...[1,-1].flatMap(k=>[[loft([[-2.4,k*1.05,-.15,.32,.62,5],[0,k*1.05,-.12,.36,.62,4],[3.5,k*.7,-.05,.4,.6]],18),GR],[box(.56,1.1,.05,k*1.05,-.15,-2.38),'#0b0c0d',.9,0]]),
 [W2({x:.8,y:-.1,z0:-2.6,z1:6.2,t:.16},{x:5.3,y:-.25,z0:4.3,z1:6.5,t:.045},9),GR],
 [W2({x:4.1,y:-.21,z0:2.5,z1:6.42,t:.075},{x:5.35,y:-.25,z0:4.36,z1:6.52,t:.05},2),'#c81f18',.4,.1],
 [W2({x:.7,y:.42,z0:-4.4,z1:-2.7,t:.06},{x:2.7,y:.62,z0:-3,z1:-2.2,t:.02},4),DK],
 [wing({x:0,y:.8,z0:2,z1:6.9,t:.12},{x:.001,y:2.9,z0:4.6,z1:7.4,t:.07},5),GR],[wing({x:0,y:2.9,z0:4.6,z1:7.4,t:.07},{x:.001,y:3.8,z0:5.7,z1:7.6,t:.04},3),'#c81f18',.4,.1],
 ...nozzle(0,0,6.9,.86),...[1,-1].flatMap(k=>[...msl(k*5.4,-.25,5),...msl(k*2.8,-.75,3.6),[box(.09,.5,1.2,k*2.8,-.45,3.6),DK]])]);
const garudaGeo=()=>build([
 [loft([[-10,0,-.02,.02,.02],[-9.5,0,0,.13,.13],[-8,0,.05,.42,.42],[-6,0,.12,.76,.8],[-3.5,0,.2,1.02,1.05],[-1,0,.16,1.7,.98,2.6],[3,0,.1,2.1,.78,2.8],[7,0,.02,1.6,.5,2.6],[9.6,0,0,.4,.2]]),GR],
 [loft([[-6.8,0,.6,.05,.05],[-6,0,.86,.4,.36],[-4.8,0,1.12,.56,.52],[-3.4,0,1.12,.54,.5],[-1.5,0,.98,.24,.18]],20),'#1b1208',.06,.55],
 ...[1,-1].flatMap(k=>[[loft([[-3,k*1.7,-.4,.62,.68,7],[0,k*1.62,-.4,.8,.8,4],[4,k*1.3,-.2,.96,.88,2.4],[8.4,k*1.25,-.05,.92,.92]]),GR],[box(1.1,1.2,.05,k*1.7,-.4,-2.98),'#0b0c0d',.9,0],...nozzle(k*1.25,-.05,8.4,.92)]),
 [W2({x:1.7,y:.15,z0:-1.2,z1:6.6,t:.22},{x:7.6,y:.05,z0:.2,z1:3,t:.05},9),GR],[W2({x:6.6,y:.07,z0:-.03,z1:3.6,t:.09},{x:7.65,y:.05,z0:.2,z1:3.02,t:.055},2),'#c81f18',.4,.1],
 [W2({x:1,y:.5,z0:-6,z1:-3.6,t:.07},{x:3.6,y:.75,z0:-4.1,z1:-2.9,t:.025},4),DK],
 [W2({x:1.9,y:.5,z0:4.4,z1:9,t:.13},{x:3.4,y:3.4,z0:7.2,z1:9.6,t:.06},5),GR],[W2({x:3.4,y:3.4,z0:7.2,z1:9.6,t:.06},{x:3.8,y:4.2,z0:8,z1:9.8,t:.03},2),'#c81f18',.4,.1],
 [W2({x:1.6,y:-.5,z0:6.5,z1:9.2,t:.08},{x:3.6,y:-1.5,z0:8.3,z1:9.6,t:.03},3),DK],
 ...[1,-1].flatMap(k=>[2.7,4,5.3].flatMap(x=>[...msl(k*x,-.6,2.6),[box(.09,.5,1.3,k*x,-.28,2.6),DK]]))]);
/* geometri pemain dibuat saat pertama dipakai */
export const waletAce=waletGeo();
const cache={};export const playerGeo=k=>cache[k]??=[elangGeo,waletGeo,garudaGeo][k]();
export const heliGeo=build([[loft([[-4.6,0,-.2,.1,.1],[-3.8,0,0,.8,.8],[-1.5,0,.15,1.1,1.25],[1.5,0,.25,1,1.1],[3,0,.6,.45,.5],[8.5,0,.9,.16,.2]],18),'#4d5442'],[loft([[-4.3,0,.15,.1,.1],[-3.5,0,.35,.72,.65],[-2,0,.75,.85,.65],[-1.2,0,.9,.4,.3]],14),'#120d08',.07,.5],[W2({x:.9,y:.1,z0:-.6,z1:.6,t:.09},{x:2.8,y:-.2,z0:-.5,z1:.5,t:.07},2),'#3b4034'],[box(.1,2.2,1,0,1.5,8.4),'#e2b23a'],[box(2.6,.1,.6,0,1,7.6),'#3b4034'],[box(.6,.9,.9,0,1.7,.2),'#2b2e28'],[box(1,.6,2,2.4,-.5,0),'#24261f'],[box(1,.6,2,-2.4,-.5,0),'#24261f']]);
export const rotorGeo=build([[box(13,.07,.42),'#1b1c1a'],[box(.42,.07,13),'#1b1c1a']]);
export const samGeo=build([[box(13,2,13,0,.6,0),'#6b6f68',.8,.1],[box(13.4,.5,13.4,0,1.5,0),'#c9a23a',.7,.1],[new THREE.CylinderGeometry(2.2,2.8,2,16).translate(0,2.6,0),'#4b5456',.5,.5],[box(4.6,2.6,5,0,5,0).rotateX(.0),'#5c6668',.5,.4],[box(1.7,.9,.2,-1.1,5.6,2.55),'#c33',.6,0],[box(1.7,.9,.2,1.1,5.6,2.55),'#c33',.6,0],[box(1.7,.9,.2,-1.1,4.4,2.55),'#c33',.6,0],[box(1.7,.9,.2,1.1,4.4,2.55),'#c33',.6,0],[new THREE.SphereGeometry(.5,10,8).translate(0,7,0),'#ff3a20',.4,0,1]]);
export const cargoGeo=build([[loft([[-15,0,.2,.2,.2],[-13.5,0,.1,1.2,1.2],[-11,0,.2,2,2.1],[-4,0,.3,2.3,2.4],[5,0,.3,2.3,2.4],[11,0,1.1,1.5,1.5],[17,0,2,.3,.4]],24),'#dfe3e0'],[loft([[-13.6,0,.9,.2,.1],[-12.6,0,1.35,1.2,.5],[-11.4,0,1.95,1.2,.35]],14),'#120d08',.07,.5],[W2({x:1.8,y:2.3,z0:-5,z1:2,t:.45},{x:17,y:2.8,z0:-1.5,z1:1.5,t:.15},8),'#cfd5d2'],[W2({x:.6,y:2,z0:12.5,z1:16.5,t:.2},{x:6.5,y:2.3,z0:14.6,z1:17,t:.07},4),'#cfd5d2'],[wing({x:0,y:2,z0:9.5,z1:16.5,t:.25},{x:.001,y:8.4,z0:14.5,z1:17.6,t:.1},5),'#c81f18'],...[5.5,10.5,-5.5,-10.5].flatMap(x=>[[loft([[-6.5,x,1.7,.5,.5],[-5.5,x,1.7,.8,.8],[-1,x,1.8,.7,.7],[1,x,1.9,.2,.2]],14),'#aab2b0'],[new THREE.CylinderGeometry(2.3,2.3,.06,18).rotateX(Math.PI/2).translate(x,1.7,-6.7),'#6d7472']]),[box(4.72,.5,14,0,.3,-1),'#c81f18']]);
export const fortGeo=build([[loft([[-46,0,0,.5,.5],[-38,0,0,9,3.5,3],[-10,0,.6,15,6,3.4],[24,0,.6,16,6,3.4],[40,0,0,11,4,3]],36),'#3c3a40'],[loft([[-30,0,5,2,.5],[-22,0,6.5,5,3.2,3],[2,0,7,6,3.6,3],[14,0,6,4,2]],24),'#4b484f'],[box(8,1.1,.4,0,8.4,-21),'#ffb45a',.4,0,1],[W2({x:13,y:0,z0:-14,z1:34,t:2.2},{x:44,y:4,z0:14,z1:34,t:.9},8),'#37353b'],[W2({x:40,y:3.5,z0:11,z1:34,t:1.05},{x:44.3,y:4,z0:14.1,z1:34.2,t:.95},1),'#c81f18',.5,.1],[W2({x:9,y:4,z0:16,z1:38,t:.9},{x:15,y:20,z0:30,z1:41,t:.3},5),'#37353b'],[W2({x:13,y:15,z0:26.5,z1:40,t:.45},{x:15.1,y:20.1,z0:30.1,z1:41.1,t:.34},1),'#c81f18',.5,.1],...[-24,-12,0,12,24].flatMap(x=>[[loft([[14,x,-2,2.4,2,5],[26,x,-1.6,2.8,2.4],[35,x,-1,2.6,2.6]],16),'#2e2c32'],...nozzle(x,-1,35,2.6)]),...[-1,1].flatMap(k=>[0,1,2,3,4,5].map(i=>[box(.3,.7,2.2,k*(9.6+i*.95),1.4,-36+i*5.2),'#ffb45a',.4,0,1]))]);
export const turretGeo=build([[new THREE.CylinderGeometry(3,3.8,2.4,18),'#54515a',.5,.5],[new THREE.SphereGeometry(2.7,18,12).scale(1,.75,1).translate(0,1.6,0),'#6b6670',.4,.6],[cyl(.32,.42,0,7,10,false).translate(1,2,-7),'#222',.3,.9],[cyl(.32,.42,0,7,10,false).translate(-1,2,-7),'#222',.3,.9],[new THREE.SphereGeometry(.7,10,8).translate(0,3.4,0),'#ff3a20',.4,0,1]]);
export const houseGeo=build([[box(7,4,6,0,4.5,0),'#7a5a3e',.85,0],[box(2,1.8,.15,-1.7,4.7,3.05),'#ffb050',.6,0,.5],[box(1.4,1.8,.15,1.7,4.7,3.05),'#ffb050',.6,0,.5],[box(.15,1.6,1.8,3.55,4.7,0),'#ffb050',.6,0,.5],[(()=>{const g=new THREE.CylinderGeometry(.01,6.2,3.6,4,1).rotateY(Math.PI/4);return g.scale(1,1,.85).translate(0,8.3,0)})(),'#8c3f28',.9,0],...[[-3,-2.5],[3,-2.5],[-3,2.5],[3,2.5]].map(([x,z])=>[box(.4,7,.4,x,0,z),'#4a3828',.9,0]),[box(9,.3,2.4,0,2.4,4.4),'#8a6a48',.9,0]]);
