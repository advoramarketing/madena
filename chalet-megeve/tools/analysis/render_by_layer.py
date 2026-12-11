# Render selected layers of a page to PNG. usage: render_by_layer.py page scale out layer_substr [layer_substr...]
import pymupdf, sys
from PIL import Image, ImageDraw
pn=int(sys.argv[1]); S=float(sys.argv[2]); out=sys.argv[3]; keys=sys.argv[4:]
d=pymupdf.open('plan/26-09-24_ST_PAUL_APD_2-PLANS_DOSSIER_CM.pdf'); p=d[pn]
W,H=int(p.rect.width*S),int(p.rect.height*S)
im=Image.new('RGB',(W,H),'white'); dd=ImageDraw.Draw(im)
COLS=[(200,0,0),(0,120,0),(0,0,220),(200,120,0),(150,0,150),(0,150,150),(80,80,80)]
def pts_of(it):
    t=it[0]
    if t=='l': return [it[1],it[2]]
    if t=='c':
        a,b,c,e=it[1],it[2],it[3],it[4]; r=[]
        for i in range(9):
            s=i/8; r.append(pymupdf.Point((1-s)**3*a.x+3*(1-s)**2*s*b.x+3*(1-s)*s*s*c.x+s**3*e.x,(1-s)**3*a.y+3*(1-s)**2*s*b.y+3*(1-s)*s*s*c.y+s**3*e.y))
        return r
    if t=='re': r=it[1]; return [r.tl,r.tr,r.br,r.bl,r.tl]
    if t=='qu': q=it[1]; return [q.ul,q.ur,q.lr,q.ll,q.ul]
    return []
for x in p.get_drawings():
    L=x.get('layer') or ''
    idx=[i for i,k in enumerate(keys) if k in L]
    if not idx: continue
    col=COLS[idx[0]%len(COLS)]
    for it in x['items']:
        ps=[(q.x*S,q.y*S) for q in pts_of(it)]
        if len(ps)>=2:
            if x['type']=='f' and x.get('fill') and x['fill'][0]<0.9:
                if len(ps)>=3: dd.polygon(ps, fill=(210,210,230))
            dd.line(ps, fill=col, width=1)
im.save(out); print(out)
