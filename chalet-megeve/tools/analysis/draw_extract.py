import sys, json, math
from PIL import Image, ImageDraw, ImageFont
d=json.load(open('data/extract.json'))
key=sys.argv[1]; out=sys.argv[2]
X0,Z0,X1,Z1=-12.5,-8,12.5,6.5; P=70
im=Image.new('RGB',(int((X1-X0)*P),int((Z1-Z0)*P)),'white'); dd=ImageDraw.Draw(im,'RGBA')
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11)
T=lambda x,z:((x-X0)*P,(z-Z0)*P)
F=d['floors'][key]
for kind,col in [('struct',(200,80,80,200)),('lining',(90,90,220,200)),('partition',(60,150,60,220)),('cladding',(200,0,200,200))]:
    for r in F['walls'][kind]:
        dd.polygon([T(*p) for p in r['outer']],fill=col)
        for h in r['holes']: dd.polygon([T(*p) for p in h],fill=(255,255,255,255))
for i,o in enumerate(F['openings']):
    c,u,w=o['c'],o['u'],o['width']; n=(-u[1],u[0])
    a,b=o['depth'] if o['depth'] else (-0.2,0.2)
    pts=[(c[0]+u[0]*s*w/2+n[0]*t, c[1]+u[1]*s*w/2+n[1]*t) for s,t in [(-1,a),(1,a),(1,b),(-1,b)]]
    col=(255,170,0,200) if o['src']=='reveal' else (0,200,255,200)
    dd.polygon([T(*p) for p in pts],fill=col,outline=(0,0,0))
    dd.text(T(c[0]+n[0]*(b+0.15),c[1]+n[1]*(b+0.15)),str(i),fill=(0,0,0),font=f)
    if 'hinge' in o: dd.ellipse([*(v-4 for v in T(*o['hinge'])),*(v+4 for v in T(*o['hinge']))],fill=(255,0,0))
for w in F['labels']['windows']: dd.text(T(*w['anchor']),w['code'],fill=(200,0,0),font=f)
for w in F['labels']['doors']: dd.text(T(*w['at']),f"{w['kind']}{w['w']}",fill=(0,0,200),font=f)
for w in F['labels']['rooms']: dd.text(T(*w['at']),w['name'],fill=(0,120,0),font=f)
for w in F['labels']['levels']:
    x,y=T(*w['at']); dd.ellipse([x-3,y-3,x+3,y+3],fill=(255,0,255)); dd.text((x+4,y),f"{w['value']:+.2f}",fill=(255,0,255),font=f)
im.save(out); print(out)
