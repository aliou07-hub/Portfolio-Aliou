# Prepares every picture of the site. Usage: python images.py <captures folder>
import sys,os
from PIL import Image
C=sys.argv[1]; B=r'C:\Portfolio Aliou'; O=os.path.join(B,'v2','img')
def save(im,name,w=None,h=None,q=74):
    im=im.convert('RGB') if im.mode!='RGBA' else im
    if w and im.width>w: im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    if h and im.height>h: im=im.crop((0,0,im.width,h))
    im.save(os.path.join(O,name+'.webp'),quality=q,method=6); print(name,im.size,os.path.getsize(os.path.join(O,name+'.webp'))//1024,'KB')
for n in ['cvats','mosad','gce','flises','hybride','convert']:
    save(Image.open(f'{C}/fp/{n}-d.jpg'),n+'-d',1080,960 if n=='flises' else 1900,66)
    save(Image.open(f'{C}/fp/{n}-m.jpg'),n+'-m',400,1900,66)
for n in ['doigts','sahel']:
    save(Image.open(f'{C}/full/{n}-m0.jpg'),n+'-m',400,870,70); save(Image.open(f'{C}/full/{n}-d0.jpg'),n+'-d',1080,None,72)
save(Image.open(f'{C}/full/cave-m0.jpg'),'cave-m',400,870,70); save(Image.open(f'{C}/full/cave-d0.jpg'),'cave-d',1080,None,72)
save(Image.open(B+r'\my photo 3.jpg'),'metro',900); save(Image.open(B+r'\my workspace.webp'),'desk',800)
for i in range(1,6):
    im=Image.open(B+rf'\certificate {i}.jpg')
    if i==2: im=im.crop((0,0,im.width,720))
    save(im,f'cert{i}',800,None,78)
import pymupdf
for f,n in [('certificate goldman sachs','cert-gs'),('certificate 6 KPMG','cert-kpmg'),('CERTIFICATE 7 MASTERCARD','cert-mc')]:
    d=pymupdf.open(B+'\\'+f+'.pdf'); p=d[0].get_pixmap(dpi=110); save(Image.frombytes('RGB',(p.width,p.height),p.samples),n,900,None,78); print(d.page_count)
# small phone screens for the orbit of the first screen
for n in ['cvats','mosad','gce','flises','hybride','convert','doigts','sahel','cave']:
    im=Image.open(os.path.join(O,n+'-m.webp')); im=im.crop((0,0,400,min(866,im.height)))
    im=im.resize((240,round(im.height*.6)),Image.LANCZOS); im.save(os.path.join(O,n+'-s.webp'),quality=72,method=6)
