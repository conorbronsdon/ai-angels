"""Draws the cover and link preview: spells out "Angels" in gold coins.

    pip install numpy pillow scipy
    python docs/cover/cover.py docs/social-preview.png

glyphs.txt holds letter shapes from Inter (https://github.com/rsms/inter), under the
SIL Open Font License in INTER-LICENSE.txt. GitHub doesn't read the preview from the
repository: after a change, upload it under Settings, Social preview.
"""
import os,sys
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
W,H,K=1280,640,1280/1920   # positions below are for a picture 1920 wide
rng=np.random.default_rng(11)
HERE=os.path.dirname(os.path.abspath(__file__))
GLYPHS='glyphs.txt'
GL={}
for line in open(os.path.join(HERE,GLYPHS)):
    v=list(map(int,line.split())); at=4; cs=[]
    for _ in range(v[3]):
        n=v[at]; cs.append(np.array(v[at+1:at+1+2*n],float).reshape(-1,2)/1e4); at+=1+2*n
    GL[v[0],v[1]]=(v[2]/1e4,cs)
def rgb(h): return (np.array([int(h[i:i+2],16) for i in (1,3,5)])/255)**2.2
def width(font,s,size,track=0): return sum((GL[font,ord(c)][0]+track)*size for c in s)
def text_mask(font,s,x,y,size,track,w=W,h=H,scale=K,ss=4):
    tot=np.zeros((h*ss,w*ss),np.int8)
    for ch in s:
        adv,cs=GL[font,ord(ch)]
        for c in cs:
            p=np.c_[x+c[:,0]*size,y-c[:,1]*size]*scale*ss
            area=np.sum(c[:,0]*np.roll(c[:,1],-1)-np.roll(c[:,0],-1)*c[:,1])
            im=Image.new('1',(w*ss,h*ss)); ImageDraw.Draw(im).polygon([tuple(q) for q in p],fill=1)
            tot+=np.array(im).astype(np.int8)*(1 if area>0 else -1)
        x+=(adv+track)*size
    return (tot!=0).reshape(h,ss,w,ss).mean((1,3))
def write(img,font,s,x,y,size,col,track=-.014):
    img+=(col-img)*text_mask(font,s,x,y,size,track)[...,None]
unit=lambda a:np.array(a,float)/np.linalg.norm(a)
def ramp(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
KEY,WIN,STR=unit([-.55,.75,.65]),unit([-.5,.72,.55]),unit([.75,-.35,.45])
def shade(N,base,gloss,metal=False):
    L=.20+.95*np.clip((N@KEY+.35)/1.35,0,1)+.22*(.5+.5*N[:,1])
    R=np.stack([2*N[:,2]*N[:,0],2*N[:,2]*N[:,1],2*N[:,2]**2-1],-1)
    win,strip=ramp(.80,.93,R@WIN),ramp(.93,.985,R@STR); rim=(1-np.clip(N[:,2],0,1))**4
    if metal:
        sky=.50+.62*ramp(-.7,.9,R[:,1]-.45*R[:,0])+.9*win+.35*strip
        return base*sky[:,None]*(.55+.55*L[:,None])+(win*.40+rim*.10)[:,None]*np.array([1,.93,.72])
    return base*L[:,None]+((win+.35*strip+.45*rim)*gloss)[:,None]*np.array([1,.97,.94])
def put(img,cx,cy,rx,ry,rot,fn,ss=3,shadow=.35,metal=False,drop=(5,8),soft=5):
    """Draws one object. fn takes points in the object's own space (y up) and gives mask, normal, colour, gloss."""
    c,s=np.cos(rot),np.sin(rot); ex=abs(rx*c)+abs(ry*s)+3; ey=abs(rx*s)+abs(ry*c)+3
    pad=soft*3+max(drop) if shadow else 0
    x0,x1=max(0,int((cx-ex-pad)*K)),min(W,int((cx+ex+pad)*K)+2); y0,y1=max(0,int((cy-ey-pad)*K)),min(H,int((cy+ey+pad)*K)+2)
    if x1<=x0 or y1<=y0: return
    X,Y=np.meshgrid((np.arange((x1-x0)*ss)+.5)/ss+x0,(np.arange((y1-y0)*ss)+.5)/ss+y0)
    dx,dy=X/K-cx,cy-Y/K; u,v=c*dx+s*dy,-s*dx+c*dy
    near=(abs(u)<=rx+2)&(abs(v)<=ry+2); m=np.zeros(u.shape,bool); col=np.zeros(u.shape+(3,))
    mm,N,alb,gl=fn(u[near],v[near]); m[near]=mm; N=N[mm]; N=N/(np.linalg.norm(N,axis=-1,keepdims=True)+1e-9)
    N=np.stack([c*N[:,0]-s*N[:,1],s*N[:,0]+c*N[:,1],N[:,2]],-1)
    col[m]=shade(N,alb[mm],gl[mm] if np.ndim(gl) else gl,metal)
    f=lambda a:a.reshape(y1-y0,ss,x1-x0,ss,-1).sum((1,3)); n=f(m.astype(float)); a=n/ss**2
    p=img[y0:y1,x0:x1]
    if shadow:
        sh=gaussian_filter(np.pad(a[...,0],20),soft*K); sh=np.roll(sh,(round(drop[1]*K),round(drop[0]*K)),(0,1))[20:-20,20:-20,None]
        p+=(p*.25-p)*sh*shadow
    p+=(f(col)/np.maximum(n,1)-p)*a
def backdrop(c,fx=.5,fy=.4,fall=.30):
    X,Y=np.meshgrid(np.arange(W)/W,np.arange(H)/H)
    return (1-fall*np.clip(((X-fx)*1.5)**2+((Y-fy)**2)*1.2,0,1))[...,None]*rgb(c)
def cast(img,m,amount=.4,dx=7,dy=11,soft=9):
    """A soft shadow behind a whole word; m is a full-size mask."""
    s=np.roll(gaussian_filter(m,soft*K),(round(dy*K),round(dx*K)),(0,1))[...,None]; img-=img*.8*s*amount
def save(img,path):
    o=np.clip(img,0,1)**.4545*255+rng.uniform(-.5,.5,(H,W,1)); Image.fromarray(o.clip(0,255).round().astype('uint8')).save(path,optimize=True)
# ---- Gold coins
GOLD=[rgb(c) for c in ('#f6bf3a','#ffd05a','#eeb02c')]
q=256; yy,xx=np.mgrid[0:q,0:q]; X=(xx+.5)/q*2-1; Y=1-(yy+.5)/q*2; rho=np.hypot(X,Y)
FACE=ramp(.76,.82,rho)*1.0+.9*text_mask(0,'A',-.39*1.35+1,1+.365*1.35,1.35,0,q,q,q/2,2)
FACE=gaussian_filter(FACE,3.2); GY,GX=np.gradient(FACE); GX,GY=GX*5.2,-GY*5.2
def coin(r,ax,paint,h=.13):
    e1=unit(np.cross([0,1,0],ax)); e2=np.cross(ax,e1)
    def fn(u,v):
        u,v=u/r,v/r; z=(h-u*ax[0]-v*ax[1])/ax[2]; P=np.stack([u,v,z],-1); a,b=P@e1,P@e2; face=np.hypot(a,b)<=1
        i=((a+1)/2*q).astype(int).clip(0,q-1); j=((1-b)/2*q).astype(int).clip(0,q-1)
        N=ax-GX[j,i][:,None]*e1-GY[j,i][:,None]*e2
        t0=u*ax[0]+v*ax[1]; p=np.stack([u,v,np.zeros_like(u)],-1)-t0[:,None]*ax; d=np.array([0,0,1])-ax[2]*ax
        A=d@d+1e-9; Bq=p@d; D=Bq*Bq-A*((p*p).sum(-1)-1); z2=(-Bq+np.sqrt(np.clip(D,0,None)))/A
        side=(D>=0)&(abs(t0+z2*ax[2])<=h)&~face; S=p+z2[:,None]*d; ang=np.arctan2(S@e2,S@e1)
        S=S*(1+.0*ang)[:,None]; N[side]=S[side]
        alb=np.repeat(paint[None],len(u),0); alb[side]*=(.62+.22*np.sign(np.sin(ang*46)))[side][:,None]
        return face|side,N,alb,1.
    return fn
def tilt(lo,hi):
    t=rng.uniform(0,6.283); l=rng.uniform(lo,hi); return np.array([np.sin(l)*np.cos(t),np.sin(l)*np.sin(t),np.cos(l)])
def fill(m,r):
    A=np.arange(12)*np.pi/6; ring=np.r_[[[0,0]],np.c_[np.cos(A),np.sin(A)]*r*.74]
    def ok(P):
        k=(P[:,None]+ring).astype(int); k[...,0]=k[...,0].clip(0,1919); k[...,1]=k[...,1].clip(0,959); return m[k[...,1],k[...,0]].all(1)
    g=r*1.3; P=np.array([((c+.5*(k%2))*g,k*g*.866) for k in range(int(960/(g*.866))) for c in range(int(1920/g))]); P+=rng.uniform(-.17,.17,P.shape)*g; P=P[ok(P)]; reach=r*1.56
    for _ in range(220):
        i,j=cKDTree(P).query_pairs(reach,output_type='ndarray').T; d=P[i]-P[j]; l=np.linalg.norm(d,axis=1)+1e-3; f=d*((reach-l)/l*.25)[:,None]
        M=np.zeros_like(P); np.add.at(M,i,f); np.add.at(M,j,-f)
        for t in (M,M*[1,0],M*[0,1]): k=ok(P+t); P=np.where(k[:,None],P+t,P); M=np.where(k[:,None],0,M)
    return P
def halo(img,cx,cy,a,b,rot):
    X,Y=np.meshgrid((np.arange(W)+.5)/K-cx,cy-(np.arange(H)+.5)/K); c,s=np.cos(rot),np.sin(rot); u,v=c*X+s*Y,-s*X+c*Y
    t=np.linspace(0,2*np.pi,721); d=cKDTree(np.c_[a*np.cos(t),b*np.sin(t)]).query(np.stack([u,v],-1))[0]
    for size,amt,col in [(75,.30,'#ffb52e'),(26,.45,'#ffc64a')]: img+=(amt*np.exp(-(d/size)**2))[...,None]*rgb(col)
    img+=(rgb('#fff6d8')*1.05-img)*(1-ramp(6,9,d))[...,None]
def card(ss=3):
    img=backdrop('#1b2550',.45,.3,.62); white=rgb('#fffaf0')
    write(img,0,'AI',92,288,212,white,-.005); halo(img,226,86,132,30,.10)
    size=1738/width(0,'Angels',1,-.004); base=704; m=text_mask(0,'Angels',86,base,size,-.004,1920,960,1,2)>.5
    cast(img,text_mask(0,'Angels',86,base,size,-.004),.8); r=19.; P=fill(m,r); P=P[np.argsort(-P[:,1])]; print(len(P),'coins')
    for x,y in P: put(img,x,y,r*1.05,r*1.05,0,coin(r,tilt(.10,.62),GOLD[rng.integers(3)]),ss,.55,True,(3,5),3)
    F=[]; lo=np.random.default_rng(4)
    while len(F)<40:
        x=lo.uniform(620,1860); y=330-abs(lo.normal(0,170)); k=r*lo.choice([.9,1.2,1.2,1.6,2.1])
        if y<-10 or m[max(0,int(y-1.6*k)):int(y+1.6*k),max(0,int(x-1.6*k)):int(x+1.6*k)].any() or any(np.hypot(x-a,y-b)<(k+c)*1.25 for a,b,c in F): continue
        F.append((x,y,k))
    for x,y,k in sorted(F,key=lambda f:f[2]): put(img,x,y,k*1.05,k*1.05,0,coin(k,tilt(.35,1.2),GOLD[rng.integers(3)]),4,.5,True,(8,13),7)
    s='Active angel investors in AI. No source, no entry.'; write(img,1,s,94,902,min(66,1735/width(1,s,1,-.014)),white)
    return img
if __name__=='__main__': save(card(),sys.argv[1])
