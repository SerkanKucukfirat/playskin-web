# Sedef dokusu: inci.webp (dalgalı parlaklık, her yöne döşenir) ve yaldiz.webp (ince mika tanecikleri, saydam).
import numpy as np
from PIL import Image
from pathlib import Path
R=Path(__file__).resolve().parents[2]/'assets/red';r=np.random.default_rng(12)
def alan(n,k,ax=1,ay=1,us=2.4):  # çevrimsel yumuşak gürültü, -1..1 civarı
    f=np.fft.fftfreq(n)*n;X,Y=np.meshgrid(f*ax,f*ay);q=np.hypot(X,Y);g=np.exp(-(q/k)**2)*(q>0)
    z=np.fft.ifft2(np.fft.fft2(r.standard_normal((n,n)))*g).real;return z/z.std()
def ornek(a,dx,dy):
    n=len(a);y,x=np.mgrid[0:n,0:n];x=(x+dx)%n;y=(y+dy)%n;i=np.floor(x).astype(int);j=np.floor(y).astype(int);u=x-i;v=y-j;I=(i+1)%n;J=(j+1)%n;i%=n;j%=n
    return a[j,i]*(1-u)*(1-v)+a[j,I]*u*(1-v)+a[J,i]*(1-u)*v+a[J,I]*u*v
n=1600
h=ornek(alan(n,3.2,1.5,.75),alan(n,2.4)*120,alan(n,2.4)*120)
gx=np.roll(h,-1,1)-np.roll(h,1,1);gy=np.roll(h,-1,0)-np.roll(h,1,0);s=np.hypot(gx,gy).std()*1.6
N=np.dstack([-gx/s,-gy/s,np.ones_like(h)]);N/=np.linalg.norm(N,axis=2,keepdims=True)
L=np.array([-.45,-.6,.66]);L/=np.linalg.norm(L);H=L+[0,0,1];H/=np.linalg.norm(H)
d=np.clip(N@L,0,1);p=np.clip(N@H,0,1)**14
v=.872+.031*(d-d.mean())/d.std()+.105*p
f=6.283*(h*.42+N[...,0]*.5);t=np.cos(f)[...,None];u=np.cos(f*1.7+1)[...,None]  # pembe, mavi, şampanya; yeşil yok
c=v[...,None]*np.array([1.012,.998,.972])+np.clip(t,0,1)*np.array([.022,-.008,.008])+np.clip(-t,0,1)*np.array([-.012,-.002,.024])+u*np.array([.008,.002,-.012])
c+=r.normal(0,.003,(n,n,1));c=np.minimum(c,.992)
Image.fromarray((np.clip(c,0,1)*255).round().astype('uint8')).save(R/'inci.webp',quality=93,method=6);print('ort',c.mean((0,1))*255,'min',c.min()*255)
def yaldiz(ad,m,takim,golge,q):
    a=np.zeros((m,m));C=np.ones((m,m,3))
    T=np.array([[255,255,255],[255,255,255],[255,240,212],[255,226,226],[220,234,255]])/255
    for sayi,g,(lo,hi) in takim:
        for x,y in r.integers(0,m,(sayi,2)):
            A=r.uniform(lo,hi);t=T[r.integers(5)];k=int(g*3.2)+1
            for j in range(-k,k+1):
                for i in range(-k,k+1):
                    w=A*np.exp(-(i*i+j*j)/(2*g*g))
                    if g>1.6:w=max(w,A*.8*np.exp(-abs(i)/(g*.8)-abs(j)*2.2),A*.8*np.exp(-abs(j)/(g*.8)-abs(i)*2.2))  # iri tanede ince ışık çizgisi
                    q2=(y+j)%m,(x+i)%m
                    if w>a[q2]:a[q2]=w;C[q2]=t
    G=np.roll(a,(1,1),(0,1))*golge;e=(a<.14)&(G>.05);al=np.where(e,G,a);C[e]=np.array([150,132,104])/255  # altta şampanya gölge: beyaz zeminde seçilsin
    Image.fromarray((np.dstack([C,np.clip(al,0,1)])*255).round().astype('uint8'),'RGBA').save(R/ad,quality=80,alpha_quality=80,method=6)
yaldiz('yaldiz.webp',900,[(5200,.6,(.35,.75)),(1700,.95,(.7,1)),(260,1.4,(.9,1))],.62,80)
yaldiz('parilti.webp',1100,[(260,1.3,(.9,1)),(70,2.1,(1,1))],.5,80)
