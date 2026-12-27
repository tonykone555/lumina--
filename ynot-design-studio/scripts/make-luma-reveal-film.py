from PIL import Image,ImageDraw,ImageFilter
import subprocess,math,os
root=os.environ.get('YNOT_CUTAWAY_ASSETS',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public','interactive-villas','cutaway'))
W,H=1080,900;FPS=24;duration=9
imgs={n:Image.open(root+'/'+n+'.webp').convert('RGB').resize((W,H),Image.Resampling.LANCZOS) for n in ('roof','upper','ground')}
def mask(points):
 m=Image.new('L',(W,H));ImageDraw.Draw(m).polygon([(round(x*W),round(y*H)) for x,y in points],fill=255);return m.filter(ImageFilter.GaussianBlur(1.0))
# Isolate the actual flat roof and upper floor volume at their visible boundaries.
roofmask=mask([(0.217,0.309),(0.408,.096),(.832,.323),(.824,.357),(.655,.529),(.217,.314)])
uppermask=mask([(.223,.385),(.404,.182),(.819,.405),(.813,.529),(.647,.715),(.215,.461)])
def ease(t): return t*t*(3-2*t)
def lift(a,b,m,t,dy):
 t=ease(max(0,min(1,t)))
 # Cross-dissolve the unchanged surrounding landscape and separately lift the architectural silhouette.
 bg=Image.blend(a,b,t)
 layer=a.convert('RGBA');layer.putalpha(m.point(lambda x:int(x*(1-t**1.5))))
 # Cover the original silhouette with the new cutaway as it rises, to avoid a double roof.
 bg.paste(b,(0,0),m.point(lambda x:int(x*min(1,t*3))))
 bg.paste(layer,(0,-round(dy*t)),layer)
 return bg
def camera(im,t):
 # Minimal camera drift on the full-resolution editorial scene, never while hotspots are visible.
 z=1.008+0.026*(t/duration)
 nw,nh=round(W*z),round(H*z);im=im.resize((nw,nh),Image.Resampling.BICUBIC)
 x=(nw-W)//2;y=(nh-H)//2
 return im.crop((x,y,x+W,y+H))
out=root+'/casa-luma-reveal.mp4'
args=['ffmpeg','-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-an','-c:v','libx264','-preset','medium','-crf','23','-pix_fmt','yuv420p','-movflags','+faststart',out]
p=subprocess.Popen(args,stdin=subprocess.PIPE)
for i in range(FPS*duration):
 t=i/FPS
 if t<1.6: im=imgs['roof']
 elif t<3.6: im=lift(imgs['roof'],imgs['upper'],roofmask,(t-1.6)/2.0,230)
 elif t<5.0: im=imgs['upper']
 elif t<7.3: im=lift(imgs['upper'],imgs['ground'],uppermask,(t-5)/2.3,260)
 else:im=imgs['ground']
 p.stdin.write(camera(im,t).tobytes())
p.stdin.close()
if p.wait()!=0:raise SystemExit('ffmpeg failed')
print(out,os.path.getsize(out))
