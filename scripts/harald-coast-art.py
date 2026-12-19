"""Recolor Harald's own transparent sprites; preserve authored silhouette and anchors."""
from pathlib import Path
import json
from PIL import Image, ImageDraw

root=Path(__file__).resolve().parents[1]
atlas_path=root/'src/lib/harald-atlas.json'
atlas=json.loads(atlas_path.read_text())
assets=root/'public/animation'
def paint(image, frames):
    src=image.load()
    for f in frames:
        x0,y0,w,h=(f[k] for k in ('x','y','w','h'))
        for y in range(h):
            ty=y/h
            for x in range(w):
                r,g,b,a=src[x0+x,y0+y]
                if a<18: continue
                cloth=(.11<ty<.47 and b>=r+4 and g>=r-4 and r<150)
                denim=(.43<ty<.91 and b>=r and g>=r-7 and r<155)
                if cloth:
                    highlight=max(0,min(1,(r-23)/75))
                    r=max(0,int(r*.76))
                    g=min(255,int(g*.99+7+highlight*13))
                    b=min(255,int(b*.93+5+highlight*9))
                elif denim:
                    r=max(0,int(r*.89))
                    g=min(255,int(g*.96+4))
                    b=min(255,int(b*.95+5))
                src[x0+x,y0+y]=(r,g,b,a)
    return image

for key,entry in atlas.items():
    source=root/'public'/entry['src'].replace('-optic.webp','.webp').lstrip('/')
    sprite=paint(Image.open(source).convert('RGBA'),entry['frames'])
    new=source.with_name(source.stem+'-optic.webp')
    sprite.save(new,'WEBP',quality=91,method=6,exact=True)
    entry['src']='/animation/'+new.name
atlas_path.write_text(json.dumps(atlas,separators=(',',':'))+'\n')
frame=atlas['harald']['frames'][0];x,y,w,h=(frame[k] for k in ('x','y','w','h'))
with Image.open(root/'public'/atlas['harald']['src'].lstrip('/')) as img:
    card=img.convert('RGBA').crop((x,y,x+w,y+h))
card.save(assets/'harald-card-optic.webp','WEBP',lossless=True,method=6)
with Image.open(assets/'menu-fighters.webp') as original:
    menu=original.convert('RGBA')
cell=Image.new('RGBA',(180,256))
bound=card.getchannel('A').point(lambda a:255 if a>=18 else 0).getbbox()
card=card.crop(bound);ww=round(card.width/card.height*224*1.10)
cell.alpha_composite(card.resize((ww,224),Image.Resampling.NEAREST),((180-ww)//2,16))
menu.paste(cell,(7*180,0))
menu.save(assets/'menu-fighters-optic.webp','WEBP',lossless=True,method=6)
