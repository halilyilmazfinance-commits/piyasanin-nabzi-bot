# Piyasanın Nabzı • Telegram 2.1

Canlı yayıncı Apps Script Code.gs dosyasındaki telegram.gs kopyasıdır. GitHub Actions test çalıştırır. Python örnekleri ayrı prototiptir. Depodaki değişiklikler Drive’a otomatik geçmez.

## Kurulum ve denetim

Özel Apps Script projesinde PN_TOKEN, PN_CHAT_ID (@grup), isteğe bağlı PN_ADMIN_ID (botla konuşma başlatan yöneticinin sayısal özel sohbet kimliği), PN_GEMINI_KEY ve PN_MODEL kullanılır. Sabitlenen PINNED hedefi korunur. Kurulum yalnız ilk bağlantıda gerekir. Durdur yayını kapatır. Denetim veri erişimini ölçer ve gönderim yapmaz. node telegram.test.js ağsız testleri çalıştırır.

## Takvim ve haberler

Yayin dakika tetikleyicisidir. Beş bölge için tek takvim sağlayıcısı Biquote kullanılır. Haber taraması yük durumuna göre yaklaşık 3–15 dakikada bir yapılır. X kaynak listesinden 42 akışa sekiz ek akış ve Biquote haberleri eklenmiştir. Dokuz öncelikli akış ve sıradaki on iki adres çağrılır. HEALTH son tarama zamanını, öğe sayısını ve hata sayısını saklar. Eksik veya erişilemeyen kaynaklar sağlıklı sayılmamalıdır. Farklı alan adlarındaki benzer başlıklar, sayılar ve yön ifadeleri karşılaştırılır. Bu yöntem ajans kopyalarını tamamen ayıramaz. Birincil kurumlar tek başına kabul edilir. Gemini günde en çok 24 çağrı alır. Yerel Türkçe kurallar altı konuya ayrılır. Güvenli çeviri yoksa yabancı içerik atlanır.

Normal haberler TSİ 09.00–23.30 arasında 09.00 başlangıçlı her iki saatlik dilimde en fazla bir defa gönderilir. İki ve üç yıldızlı gelişmeler günün her saatinde onaylandığında gönderilir. Ayrı programlı yayınlar TSİ 08.30, 10.00, 12.30, 14.00, 16.00, 17.00, 20.00 ve 23.00 için 25 dakika telafi aralığı vardır. Veri yetersizse yayın atlanır. Pazar 20.00 ve 23.00 haftalık görünüm ve ölçümlere ayrılır. Anket oyları sonraki seçenek sırasını etkiler. Fiyatlar gecikmeli olabilir. Vadeli kontratlar spot yerine etiketlenmez. QuickChart yalnızca açık piyasa grafik verisini alır. Grafik alınamazsa metin veya konu görseli kullanılır.

## İşletim

Teslim belirsizse CHECK_DELIVERY ve tekrar kilidi korunur. Telegram geçmişi kontrol edilmeden tekrar gönderilmez. Saglik doğrulanmış Telegram grup sahibinin özel sohbetini bağlar ve 15 dakikalık Nobet denetimini kurar. Nobet eksik Yayin görevini yeniden kurar. Tüm Apps Script hesabı durursa aynı platformdaki denetim de durur. Kaynaklar tüm akışları ve fiyat grafiğini sınar. Hata varsa grup sahibine özel bildirim yollar. Gruba deneme mesajı göndermez. Kota ve ağ kısıtları kesintiye yol açabilir. Geri alma için önceki telegram.gs sürümünü aynı projeye kopyalayın.
