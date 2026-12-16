const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const code=fs.readFileSync(__dirname+'/telegram.gs','utf8');
const env={Utilities:{base64EncodeWebSafe:x=>x,computeDigest:(_,x)=>require('node:crypto').createHash('sha256').update(x).digest('hex'),DigestAlgorithm:{SHA_256:1}}};
vm.createContext(env);vm.runInContext(code,env);
const {clock,eligible,effect,combine,pack,message,important}=env;
const time=t=>Date.parse('2026-12-15T'+t+'+03:00');
for(const t of ['00:00','08:59','23:31','23:59'])assert.equal(clock(time(t)).open,false);
for(const t of ['09:00','23:30'])assert.equal(clock(time(t)).open,true);
assert.deepEqual(Array.from({length:1440},(_,i)=>clock(time('00:00')+60000*i)).filter(c=>c.slot===0).map(c=>c.h),[9,11,13,15,17,19,21,23]);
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
const renderLive=env.renderBulletin;env.renderBulletin=()=>({png:true});env.sendCard=q=>{out.push(q);return {message_id:out.length}};
env.calendar=()=>[];env.pull=()=>['https://www.aa.com.tr/a','https://www.dunya.com/a'].map((url,i)=>({title:'Petrol piyasasında üretim değişikliğinin etkisi '+now,source:i?'Dünya':'AA',url,date:now,text:''}));
env.Yayin();env.Yayin();assert.equal(out.length,0);
now=time('10:02');env.calendar=()=>[{...e,time:new Date(now).toISOString()}];env.Yayin();env.Yayin();assert.equal(out.length,1);
env.pull=()=>[];now=time('23:31');env.Yayin();assert.equal(out.length,2);
console.log('Normal zaman dilimi, acil geçiş, tekrar ve gece tekrarı geçti.');
const feeds=vm.runInContext('FEEDS',env);
assert.equal(new Set(feeds.map(f=>f[1])).size,50);
assert.equal(env.batch(now).length,21);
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
const count=out.length;env.Yayin();assert.equal(out.length,count+1);
now+=240000;env.Yayin();assert.equal(out.length,count+1);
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
  env.save('HEALTH',{BLS:[t,-1,1]});p.setProperty('FEED_OK','1');return aggregate?[]:[oil]
};
env.save('HEALTH',{});
assert.equal(env.scanWithBackup(now)[0],oil);assert.equal(pulled.length,2);assert(!pulled[1][1]);
assert(pulled[1][0].every(n=>!pulled[0][0].includes(n)));
console.log('10 editör, ikinci değerlendirme, üç denetim, kota, iyileşme ve kaynak değişimi geçti.');
const reports=[];
env.alertAdmin=msg=>reports.push(msg);
const healthy=Object.fromEntries(feeds.map(([name])=>[name,[now,8,0]]));
env.save('HEALTH',{...healthy,retired:[now,-1,1]});cache.REPORT_AT=String(now-7*3600000);
env.healthReport(now);assert.equal(reports.length,0);
env.save('HEALTH',{...healthy,BLS:[now,-1,1],retired:[now,-1,1]});env.healthReport(now);
assert.equal(reports.length,1);assert(reports[0].includes('49/50'));assert(!reports[0].includes('retired'));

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
assert(!env.policy(time('09:15'),90,{},0));
assert(env.deliver(asels));
assert(!env.policy(now+119*60000,90,env.read('NEWS_COUNT',{}),now));
now+=120*60000;
assert(!env.deliver(company('ASELS yeni sözleşme imzaladı','newurl')));
assert(env.deliver(company('Garanti BBVA net kâr açıkladı','profit')));
now+=5*3600000;
assert(env.deliver(company('Tüpraş temettü kararını açıkladı','dividend')));
assert(!env.policy(now+121*60000,90,env.read('NEWS_COUNT',{}),now));
assert(!env.policy(now,85,{day:env.clock(now).day,total:1,other:1},0));
assert(env.policy(now,100,env.read('NEWS_COUNT',{}),now));
console.log('BIST şirket eşleştirmesi, PNG, yayın aralığı, günlük kota ve tekrar engeli geçti.');
