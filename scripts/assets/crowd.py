import cv2,numpy as np
fr=np.load('/tmp/src/vt_frames.npy')  # every 3rd frame
bg=cv2.imread('/tmp/src/vt_bg.jpg')
base_idx=500//3
base=fr[base_idx].copy()
def fgmask(f):
    d=cv2.absdiff(f,bg).max(axis=2)
    m=(d>38).astype(np.uint8)*255
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((2,2),np.uint8))
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((7,5),np.uint8))
    return m
occ=fgmask(base)>0
blobs=[]
for i in range(0,len(fr),5):
    if abs(i-base_idx)<8: continue
    m=fgmask(fr[i])
    n,lab,st,cen=cv2.connectedComponentsWithStats(m)
    for k in range(1,n):
        x,y,w,h,a=st[k]
        if a<120 or h<25 or h>140 or w>70 or h<1.4*w: continue
        if y<60: continue
        blobs.append((i,k,x,y,w,h,lab==k))
rng=np.random.default_rng(3)
rng.shuffle(blobs)
placed=[];out=base.copy();occb=occ.copy()
for (i,k,x,y,w,h,mk) in blobs:
    reg=occb[max(0,y-4):y+h+4,max(0,x-6):x+w+6]
    if reg.any(): continue
    placed.append((y+h,i,mk,x,y,w,h))
    occb[y:y+h,x:x+w]=True
    if len(placed)>=38: break
placed.sort(key=lambda t:t[0])
for (_,i,mk,x,y,w,h) in placed:
    m=cv2.dilate(mk.astype(np.uint8)*255,np.ones((3,3),np.uint8))
    m=cv2.GaussianBlur(m,(3,3),0).astype(np.float32)/255
    out=(out*(1-m[...,None])+fr[i]*m[...,None]).astype(np.uint8)
print(len(blobs),len(placed))
x0,y0,x1,y1=192,30,768,462
def save(img,name):
    c=img[y0:y1,x0:x1]
    c=cv2.resize(c,(1152,864),interpolation=cv2.INTER_LANCZOS4)
    b=cv2.GaussianBlur(c,(0,0),1.5);c=cv2.addWeighted(c,1.5,b,-0.5,0)
    cv2.imwrite(name,c,[cv2.IMWRITE_JPEG_QUALITY,86])
save(base,'/tmp/work/crowd_original.jpg');save(out,'/tmp/work/crowd_modified.jpg')
