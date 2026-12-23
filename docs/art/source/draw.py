from PIL import Image,ImageDraw,ImageFont
F=ImageFont.truetype('font/package/dist/Galmuri11.ttf',12)
F2=ImageFont.truetype('font/package/dist/Galmuri11.ttf',24)
K='#000000';W='#ECECEC';CR='#ECE0A0';RED='#D02828';OR='#E88020';GR='#209030';NV='#2030A0'
GO='#ECC83C';TE='#2C9C94';PU='#A03CB0';BL='#3C68D8';GY='#989898';LG='#5CD05C'
X,Y=4,2
class S:
    def __init__(s,w,h): s.i=Image.new('RGB',(w,h),K); s.d=ImageDraw.Draw(s.i); s.d.fontmode='1'
    def r(s,x,y,w,h,c): s.d.rectangle((x,y,x+w-1,y+h-1),fill=c)
    def t(s,x,y,t,c=W,a='l',f=F):
        w=s.d.textlength(t,font=f)
        if a=='c': x-=w/2
        if a=='r': x-=w
        s.d.text((int(x),y),t,font=f,fill=c)
    def spr(s,x,y,rows,c,px=X,py=Y):
        for j,row in enumerate(rows):
            for i,ch in enumerate(row):
                if ch!='.' and ch!=' ': s.r(x+i*px,y+j*py,px,py,c)
G={'2':"####. ....# ....# .###. #.... #.... #####",'3':"####. ....# ....# .###. ....# ....# ####.",
'4':"#..#. #..#. #..#. ##### ...#. ...#. ...#.",'5':"##### #.... #.... ####. ....# ....# ####.",
'6':".#### #.... #.... ####. #...# #...# .###.",'7':"##### ....# ....# ...#. ..#.. ..#.. ..#..",
'8':".###. #...# #...# .###. #...# #...# .###.",'9':".###. #...# #...# .#### ....# ....# ####.",
'10':"#.#### #.#..# #.#..# #.#..# #.#..# #.#..# #.####",'J':"..### ....# ....# ....# #...# #...# .###.",
'Q':".###. #...# #...# #...# #.#.# #..#. .##.#",'K':"#...# #..#. #.#.. ##... #.#.. #..#. #...#",
'A':".###. #...# #...# ##### #...# #...# #...#"}
SU={'s':("....#....|...###...|..#####..|.#######.|.#######.|#########|#########|#########|.##.#.##.|....#....|...###...|..#####..",K),
'h':(".##...##.|####.####|#########|#########|#########|#########|.#######.|.#######.|..#####..|...###...|...###...|....#....",RED),
'd':("....#....|...###...|...###...|..#####..|.#######.|#########|#########|.#######.|..#####..|...###...|...###...|....#....",'#2850C8'),
'c':("...###...|..#####..|..#####..|...###...|.##.#.##.|####.####|#########|####.####|.##.#.##.|....#....|...###...|..#####..",GR)}
def card(s,x,y,c):
    if c is None:
        s.r(x,y,56,76,'#303030'); s.r(x+4,y+4,48,68,K); return
    if c=='back':
        s.r(x,y,56,76,RED)
        for j in range(6,70,8):
            for i in range(4+(j//8%2)*8,50,16): s.r(x+i,y+j,8,4,GO)
        return
    rk,su=c[:-1],c[-1]; p,col=SU[su]
    s.r(x,y,56,76,CR); g=G[rk].split(); s.spr(x+(56-len(g[0])*4)//2,y+8,g,col,4,4)
    s.spr(x+10,y+44,p.split('|'),col)
def face(s,x,y,who,e):
    # 24x48 dots -> 96x96
    def b(a,c,w,h,col): s.r(x+a*4,y+c*2,w*4,h*2,col)
    if who==1:
        b(3,8,18,34,OR); b(5,42,14,4,OR); b(1,20,2,10,OR); b(21,20,2,10,OR)
        b(4,2,16,6,GR); b(0,8,24,4,GR)
    else:
        b(4,8,16,32,PU); b(6,40,12,6,PU); b(2,20,2,8,PU); b(20,20,2,8,PU)
        b(10,0,4,12,LG); b(8,4,2,6,LG); b(14,4,2,6,LG)
    if e=='n': b(6,18,4,6,K); b(14,18,4,6,K); b(8,34,8,2,K)
    if e=='t':
        b(5,20,4,4,K); b(13,20,4,4,K); b(12,14,6,2,K); b(6,16,4,2,K); b(7,34,4,4,K)
    if e=='c':
        for q in(5,13): b(q,16,6,12,W); b(q+2,20,2,6,K)
        b(8,32,8,8,K)
    b(11,26,2,4,K)
def btn(s,x,y,w,h,t,c,fc=K,sub=None):
    s.r(x,y,w,h,c)
    if sub: s.t(x+w/2,y+h/2-14,t,fc,'c'); s.t(x+w/2,y+h/2+1,sub,fc,'c')
    else: s.t(x+w/2,y+h/2-7,t,fc,'c')
def game(caught):
    s=S(360,640)
    s.r(20,14,320,2,GY); s.t(20,20,'상대 1'); s.t(180,20,'블라인드 10/20',GY,'c'); s.t(340,20,'핸드 7',GY,'r')
    face(s,20,42,1,'c' if caught else 't')
    if caught:
        s.r(128,46,212,28,RED); s.t(234,53,'밑장빼기를 들켰다!',W,'c')
    else: s.t(128,46,'베팅 80',GO)
    s.t(128,82,'칩'); s.t(150,76,'1,120' if caught else '800',GO,f=F2)
    card(s,224,82,'back') if not caught else None
    if not caught: card(s,284,82,'back')
    if not caught: pass
    s.r(0,170,360,140,'#104820'); s.r(0,170,360,4,GR); s.r(0,306,360,4,GR)
    s.t(180,180,'팟을 잃었다' if caught else '팟 320',GO,'c')
    for i,c in enumerate(['10s','Jd','Qh','4c',None]):
        x=24+i*64
        if c is None: s.r(x,204,56,76,'#209030'); s.r(x+4,208,48,68,'#104820')
        else: card(s,x,204,c)
    s.t(24,288,'플랍',GY if 0 else W); s.t(216,288,'턴',W); s.t(280,288,'리버',LG)
    s.t(20,320,'내 핸드'); s.t(284,320,'추가됨' if caught else '숨긴 카드',RED if caught else GO)
    card(s,20,338,'Ks'); card(s,84,338,'7s'); 
    s.r(280,334,64,84,RED if caught else GO); card(s,284,338,'9d')
    s.t(156,344,'칩'); s.t(156,358,'880',GO,f=F2); s.r(156,392,20,20,W); s.t(166,396,'D',K,'c'); s.t(182,396,'버튼',GY)
    if caught:
        s.r(20,434,320,60,RED); s.t(180,444,'이 핸드는 졌다',W,'c'); s.t(180,466,'팟 320을 상대가 가져간다',W,'c')
        s.t(20,510,'다음 발각 확률 20%',GO); btn(s,20,566,320,52,'다음 핸드',LG)
    else:
        s.t(20,428,'현재 족보: 하이 카드 K'); 
        btn(s,20,450,156,48,'밑장빼기',GO,sub='발각 10%'); btn(s,184,450,156,48,'랭크업',TE,sub='2회 남음')
        s.r(20,512,320,14,'#303030'); s.r(20,512,80,14,BL); s.r(92,508,16,22,W); s.t(180,532,'레이즈 160',W,'c')
        btn(s,20,566,100,52,'폴드',RED,W); btn(s,130,566,100,52,'콜 80',LG); btn(s,240,566,100,52,'레이즈',BL,W)
    return s.i
def shop():
    s=S(360,640); s.r(0,0,360,14,RED); s.r(0,14,360,14,OR); s.r(0,28,360,14,GO)
    s.t(180,56,'상점',W,'c',F2)
    s.t(20,96,'내 칩'); s.t(20,112,'2,000',GO,f=F2)
    face(s,244,92,2,'n'); s.t(236,112,'다음 상대',W,'r'); s.t(236,130,'1,500칩',GO,'r')
    y=206
    ic={'suit':0,'plus':1,'eye':2}
    for n,(t,d,p,c) in enumerate([('수트 변경','카드 무늬를 바꾼다','400',TE),('사용 횟수 추가','랭크업을 1회 더 쓴다','160',BL),('시선 돌리기','밑장빼기 첫 발각 0%','200',PU)]):
        s.r(20,y,320,92,'#202020'); s.r(20,y,8,92,c)
        if n==0: s.spr(44,y+20,SU['h'][0].split('|'),RED); s.spr(60,y+48,SU['c'][0].split('|'),GR)
        if n==1: s.r(60,y+22,16,48,BL); s.r(44,y+38,48,16,BL)
        if n==2: s.r(40,y+34,56,24,W); s.r(52,y+28,32,36,W); s.r(76,y+38,12,16,K)
        s.t(112,y+22,t); s.t(112,y+44,d,'#A0A0A0'); btn(s,272,y+20,60,52,p,GO,sub='구매')
        y+=104
    s.t(180,524,'나갈 때 400칩은 남아야 한다',GY,'c'); btn(s,20,566,320,52,'다음 상대에게',LG)
    return s.i
def join(ims,g=24,k=2):
    w=sum(i.width for i in ims)+g*(len(ims)+1); h=max(i.height for i in ims)+2*g
    o=Image.new('RGB',(w,h),'#383838'); x=g
    for i in ims: o.paste(i,(x,g)); x+=i.width+g
    return o.resize((w*k,h*k),0)
join([game(0),game(1),shop()]).save('game_screens.png')
s=S(13*64+24+8,560)
for j,u in enumerate('shdc'):
    for i,r in enumerate(['A','2','3','4','5','6','7','8','9','10','J','Q','K']): card(s,16+i*64,16+j*84,r+u)
for n,(w,e,t) in enumerate([(1,'n','평소'),(1,'t','고민'),(1,'c','눈치챔'),(2,'n','평소'),(2,'t','고민'),(2,'c','눈치챔')]):
    x=28+n*138+(12 if n>2 else 0); face(s,x,396,w,e); s.t(x+48,502,t,W,'c')
s.t(214,526,'상대 1',OR,'c'); s.t(640,526,'상대 2',PU,'c')
s.i.resize((s.i.width*2,s.i.height*2),0).save('cards_faces.png')
