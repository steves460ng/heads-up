# 테마별 카드 심볼. 18x16 도트. draw2.py의 카드 그리기 함수를 가져다 쓴다.
src=open('draw2.py').read(); exec(src[:src.index("def face(s")])
class Pix:
    def __init__(s): s.g=[['.']*18 for _ in range(16)]
    def b(s,x,y,w,h,c):
        for j in range(y,y+h):
            for i in range(x,x+w):
                if 0<=i<18 and 0<=j<16: s.g[j][i]=c
        return s
    def rows(s): return [''.join(r) for r in s.g]
def full(t): return [r.ljust(18,'.') for r in t.split()]
laser=full("""..................
.######...........
########...y...y..
###########.y.y...
##ww#######oyyyyyy
##ww#######oyyyyyy
###########.y.y...
########...y...y..
.######...........
..####oo..........
..####.o..........
.#####oo..........
.####.............
#####.............
#####.............
..................""")
import math
rg=Pix()
for j in range(16):
    for i in range(18):
        dx,dy=(i-8.5)*.94,j-7.5; r=math.hypot(dx,dy)
        if r<=8: rg.g[j][i]='#'
        a=(math.degrees(math.atan2(-dy,dx))-90)%120
        if 2.9<r<6.9 and (a<31 or a>89): rg.g[j][i]='k'
        if r<1.7: rg.g[j][i]='k'
nano=Pix(); b=nano.b
b(3,0,2,2,'#'); b(13,0,2,2,'#'); b(4,2,2,1,'#'); b(12,2,2,1,'#'); b(4,3,10,1,'#'); b(3,4,12,10,'#'); b(4,14,10,1,'#')
b(5,4,3,3,'w'); b(10,4,3,3,'w'); b(6,5,1,2,'k'); b(11,5,1,2,'k'); b(6,8,2,3,'w'); b(10,8,2,3,'w'); b(7,9,4,3,'w'); b(8,12,2,1,'w')
for y in(6,9,12): b(0,y,3,1,'o'); b(15,y,3,1,'o'); b(0,y+1,1,2,'o'); b(17,y+1,1,2,'o')
hack=Pix(); b=hack.b
b(0,1,18,12,'#'); b(1,4,16,8,'n'); b(1,2,2,1,'w'); b(4,2,2,1,'w'); b(3,5,2,2,'c'); b(5,7,2,1,'c'); b(5,6,2,1,'c'); b(3,8,2,2,'c'); b(8,9,5,2,'c'); b(7,13,4,2,'#'); b(4,15,10,1,'#')
mol=Pix(); b=mol.b
b(8,0,2,1,'f'); b(7,1,4,2,'f'); b(6,2,2,2,'f'); b(10,2,2,1,'f'); b(8,2,2,2,'y'); b(8,4,2,1,'w'); b(7,5,4,3,'#'); b(6,8,6,1,'#'); b(5,9,8,7,'#'); b(12,9,1,7,'o'); b(11,8,1,1,'o'); b(6,10,1,4,'l'); b(7,11,4,3,'w'); b(8,12,2,1,'k')
fuel=Pix(); b=fuel.b
b(12,0,4,2,'k'); b(11,2,4,2,'#'); b(3,1,7,2,'#'); b(3,2,2,2,'#'); b(8,2,2,2,'#'); b(2,4,14,12,'#'); b(14,4,2,12,'o'); b(3,5,1,8,'l')
for q in range(8): b(5+q,6+q,2,1,'k'); b(12-q,6+q,2,1,'k')
aid=Pix(); b=aid.b
b(6,0,6,1,'o'); b(5,1,2,3,'o'); b(11,1,2,3,'o'); b(0,4,18,12,'#'); b(0,14,18,2,'o'); b(1,5,2,1,'l'); b(5,6,3,4,'w'); b(10,6,3,4,'w'); b(6,7,6,4,'w'); b(7,11,4,1,'w'); b(8,12,2,1,'w')
trap=Pix()
for j in range(16):
    for i in range(18):
        dx,dy=i-8.5,(j-7.5)*1.08; r=math.hypot(dx,dy); a=math.degrees(math.atan2(dy,dx))%45
        if 6.7<=r<=8.7: trap.g[j][i]='#'
        if 3.9<=r<6.7 and abs(a-22.5)<(r-3.4)*4.6: trap.g[j][i]='o'
trap.b(7,6,4,4,'#'); trap.b(8,7,2,2,'l'); trap.b(0,6,2,4,'o'); trap.b(16,6,2,4,'o')
trap=trap.rows()
SF={'d':(laser,{'#':'#187838','o':'#0C4418','w':W,'y':'#30C850'},'#187838'),
 't':(rg.rows(),{'#':'#F09020','k':K},K),
 'p':(nano.rows(),{'#':RED,'o':'#701018','w':W,'k':K},RED),
 'k':(hack.rows(),{'#':'#2850C8','n':'#081840','c':'#50E0F0','w':W},'#2850C8')}
AP={'d':(mol.rows(),{'#':'#209038','o':'#0C5020','l':'#80D890','f':'#F07020','y':'#F8D040','w':W,'k':K},'#187828'),
 't':(fuel.rows(),{'#':'#E08020','o':'#A05010','l':'#F8C070','k':K},K),
 'p':(aid.rows(),{'#':RED,'o':'#801018','l':'#F09090','w':W},RED),
 'k':(trap,{'#':'#2850B8','o':'#102860','l':'#90B0F0'},'#2850B8')}
FA=B
T=[('판타지',GO,FA,'#ECE0A0','#C0B070',['드래곤','타이거','피닉스','크라켄']),('SF','#50E0F0',SF,'#DCE8EC','#90A8B0',['레이저','원자로','나노봇','해킹']),('아포칼립스','#F08040',AP,'#D8C8A0','#988460',['화염병','연료통','구급상자','덫'])]
def tcard(s,x,y,rk,su,pack,base,edge):
    rows,pal,col=pack[su]; s.r(x+2,y,52,76,base); s.r(x,y+2,56,72,base); s.r(x+2,y+72,52,2,edge)
    g=epx(G[rk].split()); sp(s,x+(56-len(g[0])*2)//2,y+6,g,{'#':col}); sp(s,x+10,y+38,rows,pal)
if __name__=='__main__':
    s=S(560,400)
    for i,t in enumerate(['피해','자원','회복','방해']): s.t(176+i*104,14,t,GY,'c')
    for j,(n,c,pk,ba,ed,nm) in enumerate(T):
        y=38+j*120; s.t(16,y+26,n,c,f=F2)
        for i,su in enumerate('dtpk'):
            tcard(s,148+i*104,y,'AKQJ'[i],su,pk,ba,ed); s.t(176+i*104,y+82,nm[i],W,'c')
    s.i.resize((1680,1200),0).save('theme_suits.png')
    # 코드로 옮길 때 쓰는 도트 데이터. Pix 형식(rows, colors)과 같다.
    import json
    role=dict(d='damage',t='resource',p='heal',k='disrupt')
    def pix(p): used=set(''.join(p[0])); return dict(colors={c:v.lower() for c,v in p[1].items() if c in used},rows=list(p[0]))
    out={n:dict(card=dict(base=ba.lower(),edge=ed.lower()),suits={role[k]:pix(pk[k]) for k in 'dtpk'}) for n,pk,ba,ed in [('sf',SF,T[1][3],T[1][4]),('apocalypse',AP,T[2][3],T[2][4])]}
    open('../theme-suits.json','w').write(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
