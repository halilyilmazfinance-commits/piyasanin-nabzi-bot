const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const code=fs.readFileSync(__dirname+'/telegram.gs','utf8');
const env={Utilities:{base64EncodeWebSafe:x=>x,computeDigest:(_,x)=>require('node:crypto').createHash('sha256').update(x).digest('hex'),DigestAlgorithm:{SHA_256:1}}};
env.PropertiesService={getScriptProperties:()=>({getProperty:()=>null})};
vm.createContext(env);vm.runInContext(code,env);
const {clock,eligible,effect,combine,pack,message,important}=env;
const time=t=>Date.parse('2026-12-15T'+t+'+03:00');
for(const t of ['00:00','08:59','22:01','23:31','23:59'])assert.equal(clock(time(t)).open,false);
for(const t of ['09:00','21:59','22:00'])assert.equal(clock(time(t)).open,true);
assert.deepEqual(Array.from({length:1440},(_,i)=>clock(time('00:00')+60000*i)).filter(c=>c.slot===0).map(c=>c.h),[9,11,13,15,17,19,21]);
let n=time('14:30'),e={countryCode:'US',importance:'high',timeMode:'exact',time:new Date(n).toISOString(),type:'indicator',name:'CPI y/y',actual:2.1,forecast:2.5,previous:2.4,id:'test',unit:'percent'};
for(const countryCode of ['US','DE','TR','GB','EU'])for(const importance of ['medium','high'])assert(eligible({...e,countryCode,importance},n));
for(const patch of [{importance:'low'},{type:'event'},{countryCode:'JP'},{actual:null},{timeMode:'tentative'}])assert(!eligible({...e,...patch},n));
assert(!eligible(e,n-1));assert(!eligible(e,n+46*60000));assert(eligible({...e,actual:0},n));
assert.equal(combine([e])[0][1],-1);assert.equal(combine([e])[1][1],1);
assert.equal(combine([e,{...e,actual:3}])[0][1],0);assert.equal(effect({...e,forecast:null}),null);
assert.equal(effect({...e,countryCode:'TR',name:'Interest Rate Decision'})[1],1);
assert.equal(important({title:'Fed faiz kararını açıkladı',text:''}),3);
assert.equal(important({title:'Fed faiz kararı öncesi piyasalar',text:''}),0);
assert.equal(important({title:'İngiltere işsizlik oranı düştü',text:''}),2);
assert(message(pack([e])).includes('TÜFE'));
console.log('TSİ saatleri, beş bölge, önem, açıklama, sürpriz ve yön testleri geçti.');
const cache={ACTIVE:'yes',PN_CHAT_ID:'@test',PINNED:'-1'};
const p={getProperty:k=>cache[k],getProperties:()=>({...cache}),setProperties:x=>Object.assign(cache,x),setProperty:(k,v)=>cache[k]=v,deleteProperty:k=>delete cache[k]};
env.prices=()=>({});let now=time('09:00'),out=[];
env.PropertiesService={getScriptProperties:()=>p};env.LockService={getScriptLock:()=>({tryLock:()=>true,releaseLock:()=>{}})};
env.Date=class extends Date{static now(){return now}};
env.tg=(k,v)=>k==='getChat'?{username:'test',type:'supergroup',id:-1}:out.push(v);
const renderLive=env.renderBulletin;env.renderBulletin=()=>({png:true});const realBatch=env.sendBatch;env.sendBatch=(ids,q)=>ids.map(id=>{out.push({...q,chat_id:id});return {id,message_id:out.length}});
env.calendar=()=>[];env.pull=()=>['https://www.aa.com.tr/a','https://www.dunya.com/a'].map((url,i)=>({title:'Petrol piyasasında üretim değişikliğinin etkisi '+now,source:i?'Dünya':'AA',url,date:now,text:''}));
env.Yayin();env.Yayin();assert.equal(out.length,0);
now=time('10:02');env.calendar=()=>[{...e,time:new Date(now).toISOString()}];env.Yayin();env.Yayin();assert.equal(out.length,1);
env.pull=()=>[];now=time('22:01');env.Yayin();assert.equal(out.length,1);
console.log('Normal zaman dilimi, acil geçiş, tekrar ve gece tekrarı geçti.');
for(const t of ['08:59','09:00','22:00','22:01']){
  assert.equal(env.policy(time(t),100,{},0),clock(time(t)).open);
}
const mockRender=env.renderBulletin;
now=time('22:00');
env.renderBulletin=()=>{now+=60000;return {png:true}};
assert(!env.deliver(env.pack([{...e,id:'late',time:new Date(now).toISOString()}])));
assert.equal(now,time('22:01'));assert.equal(out.length,1);
env.renderBulletin=mockRender;
const feeds=vm.runInContext('FEEDS',env);
assert.equal(new Set(feeds.map(f=>f[1])).size,107);
assert.equal(env.batch(now).length,50);
const story={title:'OPEC petrol üretimini azalttı',url:'https://www.aa.com.tr/a',source:'AA',date:now,text:''};
assert(!env.verified(story,[story]));
assert(env.verified(story,[story,{...story,source:'Dünya',url:'https://www.dunya.com/o'}]));
assert(!env.verified(story,[story,{...story,source:'Dünya',url:'https://www.dunya.com/o',title:'OPEC petrol üretimini artırdı'}]));
assert(!env.good(env.simple('test','Yayın','Veri doğrulanmadı')));
assert.equal(env.localRows('opec uretimi azaltti')[0][1],1);
assert.equal(env.important({...story,title:'Ekonomi okulu • Beklenti farkı'}),0);
assert.equal(env.sameSite('https://evil.com/a','https://www.aa.com.tr/'),false);
now=time('14:00');env.edition(now,[],{});env.edition(now,[],{});assert.equal(out.filter(x=>x.question).length,0);
const q={BTCUSD:{pts:[[now,100],[now+15*60000,103],[now+60*60000,104]],t:now+60*60000,v:104,day:4}};
env.save('WATCH',[[now,'BTCUSD',1,100,0,'Bitcoin']]);
env.follow(now+15*60000,q);env.follow(now+60*60000,q);env.follow(now+61*60000,q);
assert.equal(env.read('STATS',[]).length,1);assert.equal(env.read('STATS',[])[0][1],1);
assert.equal(out.filter(x=>x.caption&&x.caption.includes('dakika sonra')).length,0);
console.log('Kaynaklar, denetim, anket, takip ve istatistik geçti.');
assert.equal(env.normalSlot(time('08:59')),null);
assert.equal(env.normalSlot(time('23:31')),null);
assert.equal(env.normalSlot(time('09:00')),env.normalSlot(time('10:59')));
assert.notEqual(env.normalSlot(time('10:59')),env.normalSlot(time('11:00')));
assert(eligible({...e,time:new Date(time('02:00')).toISOString()},time('02:01')));
assert.equal(env.fetchGroup([1,2],0).length,2);
env.UrlFetchApp={fetchAll:xs=>{if(xs.includes(0))throw Error();return xs}};
assert.equal(env.fetchGroup([0,1,2,3,4,5],now+5000)[5],5);
const mockTg=env.tg;
env.tg=(method,x)=>method==='getChatMember'?{status:'administrator',user:{id:12}}:mockTg(method,x);
assert.equal(env.isOwner(12),false);
env.tg=(method,x)=>method==='getChatMember'?{status:'creator',user:{id:12}}:x.chat_id===12?{type:'private',id:12}:mockTg(method,x);
assert.equal(env.isOwner(12),true);assert.equal(env.isOwner(13),false);
env.tg=mockTg;
now=time('02:15')+86400000;env.calendar=()=>[];
env.pull=()=>['https://www.aa.com.tr/b','https://www.dunya.com/b'].map((url,i)=>({...story,source:i?'Dünya':'AA',url,date:now}));
const count=out.length;env.Yayin();assert.equal(out.length,count);
now+=240000;env.Yayin();assert.equal(out.length,count);
console.log('Yayın aralığı, gece kritik haber, kaynak kurtarma, sahip ve tekrar testleri geçti.');
const sampleTitles=[
 'Fed politika faizini indirdi','ABD yıllık TÜFE beklentiyi aştı','Ons altın fiyatı yükseldi',
 'Dolar endeksi haftayı düşüşle kapattı','OPEC petrol üretimini azalttı','Bitcoin fonlarına net giriş kaydedildi',
 'Türkiye ihracat rakamlarını açıkladı','Hürmüz Boğazı için ateşkes yürürlüğe girdi','Nasdaq borsası düşüşle kapandı','Borsa İstanbul’da devre kesici çalıştı'
];
const editors=vm.runInContext('desks',env);
assert.equal(editors.length,10);
function fixtures(title){
  return [{...story,date:now,title},{...story,date:now,title,url:'https://www.dunya.com/b',source:'Dünya Gazetesi'}]
}
for(const [i,t] of sampleTitles.entries()){
  const xs=fixtures(t),a=env.article(xs[0],env.important(xs[0]),true,xs,now);
  if(i===7){assert.equal(env.routes(xs[0]).some(d=>d===editors[7]),true)}else assert.equal(a?.section,editors[i][0],t);assert(env.good(a));
}
const f=fixtures(sampleTitles[9]);
assert.equal(env.article(f[0],3,true,f,now,(x,d,s)=>d[0]===editors[9][0]?null:env.localDraft(x,d,s)).section,'Borsalar');
const energy=fixtures(sampleTitles[4]),oil=energy[0];
assert.equal(env.article(oil,3,false,[oil],now),null);
assert.equal(env.article(oil,3,false,energy,now+46*60000),null);
assert.equal(env.article(oil,3,false,[...energy,{...energy[1],title:'OPEC petrol üretimini artırdı'}],now),null);
const candidate=env.article(oil,3,true,energy,now);
assert(!env.impactCheck({...candidate,rows:[['BTCUSD',1,'Yanlış ürün olabilir.']]},oil));
assert(!env.impactCheck({...candidate,rows:[['Brent',-1,candidate.rows[0][2]]]},oil));
for(const body of ['Kaynak metin doğrulanmadı ve sonuç yetersiz.','Petrol fiyatları yüzde 97 oranında yükseldi.','Al sinyali bu üründe kesin kazanç anlamına gelir.'])assert(!env.copyCheck({...candidate,body},oil));
cache.PN_GEMINI_KEY='fixture';cache.AI_DAY=env.clock(now).day;cache.AI_USED='24';
let calls=0;
env.post=()=>{calls++;throw Error('limit')};
assert.equal(env.article(oil,3,false,energy,now).section,'Enerji');assert.equal(calls,0);
cache.AI_USED='0';
assert.equal(env.article(oil,3,false,energy,now).section,'Enerji');assert.equal(calls,1);
assert.equal(env.article(oil,3,false,energy,now).section,'Enerji');assert.equal(calls,1);
now+=31*60000;
env.post=()=>{calls++;return {candidates:[{content:{parts:[{text:JSON.stringify({title:oil.title,body:'OPEC petrol üretimini azalttı ve arz görünümü değişti.'})}]}}]}};
assert.equal(env.article(oil,3,false,energy,now).section,'Gemini');assert.equal(calls,2);assert(!cache.AI_RETRY);
assert.deepEqual(Array.from(env.replacements(['BLS','CoinDesk'],['BEA'],{},now),x=>x[0]),['CNBC Economy','Cointelegraph']);
const pulled=[];
env.pull=(t,feeds,aggregate=true)=>{
  pulled.push([feeds.map(x=>x[0]),aggregate]);
  env.save('HEALTH',{...env.read('HEALTH',{}),...Object.fromEntries(feeds.map(([n])=>[n,[t,n==='BLS'?-1:5,0]]))});p.setProperty('FEED_OK','1');return aggregate?[]:[oil]
};
env.save('HEALTH',{});
assert.equal(env.scanWithBackup(now)[0],oil);assert.equal(pulled.length,3);assert(!pulled[1][1]);
assert(pulled[1][0].every(n=>!pulled[0][0].includes(n)));
assert(pulled[2][0].includes("TRT Dünya")&&pulled[2][0].includes("AA Dünya"));
console.log('10 editör, ikinci değerlendirme, üç denetim, kota, iyileşme ve kaynak değişimi geçti.');
const reports=[];
env.alertAdmin=msg=>reports.push(msg);
const healthy=Object.fromEntries(feeds.map(([name])=>[name,[now,8,0]]));
env.save('HEALTH',{...healthy,retired:[now,-1,1]});cache.REPORT_AT=String(now-7*3600000);
env.healthReport(now);assert.equal(reports.length,0);
env.save('HEALTH',{...healthy,BLS:[now,-1,1],retired:[now,-1,1]});env.healthReport(now);
assert.equal(reports.length,1);assert(reports[0].includes('106/107'));assert(!reports[0].includes('retired'));

now=time('13:00')+86400000;
const card=env.cardExample(now);
const tc=fixtures(card.topic);tc[0].source=card.src.split(' •')[0];tc[0].url=card.link;
const replay=env.article(tc[0],2,true,tc,now);
assert.equal(replay.rows[0][0],'XBANK');
assert(env.publicReady(replay));assert(env.message(replay).includes(card.link));
assert.equal(env.publicReady({...card,rows:[]}),false);
assert.equal(env.publicReady({...card,link:''}),false);
assert(env.publicReady(env.pack([e])));
const nout=out.length;
env.renderBulletin=()=>{throw Error('no png')};
assert(!env.deliver(replay));assert.equal(out.length,nout);
env.renderBulletin=()=>({png:true});
assert(env.deliver(replay));assert.equal(out.length,nout+1);
assert.equal(JSON.parse(out.at(-1).reply_markup).inline_keyboard[0][0].url,card.link);
assert(out.at(-1).caption.includes('XBANK'));assert(out.at(-1).caption.includes(card.link));
assert(out.filter(x=>!x.question).every(x=>x.photo&&x.caption.includes('https://')&&!x.text));
console.log('TCMB örneği, görsel hatası, bağlantı, analiz ve gönderim engelleri geçti.');
const zlib=require('node:zlib');
vm.runInContext(fs.readFileSync(__dirname+'/artwork.gs','utf8'),env);
Object.assign(env.Utilities,{base64Decode:s=>Buffer.from(s,'base64'),newBlob:bytes=>({getBytes:()=>Array.from(bytes)}),ungzip:o=>env.Utilities.newBlob(zlib.gunzipSync(Buffer.from(o.getBytes()))),gzip:o=>env.Utilities.newBlob(zlib.gzipSync(Buffer.from(o.getBytes())))});
for(let i=0;i<9;i++)assert.equal(env.artPixels(i).length,95404);
const demo=env.cardExample(now);
assert.equal(env.artTheme(demo),0);
const png=Buffer.from(renderLive(demo,{}).getBytes());
assert.equal(png.readUInt32BE(16),864);assert.equal(png.readUInt32BE(20),1080);
assert(png.length>40000);
console.log('9 görsel tema ve 864 × 1080 PNG testi geçti.');
vm.runInContext(fs.readFileSync(__dirname+'/banners.gs','utf8'),env);
const priceSet=Object.fromEntries(['ETHUSD','GBPUSD','BTCUSD','EURUSD','Altın vadeli','Gümüş vadeli'].map((k,i)=>[k,{day:i%2?-.35:.41,pts:[[now-600000,99],[now-300000,101],[now,100]],v:100,t:now}]));
const body=Object.keys(priceSet).map(k=>k+'  100  '+env.pct(priceSet[k].day)+'  •  10:00').join('\n');
for(const x of [{title:'Sabah piyasa bülteni',chart:'ETHUSD',body},{title:'Akşam piyasa bülteni',chart:'BTCUSD',body},{title:'Günün ekonomik takvimi',link:'https://biquote.io/calendar',body:'10:00 • Türkiye • TÜFE\n15:00 • ABD • Tarım dışı istihdam'},{title:'Piyasa radarı',chart:'GBPUSD',body:'Örnek ürün hareketi'}]){
 const v=Buffer.from(renderLive({...demo,...x,rows:[env.marketReading('GBPUSD',priceSet.GBPUSD),env.marketReading('ETHUSD',priceSet.ETHUSD)]},priceSet).getBytes());
 assert(v.length>40000);assert.equal(v.readUInt32BE(16),864);assert.equal(v.readUInt32BE(20),1080)
}
assert.equal(env.pct(-.42),'-%0,42');
console.log('Sabah, akşam, takvim ve radar görsel testleri geçti.');
now=time('12:00')+2*86400000;
function company(t,url){
 const pair=fixtures(t);pair[0].url='https://www.aa.com.tr/'+url;
 return env.article(pair[0],2,true,pair,now)
}
assert.equal(env.selectNews({title:'Petrol piyasasında yeni karar'}),0);
assert.equal(env.selectNews({title:'THY için hedef fiyat beklentisi'}),0);
const asels=company('ASELSAN yeni sözleşme imzaladı','contract');
assert(asels&&env.publicReady(asels));
assert.equal(asels.rows[0][0],'ASELS');
assert(Buffer.from(renderLive(asels,{}).getBytes()).length>40000);
const wrong=fixtures('ASELSAN yeni sözleşme imzaladı');
wrong[1].title='THY yeni sözleşme imzaladı';
assert(!env.verified(wrong[0],wrong));
for(const t of ['09:15','19:00','21:00'])assert(env.policy(time(t),90,{},0));
for(const t of ['09:45','20:15'])assert(!env.policy(time(t),90,{},0));
const standby=env.newsClock({getProperty:k=>k==='LAST_SENT'?time('10:00'):time('09:10')});
assert(!env.policy(time('10:30'),90,{},standby));
assert(env.policy(time('10:45'),90,{},standby));
const closePair=fixtures('Borsa İstanbul günü yükselişle tamamladı');
closePair[1].title='BIST 100 endeksi günü yüzde 1,2 yükselişle kapattı';
assert.equal(env.selectNews(closePair[0]),83);
assert(env.publicReady(env.article(closePair[0],2,true,closePair,now+60*60000)));
assert(!env.verified(closePair[1],closePair));
assert(!env.verified(closePair[0],closePair.slice(0,1)));
assert(!env.evidence(closePair[0],closePair,now+91*60000));
for(const text of ['BIST 100 güne yükselişle başladı','BIST 100 günü düşüşle kapattı','Nasdaq günü yükselişle kapattı']){
  assert(!env.verified(closePair[0],[closePair[0],{...closePair[1],title:text}]));
}
assert(env.deliver(asels));
assert(!env.policy(now+94*60000,90,env.read('NEWS_COUNT',{}),now));
now+=120*60000;
assert(!env.deliver(company('ASELS yeni sözleşme imzaladı','newurl')));
assert(env.deliver(company('Garanti BBVA net kâr açıkladı','profit')));
now+=4*3600000;
assert(env.deliver(company('Tüpraş temettü kararını açıkladı','dividend')));
assert(!env.policy(now+121*60000,90,{day:env.clock(now).day,total:6,other:2},now));
assert(!env.policy(now,85,{day:env.clock(now).day,total:3,other:3},0));
assert(env.policy(now,100,env.read('NEWS_COUNT',{}),now));
console.log('BIST şirket eşleştirmesi, PNG, yayın aralığı, günlük kota ve tekrar engeli geçti.');
const xu=vm.runInContext('XU100',env);
assert.equal(new Set(xu).size,100);
for(const k of xu)assert.equal(env.issuer(k.toLowerCase()),k);
assert.equal(new Set(feeds.map(env.domain)).size,100);
assert.equal(new Set(env.batch(now).map(env.domain)).size,50);
assert(env.batch(now).some(f=>f[0]==='KAP')&&env.batch(now).some(f=>f[0]==='SPK'));
assert.equal(env.rankNews({title:'ASELSAN yeni sözleşme imzaladı KAP açıklaması',source:'AA'}),96);
assert.equal(env.selectNews({title:'TÜİK sanayi üretimi verilerini açıkladı'}),84);
assert(!env.verified({title:'ASELSAN yeni sözleşme imzaladı',source:'KAP',url:'https://news.google.com/rss/articles/test'},[]));
assert(!env.siteMatch('https://spk.gov.tr.example.com/x','spk.gov.tr'));
assert(env.policy(now,90,{day:env.clock(now).day,total:5,other:3},0));
assert(!env.policy(now,90,{day:env.clock(now).day,total:6,other:3},0));
assert.equal(env.read('BACKUP',{}).ok,50);
console.log('100 yayıncı, 50 farklı alan adı, 100 endeks kodu ve kota doğrulandı.');
const rss=env.rssItems('<rss><channel><item><title><![CDATA[ASELSAN sözleşme imzaladı]]></title><link>https://news.google.com/rss/articles/x?a=1&amp;b=2</link><source url="https://kap.org.tr">KAP</source><pubDate>Thu, 17 Dec 2026 08:01:00 GMT</pubDate></item></channel></rss>')[0];
assert.equal(rss.site,'https://kap.org.tr');assert.equal(rss.title,'ASELSAN sözleşme imzaladı');assert(rss.link.endsWith('a=1&b=2'));
assert.equal(env.rssItems('<feed><entry><link href="https://a.de/x"/><updated>2026-12-17</updated></entry></feed>')[0].link,'https://a.de/x');
assert.equal(env.rssItems('<!ENTITY x><rss></rss>').length,0);
env.save('SCAN_TIMES',Array(112).fill(now));assert(!env.reserveScan(now));assert(env.reserveScan(now+86400000));
const morningNow=time('10:00'),must=['WTI vadeli','XAUUSD','XAGUSD','EURTRY'];
const testMorning={...priceSet,...Object.fromEntries(must.map((k,i)=>[k,{...priceSet.ETHUSD,v:[70.22,3421.25,36.345,52.1256][i],t:morningNow,day:i===1||i===2?null:.01}]))};
const morningCard=env.makeEdition(morningNow,'600',testMorning);
assert(env.publicReady(morningCard));
assert.deepEqual(Array.from(morningCard.body.split('\n').slice(0,4),l=>l.split('  ')[0]),must);
assert.equal(morningCard.body.split('\n\n')[0].split('\n').length,10);
assert(env.message(morningCard).includes('Gold API'));
assert(!env.makeEdition(morningNow,'600',priceSet).body.includes('XAUUSD'));
const amPng=Buffer.from(renderLive(morningCard,testMorning).getBytes());assert(amPng.length>40000);
const fakeSpot=(symbol,t)=>({getResponseCode:()=>200,getContentText:()=>JSON.stringify({price:125,symbol,updatedAt:new Date(t).toISOString()})});
env.fetchGroup=()=>[null,fakeSpot('XAU',morningNow),fakeSpot('XAG',morningNow-11*60000),null];
const mResult=env.bulletinQuotes(morningNow,{});assert(mResult.XAUUSD&&!mResult.XAGUSD);
console.log('Sabah bülteni, dört sabit ürün, spot kontrolü ve 10 fiyat kutusu geçti.');
const pm=time('20:30'),core=['BIST 100','Nasdaq','DAX 40','WTI vadeli','BTCUSD'];
const eveningSet={...testMorning,...Object.fromEntries(core.map(k=>[k,{...priceSet.ETHUSD,t:pm,pts:[[pm-900000,98],[pm-600000,101],[pm-300000,100],[pm,102]],v:102}]))};
const eveningCard=env.eveningDigest(pm,[e,e,{...e,name:'GDP',actual:0},{...e,time:new Date(pm+60000).toISOString()}],eveningSet);
assert(env.publicReady(eveningCard)&&eveningCard.title.includes('Akşam'));
assert.equal(eveningCard.digest.results.length,2);assert.equal(eveningCard.rows.length,5);
assert.equal(eveningCard.digest.results[1].actual,0);
assert(env.message(eveningCard).includes('Sırada'));
const eveningPng=Buffer.from(renderLive(eveningCard,eveningSet).getBytes());
assert(eveningPng.length>40000&&!eveningPng.equals(amPng));
let checks=[];
const realDeliver=env.deliver;env.deliver=a=>checks.push(a);
env.bulletinQuotes=()=>({...eveningSet,EURTRY:undefined});
env.eveningQuotes=(_,q)=>q;
env.edition(time('17:00'),[],priceSet);env.edition(pm,[],priceSet);assert.equal(checks.length,0);
env.bulletinQuotes=()=>eveningSet;
env.edition(pm+300000,[],priceSet);assert.equal(checks.length,1);
assert.equal(checks[0].keys[0],'s2026-12-15_1230');
cache[checks[0].keys[0]]='sent';env.edition(pm+600000,[],priceSet);assert.equal(checks.length,1);
console.log('20.30 bülteni, beş piyasa, veri sonuçları ve tekrar koruması geçti.');
const tanker={title:"UKMTO: Hürmüz Boğazı'nda bir tanker kaynağı belirsiz mühimmatla vuruldu",source:'TRT Dünya',date:now,url:'https://www.trthaber.com/haber/dunya/test.html',text:''};
assert.equal(env.selectNews(tanker),100);
assert(!env.policy(time('02:45'),100,{total:6},time('02:44')));
const alertOil=env.article(tanker,3,true,[tanker],now);
assert(alertOil&&env.publicReady(alertOil));
assert.deepEqual(Array.from(alertOil.rows,r=>r[0]+r[1]),['Brent1','WTI1']);
assert.equal(env.artTheme(alertOil),4);
assert(renderLive(alertOil,{}).getBytes().length>40000);
const altOil={...tanker,source:'Dünya Gazetesi',url:'https://www.dunya.com/news',title:"Hürmüz'de petrol tankeri saldırıya uğradı"};
assert(!env.verified(altOil,[altOil]));
assert(env.verified(altOil,[tanker,altOil]));
assert(!env.verified(altOil,[altOil,{...tanker,title:"Aden Körfezi'nde petrol tankeri saldırıya uğradı"}]));
assert(!env.verified({...tanker,url:'https://example.com/haber/dunya/x'},[]));
for(const title of ["Hürmüz'de tanker vuruldu iddiası","Hürmüz'de tanker vurulmadı","Hürmüz Boğazı'nda tatbikat","Hürmüz'de tankere saldırı tehdidi","Hürmüz'de tanker saldırısı yalanlandı"])assert.equal(env.selectNews({...tanker,title}),0,title);
assert.equal(env.localRows(env.fold("Hürmüz Boğazı yeniden açıldı"))[0][1],-1);
assert.equal(env.selectNews({...tanker,title:"Basra ve Aden Körfezi'nde iki tankere saldırı: Bir gemi battı"}),100);
assert.equal(env.selectNews({...tanker,title:"Petrol boru hattında akış durdu"}),100);
const calSet=['TR','DE','EU','GB','US'].map((countryCode,i)=>({...e,time:new Date(time(['09:00','11:30','12:00','15:00','16:30'][i])).toISOString(),countryCode,id:'c'+i,importance:[2,'medium',3,'high','high'][i],name:['Industrial Production','Ifo Business Climate','Interest Rate Decision','BoE Interest Rate Decision','Core CPI y/y'][i]}));
const plan29=env.agenda(morningNow,[...calSet,...calSet,{...e,countryCode:'JP'},{...e,importance:1},{...e,time:new Date(time('23:59')+60000).toISOString()}]);
assert.equal(plan29.length,5);assert.equal(plan29[0].time,'09:00');assert.equal(plan29[4].level,3);
const full=env.withAgenda({...morningCard},morningNow,calSet);
assert(env.publicReady(full)&&env.message(full).length<=1024);
const calPng=Buffer.from(renderLive(full,testMorning).getBytes());assert(calPng.readUInt32BE(20)>1080);
const busy=env.withAgenda({...morningCard},morningNow,Array.from({length:24},(_,i)=>({...e,time:new Date(time('00:00')+3600000*i).toISOString()})));
assert.equal(busy.agenda.length,24);assert(env.publicReady(busy));
assert.equal(env.withAgenda({...morningCard},morningNow,[]).body,morningCard.body);
assert(!eveningCard.agenda);
console.log('Beş bölge, TSİ gün sınırı, yıldızlar, yoğun takvim, UKMTO, yalanlama ve arz yönleri geçti.');
for(const label of ['Wage Costs y/y','MPC Meeting Minutes','ECB Marginal Lending Facility Rate Decision','Philadelphia Fed Employment','ECB Monetary Policy Press Conference','Pending Home Sales m/m','ECB President Lagarde Speech']){
 assert(!/Costs|Minutes|Decision|Employment|Conference|Sales|Speech/.test(env.trName(label)),label)
}
console.log('Türkçe takvim adları geçti.');
const released=pack([e]);
assert.equal(released.title,'Ekonomik veri açıklandı\nABD • 14:30 TSİ');
for(const a of [busy,full]){
  assert(message(a).includes('Veri için hazır mısınız?'));
  assert(!message(a).includes('Ekonomik veri açıklandı'));
  assert(!message(a).includes('Ekonomik takvim'));
}
assert(!message(released).includes('Veri için hazır mısınız?'));
assert(env.publicReady(released));
const resultPng=Buffer.from(renderLive(released,{}).getBytes());assert(resultPng.length>40000);
console.log('Yaklaşan veri ve açıklanan sonuç başlıkları geçti.');
now=pm;
env.tg=(m,v)=>m==='getChat'?{id:v.chat_id==='@test'?-1:-2,username:v.chat_id.slice(1),type:'supergroup'}:m==='getMe'?{id:14}:{status:'administrator'};
env.ScriptApp={getProjectTriggers:()=>[]};
env.configurePair_('@other',true);
assert.deepEqual([...env.destinations()],['-1','-2']);
cache.PN_TOKEN='1:fake';
env.sendBatch=realBatch;
let batches=0,denied='';
env.UrlFetchApp={fetchAll:req=>{
  batches++;assert.equal(req.length,2);
  assert.equal(req[0].payload.photo,req[1].payload.photo);
  assert.equal(req[0].payload.caption,req[1].payload.caption);
  assert.equal(req[0].payload.reply_markup,req[1].payload.reply_markup);
  return req.map(({payload:{chat_id:id}},i)=>({getContentText:()=>JSON.stringify({ok:id!==denied,result:{chat:{id:+id},message_id:11+i,photo:[{}]}})}))
}};
for(const id of ['','-1','-2']){
  denied=id;
  const c={...eveningCard,keys:['spair'+id]};
  assert(realDeliver(c));assert(!realDeliver(c));
  assert.equal(env.read('LAST_CARD',{}).sent.length,id?1:2);
}
assert.equal(batches,3);
env.save('PN_SECOND',{name:'@changed',id:'-33'});
assert.deepEqual([...env.destinations()],['-1']);
console.log('İki grup, aynı içerik, tek toplu gönderim, kısmi hata ve kimlik kilidi geçti.');
const mockRules=[
 ['offer','law',2,5,1,'TBMM','teklif+sunuldu','','BIST 100'],
 ['accepted','law',2,6,3,'TBMM','kabul+edildi','','BIST 100'],
 ['low','low',1,0,0,'TBMM','balina','',''],
 ['network','sol',2,5,3,'Solana','kesinti','','SOLUSD']
];
env.save('SCAN_RULES_0',mockRules);cache.SCAN_SKIP='sponsorlu|reklam';
vm.runInContext('compiledScan=undefined',env);
const first33={title:'Enerji piyasası kanun teklifi sunuldu',text:'TBMM gündeminde',date:now-95*60000,url:'https://www.dunya.com/a?utm_source=test',source:'Dünya'};
const next33={...first33,title:'Enerji piyasası kanun teklifi kabul edildi',date:now};
assert.equal(env.scanRule(first33).code,'offer');
assert.equal(env.important({...first33,text:'TBMM balina'}),0);
assert.equal(env.important({...first33,text:'TBMM sponsorlu'}),0);
assert.equal(env.linkKey('https://a.com/n?id=4&utm_source=q#x'),'https://a.com/n?id=4');
assert.equal(env.maxNewsAge(first33),10800000);
env.rememberStory(first33,now);
assert.equal(env.storyStatus(next33,env.read('STORIES',[])),'update');
assert.equal(env.storyStatus({...first33,url:'https://www.dunya.com/a'},env.read('STORIES',[])),'repeat');
const sol33={title:'Solana ağında kesinti yaşandı',date:now-60*60000,url:'https://coin-turk.com/sol',source:'CoinTürk',text:''};
const other33={...sol33,url:'https://koinbulteni.com/sol',source:'Koin Bülteni'};
assert(!env.verified({...sol33,by:'Reuters'},[{...other33,by:'Reuters'}]));
assert(!env.verified(sol33,[sol33]));
const approved33=env.article(sol33,2,true,[sol33,other33],now);
assert(approved33&&env.publicReady(approved33)&&approved33.rows[0][0]==='SOLUSD');
env.save('POOL',[]);
const pool33=env.scanPool(now,[sol33,other33,{...sol33,url:sol33.url+'?utm_medium=test'},{...first33,date:now-181*60000}],true);
assert.equal(pool33.rows.length,2);assert.equal(pool33.ready.length,2);
assert.equal(env.maxNewsAge(tanker),45*60000);
assert.equal(env.rssItems('<feed><entry><id>u</id><content>haber</content><a10:updated>2026-12-17</a10:updated></entry></feed>')[0].content,'haber');
console.log('Özet, aşama, güven, tekil haber, teyit, yaş sınırı ve ajans kontrolleri geçti.');
const rate33={title:'Rusya Merkez Bankası politika faizini sabit tuttu',url:'https://www.cnbce.com/x',source:'CNBC-e RSS',date:now};
const hold33={...rate33,title:'Rusya Merkez Bankası faiz artırımını pas geçti',url:'https://www.ekonomim.com/a',source:'Ekonomim RSS'};
assert(env.verified(rate33,[hold33]));
assert(!env.verified(rate33,[{...hold33,title:'Japonya Merkez Bankası politika faizini sabit tuttu'}]));
assert.equal(env.important({title:'UBS BoE faiz artırımı bekliyor'}),0);
assert(env.publicReady(env.article(rate33,2,true,[rate33,hold33],now)));
assert.equal(env.scanPool(now,[{...rate33,confirmation:true}]).ready.filter(x=>x.url===rate33.url).length,0);
console.log('Faiz kararı, farklı ülkeler, beklenti ve teyit ayrımı geçti.');
env.save('PN_SECOND',{name:'@other',id:'-2'});
const groupMock=env.tg;
let canPost=false,channelId=-3;
env.tg=(m,v)=>m==='getChat'&&v.chat_id==='@samplechannel'?{username:'SampleChannel',type:'channel',id:channelId}:m==='getChatMember'&&v.chat_id==='-3'?{status:'administrator',can_post_messages:canPost}:groupMock(m,v);
assert.throws(()=>env.configureChannel_('@other'));
env.configureChannel_('@samplechannel');
assert.deepEqual([...env.destinations()],['-1','-2']);
canPost=true;
assert.deepEqual([...env.destinations()],['-1','-2','-3']);
channelId=-4;
assert.deepEqual([...env.destinations()],['-1','-2']);
assert.throws(()=>env.configureChannel_('@samplechannel'));
channelId=-3;
let calls3=0;
env.UrlFetchApp.fetchAll=req=>{
  calls3++;
  assert.deepEqual(Array.from(req,r=>r.payload.chat_id),['-1','-2','-3']);
  for(const r of req)for(const k of ['photo','caption','reply_markup'])assert.equal(r.payload[k],req[0].payload[k]);
  return req.map(({payload:{chat_id:id}},i)=>({getContentText:()=>JSON.stringify({ok:denied!==id,result:{chat:{id:+id},message_id:100+i,photo:[{}]}})}))
};
for(const id of ['','-1','-2','-3']){
  denied=id;
  const testCard={...eveningCard,keys:['sall'+id]};
  assert(realDeliver(testCard));assert(!realDeliver(testCard));
  assert.equal(env.read('LAST_CARD',{}).sent.length,id?2:3)
}
assert.equal(calls3,4);
console.log('İki grup ve kanal, izin, kimlik kilidi, kısmi hata ve tekrar koruması geçti.');

env.deliver=realDeliver;
for(const k of Object.keys(cache))if(/^VOTE_|^svote|^POLL/.test(k))delete cache[k];
now=time('11:00');
const pollSeen={};
const later=time('14:01');
const dailyVote=env.votePlan(later,[],pollSeen);
assert.equal(dailyVote.voteSlot,0);
assert(env.publicReady(dailyVote));
assert(!env.votePlan(time('22:01'),[],{}));
for(const data of [{...e,importance:'medium'},{...e,actual:null},{...e,name:'New Home Sales'}]){
  env.queueVote([data],time('14:30'));assert(!Object.keys(cache).some(k=>/^VOTE_\d/.test(k)))
}
assert.match(env.pollSubject({...e,countryCode:'TR',name:'Interest Rate Decision'}),/BIST 100/);
assert.match(env.pollSubject({...e,name:'Crude Oil Inventories'}),/WTI/);
env.UrlFetchApp.fetchAll=req=>req.map(r=>{
  assert(r.url.endsWith('/sendPoll'));
  const q=JSON.parse(r.payload);assert(q.is_anonymous&&q.options.length>=2);
  return {getContentText:()=>JSON.stringify({ok:true,result:{chat:{id:+q.chat_id},message_id:987,poll:{}}})}
});
now=later;delete cache.LAST_SENT;
assert(realDeliver(dailyVote));assert(!realDeliver(dailyVote));
for(let i=0;i<3;i++){
  now=time('14:30')+i*30*60000;
  const datum={...e,time:new Date(now).toISOString()};
  env.queueVote([datum],now);env.queueVote([datum],now);
  assert(!env.votePlan(now,[],cache));
  now+=4*60000;
  const vote=env.votePlan(now,[],cache);
  if(i===2){assert(!vote);break}
  assert.match(vote.title,/XAUUSD/);assert(realDeliver(vote));assert(!realDeliver(vote))
}
assert(cache.POLL&&cache.POLL_1&&cache.POLL_2);
env.tg=()=>({options:[]});env.pollReview(time('21:30'));
assert(!cache.POLL&&!cache.POLL_1&&!cache.POLL_2);
console.log('Günlük anket, iki veri anketi, tekrar, sonuç, üç hedef ve kapanış geçti.');
