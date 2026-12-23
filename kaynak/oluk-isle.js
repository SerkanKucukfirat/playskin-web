// Cihazın yan oluklarının normal haritasını (assets/red/oluk.webp) üretir. Tarayıcıda bake() çağrısı PNG veri adresi döndürür.
import {olukYuk,KUTU} from './js/cihaz.js';
window.bake=()=>{const W=1536,H=1152,[a,b,c,d]=KUTU,px=(b-a)/W,py=(d-c)/H,h=new Float32Array(W*H);for(let j=0;j<H;j++)for(let i=0;i<W;i++)h[j*W+i]=olukYuk(a+(i+.5)*px,c+(j+.5)*py);
const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d'),I=x.createImageData(W,H);
for(let j=0;j<H;j++)for(let i=0;i<W;i++){const g=(i,j)=>-h[Math.min(H-1,Math.max(0,j))*W+Math.min(W-1,Math.max(0,i))];const R=2;let nx=-(g(i+R,j)-g(i-R,j))/(2*R*px),ny=-(g(i,j+R)-g(i,j-R))/(2*R*py);nx*=.8;ny*=.8;const l=Math.hypot(nx,ny,1),q=((H-1-j)*W+i)*4;I.data[q]=(nx/l*.5+.5)*255;I.data[q+1]=(ny/l*.5+.5)*255;I.data[q+2]=(1/l*.5+.5)*255;I.data[q+3]=255}
x.putImageData(I,0,0);return cv.toDataURL('image/png')};
