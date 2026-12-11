import pymupdf, sys
from PIL import Image, ImageDraw
pn=int(sys.argv[1]); x0,y0,x1,y1=map(float,sys.argv[2:6]); S=float(sys.argv[6]); out=sys.argv[7]
d=pymupdf.open('plan/26-09-24_ST_PAUL_APD_2-PLANS_DOSSIER_CM.pdf'); p=d[pn]
W,H=int((x1-x0)*S),int((y1-y0)*S)
im=Image.new('RGB',(W,H),'white'); dd=ImageDraw.Draw(im,'RGBA')
lay={'Murs extérieurs':(255,0,0,90),'cloisons':(0,170,0,90),'isolant':(0,0,255,90),'bardage':(255,0,255,90)}
def T(q): return ((q.x-x0)*S,(q.y-y0)*S)
for x in p.get_drawings():
    L=x.get('layer') or ''
    k=[v for kk,v in lay.items() if kk in L]
    if not k: continue
    if x['type']=='f':
        ps=[]
        for it in x['items']:
            if it[0]=='l': ps+=[it[1],it[2]]
            elif it[0]=='c': ps+=[it[1],it[4]]
            elif it[0]=='re': r=it[1]; ps+=[r.tl,r.tr,r.br,r.bl]
            elif it[0]=='qu': q=it[1]; ps+=[q.ul,q.ur,q.lr,q.ll]
        if len(ps)>=3:
            g = x['fill'][0]<0.9
            col=k[0] if not g else (90,90,90,140)
            dd.polygon([T(q) for q in ps], fill=col, outline=(0,0,0,255))
    else:
        for it in x['items']:
            if it[0]=='l': dd.line([T(it[1]),T(it[2])], fill=(0,0,0,60))
im.save(out); print(out)
