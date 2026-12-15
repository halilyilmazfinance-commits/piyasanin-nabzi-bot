"""Yalnızca desteklenen, açıkça ifade edilmiş sürprizler için koşullu yorum."""
from dataclasses import dataclass
import re, time, hashlib
from decimal import Decimal
from urllib.parse import urlsplit

@dataclass(frozen=True)
class Story:
    topic: str
    period: str
    actual: str
    estimate: str
    previous: str
    source: str
    url: str
    timestamp: int
    demo: bool=False

# Her senaryo için başlık, etki kanalı, karşı koşul
rules={
'cpi':('ABD yıllık TÜFE','Enflasyon beklentinin altında','Enflasyon beklentiyi aştı',
 [('XAUUSD','Ons altın','↓','Reel getiriler yükselirse faiz getirisi olmayan altın talebi zayıflayabilir.','Reel getiriler gerilerse altın tutmanın fırsat maliyeti düşebilir.'),
 ('DXY','Dolar endeksi','↑','Fed’in faiz indirimini erteleyeceği beklentisi doları destekleyebilir.','Faiz indirimi beklentisi güçlenirse doların faiz avantajı azalabilir.')],
 'Çekirdek enflasyon farklı bir sinyal verirse ilk tepki tersine dönebilir.'),
'oil':('ABD ham petrol stok değişimi','Petrol stokları tahminin altında','Petrol stokları tahminin üzerinde',
 [('WTI','Ham petrol','↓','Beklentiyi aşan stok düzeyi, arz sıkışıklığı endişesini azaltabilir.','Beklenenden düşük stoklar, kısa vadeli arz endişesini artırabilir.')],
 'İthalattaki geçici değişimler stok verisinin etkisini sınırlayabilir.'),
'fed':('Fed politika faizi • üst sınır','Fed faizi tahminin altında','Fed faizi tahminin üzerinde',
 [('DXY','Dolar endeksi','↑','Beklenenden yüksek faiz, dolar cinsi varlıkların cazibesini artırabilir.','Düşük faiz, dolar cinsi varlıkların getiri avantajını azaltabilir.'),
 ('XAUUSD','Ons altın','↓','Tahvil getirileri de yükselirse altın talebi zayıflayabilir.','Reel faizler gerilerse altın talebi güçlenebilir.')],
 'Fed’in gelecek toplantılara ilişkin mesajları ilk tepkiyi değiştirebilir.'),
'btc':('ABD spot BTC fonlarına net akış','Fon akışı beklentinin altında','Fon akışı beklentinin üzerinde',
 [('BTCUSD','Bitcoin','↑','Beklentiyi aşan net akış, spot piyasada alım talebini destekleyebilir.','Beklentinin altındaki net akış, fon kaynaklı talebin zayıf kaldığına işaret edebilir.')],
 'Vadeli piyasalardaki pozisyon kapanışları fon akışının etkisini sınırlayabilir.')
}

def key(s):
    return hashlib.sha256(f'{s.topic}|{s.period}'.encode()).hexdigest()

def analyze(s):
    if not re.fullmatch(r'20\d\d-(0[1-9]|1[0-2])(-[0-3]\d)?',s.period): raise ValueError('dönem')
    vals=(s.actual,s.estimate,s.previous)
    if any(not re.fullmatch(r'-?\d{1,5}(?:[.,]\d{1,3})?',v) for v in vals):raise ValueError('veri')
    a,b,_=[Decimal(v.replace(',','.')) for v in vals]
    if a==b: raise ValueError('sürpriz yok')
    title,low,high,entries,caution=rules[s.topic]
    rows=[(ticker,name,arrow if a>b else ('↓' if arrow=='↑' else '↑'),up if a>b else down)
          for ticker,name,arrow,up,down in entries]
    return title,high if a>b else low,rows,caution

def values(s):
    def fmt(v):
        v=v.replace('.',',')
        return v if s.topic in ('oil','btc') else '%'+v
    return list(map(fmt,(s.actual,s.estimate,s.previous)))

def caption(s):
    title,head,rows,caution=analyze(s)
    v=values(s)
    out=['ÖRNEK • TEMSİLÎ VERİLER' if s.demo else 'PİYASANIN NABZI',
         '⭐'*(2 if s.topic=='btc' else 3)+' '+head,title+' • '+s.period,
         f'Açıklanan {v[0]}  |  Beklenti {v[1]}  |  Önceki {v[2]}']
    if s.topic in ('oil','btc'):out.append('Birim '+('milyon varil' if s.topic=='oil' else 'milyon USD'))
    out+=['\nOlası ilk etki']
    for t,n,d,r in rows:out.append({'↑':'⬆️','↓':'⬇️','↔':'↔️'}[d]+' '+t+' • '+n+'\n'+r)
    out+=['\n'+caution]
    if not s.demo:out+=['\nKaynak • '+s.source+'\n'+s.url]
    txt='\n'.join(out)
    if len(txt.encode('utf-16-le'))//2>1024:raise ValueError('uzun metin')
    return txt

def examples():
    for k,vs in zip(rules,[('2,5','2,8','2,9'),('-3,6','-1,2','0,7'),('4,25','4,50','4,50'),('415','240','181')]):
        yield Story(k,'2026-11',*vs,'','',0,True)
