"""Render een verdieping met metergrid (modelcoordinaten). usage: grid_render.py KEY x0 z0 x1 z1 px_per_m out"""
import sys
sys.path.insert(0,'tools/analysis')
from planlib import *
import pymupdf
from PIL import Image, ImageDraw, ImageFont
key=sys.argv[1]; x0,z0,x1,z1=map(float,sys.argv[2:6]); ppm=float(sys.argv[6]); out=sys.argv[7]
page=doc()[PAGES[key]]
# pdf clip in pt
cx0=x0/PT_TO_M+ORIGIN_PT[0]; cz0=z0/PT_TO_M+ORIGIN_PT[1]; cx1=x1/PT_TO_M+ORIGIN_PT[0]; cz1=z1/PT_TO_M+ORIGIN_PT[1]
dpi=ppm*PT_TO_M*72
z=dpi/72; pix=page.get_pixmap(matrix=pymupdf.Matrix(z,z), clip=pymupdf.Rect(cx0,cz0,cx1,cz1))
im=Image.frombytes('RGB',(pix.width,pix.height),pix.samples).convert('RGBA')
ov=Image.new('RGBA',im.size,(0,0,0,0)); d=ImageDraw.Draw(ov)
try: f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11)
except: f=None
import math
step=0.5
xs=math.ceil(x0/step)*step
while xs<x1:
    X=(xs-x0)*ppm; major=abs(xs-round(xs))<1e-6
    d.line([(X,0),(X,im.size[1])],fill=(255,0,0,110 if major else 45),width=1)
    if major: d.text((X+2,2),f'{xs:.0f}',fill=(255,0,0,255),font=f)
    xs+=step
zs=math.ceil(z0/step)*step
while zs<z1:
    Z=(zs-z0)*ppm; major=abs(zs-round(zs))<1e-6
    d.line([(0,Z),(im.size[0],Z)],fill=(0,0,255,110 if major else 45),width=1)
    if major: d.text((2,Z+2),f'{zs:.0f}',fill=(0,0,255,255),font=f)
    zs+=step
Image.alpha_composite(im,ov).convert('RGB').save(out); print(out, im.size)
