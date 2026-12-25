"""Converts rendered stills to the web sizes the site expects. Usage: python tools/scene/web_images.py <stills-dir> public/images/renders"""
import cv2, os, sys, numpy as np
src, out = sys.argv[1], sys.argv[2].rstrip('/') + '/'
os.makedirs(out, exist_ok=True)
T={'living-room':(1600,1000),'living-garden':(1600,1000),'kitchen':(1600,1000),'bedroom':(1600,1000),'study':(1600,1000),'plan':(1600,1000),'living-drawing':(1600,1000),
'living-room-tall':(900,1200),'living-jaali':(1000,1250),'living-sofa':(1000,1250),'kitchen-island':(1000,1250),'bedroom-bedside':(1000,1250),'bedroom-wardrobe':(1000,1250),'study-joinery':(1000,1250)}
lut=(255*(np.arange(256)/255)**0.87).round().astype(np.uint8)  # same brightness as the live view
for n,(w,h) in T.items():
    p=f'{src}/{n}.png'
    if not os.path.exists(p): print('missing',n); continue
    im=cv2.imread(p)
    if n not in('plan','living-drawing'): im=cv2.LUT(im,lut)
    im=cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA if im.shape[1]>=w else cv2.INTER_CUBIC)
    cv2.imwrite(out+n+'.webp',im,[cv2.IMWRITE_WEBP_QUALITY,82])
    if n!='living-room-tall': cv2.imwrite(out+n+'-half.webp',cv2.resize(im,(w//2,h//2),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,80])
