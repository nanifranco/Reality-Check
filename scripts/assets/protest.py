import cv2,numpy as np
fr=np.load('/tmp/src/vt_frames.npy')
bg=cv2.imread('/tmp/src/vt_bg.jpg')
base_idx=250//3
base=fr[base_idx].copy()
def fgmask(f):
    d=cv2.absdiff(f,bg).max(axis=2)
    m=(d>38).astype(np.uint8)*255
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((2,2),np.uint8))
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((7,5),np.uint8))
    return m
blobs=[]
for i in range(0,len(fr),4):
    m=fgmask(fr[i]); n,lab,st,_=cv2.connectedComponentsWithStats(m)
    for k in range(1,n):
        x,y,w,h,a=st[k]
        if a<120 or h<25 or h>140 or w>70 or h<1.4*w or y<60: continue
        blobs.append((i,x,y,w,h,lab==k))
rng=np.random.default_rng(11); rng.shuffle(blobs)
occ=fgmask(base)>0
placed=[]
for (i,x,y,w,h,mk) in blobs:
    if occ[max(0,y-20):y+h+3,max(0,x-6):x+w+6].any(): continue
    placed.append((y+h,i,x,y,w,h,mk)); occ[y:y+h,x:x+w]=True
    if len(placed)>=46: break
placed.sort(key=lambda t:t[0])
full=base.copy()
signs=[]
for (_,i,x,y,w,h,mk) in placed:
    m=cv2.GaussianBlur(cv2.dilate(mk.astype(np.uint8)*255,np.ones((3,3),np.uint8)),(3,3),0).astype(np.float32)/255
    full=(full*(1-m[...,None])+fr[i]*m[...,None]).astype(np.uint8)
cols=[(255,255,255),(240,240,235),(70,180,250),(60,200,120)]
for (cx,top,h) in signs:
    sw,sh=int(h*0.55),int(h*0.32)
    cv2.line(full,(cx,top+2),(cx,top-int(h*0.25)),(60,60,70),2)
    y1=top-int(h*0.25)-sh
    c=cols[int(rng.integers(0,len(cols)))]
    cv2.rectangle(full,(cx-sw//2,y1),(cx+sw//2,y1+sh),c,-1)
    cv2.rectangle(full,(cx-sw//2,y1),(cx+sw//2,y1+sh),(40,40,40),1)
    for j in range(2):
        yy=y1+3+j*max(3,sh//3)
        cv2.line(full,(cx-sw//2+3,yy+2),(cx+sw//2-3-int(rng.integers(0,5)),yy+2),(30,30,180),1)
# published: remove composited people + most real ones -> plate, keep one original person
pub=bg.copy()
for (_,i,x,y,w,h,mk) in placed[-3:]:
    m=cv2.GaussianBlur(cv2.dilate(mk.astype(np.uint8)*255,np.ones((3,3),np.uint8)),(3,3),0).astype(np.float32)/255
    pub=(pub*(1-m[...,None])+fr[i]*m[...,None]).astype(np.uint8)
def finish(img,name):
    img=cv2.flip(img,1)[40:520,40:680]
    img=cv2.resize(img,(1152,864),interpolation=cv2.INTER_LANCZOS4)
    b=cv2.GaussianBlur(img,(0,0),1.5); img=cv2.addWeighted(img,1.5,b,-0.5,0)
    # slight warm grade to differ from crowd pair
    img=cv2.convertScaleAbs(img,alpha=1.05,beta=4)
    cv2.imwrite('/home/claude/reality-check/src/assets/demo/'+name,img,[cv2.IMWRITE_JPEG_QUALITY,86])
finish(full,'protest_original.jpg'); finish(pub,'protest_modified.jpg')
print(len(placed),len(signs))
