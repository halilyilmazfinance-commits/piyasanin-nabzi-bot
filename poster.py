from PIL import Image,ImageDraw,ImageFont,ImageOps
from pathlib import Path
from news import *
from functools import lru_cache

ROOT=Path(__file__).parent
G='#ffd080'
W='#f6f9ff'
N='#071528'
M='#afc7df'
@lru_cache(None)
def font(n,b):
    return ImageFont.truetype('DejaVuSans'+('-Bold' if b else '')+'.ttf',n)

def render(s,variant=0):
    label,title,rows,note=analyze(s)
    w,h=1080,1350
    im=Image.new('RGB',(w,h),N)
    hero=Image.open(ROOT/('%s.jpg'%dict(fed=0,cpi=1,oil=2,btc=3)[s.topic]))
    d=ImageDraw.Draw(im)
    def put(x,y,t,n,col=W,b=True,width=960,anchor='lt'):
        while n>=23 and d.textlength(t,font(n,b))>width:n-=1
        if n<23:raise ValueError(t)
        box=d.textbbox((x,y),t,font(n,b),anchor=anchor)
        if min(box)<0 or box[2]>1080 or box[3]>1350:raise ValueError(t)
        d.text((x,y),t,font=font(n,b),fill=col,anchor=anchor)
    def wrap(x,y,t,n,width,lines,col=W,b=False):
        a=['']
        for word in t.split():
            trial=(a[-1]+' '+word).strip()
            if d.textlength(trial,font(n,b))<=width:a[-1]=trial
            else:a.append(word)
        if len(a)>lines:raise ValueError('taşma '+t)
        for j,line in enumerate(a):put(x,y+j*(n+10),line,n,col,b,width)
    def pic(x,y,a,b,fade=False):
        p=ImageOps.fit(hero,(a,b),method=Image.Resampling.LANCZOS)
        if fade:
            mask=Image.new('L',(1,b)); mask.putdata([round(255*max(0,min(1,(b-i)/(b*.45)))) for i in range(b)])
            p=Image.composite(p,Image.new('RGB',p.size,N),mask.resize(p.size))
        im.paste(p,(x,y))
    d.line([(54,55),(72,55),(84,30),(100,77),(114,46),(122,55),(142,55)],G,6)
    put(165,39,'PİYASANIN NABZI',32)
    put(1026,42,'ÖRNEK  /  TEMSİLÎ VERİ' if s.demo else 'PİYASA ANALİZİ',26,G,anchor='rt')
    d.line((54,99,1026,99),'#35516a',2)
    stars='★ '* (2 if s.topic=='btc' else 3)
    if variant==0:
        pic(0,105,w,455,True)
        put(55,449,stars+'  '+label,30,G)
        put(53,514,title,62)
    elif variant==1:
        put(54,137,label+'   '+stars,30,G)
        put(54,195,title,61)
        pic(54,290,972,303)
    elif variant==2:
        pic(586,128,440,460)
        put(54,160,stars,36,G)
        wrap(54,225,label,29,498,2,M)
        wrap(54,315,title,50,500,4,W,True)
    elif variant==3:
        pic(0,104,w,365)
        d.rectangle((54,425,1026,592),fill='#11304b')
        put(540,452,stars+'  '+label,30,G,anchor='mt')
        put(540,510,title,54,width=920,anchor='mt')
    else:
        pic(54,125,972,272)
        put(54,433,label,33,G)
        put(1026,433,stars,32,G,anchor='rt')
        put(54,500,title,60)
    d.rectangle((54,620,1026,786),'#102a44')
    unit={'oil':' mn varil','btc':' mn $'}.get(s.topic,'')
    for i,(t,v) in enumerate(zip(['Açıklanan','Beklenti','Önceki'],values(s))):
        x=216+324*i
        if i:d.line((x-162,648,x-162,758),'#345772',2)
        put(x,647,t,29,M,False,anchor='mt')
        put(x,701,v+unit,51,G if not i else W,width=297,anchor='mt')
    put(54,836,'OLASI İLK ETKİ',28,G)
    put(1026,836,s.period,27,M,anchor='rt')
    for i,(ticker,name,arrow,reason) in enumerate(rows):
        y=900+i*153
        d.line((54,y-9,1026,y-9),'#324d64',2)
        c={'↑':'#53edba','↓':'#ff807d','↔':G}[arrow]
        put(52,y+24,arrow,55,c)
        put(110,y+26,ticker,37,c)
        put(110,y+81,name,25,M,False)
        wrap(341,y+17,reason,30,682,3)
    if len(rows)==1:
        put(54,1080,'NEYE DİKKAT ETMELİ?',25,G)
        wrap(54,1128,note,29,970,3,M)
    d.line((54,1222,1026,1222),'#836b48',2)
    if len(rows)==2:wrap(54,1250,note,27,970,2,M)
    else:put(54,1262,'Örnek senaryo  /  Gerçek piyasa verisi içermez.' if s.demo else 'Kaynak  /  '+s.source,26,M,False)
    return im

if __name__=='__main__':
    path=Path('preview');path.mkdir(exist_ok=True)
    for s in examples():
        (path/(s.topic+'.txt')).write_text(caption(s))
        for v in range(5):render(s,v).save(path/f'{s.topic}-{v}.jpg',quality=94,subsampling=0)
