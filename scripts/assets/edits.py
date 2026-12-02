import cv2,numpy as np
from PIL import Image
S='/tmp/src/';W='/tmp/work/'
def sharpen(img,amt=0.6):
    b=cv2.GaussianBlur(img,(0,0),1.2); return cv2.addWeighted(img,1+amt,b,-amt,0)
def save(img,name,q=86): cv2.imwrite(W+name,img,[cv2.IMWRITE_JPEG_QUALITY,q])

# ---------- Rainbow over meadow ----------
cube=cv2.imread(S+'imageio_imageio-binaries_master_images_meadow_cube.jpg')
face=cube[5*2048:6*2048]
crop=face[300:1836,:]  # 2048x1536
img=cv2.resize(crop,(1200,900),interpolation=cv2.INTER_AREA)
h,w=img.shape[:2]
yy,xx=np.mgrid[0:h,0:w].astype(np.float32)
cx,cy,R=w*0.62,h*1.05,w*0.62
r=np.sqrt((xx-cx)**2+(yy-cy)**2)
band=w*0.045
t=(r-R)/band  # 0..1 across band
cols=np.array([[148,0,211],[75,0,130],[0,0,255],[0,180,0],[255,255,0],[255,127,0],[255,0,0]][::-1],np.float32)[:, ::-1] # BGR, red outside
def bow(t,alpha):
    ti=np.clip(t,0,1)*(len(cols)-1)
    i0=np.floor(ti).astype(int);i1=np.minimum(i0+1,len(cols)-1);f=(ti-i0)[...,None]
    c=cols[i0]*(1-f)+cols[i1]*f
    a=np.exp(-((t-0.5)/0.42)**6)*alpha
    return c,a
c,a=bow(1-t,0.46)
c2,a2=bow((r-R*1.17)/(band*1.25),0.16)
# fade near ground & ends, weaker over dark trees
gray=cv2.cvtColor(img,cv2.COLOR_BGR2GRAY).astype(np.float32)/255
fade=np.clip((h*0.50-yy)/(h*0.08),0,1)
lum=np.clip((gray-0.15)/0.45,0.45,1)
A=(a*fade*lum)[...,None];A2=(a2*fade*lum)[...,None]
A=cv2.GaussianBlur(A,(0,0),2)[...,None];A2=cv2.GaussianBlur(A2,(0,0),2)[...,None]
f=img.astype(np.float32)
scr=lambda base,col:255-(255-base)*(255-col)/255
out=f*(1-A)+scr(f,c)*A
out=out*(1-A2)+scr(out,c2)*A2
# slight overall warm/saturation grade to sell it
hsv=cv2.cvtColor(np.clip(out,0,255).astype(np.uint8),cv2.COLOR_BGR2HSV).astype(np.float32);hsv[...,1]*=1.12
out=cv2.cvtColor(np.clip(hsv,0,255).astype(np.uint8),cv2.COLOR_HSV2BGR)
save(img,'rainbow_original.jpg');save(out,'rainbow_modified.jpg')

# ---------- Beach: remove kites and kitesurfers ----------
b=cv2.imread(S+'tensorflow_models_master_research_object_detection_test_images_image2.jpg')
m=np.zeros(b.shape[:2],np.uint8)
boxes=[(590,75,675,155),(276,233,308,284),(464,335,490,362),(572,340,603,372),(298,370,330,410),(758,374,772,392),(1078,390,1102,428),
       (340,484,360,506),(512,500,560,538),(455,470,470,484),(1202,450,1218,466),(695,458,705,472),(780,454,792,466)]
for x0,y0,x1,y1 in boxes: m[y0:y1,x0:x1]=255
# keep only non-sky/non-water-ish pixels inside boxes (object pixels) dilated
bg=cv2.medianBlur(b,31)
d=cv2.absdiff(b,bg).max(axis=2)
obj=((d>28)&(m>0)).astype(np.uint8)*255
obj=cv2.dilate(obj,np.ones((9,9),np.uint8))
# kites: full box
for x0,y0,x1,y1 in boxes[:7]: obj[y0:y1,x0:x1]=255
res=cv2.inpaint(b,obj,9,cv2.INPAINT_TELEA)
# add matched grain back over inpainted areas
noise=np.random.default_rng(1).normal(0,3.0,b.shape).astype(np.float32)
mm=(cv2.GaussianBlur(obj,(0,0),3)/255.0)[...,None]
res=np.clip(res+noise*mm,0,255).astype(np.uint8)
bb=cv2.resize(b,(1200,800),interpolation=cv2.INTER_AREA);rr=cv2.resize(res,(1200,800),interpolation=cv2.INTER_AREA)
save(bb,'beach_original.jpg');save(rr,'beach_modified.jpg')

# ---------- Palace courtyard flooded ----------
p=cv2.imread(S+'tj_SwedishRoyalCastle_pz.jpg')
p=cv2.resize(p,(1024,1024),interpolation=cv2.INTER_LANCZOS4);p=sharpen(p,0.5)
H,Wd=p.shape[:2]
wl=int(H*0.535)  # waterline
yy,xx=np.mgrid[0:H,0:Wd].astype(np.float32)
src_y=2*wl-yy
rng=np.random.default_rng(7)
nz=cv2.GaussianBlur(rng.normal(0,1,(H,Wd)).astype(np.float32),(0,0),sigmaX=18,sigmaY=2)*40
dx=np.sin(yy*0.5+xx*0.012)*(2+6*(yy-wl)/(H-wl+1))+nz*(0.5+(yy-wl)/(H-wl+1))*3
dy=np.sin(yy*0.9)*1.2*(yy-wl)/(H-wl+1)
mapx=(xx+dx).astype(np.float32);mapy=np.clip(src_y+dy,0,H-1).astype(np.float32)
refl=cv2.remap(p,mapx,mapy,cv2.INTER_LINEAR)
refl=cv2.GaussianBlur(refl,(0,0),sigmaX=2.0,sigmaY=3.5).astype(np.float32)
tint=np.array([40,48,38],np.float32)  # murky BGR
depth=np.clip((yy-wl)/(H-wl),0,1)[...,None]
water=refl*(0.5-0.2*depth)+tint*(0.5+0.2*depth)
# ripple highlights
hl=np.clip(cv2.GaussianBlur(rng.normal(0,1,(H,Wd)).astype(np.float32),(0,0),sigmaX=6,sigmaY=0.8),1.2,3)-1.2
water+=hl[...,None]*25*(1-depth)
mask=np.clip((yy-wl)/3.0,0,1)[...,None]
out=p.astype(np.float32)*(1-mask)+water*mask
# wet edge line
edge=np.exp(-((yy-wl)/2.0)**2)[...,None]
out=out*(1-0.35*edge)
out=np.clip(out,0,255).astype(np.uint8)
save(p,'palace_original.jpg');save(out,'palace_modified.jpg')
print('ok')
