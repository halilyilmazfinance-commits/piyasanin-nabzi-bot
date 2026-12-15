"""Bağımsız yayın kuyruğu. Varsayılan çalışma yalnızca önizlemedir."""
import os,json,sqlite3,io,sys
from urllib.request import Request,urlopen
from urllib.parse import urlencode
from datetime import date
from pathlib import Path
from news import *
from poster import render

SOURCES={'cpi':('BLS','www.bls.gov'),'fed':('Federal Reserve','www.federalreserve.gov'),
         'oil':('EIA','www.eia.gov'),'btc':('Farside','farside.co.uk')}
def check(s,now):
    name,host=SOURCES[s.topic]
    u=urlsplit(s.url)
    if s.demo or s.source!=name or u.netloc!=host or u.scheme!='https' or len(u.path)<2 or re.search(r'[\s<>]',s.url):
        raise ValueError('kaynak')
    if type(s.timestamp)!=int or not 0<=now-s.timestamp<=5400:raise ValueError('zaman')
    d=date.fromisoformat(s.period+('-01' if len(s.period)==7 else ''))
    if len(s.period)!=(7 if s.topic=='cpi' else 10):raise ValueError('dönem')
    if not 0<=(date.fromtimestamp(s.timestamp)-d).days<=(75 if s.topic=='cpi' else 15):raise ValueError('eski')
    return caption(s)

def api(method,data,photo=None):
    token=os.environ['PN_TOKEN']
    if not re.fullmatch(r'\d+:[A-Za-z0-9_-]+',token):raise ValueError('anahtar')
    if photo is None:
        body=urlencode(data).encode()
        mime='application/x-www-form-urlencoded'
    else:
        boundary=os.urandom(16).hex()
        body=b''
        for k,v in data.items():
            body+=f'--{boundary}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode()
        body+=f'--{boundary}\r\nContent-Disposition: form-data; name="photo"; filename="pn.jpg"\r\nContent-Type: image/jpeg\r\n\r\n'.encode()+photo+f'\r\n--{boundary}--\r\n'.encode()
        mime='multipart/form-data; boundary='+boundary
    try:
        req=Request('https://api.telegram.org/bot'+token+'/'+method,body,{'Content-Type':mime})
        with urlopen(req,timeout=25) as f:r=json.load(f)
        if r['ok']:return r['result']
    except Exception:pass
    raise RuntimeError('Telegram yanıtı alınamadı')

def resolve_group(db,call):
    address=os.environ['PN_CHAT_ID'].strip()
    if not re.fullmatch(r'-[0-9]+|@[A-Za-z0-9_]{5,32}',address):
        raise ValueError('adres')
    chat=call('getChat',{'chat_id':address})
    cid=str(chat['id'])
    if chat['type'] not in ('group','supergroup') or not re.fullmatch('-[0-9]+',cid):
        raise ValueError('grup')
    if address.startswith('@'):
        names=[chat.get('username','')]+(chat.get('active_usernames') or [])
        if address[1:].casefold() not in [n.casefold() for n in names]:
            raise ValueError('kullanıcı adı')
    elif address!=cid or chat['title']!='Piyasanın Nabzı':
        raise ValueError('grup')
    with db:
        db.execute('CREATE TABLE IF NOT EXISTS destination(slot INTEGER PRIMARY KEY, cid TEXT NOT NULL)')
        db.execute('INSERT OR IGNORE INTO destination VALUES(1,?)',(cid,))
        if db.execute('SELECT cid FROM destination WHERE slot=1').fetchone()[0]!=cid:
            raise ValueError('hedef değişti')
    return cid

def publish(s,db,now,call=api,reference=None):
    txt=check(s,now)
    if reference:
        if not reference.startswith("https://") or re.search(r"\s",reference):raise ValueError("referans")
        txt+="\nİkinci kaynak • "+reference
        if len(txt.encode("utf-16-le"))//2>1024:raise ValueError("uzunluk")
    if os.getenv('PN_LIVE')!='YES':raise ValueError('kapalı')
    db.execute('CREATE TABLE IF NOT EXISTS sent(id TEXT PRIMARY KEY, stamp INTEGER, state TEXT, variant INTEGER)')
    if db.execute('SELECT 1 FROM sent WHERE id=?',(key(s),)).fetchone():return 'tekrar'
    prev=db.execute('SELECT variant FROM sent ORDER BY rowid DESC LIMIT 1').fetchone()
    v=(prev[0]+1)%5 if prev else 0
    out=io.BytesIO()
    render(s,v).save(out,'JPEG',quality=94,subsampling=0)
    group=resolve_group(db,call)
    with db:
        db.execute('INSERT INTO sent VALUES(?,?,?,?)',(key(s),now,'bekliyor',v))
    reply=call('sendPhoto',{'chat_id':group,'caption':txt},out.getvalue())
    with db:db.execute('UPDATE sent SET state=? WHERE id=?',(str(reply['message_id']),key(s)))
    return 'gönderildi'

if __name__=='__main__':
    import argparse
    p=argparse.ArgumentParser()
    p.add_argument('file',type=Path)
    p.add_argument('--send',action='store_true')
    args=p.parse_args()
    s=Story(**json.loads(args.file.read_text()))
    now=int(time.time())
    if args.send:
        print(publish(s,sqlite3.connect('history.db'),now))
    else:
        print(caption(s) if s.demo else check(s,now))
        render(s).save('draft.jpg',quality=94)
