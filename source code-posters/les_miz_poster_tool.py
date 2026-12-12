#!/usr/bin/env python3
"""Les Misérables poster style auto-layout tool.
Usage:
  python3 les_miz_poster_tool.py --title "Justice for Jacky Liang" --subtitle "Safety for All" \
    --image portrait.jpg --caption "Dec. 12" --out poster.jpg
Style: cream ground, bronze IM Fell English old-print title, black-framed image,
small-caps credits at bottom (Les Miz division). Requires IMFellEnglish.ttf in cwd
and Noto Serif CJK for Chinese.
"""
import argparse
from PIL import Image, ImageDraw, ImageFont
CREAM=(250,246,238); BRONZE=(122,95,55); DARK=(35,35,35); GRAY=(90,90,90)
def im_font(sz): return ImageFont.truetype("IMFellEnglish.ttf",sz)
def cjk(sz,bold=False):
    p="/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc" if bold else "/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc"
    return ImageFont.truetype(p,sz)
def make_poster(title,subtitle,image_path,caption,out_path,W=1080,H=1620,top_line=None):
    out=Image.new('RGB',(W,H),CREAM); d=ImageDraw.Draw(out)
    y=64
    if top_line:
        d.text((W//2,y),top_line,font=cjk(30,True),fill=DARK,anchor="mm"); y+=80
    d.text((W//2,y+40),title,font=im_font(96),fill=BRONZE,anchor="mm"); y+=150
    if subtitle:
        d.text((W//2,y),subtitle,font=im_font(68),fill=BRONZE,anchor="mm"); y+=110
    if image_path:
        img=Image.open(image_path).convert('RGB')
        img=img.resize((880,int(img.height*880/img.width)),Image.LANCZOS)
        out.paste(img,(100,y)); d.rectangle([100,y,980,y+img.height],outline=(20,20,20),width=6)
        y+=img.height+70
    if caption:
        d.text((W//2,y),caption,font=cjk(34),fill=DARK,anchor="mm")
    out.save(out_path,quality=92); return out_path
if __name__=="__main__":
    a=argparse.ArgumentParser()
    a.add_argument("--title",required=True); a.add_argument("--subtitle",default="")
    a.add_argument("--image",default=""); a.add_argument("--caption",default="")
    a.add_argument("--top-line",default=""); a.add_argument("--out",default="les-miz-poster.jpg")
    x=a.parse_args()
    print(make_poster(x.title,x.subtitle,x.image or None,x.caption,x.out,top_line=x.top_line or None))
