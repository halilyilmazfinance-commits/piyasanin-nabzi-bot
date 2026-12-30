# Piyasanın Nabzı • Telegram 3.3

Canlı yayıncı Apps Script Code.gs dosyasında telegram.gs, banners.gs ve artwork.gs dosyalarının birleşimidir. Üç dosya aynı projede ayrı olarak da kullanılabilir. GitHub Actions test çalıştırır. Python örnekleri ayrı prototiptir. Depodaki değişiklikler Drive’a otomatik geçmez.

## Kurulum ve denetim

Özel Apps Script projesinde PN_TOKEN, PN_CHAT_ID (@grup), isteğe bağlı PN_ADMIN_ID (botla konuşma başlatan yöneticinin sayısal özel sohbet kimliği), PN_GEMINI_KEY ve PN_MODEL kullanılır. Sabitlenen PINNED hedefi korunur. Kurulum yalnız ilk bağlantıda gerekir. Durdur yayını kapatır. Denetim veri erişimini ölçer ve gönderim yapmaz. node telegram.test.js ağsız testleri çalıştırır.

## Takvim ve haberler

Yayin dakika tetikleyicisidir. Beş bölge için tek takvim sağlayıcısı Biquote kullanılır. Olağan tarama aralığı açık saatlerde 10, diğer saatlerde 18 dakikadır. Uzayan taramalarda 20 dakikaya kadar çıkar. Kayan 24 saatte en fazla 112 otomatik tur çalışır. Her turda 100 yayıncı alan adından 50 farklı alan seçilir. Başarısız olanlar için kalan havuzdan üç ek deneme grubu alınabilir. Biquote bu sayıya dahil değildir. TaramaKontrol gruba yazmadan bir turu kaydeder. BACKUP.ok tarihli ve bağlantılı içerik okunabilen alan sayısıdır. Bu ölçü yeni haber adedini göstermez.

Doğrudan RSS ve yayıncı alanına göre filtrelenmiş Google Haberler RSS kullanılır. KAP ve SPK başlıkları arama dizini üzerinden izlenir. Dizin kaydı tek başına resmî teyit sayılmaz. BIST 100 kodları KAP Endeksler tablosundan alınmıştır (https://kap.org.tr/tr/api/company/indices/pdf/endeksler). Endeks değişimlerinde XU100 ve BIST_NAMES güncellenmelidir. HEALTH son tarama zamanını, öğe sayısını ve hata sayısını saklar. Eksik veya erişilemeyen kaynaklar sağlıklı sayılmamalıdır. Farklı alan adlarındaki benzer başlıklar, sayılar ve yön ifadeleri karşılaştırılır. Bu yöntem ajans kopyalarını tamamen ayıramaz. Birincil kurumlar tek başına kabul edilir. Gemini günde en çok 24 çağrı alır. Yerel Türkçe kurallar on konuya ayrılır. Güvenli çeviri yoksa yabancı içerik atlanır.

TSİ 10.00 ve 20.30 bültenleri için 25 dakika telafi süresi vardır. Yeterli veri yoksa yayın atlanır. THYAO, ASELS, TUPRS ve AKBNK arasından son ölçümü en fazla 10 dakika önce olan iki hisseye öncelik verilir. Otomatik radar kapalıdır. Günlük anket 11.00–13.59 TSİ arasında değişen bir saatten itibaren ilk uygun zamanda en geç 19.00’da açılır. Çok önemli üç yıldızlı sonuçların gönderiminden 3–30 dakika sonra en fazla iki ek yön anketi açılır. Aynı dakikadaki sonuçlar birleştirilir. Anketler arasında en az 15 dakika bırakılır. Günlük anket altı saat, veri anketleri bir saat sonunda ilk kontrolde kapatılır. AnketKontrol mesaj göndermeden durum gösterir. Takip sonuçları yalnızca istatistiklere gider.

TSİ 09.00–22.00 arasında günde yeterli haber varsa 4–6 seçilmiş haber hedeflenir. Bunlardan en fazla üçü BIST şirket haberleri dışında olabilir. Uygun haber yoksa kontenjan boş kalır. Olağan haberler önceki haberden en az 95 dakika sonra, diğer gönderilerden en az 20 dakika sonra ve bir sonraki bültenden en az 20 dakika önce yayımlanır. Aynı şirkette aynı olay türü gün içinde tekrarlanmaz. İki ve üç yıldızlı takvim açıklamaları ve doğrulanmış istisnai olaylar sayı ve sıklık sınırlarından muaftır. Tüm grup gönderileri için 09.00 ve 22.00 dakikaları dahildir. 22.01–08.59 arasında kritik haberler ve veri sonuçları dahil gruba yayın yapılmaz. Arka planda tarama ve özel yönetici uyarıları sürer. AkisKontrol gönderim yapmadan ayarları ve sayaçları gösterir.

Fiyatlar gecikmeli olabilir. Vadeli kontratlar spot yerine etiketlenmez. Kartlar yerel PNG çizicisiyle üretilir. PNG doğrulanamazsa gönderim engellenir.

## İşletim

Teslim belirsizse CHECK_DELIVERY ve tekrar kilidi korunur. Telegram geçmişi kontrol edilmeden tekrar gönderilmez. Saglik doğrulanmış Telegram grup sahibinin özel sohbetini bağlar ve 15 dakikalık Nobet denetimini kurar. Nobet eksik Yayin görevini yeniden kurar. Tüm Apps Script hesabı durursa aynı platformdaki denetim de durur. Kaynaklar tüm akışları ve fiyat grafiğini sınar. Hata varsa grup sahibine özel bildirim yollar. Gruba deneme mesajı göndermez. Kota ve ağ kısıtları kesintiye yol açabilir. Geri alma için önceki telegram.gs sürümünü aynı projeye kopyalayın.

## Editörler ve yedekler

Haberler için merkez bankaları, ekonomik veriler, değerli metaller, döviz, enerji, kripto, Türkiye, jeopolitik, borsalar ve acil gelişmeler için on kural grubu vardır. Gemini çağrısı başarısızsa 30 dakika beklenir. Günlük 24 çağrı sınırı TSİ gün değişiminde sıfırlanır. İlk uygun yerel taslak başarısızsa diğer eşleşen konu denenir. Son seçenek kaynak metinden konuya uygun tam cümledir. Üç kontrol kaynağın güncelliğini ve çelişkileri, ürün ve yönü, Türkçe metin ve sayı tutarlılığını sınar. Bunlar otomatik kurallardır. Uygun taslak bulunmazsa haber atlanır.

Tarama hatalarında aynı turda en fazla dört alternatif akış denenir. Kaynak hataları, eski kontroller ve iyileşme durumu Nobet üzerinden en fazla altı saatte bir doğrulanmış grup sahibine özel bildirilir. BACKUP son taramadaki yedek seçimlerini, LAST_EDITOR son başarılı haberin editörünü tutar. EditorDenetimi dışarıya mesaj göndermeden örnek verilerle yerel kuralları kontrol eder.


## Yayın denetimi

Her grup gönderisi tek bir fotoğraf, açıklama, doğrudan kaynak adresi ve kaynak düğmesi gerektirir. Haberlerde makale adresi, ekonomik verilerde takvim, fiyat hareketlerinde ilgili ürün sayfası kullanılır. Yön ve gerekçe bulunmazsa taslak yayımlanmaz. Çift yönlü senaryolar ↔ ile gösterilir. LAST_CARD son başarılı fotoğrafın Telegram mesaj numarasını ve kaynağını saklar. GorselKontrol geçmiş TCMB örneğini Telegram’a göndermeden üretir.

2.5 sürümünde sabah ve akşam bültenleri, radar, takvim ve haberlerin ayrı düzenleri vardır. Günlük değişim önceki kapanışa göredir. Mini grafik yalnız fiyat serisi varsa çizilir. Arşivdeki saat ve fiyat bilgileri korunur. 

## 2.8.1 • Sabah ve akşam bültenleri

TSİ 10.00 sabah bülteninin ilk dört kutusu WTI vadeli (CL=F), XAUUSD ve XAGUSD spot ons fiyatları ile EURTRY için ayrılır. Yahoo Finance ve Gold API kullanılır. Spot metaller için kapanış farkı hesaplanmaz, kotasyon saati gösterilir. WTI vadeli için 25, diğer üç ürün için 10 dakikadan eski fiyatlar atlanır. Bir veri eksikse bülten saatinden beş dakika sonraki ilk fiyat turunda yeniden denenir. Erişilen diğer altı ürün için de yer vardır. SabahKontrol ve AksamKontrol gruba göndermeden canlı veri yaşını, açıklamayı ve PNG üretimini sınar.

## 2.9 • Sabah takvimi ve enerji arzı

10.00 bülteninde Biquote üzerinden TSİ gününe ait saati kesinleşmiş 2 ve 3 yıldızlı Türkiye, ABD, Euro Bölgesi, Almanya ve İngiltere verileri ve etkinlikleri gösterilir. Aynı saat, bölge ve veri adı tek satırda birleşir. Açıklama sınırı aşılırsa görselde liste ve metinde özet kullanılır. İlk 100 satırdan sonrası için takvim bağlantısına başvurulur. Veri açıklanınca anlık gönderim kuralı ayrıca işler. Akşam fiyat düzeni korunur.

Her turda 50 farklı yayıncıya ek olarak AA, TRT Haber ve NTV dünya akışları kontrol edilir. Aynı yayıncının farklı akışları bağımsız teyit sayılmaz. Hürmüz, Aden, Basra, Umman, Kızıldeniz ve Babülmendep çevresinde tanker saldırıları ile petrol akışının kesilmesi veya yeniden başlaması özel olarak değerlendirilir. Açıkça UKMTO atfıyla başlayan ve doğrudan TRT Haber veya AA dünya sayfasından gelen tanker olayları tek kaynakla kabul edilebilir. Diğer olaylarda ayrı yayıncı karşılaştırması gerekir. Aynı bölgedeki aynı tür tanker olayı 90 dakika bastırılır. Fiyat etkileri olası senaryolardır.


## 20.30 TSİ – Akşam bülteni

Tek görselde BIST 100, Nasdaq Composite, DAX 40, WTI vadeli ve Bitcoin için güncel ölçüm, önceki kapanışa göre değişim, gün içindeki 5 dakikalık kapanışların aralığı ve koşullu etkiler gösterilir. BIST ve DAX için aynı günün en fazla 4 saatlik, diğer üçü için en fazla 25 dakikalık ölçümleri kabul edilir. Eksikler varsa beş dakika sonra yeniden denenir. En az bir ana piyasa gerekir. Kapalı piyasalarda eski günün fiyatı kullanılmaz.

Diğer izlenen ürünler, Türkiye, ABD, Euro Bölgesi, Almanya ve İngiltere için iki ve üç yıldızlı gerçekleşmeler, beklentiler ve botun gün içinde gönderdiği en önemli dört haber eklenir. DAY_NOTES kaydı yalnızca başarılı haber gönderimlerinden oluşur. AksamKontrol gönderim yapmadan rapor üretir.

## İki gruba yayın

Özel projede configurePair_(ikinciGrupAdi, true) iki grubun kimliklerini ve botun yönetici durumunu doğrular, ikinci adı ve kimliği PN_SECOND özelliğine kaydeder. GrupKontrol gönderim yapmadan iki yetkiyi denetler. Ana grup ve özel yönetici bildirimleri değişmez. PN_SECOND kaldırılırsa yalnız ana grup kullanılır.

Aynı görsel, açıklama ve düğmeler tek fetchAll çağrısıyla paralel iletilir. Telegram teslim zamanları farklı olabilir. LAST_CARD.sent başarıyla yanıt veren grupların mesaj numaralarını saklar. Kısmi veya belirsiz teslimde tekrar gönderim yapılmaz. Haber sayacı içerik başına bir kez işler.

## 3.3 • Güncel haber taraması

50 farklı yayıncı hedefi ve yedek turları korunur. Ek Türkçe ekonomi, dünya, enerji ve kripto akışları aynı yayıncının ikinci teyidi sayılmaz. BACKUP.ok okunabilen ana kaynakları, recent45 ve recent180 ilgili sürede içerik veren yayıncı gruplarını sayar. TaramaKontrol gruba mesaj göndermeden aday ve teyit sayılarını raporlar.

Canlı ayarlar özel proje özelliklerinde tutulur. SCAN_RULES_0 ile SCAN_RULES_3 birer JSON dizisidir. Her kayıt sırasıyla kod, olay grubu, yıldız, kapsam, aşama, kurum, olay ifadeleri, hariç tutulan ifadeler ve ürünleri taşır. SCAN_SKIP ortak dışlamaları içerir. Kurulum başka hesaba taşınırsa bu beş özel ayar ayrıca taşınmalıdır. Ayarlar yoksa temel sınıflandırıcı çalışır.

Önemli kural eşleşmeleri en fazla üç saat değerlendirilir. Hisse haberleri ve BIST 100 ile Nasdaq açılış ve kapanışları 90 dakika değerlendirilir. Acil petrol olaylarında sınır 45 dakikadır. Yayın öncesi kaynak teyidi, karşıt bilgi denetimi, yayın aralığı ve günlük kotalar geçerlidir. Yeni rakam ve ileri karar aşaması güncelleme adayıdır. Başlık, haber adresi, özgün ajans ve kayıt kimliği yinelenen içeriklerin ayıklanmasına yardımcı olur.

Doğrulama için tur başına en fazla üç konu araması yapılır. Yalnızca kayıtlı yayıncılardan gelen ek sonuçlar teyit amacıyla kullanılır. Merkez bankası ve karar yönü birlikte karşılaştırılır. Tahminler ve karşıt kararlar teyit yerine geçmez.

## Üçüncü hedef olarak kanal

Özel projede configureChannel_ işlevine kanalın @kullanıcıadı verilir. PN_CHANNEL kanal adı ve sabit sayısal kimliğini saklar. KanalKontrol gönderim yapmadan yönetici yetkisini, paylaşım iznini ve hedef sayısını kontrol eder. Kimlik veya izin uyuşmazlığında kanal atlanır, grup yayınları sürer. PN_CHANNEL kaldırılırsa iki gruba dönülür.

YayinDurumu gönderim yapmadan son taramayı, son teslimi ve yayın saatlerindeki son taramanın eleme nedenlerini gösterir. Borsa açılış ve kapanışında iki bağımsız yayında endeks, seans aşaması ve yön eşleşmelidir. Sayısal değişim içeren başlık için rakamların da eşleşmesi gerekir.
