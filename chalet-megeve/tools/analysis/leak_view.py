"""Toon originele plan + berekende muren/dichtingen + vrije zones in een uitsnede met metergrid."""
import sys, json, math, random
sys.path.insert(0,'tools/analysis')
import pymupdf
from PIL import Image, ImageDraw, ImageFont
from planlib import *
import rooms as R, manual
from shapely.geometry import Polygon, LineString
from shapely.ops import unary_union
key=sys.argv[1]; x0,z0,x1,z1=map(float,sys.argv[2:6]); ppm=float(sys.argv[6]); out=sys.argv[7]
rj=json.load(open('data/rooms.json'))
page=doc()[PAGES[key]]
cx0=x0/PT_TO_M+ORIGIN_PT[0]; cz0=z0/PT_TO_M+ORIGIN_PT[1]; cx1=x1/PT_TO_M+ORIGIN_PT[0]; cz1=z1/PT_TO_M+ORIGIN_PT[1]
zz=ppm*PT_TO_M
pix=page.get_pixmap(matrix=pymupdf.Matrix(zz,zz), clip=pymupdf.Rect(cx0,cz0,cx1,cz1))
im=Image.frombytes('RGB',(pix.width,pix.height),pix.samples).convert('RGBA')
ov=Image.new('RGBA',im.size,(0,0,0,0)); d=ImageDraw.Draw(ov)
T=lambda x,z:((x-x0)*ppm,(z-z0)*ppm)
random.seed(5)
for r in rj[key]['rooms']:
    col=(random.randint(0,255),random.randint(0,255),random.randint(0,255),70)
    d.polygon([T(*p) for p in r['poly']],fill=col)
for o in rj[key]['openings']:
    c,u,w=o['c'],o['u'],o['width']; n=(-u[1],u[0]); a,b=o['depth']
    pts=[(c[0]+u[0]*s*w/2+n[0]*t, c[1]+u[1]*s*w/2+n[1]*t) for s,t in [(-1,a),(1,a),(1,b),(-1,b)]]
    d.polygon([T(*p) for p in pts],fill=(255,140,0,140),outline=(200,80,0,255))
for l in manual.SEPARATORS.get(key,[]):
    d.line([T(*p) for p in l],fill=(255,0,255,255),width=3)
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',10)
step=0.25
xs=math.ceil(x0/step)*step
while xs<x1:
    X=(xs-x0)*ppm; major=abs(xs-round(xs*2)/2)<1e-6
    d.line([(X,0),(X,im.size[1])],fill=(255,0,0,120 if major else 35))
    if major: d.text((X+1,1),f'{xs:g}',fill=(255,0,0,255),font=f)
    xs+=step
zs=math.ceil(z0/step)*step
while zs<z1:
    Z=(zs-z0)*ppm; major=abs(zs-round(zs*2)/2)<1e-6
    d.line([(0,Z),(im.size[0],Z)],fill=(0,0,255,120 if major else 35))
    if major: d.text((1,Z+1),f'{zs:g}',fill=(0,0,255,255),font=f)
    zs+=step
Image.alpha_composite(im,ov).convert('RGB').save(out); print(out)
