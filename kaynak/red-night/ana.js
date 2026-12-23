import * as THREE from 'three';
import Lenis from 'lenis';
import {cihaz} from './cihaz.js';

const kok=document.documentElement,$=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)];
const az=matchMedia('(prefers-reduced-motion:reduce)').matches;
const sik=(a,b,v)=>Math.min(b,Math.max(a,v)),ad=(a,b,v)=>{const t=sik(0,1,(v-a)/(b-a));return t*t*(3-2*t)},kar=(a,b,t)=>a+(b-a)*t;

/* menü */
const mb=$('.menu-ac'),mn=$('#menu');
const menu=a=>{mn.hidden=!a;mb.setAttribute('aria-expanded',a);kok.classList.toggle('menu-acik',a);lenis&&(a?lenis.stop():lenis.start());a?$('a',mn).focus():mb.focus()};
let lenis;
mb.addEventListener('click',()=>menu(mn.hidden));
addEventListener('keydown',e=>{if(e.key=='Escape'&&!mn.hidden)menu(false);
  if(e.key=='Tab'&&!mn.hidden){const L=[mb,...$$('a',mn)],i=L.indexOf(document.activeElement);if(e.shiftKey?i<=0:i==L.length-1){e.preventDefault();L[e.shiftKey?L.length-1:0].focus()}}});

/* videolar yalnızca görünürken oynar */
const vg=new IntersectionObserver(E=>E.forEach(e=>e.isIntersecting&&!az?e.target.play().catch(()=>{}):e.target.pause()),{threshold:.2});
$$('video').forEach(v=>{if(az)v.controls=true;vg.observe(v)});

/* üst çubuk açık panelin üstünde koyulaşır */
const panel=$('.panel'),ust=$('.ust');
const ustRenk=()=>{const r=panel.getBoundingClientRect();ust.classList.toggle('koyu',r.top<40&&r.bottom>40)};
addEventListener('scroll',ustRenk,{passive:true});ustRenk();

function kur(){
  const tuval=$('#cihaz');let r;
  try{r=new THREE.WebGLRenderer({canvas:tuval,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){return}
  const kucuk=()=>innerWidth<760;
  r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.12;
  const sahne=new THREE.Scene(),kam=new THREE.PerspectiveCamera(24,1,1,120);kam.position.z=38;

  // stüdyo: yumuşak ışık kutuları, kenarda mavi
  const st=new THREE.Scene(),kutu=(w,h,x,y,z,c,g)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(g),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);st.add(m)};
  st.background=new THREE.Color(0x050507);
  kutu(12,4,-3,10,5,0xffffff,5.5);kutu(3,10,-11,2,3,0xfff4f0,2.6);kutu(2.4,12,11,1,-1,0x3a6bff,5);kutu(14,1.2,0,-9,6,0x8fa4d8,.9);kutu(5,3,6,5,10,0xffffff,1.3);kutu(9,5,0,4,-12,0xffffff,1.1);
  const pm=new THREE.PMREMGenerator(r);sahne.environment=pm.fromScene(st,.02).texture;pm.dispose();sahne.environmentIntensity=.8;
  const mavi=new THREE.DirectionalLight(0x2b5bff,2.2);mavi.position.set(12,3,-6);sahne.add(mavi);
  const ana=new THREE.DirectionalLight(0xffffff,.7);ana.position.set(-6,10,9);sahne.add(ana);

  const TL=new THREE.TextureLoader(),yol=document.currentScript?.dataset.yol||window.RED_YOL||'assets/red/';
  const al=f=>TL.loadAsync(window.RED_DOSYA?.[f]||yol+f);
  Promise.all([al('logo-cihaz.webp'),al('oluk.webp')]).then(([logo,normal])=>{
    logo.colorSpace=THREE.SRGBColorSpace;
    const D=cihaz({logo,normal,az:kucuk()}),T=new THREE.Group();T.add(D);sahne.add(T);
    // kırmızı hale
    const hc=document.createElement('canvas');hc.width=hc.height=256;const hx=hc.getContext('2d'),hg=hx.createRadialGradient(128,128,0,128,128,128);hg.addColorStop(0,'rgba(255,40,24,.75)');hg.addColorStop(.35,'rgba(230,20,14,.26)');hg.addColorStop(1,'rgba(160,0,0,0)');hx.fillStyle=hg;hx.fillRect(0,0,256,256);
    const ht=new THREE.CanvasTexture(hc);ht.colorSpace=THREE.SRGBColorSpace;
    const hale=[-1,1].map(k=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:ht,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));s.position.set(k*4.9,-.1,-1.4);s.scale.setScalar(13);D.add(s);return s});

    kok.classList.add('canli');
    if(!lenis){lenis=new Lenis({lerp:.11,anchors:true});}
    const S=$$('.sahne'),dalga=$('#dalga'),dx=dalga.getContext('2d'),hz=$('#hz');
    let W,H,dpr,oran,taban,tops=[];
    const olc=()=>{W=innerWidth;H=innerHeight;dpr=Math.min(devicePixelRatio,kucuk()?1.75:2);r.setPixelRatio(dpr);r.setSize(W,H,false);kam.aspect=W/H;kam.updateProjectionMatrix();
      const gen=2*38*Math.tan(12*Math.PI/180)*kam.aspect;oran=W/H;taban=oran<.8?gen*.86/15:Math.min(1.12,gen*.56/15);
      const q=Math.min(1.5,dpr);dalga.width=W*q;dalga.height=H*q;dx.setTransform(q,0,0,q,0,0);
      tops=S.map(s=>({y:s.offsetTop,h:s.offsetHeight}))};
    // kareler: ilerleme, dönüş y, dönüş x, dönüş z, x, y, ölçek, ışık
    const K=[[0,.44,.16,-.03,0,-.75,.95,1],[.5,.62,.2,-.05,0,-.6,.97,1],
      [1.35,2.55,.42,.06,0,0,1,1.5],[2.1,3.42,.46,.04,0,0,1.04,1.9],[2.75,4.15,.36,-.05,.4,0,1,1.6],
      [3.5,5.12,.14,-.08,.6,.2,.95,.75],[4.4,5.55,.1,-.1,0,.1,.98,.7],[5,6.0,.12,-.04,0,0,.95,.9],
      [6,6.72,.18,-.03,0,2.6,.8,1],[7,6.28,.1,0,0,3.1,.8,1.35]];
    const kare=p=>{let i=0;while(i<K.length-2&&p>K[i+1][0])i++;const a=K[i],b=K[i+1],c=K[i-1]||a,d=K[i+2]||b,t=sik(0,1,(p-a[0])/(b[0]-a[0])),t2=t*t,t3=t2*t;
      return a.map((v,j)=>{const w=b[0]-a[0],m0=i?(b[j]-c[j])/(b[0]-c[0])*w:0,m1=i<K.length-2?(d[j]-v)/(d[0]-a[0])*w:0;return v*(2*t3-3*t2+1)+m0*(t3-2*t2+t)+b[j]*(3*t2-2*t3)+m1*(t3-t2)})};
    // sayfa konumu -> film konumu: s1 0-1, s2 1-3, s3 3-5, kapanış 6-7
    const film=y=>{const a=(s,x,z)=>x+(z-x)*sik(0,1,(y-tops[s].y)/(tops[s].h));
      if(y<tops[1].y)return a(0,0,1);if(y<tops[2].y)return a(1,1,3);if(y<tops[3].y-H)return a(2,3,5);
      return 6+sik(0,1,(y-tops[3].y+H)/Math.max(1,tops[3].h))};
    let fx=0,fy=0,mx=0,my=0,t0=performance.now(),yanis=0;
    addEventListener('pointermove',e=>{if(e.pointerType=='mouse'){mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5}},{passive:true});
    const kat=$$('[data-a]').map(e=>({e,a:e.dataset.a.split(',').map(Number)}));
    const dalgaCiz=(p,t)=>{dx.clearRect(0,0,W,H);const g=ad(2.75,3.3,p)*(1-ad(5.02,5.2,p));if(g<.01)return;
      const f=sik(0,1,(p-3.1)/1.6),n=kucuk()?16:26;
      for(let i=0;i<n;i++){const u=i/(n-1)-.5,y0=H*(.5+u*.62),amp=H*(.115-.12*Math.abs(u))*(1-.45*f),k=(2+f*26)*(1+u*.12);
        dx.beginPath();for(let x=-4;x<=W+4;x+=f>.6?3:5){const q=x/W,z=Math.exp(-Math.pow((q-.5)*2.5,2));const y=y0+Math.sin(q*k*6.283-t*(.0014+.002*f)+u*5)*amp*z;x<0?dx.moveTo(x,y):dx.lineTo(x,y)}
        const o=g*(.75-Math.abs(u)*1.1);dx.strokeStyle=`rgba(${70+60*(1-Math.abs(u)*2)|0},${115+50*(1-Math.abs(u)*2)|0},255,${o})`;dx.lineWidth=1.4;dx.stroke()}};
    let sonHz='';
    const ciz=t=>{
      requestAnimationFrame(ciz);lenis.raf(t);
      const y=scrollY,pr=panel.getBoundingClientRect();if(pr.top<=0&&pr.bottom>=H||document.hidden)return;
      const p=film(y),k=kare(p);
      yanis=az?1:ad(350,1500,t-t0)*(t-t0<900&&Math.sin((t-t0)*.05)>.2?.55:1);
      fx+=(mx-fx)*.05;fy+=(my-fy)*.05;const dar=oran<.8;
      T.rotation.set(k[2]+fy*.16+Math.sin(t*.0007)*.018,-k[1]+fx*.3,k[3]+Math.sin(t*.0009)*.012,'XYZ');
      T.position.set(dar?0:k[4],k[5]*(dar&&p>5?.1:1)+Math.sin(t*.0011)*.12+0,0);T.scale.setScalar(k[6]*taban);
      const guc=k[7]*yanis;D.userData.guc(guc,k[6]*taban);hale.forEach(s=>{s.material.opacity=Math.min(1,.62*guc);s.scale.setScalar(11.5+2.5*guc)});
      mavi.intensity=2.2+3.2*ad(2.8,3.4,p)*(1-ad(4.9,5.3,p));
      kok.style.setProperty('--guc',yanis.toFixed(3));kok.style.setProperty('--zem',(yanis*(1-ad(4.9,5.6,p))).toFixed(3));
      for(const {e,a} of kat){const o=ad(a[0],a[1],p)*(a[2]?1-ad(a[2],a[3],p):1);if(e._o!==o){e._o=o;e.style.opacity=o;e.style.visibility=o<.01?'hidden':'visible';e.style.setProperty('--o',o)}}
      dalgaCiz(p,t);
      const h=Math.round(10*Math.pow(100,sik(0,1,(p-3.15)/1.45)));if(h!==sonHz){sonHz=h;hz.textContent=h.toLocaleString('tr-TR')}
      r.render(sahne,kam);
    };
    olc();let bw=W;addEventListener('resize',()=>{if(innerWidth!=bw||Math.abs(innerHeight-H)>140){bw=innerWidth;olc()}});new ResizeObserver(()=>{tops=S.map(s=>({y:s.offsetTop,h:s.offsetHeight}))}).observe(document.body);
    window.RED_HAZIR=true;requestAnimationFrame(t=>{t0=t;ciz(t)});
  }).catch(()=>{});
}
if(!az)kur();
