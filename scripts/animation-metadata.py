# Read alpha geometry only; no pixels are changed. Authored PNGs stay intact.
import json,pathlib,shutil
from PIL import Image
items=[
 ('dennis','exec-f1cad47e-6926-44d1-acee-100d02fa7975',6,4),
 ('robin','exec-137f4a68-a9d2-42ae-9416-e33a0f8c8352',6,4),
 ('florian','exec-1c13f56e-7de0-4c8a-b364-0d837f054e79',6,4),
 ('backennecker','exec-b72567da-6722-4620-9d0c-218ccd9b858e',6,4),
 ('laura','exec-8933a077-cb00-492b-9880-e9eff495f571',6,4),
 ('karin','exec-ab89f3c6-5c89-4002-91c5-76c8c1a5534a',6,4),
 ('bettina','exec-7ea0b6c9-3039-4fd7-a400-a7daf374f6ab',6,4),
 ('poses','exec-05f9caa0-3723-4460-87c5-27d2fb2f7797',7,4),
 ('vfx','exec-ecf9d381-5181-48b9-9467-51184892320d',6,4),
]
metadata={}
for name,source,cols,rows in items:
 src=pathlib.Path('/workspace/generated_images')/(source+'.png');dest=pathlib.Path('public/animation')/(name+'.png');shutil.copyfile(src,dest)
 im=Image.open(src).convert('RGBA');w,h=im.size;frames=[]
 for row in range(rows):
  for col in range(cols):
   x,y=round(col*w/cols),round(row*h/rows);right,bottom=round((col+1)*w/cols),round((row+1)*h/rows)
   cell=im.crop((x,y,right,bottom));mask=cell.getchannel('A').point(lambda a:255 if a>90 else 0);box=mask.getbbox()
   if not box:box=(0,0,right-x,bottom-y)
   l,t,r,b=box
   frames.append(dict(x=x+l,y=y+t,w=r-l,h=b-t,anchor=round((right-x)/2)-l,baseline=b-t))
 metadata[name]=dict(src='/animation/'+name+'.png',width=w,height=h,cols=cols,rows=rows,frames=frames,heightRef=max(f['h'] for f in frames[:cols]))
 print(name,im.size,im.getpixel((0,0))[3], 'body',metadata[name]['heightRef'])
pathlib.Path('src/lib/animation-atlas.json').write_text(json.dumps(metadata,separators=(',',':')))
