# 파비콘. 숨긴 카드 위에서 타는 투지. 16x16 도트. 이 폴더에서 python favicon.py로 public/에 만든다.
import os
from PIL import Image
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../public')
COLORS={'e':'#d02838','b':'#901020','r':'#e85010','o':'#f0a020','y':'#f8f0a0'}
ROWS="""
..eeeeeeeeeeee..
.eeeeeeeeeeeeee.
.eebbbbrbbbbbee.
.eebbbbrrbbbbee.
.eebbbbrrrbbbee.
.eebbrbrrrrbbee.
.eebbrrrrrrbbee.
.eebrrrorrrrbee.
.eebrrooorrrbee.
.eebrroooorrbee.
.eebrroyyorrbee.
.eebrroyyorrbee.
.eebbrryyrrbbee.
.eebbbrrrrbbbee.
.eeeeeeeeeeeeee.
..eeeeeeeeeeee..
""".split()
assert len(ROWS)==16 and all(len(r)==16 for r in ROWS)
def svg():
    out=[]
    for c,color in COLORS.items():
        d=''
        for y,row in enumerate(ROWS):
            x=0
            while x<16:
                n=x
                while n<16 and row[n]==c: n+=1
                if n>x: d+=f'M{x} {y}h{n-x}v1h{x-n}z'
                x=max(n,x+1)
        out.append(f'<path fill="{color}" d="{d}"/>')
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">'+''.join(out)+'</svg>\n'
def png(size,scale,back=None):
    im=Image.new('RGBA',(size,size),back or (0,0,0,0)); p=(size-16*scale)//2
    for y,row in enumerate(ROWS):
        for x,c in enumerate(row):
            if c!='.': im.paste(COLORS[c],(p+x*scale,p+y*scale,p+(x+1)*scale,p+(y+1)*scale))
    return im
if __name__=='__main__':
    open(os.path.join(OUT,'favicon.svg'),'w').write(svg())
    png(48,3).save(os.path.join(OUT,'favicon.png'),optimize=True)
    # 홈 화면 아이콘은 투명한 곳이 검게 채워지므로 검은 바탕으로 만든다.
    png(180,10,'#000000').convert('RGB').save(os.path.join(OUT,'apple-touch-icon.png'),optimize=True)
