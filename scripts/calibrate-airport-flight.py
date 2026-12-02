"""Reproduce measured complete-pose anchors and airport-space survey metadata."""
from pathlib import Path
from PIL import Image
import json
root=Path(__file__).resolve().parent.parent
source=root/'art-source/airport43';docs=root/'docs/airport43'
sx=1920/1672;sy=1080/941
point=lambda p:[round(p[0]*sx,4),round(p[1]*sy,4)]
routes={
 'park':[[1175,510]],
 'taxi':[[1175,510],[1130,515],[1090,525],[1060,540],[1035,555],[1005,568],[980,573]],
 'runway':[[980,573],[780,584],[650,592],[440,607]],
 'air':[[440,607],[390,540],[350,450],[300,360],[260,275],[220,210],[180,160],[150,120],[120,95],[100,80],[-120,65]],
}
polygons=[[[0,603],[1672,510],[1672,567],[0,665]],[[322,520],[610,417],[1335,427],[1390,519],[875,546],[680,541],[400,535]],[[1017,505],[1070,517],[1124,542],[1118,558],[1075,576],[956,586],[951,554],[1028,551],[1045,540],[1040,525]]]
poses=[]
def pose(sheet,cell,phase,label,route,start,end,duration,main=None,nose=None,on='none',pivot=None):
 image=Image.open(source/('aircraft-'+sheet+'.png')).convert('RGBA')
 cut=image.crop((cell%2*627,cell//2*627,(cell%2+1)*627,(cell//2+1)*627))
 bbox=cut.getchannel('A').point(lambda v:255 if v>16 else 0).getbbox()
 # No pose pixels are transformed. All twenty original cells share a640px tile.
 add=lambda p:[p[0]+6,p[1]+6] if p else None
 pivot=pivot or main or [bbox[0]+(bbox[2]-bbox[0])*.61,bbox[3]]
 poses.append(dict(source='aircraft-'+sheet+'.png',cell=cell,phase=phase,label=label,route=route,**{'from':start,'to':end},holdMs=duration,mainGear=add(main),noseGear=add(nose),onGround=on,pivot=add(pivot)))
pose('ground',0,'parked','¡Preparados para nuestro primer vuelo!','park',0,0,900,[388,432],[103,431],'all')
pose('ground',3,'taxi','Rodamos por la plataforma','taxi',0,.25,900,[370,442],[80,430],'all')
pose('ground',1,'taxi','Seguimos la calle de rodaje','taxi',.25,.45,800,[371,458],[93,472],'all')
pose('ground',2,'aligned','¡Nos alineamos con la pista!','taxi',.45,1,1200,[389,453],[112,502],'all')
pose('rotate',0,'accelerating','¡Motores listos! ¡A despegar!','runway',0,.8,1800,[392,451],[93,450],'all')
pose('rotate',1,'rotate','¡Levantamos la nariz!','runway',.8,.9,350,[382,451],[87,437],'main')
pose('rotate',2,'rotate','¡El avión toma impulso!','runway',.9,1,350,[387,451],[96,421],'main')
pose('rotate',3,'lift-off','¡Estamos despegando!','air',0,.04,300,pivot=[360,438])
# The generator draws decreasing sizes rather than honoring exact pixel-width
# requests. Order the fully retracted whole drawings by their measured width,
# preserving every original pose, to prevent the aircraft growing at distance.
remaining=[]
for sheet,cells in [('climb',range(4)),('away',range(4)),('far',range(4))]:
 for cell in cells:
  image=Image.open(source/('aircraft-'+sheet+'.png')).convert('RGBA')
  cut=image.crop((cell%2*627,cell//2*627,(cell%2+1)*627,(cell//2+1)*627))
  bbox=cut.getchannel('A').point(lambda v:255 if v>16 else 0).getbbox()
  remaining.append((bbox[2]-bbox[0],sheet,cell))
remaining.sort(reverse=True)
for i,(_,sheet,cell) in enumerate(remaining):
 start=.04+.76*i/11 if i<11 else .8;end=.04+.76*(i+1)/11 if i<11 else 1
 pose(sheet,cell,'climb','¡Buen viaje! ¡Ahora estamos más conectados!','air',start,end,280 if i<10 else 420,pivot=[372,449] if sheet=='climb' and cell==0 else None)
data=dict(version=1,scale=.83,routes={name:[point(p) for p in points] for name,points in routes.items()},pavedAreas=[[point(p) for p in polygon] for polygon in polygons],poses=poses)
(docs/'FLIGHT_CALIBRATION.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
print(json.dumps({'poses':len(poses),'airborneDrawnWidths':[r[0] for r in remaining],'durationMs':sum(p['holdMs'] for p in poses)}))
