import numpy as np,cv2
rng=np.random.default_rng(11)
def fbm(h,w,octaves=6,seed=0):
    r=np.random.default_rng(seed);out=np.zeros((h,w),np.float32);amp=1
    for o in range(octaves):
        s=2**(o+2);n=r.random((s,s)).astype(np.float32)
        out+=cv2.resize(n,(w,h),interpolation=cv2.INTER_CUBIC)*amp;amp*=0.5
    return (out-out.min())/(out.max()-out.min())
H,W=900,1200
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
# sky gradient (dusk peach->violet)
top=np.array([92,52,74],np.float32);mid=np.array([150,140,232],np.float32);hor=np.array([170,210,255],np.float32)
t=yy/H
sky=np.where((t<0.45)[...,None],top+(mid-top)*(t/0.45)[...,None],mid+(hor-mid)*np.clip((t-0.45)/0.15,0,1)[...,None])
sx,sy=W*0.58,H*0.52
d=np.sqrt((xx-sx)**2+(yy-sy)**2)
glow=np.exp(-d/140)[...,None];sun=(d<42)[...,None]
img=sky+glow*np.array([120,200,255])*0.9;img=np.where(sun,np.array([235,250,255],np.float32),img)
clouds=fbm(H,W,7,3);cl=np.clip((clouds-0.55)*3,0,1)*(t<0.5)
img=img*(1-0.5*cl[...,None])+np.array([200,190,255])*0.5*cl[...,None]
horizon=int(H*0.6)
layers=[(0.42,np.array([150,120,170]),3,180),(0.48,np.array([120,90,140]),5,120),(0.54,np.array([90,62,100]),9,80),(0.585,np.array([55,38,58]),13,50)]
for i,(base,col,seed,amp) in enumerate(layers):
    prof=fbm(1,W*1,8,seed)[0] if False else cv2.resize(fbm(64,W,8,seed)[32:33],(W,1))[0]
    ridge=H*base-(prof-0.3)*amp*1.6
    m=(yy>ridge[None,:])&(yy<horizon)
    haze=1-i*0.18
    c=col*(1-0.35*haze)+np.array([170,200,255])*0.35*haze
    img[m]=c
# lake reflection
refl=img[horizon-1::-1][:H-horizon]
rip=fbm(H-horizon,W,6,21)
off=(np.sin(np.arange(H-horizon)[:,None]*0.6)*3+rip*6).astype(np.float32)
mapx=(xx[:H-horizon]+off).astype(np.float32);mapy=yy[:H-horizon]
refl=cv2.remap(refl.astype(np.float32),mapx,mapy,cv2.INTER_LINEAR)
img[horizon:]=refl*0.78+np.array([60,40,50])*0.22
# glowing floating island-ish crystal trees silhouettes
for k in range(7):
    x=int(W*(0.1+0.12*k)+rng.integers(-30,30));hgt=rng.integers(60,140)
    cv2.line(img,(x,horizon),(x,horizon-hgt),(40,28,40),3)
    cv2.circle(img,(x,horizon-hgt),int(hgt*0.35),(60,40,60),-1)
img=cv2.GaussianBlur(img,(0,0),1.1)
# painterly texture
tex=fbm(H,W,8,99)[...,None]
img=img*(0.93+0.14*tex)
img=np.clip(img,0,255).astype(np.uint8)
img=cv2.edgePreservingFilter(img,flags=1,sigma_s=40,sigma_r=0.3)
cv2.imwrite('/tmp/work/ai_dusk_lake.jpg',img,[cv2.IMWRITE_JPEG_QUALITY,88])

# generative abstract (domain warped)
H2,W2=1000,1000
yy,xx=np.mgrid[0:H2,0:W2].astype(np.float32)
q1=fbm(H2,W2,6,5);q2=fbm(H2,W2,6,6)
mx=(xx+q1*260).astype(np.float32);my=(yy+q2*260).astype(np.float32)
f=cv2.remap(fbm(H2,W2,7,8),mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
f2=cv2.remap(fbm(H2,W2,5,9),(xx+f*300).astype(np.float32),(yy+f*300).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
pal=np.array([[206,104,40],[240,184,142],[255,255,255],[36,33,32],[203,120,40],[90,180,240]],np.float32) # BGR blues/white/charcoal/gold
v=(f*0.6+f2*0.4)*(len(pal)-1)
i0=np.clip(np.floor(v).astype(int),0,len(pal)-2);fr=(v-i0)[...,None]
col=pal[i0]*(1-fr)+pal[i0+1]*fr
band=(np.sin(f2*40)*0.5+0.5)[...,None]
col=col*(0.85+0.15*band)
cv2.imwrite('/tmp/work/ai_marble.jpg',np.clip(col,0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,88])
