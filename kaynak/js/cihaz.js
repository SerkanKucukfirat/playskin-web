// Playskin Red Night: fotoğraflardan ölçülerek kurulan 3B model. Birim: yaklaşık cm.
import * as THREE from 'three';

// monoton kübik ara değerleme
function egri(P){
  const n=P.length,x=P.map(p=>p[0]),y=P.map(p=>p[1]),d=[],m=[];
  for(let i=0;i<n-1;i++)d[i]=(y[i+1]-y[i])/(x[i+1]-x[i]);
  m[0]=0;m[n-1]=d[n-2];
  for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]);
  return v=>{
    if(v<=x[0])return y[0];if(v>=x[n-1])return y[n-1]+(v-x[n-1])*m[n-1];
    let i=0;while(v>x[i+1])i++;
    const h=x[i+1]-x[i],t=(v-x[i])/h,t2=t*t,t3=t2*t;
    return y[i]*(2*t3-3*t2+1)+h*m[i]*(t3-2*t2+t)+y[i+1]*(3*t2-2*t3)+h*m[i+1]*(t3-t2);
  };
}
const adim=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)};

// üstten görünüş (sağ yarı) ve yay uzunluğuna göre yol
const yol=new THREE.CatmullRomCurve3([[-2,-.25],[0,0],[2,-.12],[4,-.55],[5.6,-1.5],[6.6,-3.1],[7.05,-5.2],[7.2,-7.4],[7.25,-9.6]].map(p=>new THREE.Vector3(p[0],0,p[1])),false,'centripetal');
yol.arcLengthDivisions=600;
const TOP=yol.getLength();
let U0=0;for(let i=0,e=9;i<=1000;i++){const p=yol.getPointAt(i/1000);if(Math.abs(p.x)<e){e=Math.abs(p.x);U0=i/1000}}
export const L=TOP*(1-U0);
const N=1200,YOL=[];
for(let i=0;i<=N;i++){const u=U0+(1-U0)*i/N,p=yol.getPointAt(u),t=yol.getTangentAt(u);YOL.push([p.x,p.z,-t.z,t.x])}
function cerceve(s){
  const k=s<0?-1:1,f=Math.min(1,Math.abs(s)/L)*N,i=Math.min(N-1,f|0),t=f-i,a=YOL[i],b=YOL[i+1];
  const x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;let nx=a[2]+(b[2]-a[2])*t,nz=-(a[3]+(b[3]-a[3])*t);
  // dışa bakan normal
  nx=Math.abs(nx);nz=Math.abs(nz);
  if(i<40){const w=i/40;nx*=w}
  const l=Math.hypot(nx,nz);
  return [x*k,z,nx/l*k,nz/l];
}
const o=L/12.6;
const ust=egri([[0,1.02],[1,.92],[2,.98],[3.6,1.02],[4.5,1.08],[4.95,1.3],[5.22,1.95],[5.42,2.8],[5.85,3.48],[6.7,3.78],[7.5,3.74],[8.6,3.35],[9.8,2.86],[11,2.62],[12.6,2.66]].map(p=>[p[0]*o,p[1]]));
const alt=egri([[0,-.18],[.45,-.24],[1.1,-.7],[1.9,-1.3],[2.8,-1.62],[3.8,-1.68],[5,-1.56],[6.4,-1.2],[8,-.52],[9.6,.24],[11,.78],[12.6,1.12]].map(p=>[p[0]*o,p[1]]));
const kalin=egri([[0,.62],[.8,.7],[2,1],[4,1.02],[6,.86],[9,.68],[12.6,.42]].map(p=>[p[0]*o,p[1]]));
const PC=[];for(let i=0;i<=480;i++){const s=L*i/480;PC.push([s,ust(s),alt(s)])}
function kenar(s,y){ // çerçeveye en kısa uzaklık
  s=Math.abs(s);const c=Math.round(s/L*480),w=42;let m=99,k=0,q=1;
  for(let i=Math.max(0,c-w),e=Math.min(480,c+w);i<=e;i++){const p=PC[i],a=(p[0]-s)*(p[0]-s),b=p[1]-y,d=p[2]-y,u=a+b*b,v=a+d*d;if(u<m){m=u;k=i;q=1}if(v<m){m=v;k=i;q=2}}
  for(const j of [k-1,k]){if(j<0||j>=480)continue;const A=PC[j],B=PC[j+1],ex=B[0]-A[0],ey=B[q]-A[q],t=Math.min(1,Math.max(0,((s-A[0])*ex+(y-A[q])*ey)/(ex*ex+ey*ey))),gx=A[0]+ex*t-s,gy=A[q]+ey*t-y;m=Math.min(m,gx*gx+gy*gy)}
  return Math.sqrt(m);
}
const kabar=(d,r)=>d>=r?0:r-Math.sqrt(Math.max(0,r*r-(r-d)*(r-d)));
function oluk(s,y){
  s=Math.abs(s)/o;const w=12.9-s;if(s<4.9||s>12.5)return 0;
  const a=(y-1.92+.0172*w*w*w)/(w*w/(w+2.1)); // yelpaze eğrileri
  const k=(a+.62)/.152;if(k<0||k>9.6)return 0;
  const t=k-Math.floor(k);
  const h=t<.86?Math.pow(t/.86,1.7):1-adim(.86,1,t);
  const m=adim(5.15,6.5,s)*(1-adim(11,12.3,s))*adim(0,.9,k)*(1-adim(9.3,9.6,k)*0);
  return h*.105*m*Math.min(1,w/5);
}
function n1(s,y){const T=kalin(Math.abs(s)),d=kenar(s,y);return T/2-kabar(d,.46*Math.min(1,T))}
// oluk yüksekliği; normal haritasına önceden işlenir (kaynak/oluk-isle.js)
export const olukYuk=(s,y)=>y>ust(s)||y<alt(s)?0:oluk(s,y)*adim(.3,.62,kenar(s,y));
export const KUTU=[4.6*o,L,-2,4];
function n0(s,y){const T=kalin(Math.abs(s));return -(T/2-kabar(kenar(s,y),.16))}
export function nokta(s,y,n,v=new THREE.Vector3()){const c=cerceve(s);return v.set(c[0]+c[2]*n,y,c[1]+c[3]*n)}

function yuzey(sut,sat,fy,fn,arka,uv){
  const pos=[],nor=[],uvs=[],ix=[],a=new THREE.Vector3,b=new THREE.Vector3,c=new THREE.Vector3,e=.012,W=sat.length;
  for(const s of sut){
    for(const v of sat){
      const y=fy(s,v);nokta(s,y,fn(s,y),a);pos.push(a.x,a.y,a.z);
      const lo=fy(s,0)+.035,hi=fy(s,1)-.035,y0=Math.min(hi,Math.max(lo,y)),y1=y0+e,y2=y0-e;
      nokta(s,y1,fn(s,y1),b);nokta(s,y2,fn(s,y2),c);const ty=b.clone().sub(c);
      nokta(s+e,y0,fn(s+e,y0),b);nokta(s-e,y0,fn(s-e,y0),c);const ts=b.clone().sub(c);
      ts.cross(ty).normalize();if(arka)ts.negate();nor.push(ts.x,ts.y,ts.z);
      uvs.push(...(uv?uv(s,y,v):[s,y]));
    }
  }
  for(let i=0;i<sut.length-1;i++)for(let j=0;j<W-1;j++){const p=i*W+j,q=p+W;arka?ix.push(p,p+1,q,q,p+1,q+1):ix.push(p,q,p+1,q,q+1,p+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(ix);return g;
}
function duvar(sut,f,yon){ // ön ve arka yüzü birleştiren kenar
  const pos=[],nor=[],ix=[],a=new THREE.Vector3,e=.01;
  sut.forEach((s,i)=>{const y=f(Math.abs(s)),c=cerceve(s),dy=(f(Math.abs(s)+e)-f(Math.max(0,Math.abs(s)-e)))/(Math.abs(s)<e?e:2*e)*Math.sign(s||1);
    const tx=c[3],tz=-c[2],l=Math.hypot(1,dy)*yon,N=[-dy*tx/l,1/l,-dy*tz/l];
    for(const n of [n1(s,y)+.004,n0(s,y)-.004]){nokta(s,y,n,a);pos.push(a.x,a.y,a.z);nor.push(...N)}
    if(i){const p=i*2;yon>0?ix.push(p-2,p,p-1,p,p+1,p-1):ix.push(p-2,p-1,p,p,p-1,p+1)}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setIndex(ix);return g;
}
const esit=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);

function tuval(w,h,ciz){const c=document.createElement('canvas');c.width=w;c.height=h;ciz(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}

export function cihaz({logo,normal,az=false}={}){
  const G=new THREE.Group();
  // sütunları kenar eğimine göre sıklaştır
  const yarim=[0];{const hedef=az?.09:.06;let s=0,son=0;while(s<L){s+=.004;const q=Math.hypot(s-son,(ust(s)-ust(son))*1.3);if(q>=hedef){yarim.push(s);son=s}}yarim.push(L)}
  const sut=[...yarim.slice(1).reverse().map(s=>-s),...yarim];
  const J=az?36:52,sat=Array.from({length:J+1},(_,i)=>{const t=i/J;return t+(-.075*Math.sin(2*Math.PI*t))});
  const fy=(s,v)=>{s=Math.min(L,Math.abs(s));const a=alt(s);return a+(ust(s)-a)*v};
  const beyaz=new THREE.MeshPhysicalMaterial({color:0xe9eaee,roughness:.36,metalness:0,clearcoat:.55,clearcoatRoughness:.28,envMapIntensity:1});
  const ek=(g,m)=>{const x=new THREE.Mesh(g,m);G.add(x);return x};
  const on=beyaz.clone();if(normal){normal.wrapS=normal.wrapT=THREE.ClampToEdgeWrapping;normal.anisotropy=8;on.normalMap=normal;on.normalScale.set(1,1)}
  ek(yuzey(sut,sat,fy,n1,false,(s,y)=>[(Math.abs(s)-KUTU[0])/(KUTU[1]-KUTU[0]),(y-KUTU[2])/(KUTU[3]-KUTU[2])]),on);ek(yuzey(sut,sat,fy,n0,true),beyaz);
  const kenarMat=beyaz.clone();kenarMat.side=THREE.DoubleSide;
  ek(duvar(sut,ust,1),kenarMat);ek(duvar(sut,alt,-1),kenarMat);

  // iç LED panelleri
  const panelMat=new THREE.MeshPhysicalMaterial({color:0x5a0a0c,roughness:.3,clearcoat:.6,emissive:0xff1a12,emissiveIntensity:1,emissiveMap:tuval(512,512,(c,w,h)=>{
    c.fillStyle='#7a0f0f';c.fillRect(0,0,w,h);for(let i=0;i<5;i++)for(let j=0;j<4;j++){const x=(i+.5)*w/5,y=(j+.5)*h/4,g=c.createRadialGradient(x,y,2,x,y,62);g.addColorStop(0,'#fff');g.addColorStop(.25,'#ff9a90');g.addColorStop(1,'rgba(150,20,20,0)');c.fillStyle=g;c.fillRect(x-62,y-62,124,124)}})});
  const pa=5.5*o,pb=9.7*o,pu=s=>ust(s)-.3-.9*Math.pow(1-adim(pa,pa+1.0,s),2),pl=s=>alt(s)+.28;
  const pf=(s,v)=>{s=Math.min(pb,Math.max(pa,Math.abs(s)));return pl(s)+(pu(s)-pl(s))*v};
  for(const k of [1,-1]){
    const pn=(s,y)=>{const q=Math.abs(s),l=pl(q),u=pu(q),d=Math.min(y-l,u-y,(q-pa)*1.2,(pb-q)*1.2);return -(kalin(q)/2)+.1-.52*Math.sqrt(Math.min(1,Math.max(0,d)/.3)*(2-Math.min(1,Math.max(0,d)/.3)))};
    const S=esit(k>0?pa:-pb,k>0?pb:-pa,48),V=Array.from({length:33},(_,i)=>{const t=i/32;return t-.12*Math.sin(2*Math.PI*t)});
    ek(yuzey(S,V,pf,pn,true,(s,y,v)=>[(Math.abs(s)-pa)/(pb-pa),v]),panelMat);
  }
  // yüzeye oturan parçalar
  const yama=(s0,s1,y0,y1,eg,kal,mat,ns=24,nv=12)=>{
    const f=(s,v)=>y0+(y1-y0)*v,S=esit(0,1,ns),V=esit(0,1,nv),pos=[],nor=[],uvs=[],ix=[],p=new THREE.Vector3;
    for(const a of S)for(const v of V){const y=y0+(y1-y0)*v+eg[1]*(a-.5),s=s0+(s1-s0)*a+eg[0]*(v-.5);nokta(s,y,n1(s,y)+kal,p);pos.push(p.x,p.y,p.z);const c=cerceve(s);nor.push(c[2],.06,c[3]);uvs.push(a,v)}
    for(let i=0;i<ns;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;ix.push(a,b,a+1,b,b+1,a+1)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(ix);return ek(g,mat)};
  if(logo){logo.anisotropy=8;yama(-4.6*o,-1.95*o,-.44,.09,[0,0],.012,new THREE.MeshStandardMaterial({map:logo,transparent:true,roughness:.5,metalness:.4,polygonOffset:true,polygonOffsetFactor:-2,depthWrite:false}))}
  const dugme=(isaret)=>new THREE.MeshPhysicalMaterial({color:0xffffff,metalness:.75,roughness:.34,transparent:true,map:tuval(384,320,(c,w,h)=>{
    const yolla=(a)=>{c.beginPath();c.roundRect(a,a,w-2*a,h-2*a,26-a)};
    yolla(3);c.fillStyle='#5c5f66';c.fill();yolla(11);c.fillStyle='#d9dbe0';c.fill();yolla(17);const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#8d9097');g.addColorStop(1,'#b9bbc1');c.fillStyle=g;c.fill();
    c.strokeStyle='#f6f7fa';c.lineWidth=9;c.lineCap='round';c.beginPath();
    if(isaret=='g'){c.arc(w/2,h/2+8,46,-1.05,Math.PI+1.05);c.moveTo(w/2,h/2-58);c.lineTo(w/2,h/2-6)}
    else{c.moveTo(w*.7,h*.24);c.lineTo(w*.7,h*.48);c.moveTo(w*.6,h*.36);c.lineTo(w*.8,h*.36);c.moveTo(w*.17,h*.8);c.lineTo(w*.34,h*.8);c.moveTo(w*.5,h*.2);c.lineTo(w*.5,h*.8)}c.stroke()})});
  yama(2.35*o,3.42*o,-1.2,-.38,[.24,0],.035,dugme('a'));yama(3.52*o,4.55*o,-1.2,-.38,[.24,0],.035,dugme('g'));
  const isikMat=new THREE.MeshBasicMaterial({color:0xff3a2c,toneMapped:false,transparent:true,map:tuval(64,128,(c,w,h)=>{c.beginPath();c.roundRect(8,6,w-16,h-12,16);c.fillStyle='#fff';c.fill()})});
  for(const s of [-3.95,-3.3,-2.65])yama((s-.075)*o,(s+.075)*o,-1.14,-.84,[-.07,0],.012,isikMat,4,6);

  // şeffaf saplar
  const cam=new THREE.MeshPhysicalMaterial({color:0x9a9da6,roughness:.06,metalness:.1,transparent:true,opacity:.5,clearcoat:1,clearcoatRoughness:.03,side:THREE.DoubleSide,envMapIntensity:1.6,depthWrite:false});
  const koyu=new THREE.MeshPhysicalMaterial({color:0x33353b,roughness:.25,metalness:.5,clearcoat:.6});
  const orta=new THREE.CatmullRomCurve3([[0,1.89],[1.1,1.92],[2.3,1.72],[3.3,1.15],[4,.2],[4.35,-.85]].map(p=>new THREE.Vector3(0,p[1],-p[0])));
  const son=cerceve(L),bx=son[0],bz=son[1],yuk=egri([[0,.77],[.3,.72],[.55,.46],[.85,.36],[1,.3]]);
  for(const k of [1,-1]){
    const pos=[],ix=[],n=60,R=20;
    for(let i=0;i<=n;i++){const t=i/n,p=orta.getPoint(t),g=orta.getTangent(t),kap=i==0||i==n?.0:1,hy=yuk(t)*(t>.96?Math.sqrt(1-Math.pow((t-.96)/.04,2)*.75):1),hx=.2;
      for(let j=0;j<R;j++){const a=j/R*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a),e=.45,X=Math.sign(ca)*Math.pow(Math.abs(ca),e)*hx*kap,Y=Math.sign(sa)*Math.pow(Math.abs(sa),e)*hy*kap;pos.push(k*(bx-.02+X),p.y+Y*-g.z,bz+p.z+Y*g.y)}}
    for(let i=0;i<n;i++)for(let j=0;j<R;j++){const a=i*R+j,b=i*R+(j+1)%R;ix.push(a,b,a+R,b,b+R,a+R)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();ek(g,cam);
    const m=ek(new THREE.BoxGeometry(.4,1.5,.1),koyu);m.position.set(k*(bx-.02),1.89,bz-.03);
  }
  // panellerin yaydığı ışık
  const isiklar=[1,-1].map(k=>{const p=new THREE.PointLight(0xff2014,1,16,1.6);p.position.set(k*3.6,.9,-4.6);G.add(p);return p});
  G.userData.guc=(v,olcek=1)=>{panelMat.emissiveIntensity=.06+2.6*v;isikMat.color.setRGB(.35+1.5*v,.1+.12*v,.08+.08*v);isiklar.forEach(p=>p.intensity=60*v*Math.pow(olcek,1.6))};
  G.userData.guc(1);
  G.position.set(0,-1,3.6);const D=new THREE.Group();D.add(G);D.userData=G.userData;return D;
}
