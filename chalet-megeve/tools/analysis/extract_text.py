import pymupdf, json, sys
d = pymupdf.open('plan/26-09-24_ST_PAUL_APD_2-PLANS_DOSSIER_CM.pdf')
out = {}
for p in d:
    if p.number == 0: continue
    words = []
    for b in p.get_text('dict')['blocks']:
        for l in b.get('lines', []):
            for s in l['spans']:
                t = s['text'].strip()
                if t:
                    words.append({'t': t, 'bbox': [round(v,2) for v in s['bbox']], 'size': round(s['size'],2), 'dir': [round(v,3) for v in l['dir']]})
    out[p.number] = words
json.dump(out, open(sys.argv[1], 'w'), ensure_ascii=False, indent=0)
for n, ws in out.items():
    print('PAGE', n, len(ws))
