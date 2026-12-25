# 把截圖拼成一張：sheet.py 輸出 欄數 圖...
import sys
from PIL import Image
o,c,*f=sys.argv[1:];c=int(c);L=[Image.open(x).convert('RGB') for x in f];w=1800//c;h=int(L[0].height*w/L[0].width)
s=Image.new('RGB',(w*c,h*-(-len(L)//c)))
for i,x in enumerate(L):s.paste(x.resize((w,h)),(i%c*w,i//c*h))
s.save(o)
