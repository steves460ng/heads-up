import re
src=open('draw.py').read()
exec(src[:src.index("SU={'s'")])
DK='#202020'; HP='#D83838'; MN='#4878E8'; FL='#F08020'; BR='#A85010'; PD='#702080'; SK='#F0A048'
def mir(h): return [r+r[::-1] for r in h.split()]
B={'d':(mir("""#........ ##....... .##...... .###..... ..###.... ...###### ..####### .######## .##ww#### ..#wk#### ..####### ...###### ...####o# ....##### ....w#w## .....####"""),{'#':'#209030','o':'#0C4418','w':W,'k':K},'#187828'),
't':(mir(""".##...... ####..... #oo##.### #o####### .####o##o .###oo##o .######## oo####### .##ww#### .##wk#### oo####### .####wwww oo##wwwoo ..##wwwwo ...##wwoo ....#####"""),{'#':'#E88020','o':K,'w':W,'k':K},K),
'p':(mir("""#........ ##......# ##......# ###....## ####...#k #####..## ######.## ######### .####o### ..##oo#oo ...#oo#oo .....##oo .......## ......##o .....##.o ....##..o"""),{'#':RED,'o':'#E8A020','k':K},RED),
'k':(mir("""......### ....##### ...###### ..####### ..####### ..##ww### ..##wk### ..####### ...###### #..###### #.##.##.# ###.##..# .#.##..## ..##..##. .##..##.. .#...##.."""),{'#':'#2850C8','w':W,'k':K},'#2850C8')}
def sp(s,x,y,rows,pal,p=2):
    for j,r in enumerate(rows):
        for i,c in enumerate(r):
            if c in pal: s.r(x+i*p,y+j*p,p,p,pal[c])
def epx(g):
    h,w=len(g),len(g[0]); a=lambda y,x:g[y][x] if 0<=y<h and 0<=x<w else '.'
    o=[['.']*(2*w) for _ in range(2*h)]
    for y in range(h):
        for x in range(w):
            P,A_,B_,C,D=a(y,x),a(y-1,x),a(y,x+1),a(y,x-1),a(y+1,x)
            q=[P]*4
            if C==A_ and C!=D and A_!=B_: q[0]=A_
            if A_==B_ and A_!=C and B_!=D: q[1]=B_
            if D==C and D!=B_ and C!=A_: q[2]=C
            if B_==D and B_!=A_ and D!=C: q[3]=D
            o[2*y][2*x],o[2*y][2*x+1],o[2*y+1][2*x],o[2*y+1][2*x+1]=q
    return [''.join(r) for r in o]
def card(s,x,y,c):
    if c is None: s.r(x,y,56,76,'#209030'); s.r(x+4,y+4,48,68,'#104820'); return
    if c=='back':
        s.r(x+2,y,52,76,RED); s.r(x,y+2,56,72,RED); s.r(x+4,y+4,48,68,'#7C1414')
        for j in range(8):
            for i in range(5):
                a,b=x+10+i*8+(j%2)*4-2,y+9+j*8; s.r(a,b,4,2,GO); s.r(a+1,b-1,2,4,GO)
        return
    rk,su=c[:-1],c[-1]; rows,pal,col=B[su]
    s.r(x+2,y,52,76,CR); s.r(x,y+2,56,72,CR); s.r(x+2,y+72,52,2,'#C0B070')
    g=epx(G[rk].split()); sp(s,x+(56-len(g[0])*2)//2,y+6,g,{'#':col}); sp(s,x+10,y+38,rows,pal)
def face(s,x,y,who,e):
    def b(a,c,w,h,col): s.r(x+a*2,y+c*2,w*2,h*2,col)
    if who==1: m,sh,li=OR,BR,SK
    else: m,sh,li=PU,PD,'#C868D0'
    b(8,10,32,30,m); b(10,40,28,4,m); b(14,44,20,3,m); b(36,12,4,28,sh); b(34,40,4,4,sh); b(14,46,20,1,sh)
    b(4,21,4,9,m); b(40,21,4,9,sh); b(5,24,2,4,sh); b(10,14,2,10,li)
    if who==1:
        b(10,0,28,10,GR); b(10,7,28,3,GO); b(2,10,44,3,GR); b(2,12,44,1,'#105020')
        b(17,34,14,2,BR)
    else:
        for i,(a,h) in enumerate([(14,6),(18,9),(22,12),(26,9),(30,6)]): b(a,11-h,4,h,LG if i%2==0 else GR)
        b(6,24,1,8,GO); b(4,31,3,2,GO); b(28,37,1,1,li)
    if e=='n':
        for a in(13,27): b(a,20,8,5,W); b(a+3,20,3,5,K); b(a-1,17,10,2,K if who==1 else PD)
        b(17,37,14,2,K)
    if e=='t':
        for a in(13,27): b(a,21,8,4,W); b(a+5,21,3,4,K)
        b(12,18,10,2,K); b(26,14,10,2,K); b(15,37,8,2,K); b(23,36,3,2,K)
    if e=='c':
        for a in(12,26): b(a,16,10,10,W); b(a+4,19,3,4,K); b(a,13,9,2,K)
        b(18,34,12,9,K); b(20,40,8,3,RED); b(20,34,8,2,W)
    if e=='h':
        for a in(13,27):
            for q in range(6): b(a+q,19+q,2,1,K); b(a+6-q,19+q,2,1,K)
        b(16,35,16,6,K); b(18,35,3,2,W); b(24,35,3,2,W); b(28,39,2,2,W)
    b(23,26,3,5,sh); b(22,30,5,2,sh)
FLM="""...#.... ...##... ..###... .####.#. .##o#### ##oo#### ##ooo### #oowoo## #oowwo## .oowwo#. ..oooo..""".split()
def flame(s,x,y,on=True): sp(s,x,y,FLM,{'#':FL,'o':GO,'w':W} if on else {'#':'#383838','o':'#282828','w':'#282828'})
MF="..#.. .##.. .###. ##o## #ooo# #owo# .ooo.".split()
def mini(s,x,y,n):
    for i in range(9): sp(s,x+i*10,y,MF,{'#':FL,'o':GO,'w':W} if i<n else {'#':'#383838','o':'#282828','w':'#282828'})
def bar(s,x,y,w,v,m,c,seg):
    s.r(x-2,y-2,w+4,14,'#484848'); s.r(x,y,w,10,K); n=w//seg
    for i in range(n):
        if (i+1)<=round(v/m*n): s.r(x+i*seg,y,seg-2,10,c); s.r(x+i*seg,y,seg-2,2,W)
def btn(s,x,y,w,h,t,c,fc=K,sub=None,lo=None):
    s.r(x+2,y,w-4,h,c); s.r(x,y+2,w,h-4,c); s.r(x+2,y+h-4,w-4,4,lo or K)
    if sub: s.t(x+w/2,y+h/2-16,t,fc,'c'); s.t(x+w/2,y+h/2-1,sub,fc,'c')
    else: s.t(x+w/2,y+h/2-9,t,fc,'c')
def game(hit):
    s=S(360,640)
    s.t(20,14,'상대 1'); s.t(340,14,'라운드 4',GY,'r'); s.r(20,32,320,2,'#484848')
    face(s,20,42,1,'h' if hit else 't')
    hp=1 if hit else 22
    s.t(130,42,'체력'); s.t(340,42,f'{hp} / 30',W,'r'); bar(s,132,60,208,hp,30,HP,8)
    if hit: s.r(132,60,6,10,HP)
    s.t(130,82,'투지',FL); n=5 if hit else 4
    mini(s,130,100,n)
    if hit: card(s,224,80,'Qk'); card(s,284,80,'8t')
    else: card(s,224,80,'back'); card(s,284,80,'back')
    s.r(0,166,360,112,'#104820'); s.r(0,166,360,2,GR); s.r(0,276,360,2,GR)
    for i,c in enumerate(['10t','Jk','Qp','4t','2p' if hit else None]): card(s,24+i*64,184,c)
    s.t(20,288,'내 패'); 
    card(s,20,306,'Kd'); card(s,82,306,'7d')
    if not hit: s.r(140,302,64,84,GO)
    card(s,144,306,'9k'); s.t(172,287,'추가함' if hit else '숨긴 카드',GY if hit else GO,'c')
    x=214; w=126
    s.t(x,304,'체력'); s.t(x+w,304,'38 / 50',W,'r'); bar(s,x+2,322,w-4,38,50,LG,6)
    mn=1 if hit else 3
    s.t(x,340,'마나'); 
    for i in range(5): s.r(x+30+i*16,342,12,10,MN if i<mn else '#383838'); 
    for i in range(mn): s.r(x+30+i*16,342,12,2,W)
    s.t(x,362,'투지',FL)
    mini(s,x+30,362,5 if hit else 2)
    if hit:
        s.t(180,398,'스트레이트!',GO,'c',F2)
        rows=[('족보','10',W),('내 투지','+5',FL),('무모한 상대 투지의 절반','+3',FL),('드래곤의 힘','+3',LG)]
        s.r(20,432,320,122,DK)
        for i,(a,b,c) in enumerate(rows): s.t(36,440+i*20,a); s.t(324,440+i*20,b,c,'r')
        s.r(36,522,288,2,GY); s.t(36,530,'상대가 받는 피해'); s.t(324,526,'21',HP,'r',F2)
        btn(s,20,570,320,50,'다음 라운드',LG,lo='#309030')
    else:
        s.t(20,396,'하이 카드 K',GO); s.t(340,396,'지금 이기면 피해 9',W,'r')
        btn(s,20,416,156,48,'밑장빼기  마나 2',GO,sub='발각 10%',lo='#A08818'); btn(s,184,416,156,48,'랭크업  마나 3',TE,sub='숫자 +1',lo='#186058')
        s.t(20,474,'투지를 얼마나 불태울까?')
        for i in range(4):
            c=['#303030','#783010','#A84010','#D85010'][i]; X0=20+i*81
            btn(s,X0,494,77,66,'',c,lo='#181818' if i==0 else '#501800')
            if i==0: s.t(X0+38,516,'참기',W,'c')
            for q in range(i): flame(s,X0+38-i*9+q*18+1,502)
            if i: s.t(X0+38,530,f'+{i}',W,'c')
        btn(s,20,572,320,48,'후퇴',MN,W,sub='피해 6을 받고 라운드를 끝낸다',lo='#203880')
    return s.i
def shop():
    s=S(360,640)
    for i,c in enumerate([RED,OR,GO,GR,BL]): s.r(0,i*8,360,8,c)
    s.t(180,52,'피의 거래소',W,'c',F2)
    s.t(20,98,'내 체력'); s.t(20,112,'50',LG,f=F2); bar(s,22,146,140,50,50,LG,7)
    face(s,244,88,2,'n'); s.t(236,98,'다음 상대',W,'r'); s.t(236,114,'체력 40',HP,'r')
    y=202
    for n,(t,d,p,c) in enumerate([('문양 변경','카드 문양을 바꾼다','10',TE),('시선 돌리기','밑장빼기 첫 발각 0%','5',PU),('마나 비축','다음 전투를 마나 5로 시작','5',MN)]):
        s.r(20,y,320,94,DK); s.r(20,y,6,94,c)
        if n==0: sp(s,36,y+10,*B['d'][:2]); sp(s,62,y+50,*B['p'][:2])
        if n==1:
            for a,b,w,h in[(12,0,24,2),(6,2,36,4),(2,6,44,8),(6,14,36,4),(12,18,24,2)]: s.r(42+a,y+34+b,w,h,W)
            s.r(70,y+36,14,16,BL); s.r(74,y+40,6,8,K); s.r(72,y+38,2,2,W)
        if n==2:
            for a,b,w in[(18,0,8),(14,6,16),(10,12,24),(6,18,32),(6,24,32),(10,30,24),(16,36,12)]: s.r(42+a,y+24+b,w,6,MN)
            s.r(54,y+44,4,12,W)
        s.t(110,y+26,t); s.t(110,y+48,d,'#B0B0B0'); btn(s,280,y+20,52,54,p,HP,W,sub='체력',lo='#701818')
        y+=104
    s.t(180,522,'거래 뒤 체력이 15는 남아야 한다',GY,'c'); btn(s,20,570,320,50,'다음 상대에게',LG,lo='#309030')
    return s.i
def join(ims,g=24,k=2):
    w=sum(i.width for i in ims)+g*(len(ims)+1); h=max(i.height for i in ims)+2*g
    o=Image.new('RGB',(w,h),'#383838'); x=g
    for i in ims: o.paste(i,(x,g)); x+=i.width+g
    return o.resize((w*k,h*k),0)
join([game(0),game(1),shop()]).save('battle_screens.png')
s=S(864,580)
for j,u in enumerate('dtpk'):
    for i,r in enumerate(['A','2','3','4','5','6','7','8','9','10','J','Q','K']): card(s,20+i*64,16+j*84,r+u)
for n in range(8):
    w=1 if n<4 else 2; e='ntch'[n%4]; x=16+n*106+(8 if n>3 else 0)
    face(s,x,384,w,e); s.t(x+48,488,['평소','고민','눈치챔','맞았을 때'][n%4],W,'c')
s.t(224,512,'상대 1',OR,'c'); s.t(656,512,'상대 2','#C868D0','c')
s.i=s.i.crop((0,0,864,536)); s.i.resize((1728,1072),0).save('beast_cards_faces.png')
