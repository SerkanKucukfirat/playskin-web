// Laboratuvar ve Hakkımızda: aynı küreler sırayla DNA, lipozom, cilt kesiti ve logoya dönüşür. Temsilidir, ölçekli değildir.
import * as THREE from 'three';
import {$,az,ad,kok,kaydirma} from './ortak.js';
import {sahneler,ara,kucuk} from './sahne.js';
const MAVI=[.08,.2,.8],BUZ=[.8,.795,.77],KIRMIZI=[.78,.05,.025],GECE=[.27,.285,.33],KOYU=[.035,.035,.04];
let tohum=7;const rs=()=>(tohum=(tohum*16807)%2147483647)/2147483647;
const kure=(i,n,R)=>{const y=1-2*(i+.5)/n,q=Math.sqrt(1-y*y),a=i*2.39996;return[Math.cos(a)*q*R,y*R,Math.sin(a)*q*R]};

const SEKIL={
 dna(N){const o=[],om=N*.62|0;for(let i=0;i<N;i++){let y,a,q,s,c;
   if(i<om){const k=i%2;y=(i/om-.5)*30;a=y*.62+k*Math.PI;const f=rs()*6.28,d=.42*Math.sqrt(rs());q=3.1;o.push([Math.cos(a)*q+Math.cos(f)*d,y,Math.sin(a)*q+Math.sin(f)*d,.3+rs()*.16,...BUZ])}
   else{const b=(i-om)%11,n=((i-om)/11|0)/((N-om)/11);y=(n-.5)*30;a=y*.62;q=3*(1-2*(b+.5)/11);o.push([Math.cos(a)*q,y,Math.sin(a)*q,.2,...(b<5?MAVI:b>5?KIRMIZI:BUZ)])}}return o},
 lipozom(N,acik=0){const o=[],d=N*.3|0,i2=N*.17|0,k=N*.33|0,c=N-d-i2-k;
   const it=(p,x)=>{if(acik&&p[0]+p[1]*.55+p[2]*1.25>x)return[p[0]+5.8,p[1]+1.6,p[2]-1];return p};
   for(let i=0;i<d;i++)o.push([...it(kure(i,d,5.2),2.2),.36,...BUZ]);
   for(let i=0;i<i2;i++)o.push([...it(kure(i,i2,3.5),2.2),.34,...BUZ]);
   for(let i=0;i<k;i++){const p=kure(i>>2,k>>2,3.85+(i%4)*.34);o.push([...it(p,2.2),.15,...MAVI])}
   for(let i=0;i<c;i++){const p=kure(i,c,2.7*Math.cbrt(rs()));o.push([...p,i%5?.17:.3,...(i%5?GECE.map(v=>v*2.4):KIRMIZI)])}return o},
 acik(N){return SEKIL.lipozom(N,1)},
 cilt(N){const o=[],u=N*.42|0,al=N*.3|0,L=N-u-al;
   for(let i=0;i<u;i++){const x=(rs()-.5)*34,z=(rs()-.5)*9,l=i%3;o.push([x,2.3-l*.62+Math.sin(x*.55+z*.4)*.34+rs()*.1,z,.42-.05*l,...(l?[.62,.63,.66]:BUZ)])}
   for(let i=0;i<al;i++){const k=i%14,x=((i/14|0)/(al/14)-.5)*34;o.push([x,-.7-k*.42+Math.sin(x*.7+k*1.7)*.55,Math.cos(x*.5+k*2.1)*3.4,.15,...(k%4?GECE.map(v=>v*1.7):MAVI)])}
   for(let i=0;i<L;i++){const k=i%6,m=[[3.6,7.2],[9,5.6],[5.6,2.6],[12.4,2.9],[.8,-1.4],[9.4,-3.2]][k],j=i/6|0,n=L/6,p=j<n*.72?kure(j,n*.72|0,.95):kure(j,n,.5*Math.cbrt(rs()));o.push([p[0]+m[0],p[1]+m[1],p[2]+4.2,j<n*.72?.2:.24,...(j<n*.72?BUZ:KIRMIZI)])}return o},
 logo(N,g){const c=document.createElement('canvas'),w=c.width=700,h=c.height=74,x=c.getContext('2d',{willReadFrequently:true});x.drawImage(g,0,0,w,h);const d=x.getImageData(0,0,w,h).data,P=[];for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(d[(j*w+i)*4+3]>140)P.push([i,j]);
   return Array.from({length:N},(_,i)=>{const q=P[(i+rs())/N*P.length|0];return[(q[0]/w-.5)*20,-(q[1]/h-.5)*20*h/w,(rs()-.5)*.5,.15+rs()*.06,...(q[0]<w*.115?KIRMIZI:KOYU)]})}
};
// kareler: ilerleme, şekil, dönüş y, dönüş x, dönüş z, x (yarım ekran genişliğine oran), y, ölçek
const FILM={
 lab:{S:['lipozom','acik','cilt','lipozom'],K:[[0,0,0,.2,.1,.5,0,1.08],[.8,0,-.2,.2,.05,.5,0,1.1],[1.6,1,-.42,.24,0,.4,-.7,1.02],[2.7,1,-.22,.2,0,.4,-.7,1.06],[3.4,2,.1,.14,0,0,-3.2,.95],[4.6,2,.2,.2,0,0,-3,1],[5,2,.2,.2,0,0,-3,1],[6,3,1.2,.2,0,0,2.4,.62],[7,3,2.4,.2,0,0,2.7,.62]]},
 biz:{sis:[.95,1.35,2.4,2.8],S:['dna','lipozom','acik','logo'],K:[[0,0,0,0,.24,.56,0,1],[.9,0,1.2,.1,.3,.5,0,1.1],[2.1,0,2.8,.35,1.1,0,0,1.55],[3.1,1,4.6,.2,.1,.5,0,1],[4.1,2,5.85,.22,0,.47,-.9,.96],[5,2,6.05,.22,0,.47,-.9,.96],[6,3,6.4,.1,0,0,2.2,1],[7,3,6.283,0,0,0,2.4,1]]}
};
function kur(){
  let r;try{r=new THREE.WebGLRenderer({canvas:$('#cihaz'),antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){kaydirma();return}
  const F=FILM[document.body.dataset.film],N=kucuk()?4200:7200,g=new Image();g.src='assets/logo-light.png';
  (F.S.includes('logo')?g.decode():Promise.resolve()).then(()=>{
    const geo=new THREE.BufferGeometry();F.S.forEach((s,j)=>{const L=SEKIL[s](N,s=='logo'?g:0),k=s=='logo'?1:Math.sqrt(7200/N),a=new Float32Array(N*4),c=new Float32Array(N*3);L.forEach((v,i)=>{a.set([v[0],v[1],v[2],v[3]*k],i*4);c.set(v.slice(4,7),i*3)});geo.setAttribute('a'+j,new THREE.BufferAttribute(a,4));geo.setAttribute('c'+j,new THREE.BufferAttribute(c,3))});
    geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*3),3));geo.setAttribute('h',new THREE.BufferAttribute(Float32Array.from({length:N},rs),1));
    const mat=new THREE.ShaderMaterial({uniforms:{f:{value:0},t:{value:0},b:{value:1},ac:{value:0},ks:{value:1},lif:{value:F.S[2]=='cilt'?1:0},kx:{value:new THREE.Vector2()}},
      vertexShader:`attribute vec4 a0,a1,a2,a3;attribute vec3 c0,c1,c2,c3;attribute float h;uniform float f,t,b,ac,lif;uniform vec2 kx;varying vec3 c;varying float d;
      float g(float i){float x=clamp((f-i)*1.7-h*.7,0.,1.);return x*x*(3.-2.*x);}
      void main(){float x=g(0.),y=g(1.),z=g(2.);vec4 p=mix(mix(mix(a0,a1,x),a2,y),a3,z);c=mix(mix(mix(c0,c1,x),c2,y),c3,z);
      float s=4.*(x*(1.-x)+y*(1.-y)+z*(1.-z));vec3 q=p.xyz;q+=s*1.9*vec3(sin(h*40.+q.y),cos(h*63.+q.x),sin(h*91.));q+=.045*vec3(sin(t+h*50.),cos(t*1.2+h*70.),sin(t*.8+h*30.));q*=mix(1.6+h,1.,ac);
      vec4 m=modelViewMatrix*vec4(q,1.);d=clamp((-m.z-30.)/16.,0.,1.);gl_Position=projectionMatrix*m;gl_PointSize=p.w*b*length(modelMatrix[0].xyz)/-m.z*mix(.2,1.,ac);
      // kesitteki ağ, sol alttaki yazıya doğru incelip biter (yazının arkası boş kalır)
      vec2 e=gl_Position.xy/gl_Position.w;gl_PointSize*=1.-lif*step(c2.r*1.1,c2.b)*y*(1.-z)*(1.-smoothstep(-.64,-.34,e.y))*(1.-smoothstep(kx.x,kx.y,e.x));if(lif*step(c2.r*1.1,c2.b)*y*(1.-z)>.5&&gl_PointSize<p.w*b*length(modelMatrix[0].xyz)/-m.z*.3)gl_Position=vec4(2.,2.,2.,1.);}`,
      fragmentShader:`varying vec3 c;varying float d;uniform float ac,ks;void main(){vec2 u=gl_PointCoord*2.-1.;float k=dot(u,u);if(k>1.)discard;vec3 n=vec3(u.x,-u.y,sqrt(1.-k));
      float a=max(dot(n,normalize(vec3(-.5,.75,.6))),0.),s=pow(max(dot(n,normalize(vec3(-.35,.6,.9))),0.),34.);float e=max(c.r-c.b,0.);
      // gümüş: yansıyan sedef oda (üstte ışık, ufukta koyu bant, altta geri yansıma)
      vec3 w=reflect(vec3(0.,0.,-1.),n);float o1=smoothstep(-.05,.62,w.y-w.x*.3),o2=exp(-pow((w.y+.2-w.x*.12)*2.7,2.)),o3=smoothstep(-.45,-.95,w.y),o4=exp(-pow((w.y-.5+w.x*.2)*5.,2.));float y=.3+.78*o1-.24*o2+.42*o3+.22*o4;
      vec3 o=c*y*(.62+.45*a)+s*.9+e*c*.25;vec3 sis=vec3(.68,.67,.64);gl_FragColor=vec4(mix(sis,o,(1.-.72*d)*ac*ks),1.);
      #include <colorspace_fragment>
      }`});
    const nokta=new THREE.Points(geo,mat);nokta.frustumCulled=false;const T=new THREE.Group();T.add(nokta);const sahne=new THREE.Scene();sahne.add(T);const kam=new THREE.PerspectiveCamera(24,1,1,120);kam.position.z=38;let taban;
    sahneler({
      boyut(W,H){const d=Math.min(devicePixelRatio,kucuk()?1.75:2);r.setPixelRatio(d);r.setSize(W,H,false);kam.aspect=W/H;kam.updateProjectionMatrix();mat.uniforms.b.value=H*d/(2*Math.tan(12*Math.PI/180))*2;taban=W/H<.8?.56:1;W<=760?mat.uniforms.kx.value.set(2,3):mat.uniforms.kx.value.set(-.25,.45)},
      ciz({p,t,g,fx,fy,dar}){const k=ara(F.K,p),u=mat.uniforms;u.f.value=k[1];u.t.value=t*.001;u.ac.value=ad(0,1500,g);if(F.sis)u.ks.value=1-.87*ad(F.sis[0],F.sis[1],p)*(1-ad(F.sis[2],F.sis[3],p));
        const s=F.S[Math.round(k[1])],duz=s=='logo'||s=='cilt'?1:0,ry=duz?Math.sin(t*.0003)*.12+(s=='logo'?(k[2]-6.283):0):k[2]+t*.00008;
        T.rotation.set(k[3]+fy*.2,ry+fx*.35,k[4]);const w=s=='logo'&&dar?.33:1;T.position.set(k[5]*8.08*kam.aspect*(dar?(s=='dna'?.7:0):1),k[6]*(dar?.8:1),0);T.scale.setScalar(k[7]*(s=='logo'?w:taban));
        kok.style.setProperty('--guc',u.ac.value.toFixed(3));kok.style.setProperty('--zem',(u.ac.value*(1-ad(4.9,5.6,p))).toFixed(3));r.render(sahne,kam)}});
  }).catch(()=>kaydirma());
}
if(!az)kur();
