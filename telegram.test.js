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
env.calendar=()=>[];env.pull=()=>['https://www.aa.com.tr/a','https://www.dunya.com/a'].map((url,i)=>({title:'Petrol piyasasında üretim değişikliğinin etkisi '+now,source:i?'Dünya':'AA',url,date:now,text:''}));
env.Yayin();env.Yayin();assert.equal(out.length,1);
now=time('10:02');env.calendar=()=>[{...e,time:new Date(now).toISOString()}];env.Yayin();env.Yayin();assert.equal(out.length,2);
env.pull=()=>[];now=time('23:31');env.Yayin();assert.equal(out.length,3);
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
now=time('14:00');env.edition(now,[],{});env.edition(now,[],{});assert.equal(out.filter(x=>x.question).length,1);
const q={BTCUSD:{pts:[[now,100],[now+15*60000,103],[now+60*60000,104]],t:now+60*60000,v:104,day:4}};
env.save('WATCH',[[now,'BTCUSD',1,100,0,'Bitcoin']]);
env.follow(now+15*60000,q);env.follow(now+60*60000,q);env.follow(now+61*60000,q);
assert.equal(env.read('STATS',[]).length,1);assert.equal(env.read('STATS',[])[0][1],1);
assert.equal(out.filter(x=>x.text&&x.text.includes('dakika sonra')).length,2);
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
 'Türkiye ihracat rakamlarını açıkladı','Ticarette gümrük tarifesi yürürlüğe girdi','Nasdaq borsası düşüşle kapandı','Borsa İstanbul’da devre kesici çalıştı'
];
const editors=vm.runInContext('desks',env);
assert.equal(editors.length,10);
function fixtures(title){
  return [{...story,date:now,title},{...story,date:now,title,url:'https://www.dunya.com/b',source:'Dünya Gazetesi'}]
}
for(const [i,t] of sampleTitles.entries()){
  const xs=fixtures(t),a=env.article(xs[0],env.important(xs[0]),true,xs,now);
  assert.equal(a?.section,editors[i][0],t);assert(env.good(a));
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
