"""RSS izleme. Adaylar doğrudan yayınlanamaz."""
import time,json,hashlib,sqlite3,email.utils,re
from datetime import datetime
from concurrent.futures import ThreadPoolExecutor
from urllib.request import Request,urlopen
from urllib.parse import urlsplit
import xml.etree.ElementTree as ET
FEEDS={
 'Fed':'https://www.federalreserve.gov/feeds/press_monetary.xml',
 'ECB':'https://www.ecb.europa.eu/rss/press.html',
 'EIA':'https://www.eia.gov/rss/todayinenergy.xml',
 'AA':'https://www.aa.com.tr/tr/rss/default?cat=ekonomi',
 'BLS':'https://www.bls.gov/feed/cpi.rss',
 'TRT':'https://www.trthaber.com/ekonomi_articles.rss',
 'CoinDesk':'https://www.coindesk.com/arc/outboundfeeds/rss/',
}
def parse(raw,source,now):
    if len(raw)>3000000 or b'<!ENTITY' in raw.upper():raise ValueError()
    root=ET.fromstring(raw)
    host=urlsplit(FEEDS[source]).hostname.removeprefix('www.')
    for node in root.iter():
        if node.tag.split('}')[-1] not in ('entry','item'):continue
        fields={x.tag.split('}')[-1]: (x.get('href') or x.text or '').strip() for x in node}
        link=fields.get('link','')
        u=urlsplit(link)
        if u.scheme!='https' or (u.hostname or '').removeprefix('www.')!=host:continue
        stamp=fields.get('pubDate') or fields.get('published') or fields.get('date')
        try:
            try:dt=email.utils.parsedate_to_datetime(stamp)
            except Exception:dt=datetime.fromisoformat(stamp.replace('Z','+00:00'))
            if not dt.tzinfo or not 0<=now-dt.timestamp()<=5400:continue
        except Exception:continue
        title=' '.join(fields.get('title','').split())
        if not 12<=len(title)<=350:continue
        uid=hashlib.sha256((source+re.sub(r'\W','',title.lower())).encode()).hexdigest()
        yield (uid,source,title,link,int(dt.timestamp()))
def fetch(name):
    for attempt in range(2):
        try:
            with urlopen(Request(FEEDS[name],headers={'User-Agent':'PiyasaninNabziRSS/0.1'}),timeout=12) as r:
                return name,list(parse(r.read(3000001),name,time.time()))
        except Exception as err:
            if attempt:return name,None
            time.sleep(2)
def scan():
    status={}
    with sqlite3.connect('history.db') as db,ThreadPoolExecutor(max_workers=3) as pool:
        db.execute('CREATE TABLE IF NOT EXISTS inbox(id TEXT PRIMARY KEY,source,title,url UNIQUE,stamp)')
        db.execute('DELETE FROM inbox WHERE stamp<?',(time.time()-5400,))
        for name,items in pool.map(fetch,FEEDS):
            status[name]=len(items) if items is not None else 'erişim veya ayrıştırma hatası'
            db.executemany('INSERT OR IGNORE INTO inbox VALUES(?,?,?,?,?)',items or [])
    print(json.dumps(status,ensure_ascii=False))
if __name__=='__main__':scan()
