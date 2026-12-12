#!/usr/bin/env python3
"""Build les-miserables-cosette-reference-poster.jpg (Cosette + Les Miz type)."""
from les_miz_poster_tool import make_poster
from PIL import Image
ref=Image.open('les-miserables-cosette-reference.jpg').convert('RGB')
w,h=ref.size
ref.crop((int(w*0.02),int(h*0.30),int(w*0.98),int(h*0.86))).save('_cosette_crop.jpg',quality=95)
make_poster("Les Misérables","Cosette · 珂赛特",'_cosette_crop.jpg',
            "版画线条 · 黑框 · 米白底 · 青铜色旧印字体",
            'les-miserables-cosette-reference-poster.jpg',top_line="REFERENCE · 参考")
print("done")
