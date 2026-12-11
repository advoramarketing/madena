import sys, math, json, collections
sys.path.insert(0,'tools/analysis')
from planlib import *
import numpy as np
def fit_circle(pts):
    A=np.array([[2*x,2*y,1] for x,y in pts]); b=np.array([x*x+y*y for x,y in pts])
    c,res,_,_=np.linalg.lstsq(A,b,rcond=None); cx,cy=c[0],c[1]; r=math.sqrt(c[2]+cx*cx+cy*cy)
    err=max(abs(math.hypot(x-cx,y-cy)-r) for x,y in pts)
    return cx,cy,r,err
out={}
for key in ['RDC','R1','R2']:
    arcs=[]
    for x in drawings(key):
        if x['type']!='s': continue
        cs=[it for it in x['items'] if it[0]=='c']
        if not cs: continue
        pts=path_points(cs)
        if len(pts)<5: continue
        cx,cy,r,err=fit_circle(pts)
        rm=r*PT_TO_M
        if err>0.3 or not (0.35<rm<1.7): continue
        # sweep angle
        a0=math.atan2(pts[0][1]-cy,pts[0][0]-cx); a1=math.atan2(pts[-1][1]-cy,pts[-1][0]-cx)
        sw=abs(math.degrees((a1-a0+math.pi)%(2*math.pi)-math.pi))
        if sw<60: continue
        arcs.append(dict(layer=layer_of(x), c=to_m(cx,cy), r=round(rm,3), p0=to_m(*pts[0]), p1=to_m(*pts[-1]), sweep=round(sw,1)))
    out[key]=arcs
    print(key, len(arcs), collections.Counter(a['layer'] for a in arcs))
    for a in arcs: print('   r=%.3f sweep=%5.1f c=(%.2f,%.2f) %s'%(a['r'],a['sweep'],a['c'][0],a['c'][1],a['layer'][:30]))
json.dump(out,open(sys.argv[1],'w'),indent=1)
