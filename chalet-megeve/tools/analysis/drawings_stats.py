import pymupdf, collections, sys
d = pymupdf.open('plan/26-09-24_ST_PAUL_APD_2-PLANS_DOSSIER_CM.pdf')
for pn in [1,2,3]:
    p = d[pn]
    dr = p.get_drawings()
    print('PAGE', pn, 'paths', len(dr))
    c = collections.Counter()
    for x in dr:
        key = (x['type'], round(x.get('width') or 0, 2), tuple(round(v,2) for v in x['color']) if x.get('color') else None, tuple(round(v,2) for v in x['fill']) if x.get('fill') else None)
        c[key]+=1
    for k,v in c.most_common(40):
        print('  ', v, k)
