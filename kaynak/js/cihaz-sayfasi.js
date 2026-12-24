// Red Light cihazının oynadığı sayfalar: ana sayfa ve red-light.html
import * as THREE from 'three';
import {$,az,sik,ad,kok,kaydirma} from './ortak.js';
import {sahneler,ara,kucuk} from './sahne.js';
import {cihaz} from './cihaz.js';

// kareler: ilerleme, dönüş y, dönüş x, dönüş z, x, y, ölçek, ışık
const FILM={
 ana:{ems:[2.75,3.3,5.02,5.2],hz:[3.15,1.45],K:[[0,.44,.16,-.03,0,-.6,.95,1],[.5,.62,.2,-.05,0,-.6,.97,1],[1.35,2.55,.42,.06,0,-.5,.94,1.5],[2.1,3.42,.46,.04,2.1,-.45,.9,1.9],[2.75,4.15,.36,-.05,1.4,-.4,.92,1.6],[3.5,5.12,.14,-.08,1,-.4,.92,.75],[4.4,5.55,.1,-.1,.8,-.4,.94,.7],[5,6,.12,-.04,0,0,.95,.9],[6,6.72,.18,-.03,0,2.6,.8,1],[7,6.28,.1,0,0,3.1,.8,1.35]]},
 tur:{ems:[2,2.35,3.1,3.35],hz:[2.2,.8],sur:[4,5.1],K:[[0,-.02,.1,0,0,.1,1.02,1.25],[.55,.1,.2,0,0,0,1.06,1.5],
   [1.25,2.75,.5,.05,3.6,-.4,1.12,1.9],[1.85,3.0,.46,.03,3.2,-.3,1.16,2],
   [2.35,4.75,.12,-.06,-2.6,0,1.02,.8],[2.95,5.1,.1,-.08,-2.2,.1,1.04,.8],
   [3.4,5.95,.16,0,4.1,.2,1,.9],[3.85,6.1,.14,0,4.2,.2,1.03,.9],
   [4.4,6.7,.18,-.03,0,0,1,1.2],[5,6.9,.16,-.03,0,0,1,1.2],[6,6.0,.18,.03,0,2.6,.8,1],[7,6.28,.1,0,0,3.1,.8,1.35]]}};

function kur(){
  let r;try{r=new THREE.WebGLRenderer({canvas:$('#cihaz'),antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){kaydirma();return}
  const F=FILM[document.body.dataset.film||'ana'];
  r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.12;
  const sahne=new THREE.Scene(),kam=new THREE.PerspectiveCamera(24,1,1,120);kam.position.z=38;
  // stüdyo: açık sedef oda; koyu şeritler beyaz gövdenin kenarını belirginleştirir
  const st=new THREE.Scene(),kutu=(w,h,x,y,z,c,g)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(g),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);st.add(m)};
  st.background=new THREE.Color(0x8d8c88);
  kutu(12,4,-3,10,5,0xffffff,5.5);kutu(3,10,-11,2,3,0xfff4f0,2.6);kutu(2.4,12,11,1,-1,0xffffff,3);kutu(3,9,8,-1,-9,0x15151a,1);kutu(3,9,-9,-2,-8,0x15151a,1);kutu(16,5,0,-10,3,0x1c1c20,1);kutu(5,3,6,5,10,0xffffff,1.3);kutu(9,5,0,4,-12,0xffffff,1.1);
  const pm=new THREE.PMREMGenerator(r);sahne.environment=pm.fromScene(st,.02).texture;pm.dispose();sahne.environmentIntensity=.8;
  const mavi=new THREE.DirectionalLight(0x2b5bff,.25);mavi.position.set(12,3,-6);sahne.add(mavi);
  const ana=new THREE.DirectionalLight(0xffffff,.7);ana.position.set(-6,10,9);sahne.add(ana);
  const TL=new THREE.TextureLoader();
  Promise.all(['logo-cihaz.webp','oluk.webp'].map(f=>TL.loadAsync('assets/red/'+f))).then(([logo,normal])=>{
    logo.colorSpace=THREE.SRGBColorSpace;
    const D=cihaz({logo,normal,az:kucuk()}),T=new THREE.Group();T.add(D);sahne.add(T);
    const hc=document.createElement('canvas');hc.width=hc.height=256;const hx=hc.getContext('2d'),hg=hx.createRadialGradient(128,128,0,128,128,128);hg.addColorStop(0,'rgba(255,40,24,.62)');hg.addColorStop(.35,'rgba(255,50,36,.24)');hg.addColorStop(1,'rgba(255,70,55,0)');hx.fillStyle=hg;hx.fillRect(0,0,256,256);
    const ht=new THREE.CanvasTexture(hc);ht.colorSpace=THREE.SRGBColorSpace;
    const hale=[-1,1].map(k=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:ht,depthWrite:false,transparent:true}));s.position.set(k*4.9,-.1,-1.4);D.add(s);return s});
    // sürükleyerek çevirme
    let sur=0,hiz=0,tut=null;const te=$('.tut');
    if(te){te.addEventListener('pointerdown',e=>{tut=e.clientX;te.setPointerCapture(e.pointerId)});te.addEventListener('pointermove',e=>{if(tut!==null){hiz=(e.clientX-tut)*.009;sur+=hiz;tut=e.clientX}});
      for(const o of['pointerup','pointercancel'])te.addEventListener(o,()=>tut=null);
      te.addEventListener('keydown',e=>{const k={ArrowLeft:-1,ArrowRight:1}[e.key];if(k){hiz=k*.06;e.preventDefault()}})}
    const dalga=$('#dalga'),dx=dalga.getContext('2d'),hz=$('#hz');let taban,sonHz='';
    const dalgaCiz=(p,t,W,H)=>{const e=F.ems,g=ad(e[0],e[1],p)*(1-ad(e[2],e[3],p));dalga.style.visibility=g<.01?'hidden':'visible';if(g<.01)return;dx.clearRect(0,0,W,H);
      const f=sik(0,1,(p-F.hz[0])/F.hz[1]),n=kucuk()?16:26;
      for(let i=0;i<n;i++){const u=i/(n-1)-.5,y0=H*(.5+u*.62),amp=H*(.115-.12*Math.abs(u))*(1-.45*f),k=(2+f*26)*(1+u*.12);
        dx.beginPath();for(let x=-4;x<=W+4;x+=f>.6?3:5){const q=x/W,z=Math.exp(-Math.pow((q-.5)*2.5,2)),y=y0+Math.sin(q*k*6.283-t*(.0014+.002*f)+u*5)*amp*z;x<0?dx.moveTo(x,y):dx.lineTo(x,y)}
        const a=1-Math.abs(u)*2;dx.strokeStyle=`rgba(${60-30*a|0},${95-25*a|0},214,${g*(.7-Math.abs(u)*1.05)})`;dx.lineWidth=1.4;dx.stroke()}};
    sahneler({
      boyut(W,H){const d=Math.min(devicePixelRatio,kucuk()?1.75:2),q=Math.min(1.5,d);r.setPixelRatio(d);r.setSize(W,H,false);kam.aspect=W/H;kam.updateProjectionMatrix();
        const gen=2*38*Math.tan(12*Math.PI/180)*kam.aspect;taban=W/H<.8?gen*.86/15:Math.min(1.12,gen*.56/15);dalga.width=W*q;dalga.height=H*q;dx.setTransform(q,0,0,q,0,0)},
      ciz({p,t,g,W,H,fx,fy,dar}){const k=ara(F.K,p),yanis=ad(350,1500,g)*(g<900&&Math.sin(g*.05)>.2?.55:1),say=dar&&F.sur?.55:0;
        if(F.sur){const i=p>F.sur[0]-.2&&p<F.sur[1]+.1;if(tut===null){sur+=hiz;hiz*=.94;if(!i){sur=Math.atan2(Math.sin(sur),Math.cos(sur))*.9}}}
        T.rotation.set(k[2]+fy*.16+Math.sin(t*.0007)*.018,-k[1]+fx*.3+sur,k[3]+Math.sin(t*.0009)*.012);
        const buyuk=dar?Math.min(k[6],F.sur?.92:1.12):k[6];
        T.position.set(dar?0:k[4]*Math.min(1,W/H/1.7),k[5]*(dar&&p>5?.1:1)+(dar&&F.sur&&p>1&&p<4?2.2:0)+Math.sin(t*.0011)*.12,0);T.scale.setScalar(buyuk*taban);
        const guc=k[7]*yanis;D.userData.guc(guc,buyuk*taban);hale.forEach(s=>{s.material.opacity=Math.min(1,.62*guc);s.scale.setScalar(11.5+2.5*guc)});
        mavi.intensity=.25+3.6*ad(F.ems[0],F.ems[1],p)*(1-ad(F.ems[2],F.ems[3],p));
        kok.style.setProperty('--guc',yanis.toFixed(3));kok.style.setProperty('--zem',(yanis*(1-ad(4.9,5.6,p))).toFixed(3));
        dalgaCiz(p,t,W,H);const h=Math.round(10*Math.pow(100,sik(0,1,(p-F.hz[0])/F.hz[1])));if(h!==sonHz){sonHz=h;hz.textContent=h.toLocaleString('tr-TR')}
        r.render(sahne,kam)}});
  }).catch(()=>kaydirma());
}
if(!az)kur();
