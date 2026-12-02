from pathlib import Path
from PIL import Image,ImageDraw
root=Path(__file__).resolve().parent.parent
out=root/'docs/evidencias/airport43/authoring';out.mkdir(parents=True,exist_ok=True)
canvas=Image.new('RGB',(1254,800),'#355663');draw=ImageDraw.Draw(canvas)
for row,name in enumerate(['ground','rotate']):
 im=Image.open(root/f'art-source/airport43/aircraft-{name}.png').convert('RGBA')
 for cell in range(4):
  crop=im.crop((cell%2*627,cell//2*627+320,(cell%2+1)*627,cell//2*627+500))
  x=cell%2*627;y=row*400+cell//2*200
  canvas.paste(crop,(x,y+20),crop);draw.text((x+5,y+3),name+' cell '+str(cell)+' / source y320..500',fill='white')
  for column in range(0,627,50):draw.line((x+column,y+20,x+column,y+200),fill='#c0cccc');draw.text((x+column+2,y+180),str(column),fill='yellow')
  for offset in [350,400,450]:draw.line((x,y+20+offset-320,x+627,y+20+offset-320),fill='#c0cccc');draw.text((x+3,y+21+offset-320),str(offset),fill='yellow')
canvas.save(out/'gear-calibration.png')
