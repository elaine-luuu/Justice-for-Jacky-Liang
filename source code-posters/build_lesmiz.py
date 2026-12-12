from PIL import Image, ImageDraw, ImageFont
from qr_helper import make_qr
import random
W,H=1080,1900
CREAM=(250,246,238); BRONZE=(122,95,55); NAVY=(18,42,67); RED=(165,25,45); GRAY=(70,70,70); DARK=(35,35,35)
out=Image.new('RGB',(W,H),CREAM)
d=ImageDraw.Draw(out)
def F(sz,bold=True):
    p="/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc" if bold else "/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc"
    try: return ImageFont.truetype(p,sz)
    except: return ImageFont.truetype("/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc",sz)
def IM(sz): return ImageFont.truetype("IMFellEnglish.ttf",sz)
# small caps top line
d.text((W//2,52),"NATIONAL JACKY LIANG DAY · DEC. 12",font=F(30),fill=DARK,anchor="mm")
# bronze title, Les Miz style
d.text((W//2,150),"Justice for Jacky Liang",font=IM(92),fill=BRONZE,anchor="mm")
d.text((W//2,238),"Safety for All",font=IM(72),fill=BRONZE,anchor="mm")
# stats
d.text((270,330),"147",font=F(72),fill=RED,anchor="mm")
d.text((270,382),"场活动 · events",font=F(30,False),fill=GRAY,anchor="mm")
d.text((810,330),"126",font=F(72),fill=RED,anchor="mm")
d.text((810,382),"城市或地区 · cities",font=F(30,False),fill=GRAY,anchor="mm")
d.line([540,300,540,400],fill=(190,180,165),width=2)
# framed map (Cosette frame)
ig=Image.open('/home/hatch/workspace/user/files/45D7CE86-B050-473B-BA90-2E73F17685E0-photo-BCBB3032-D9DB-4684-BB76-5849F0921E98.jpg').convert('RGB')
mp=ig.crop((24,438,1056,872))
mp=mp.resize((960,int(mp.height*960/mp.width)),Image.LANCZOS)
out.paste(mp,(60,428))
d.rectangle([60,428,1020,428+mp.height],outline=(20,20,20),width=6)
y=428+mp.height+44
d.text((W//2,y),"纽约 · New York — 12/12",font=F(38),fill=NAVY,anchor="mm"); y+=52
sched=[("12:00–2:00 PM","Foley Square 集会演讲 · Rally & chants"),
("2:00 PM","游行前往市政厅 · March to City Hall"),
("At City Hall","系黄丝带 · Tie yellow ribbons"),
("3:00 PM","抵达市政厅公园 · Arrive at City Hall Park")]
for t,desc in sched:
    d.text((120,y),t,font=F(30),fill=RED,anchor="lm")
    d.text((400,y),desc,font=F(28,False),fill=DARK,anchor="lm"); y+=48
y+=8
d.text((W//2,y),"Stand for Justice. Stand Against Violence.",font=IM(44),fill=BRONZE,anchor="mm"); y+=58
# QR row: framed, color-wash + hatching (Cosette print texture), scannable
rows=[("https://houniaohome.com/tracker/jacky-liang/",False,"扫码看实时地图","Scan for the live map",(190,60,50)),
("https://github.com/elaine-luuu/Justice-for-Jacky-Liang",True,"扫码看海报素材","Scan for posters & media",(60,70,150)),
("https://hayami1-tech.github.io/justice-for-jacky-toolkit/",False,"全球集会","Global Assembly",(150,90,40))]
random.seed(12)
for i,(url,octo,zh,en,tint) in enumerate(rows):
    cx=int(W*(i+0.5)/3)
    qr=make_qr(url,272,octocat=octo).convert('RGB')
    # color wash on light modules + black hatching on dark modules
    px=qr.load()
    for yy in range(qr.height):
        for xx in range(qr.width):
            r,g,b=px[xx,yy]
            if r>200:  # light: cream + faint tint gradient
                f=xx/qr.width
                px[xx,yy]=(int(250-30*f),int(246-40*f),int(238-20*f))
            elif r<80:  # dark: near-black with tint flecks
                px[xx,yy]=tint if (xx*7+yy*13)%23==0 else (25,22,20)
    out.paste(qr,(cx-136,y))
    d.rectangle([cx-136,y,cx+136,y+272],outline=(20,20,20),width=5)
    d.text((cx,y+308),zh,font=F(36),fill=DARK,anchor="mm")
    d.text((cx,y+350),en,font=F(26,False),fill=GRAY,anchor="mm")
y+=392
d.text((W//2,y),"主办 · International Culture Exchange Center (ICEC) · BCRA 警民社安协会",font=F(24,False),fill=GRAY,anchor="mm")
out.save('jacky-liang-global-vigils-ny-combined-portrait.jpg',quality=92)
print(out.size)
