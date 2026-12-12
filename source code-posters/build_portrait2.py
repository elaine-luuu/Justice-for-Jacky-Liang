from PIL import Image, ImageDraw, ImageFont
from qr_helper import make_qr
ig = Image.open('/home/hatch/workspace/user/files/45D7CE86-B050-473B-BA90-2E73F17685E0-photo-BCBB3032-D9DB-4684-BB76-5849F0921E98.jpg').convert('RGB')
W,H=1080,1900
NAVY=(18,42,67); CREAM=(250,246,238); RED=(165,25,45); BRONZE=(201,176,141); GRAY=(90,90,90); DARK=(40,40,40)
out=Image.new('RGB',(W,H),CREAM)
top=ig.crop((0,0,1080,880))  # header+stats+map, no QR footer
out.paste(top,(0,0))
d=ImageDraw.Draw(out)
def F(sz,bold=True):
    p="/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc" if bold else "/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc"
    try: return ImageFont.truetype(p,sz)
    except: return ImageFont.truetype("/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc",sz)
y0=880
d.text((W//2,y0+36),"纽约 · New York — 12/12 National Jacky Liang Day",font=F(36),fill=NAVY,anchor="mm")
d.line([60,y0+72,W-60,y0+72],fill=RED,width=3)
sched=[("12:00–2:00 PM","Foley Square 集会演讲 · Rally & chants"),
("2:00 PM","游行前往市政厅 · March to City Hall"),
("At City Hall","系黄丝带 · Tie yellow ribbons"),
("3:00 PM","抵达市政厅公园 · Arrive at City Hall Park")]
y=y0+112
for t,desc in sched:
    d.text((70,y),t,font=F(31),fill=RED,anchor="lm")
    d.text((340,y),desc,font=F(28,False),fill=DARK,anchor="lm")
    y+=54
d.text((W//2,y+24),"Stand for Justice. Stand Against Violence.",font=F(36),fill=NAVY,anchor="mm")
d.text((W//2,y+68),"主办 · International Culture Exchange Center (ICEC) · BCRA 警民社安协会",font=F(24,False),fill=GRAY,anchor="mm")
fy=H-500
d.rectangle([0,fy,W,H],fill=NAVY)
rows=[
 ("https://houniaohome.com/tracker/jacky-liang/",False,"扫码看实时地图","Scan for the live map","houniaohome.com/tracker"),
 ("https://github.com/elaine-luuu/Justice-for-Jacky-Liang",True,"扫码看海报素材","Scan for posters & media","github.com/elaine-luuu"),
 ("https://hayami1-tech.github.io/justice-for-jacky-toolkit/",False,"全球集会","Global Assembly","justice-for-jacky-toolkit")]
# QR size = navy footer height / phi = 500/1.618 = 309; thirds: each column 360 wide
for i,(url,octo,zh,en,link) in enumerate(rows):
    cx=int(W*(i+0.5)/3)
    qr=make_qr(url,334,octocat=octo).convert('RGB')  # 3 QR areas = navy box area / phi
    # Cosette print texture: color wash + black hatching, still scannable
    tint=[(190,60,50),(60,70,150),(150,90,40)][i]
    px=qr.load()
    for yy in range(qr.height):
        for xx in range(qr.width):
            r,g,b=px[xx,yy]
            if r>200:
                f=xx/qr.width
                px[xx,yy]=(int(250-30*f),int(246-40*f),int(238-20*f))
            elif r<80:
                px[xx,yy]=tint if (xx*7+yy*13)%23==0 else (25,22,20)
    out.paste(qr,(cx-167,fy+20))
    d.text((cx,fy+396),zh,font=F(40),fill=(255,255,255),anchor="mm")
    d.text((cx,fy+440),en,font=F(28,False),fill=(230,230,230),anchor="mm")
    d.text((cx,fy+476),link,font=F(20,False),fill=BRONZE,anchor="mm")
for x in (W//3, 2*W//3):
    d.line([x,fy+28,x,fy+478],fill=(60,85,110),width=2)
out.save('jacky-liang-global-vigils-ny-combined-portrait.jpg',quality=92)
print(out.size)
