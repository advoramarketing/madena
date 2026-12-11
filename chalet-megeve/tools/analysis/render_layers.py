import pymupdf, sys
from PIL import Image, ImageDraw
SP='/tmp/claude-0/s/737230121505/scratchpad/'
d = pymupdf.open('plan/26-09-24_ST_PAUL_APD_2-PLANS_DOSSIER_CM.pdf')
S=2.0
for pn in [1,2,3]:
    p=d[pn]; dr=p.get_drawings()
    W,H=int(p.rect.width*S), int(p.rect.height*S)
    imgs={k:Image.new('RGB',(W,H),'white') for k in ['whitefill','grayfill','blackfill']}
    for x in dr:
        if x['type']!='f': continue
        f=tuple(round(v,2) for v in x['fill'])
        k='whitefill' if f==(1,1,1) else 'grayfill' if f in [(0.75,0.75,0.75),(0.8,0.8,0.8)] else 'blackfill'
        dd=ImageDraw.Draw(imgs[k])
        for it in x['items']:
            pass
        # build polygon from items
        pts=[]
        for it in x['items']:
            if it[0]=='l': pts+= [it[1],it[2]]
            elif it[0]=='c': pts+= [it[1],it[4]]
            elif it[0]=='re':
                r=it[1]; pts+=[r.tl,r.tr,r.br,r.bl]
            elif it[0]=='qu':
                q=it[1]; pts+=[q.ul,q.ur,q.lr,q.ll]
        if len(pts)>=3:
            col=(255,0,0) if k=='whitefill' else (0,0,255) if k=='grayfill' else (0,0,0)
            dd.polygon([(pp.x*S,pp.y*S) for pp in pts], fill=None, outline=col)
    for k,im in imgs.items():
        im.save(f'{SP}layer_p{pn}_{k}.png')
print('ok')
