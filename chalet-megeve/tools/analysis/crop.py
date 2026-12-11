# usage: crop.py page x0 y0 x1 y1 dpi out   (coords in PDF points)
import pymupdf, sys
pn,x0,y0,x1,y1,dpi,out = int(sys.argv[1]),*map(float,sys.argv[2:6]),int(sys.argv[6]),sys.argv[7]
d=pymupdf.open('plan/26-09-24_ST_PAUL_APD_2-PLANS_DOSSIER_CM.pdf')
pix=d[pn].get_pixmap(dpi=dpi, clip=pymupdf.Rect(x0,y0,x1,y1))
pix.save(out); print(out, pix.width, pix.height)
