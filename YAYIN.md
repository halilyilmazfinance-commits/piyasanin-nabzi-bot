# Piyasanın Nabzı · Yayın
Canlı çalışma dosyası telegram.gs, testler telegram.test.js. Python sürümü görsel üretimi ve yerel testler için korunur. İki sürüm aynı anda zamanlanmaz. GitHub Actions yalnızca test içindir.

- Google Apps Script V8 içinde ayrı özel projede PN_TOKEN, PN_CHAT_ID (@kullanıcıadı) ve isteğe bağlı PN_GEMINI_KEY, PN_MODEL komut dosyası özelliklerinde tutulur. Kod ve günlükler anahtar içermez.
- Kurulum işlevi botu, hedefi, yöneticiliği ve takvimi denetleyip bir dakikalık Yayin tetikleyicisini kurar. Durdur tetikleyiciyi kaldırır. Aynı hedef grubun sayısal kimliği ilk doğrulamada sabitlenir.
- TSİ 09.00–23.30 dâhil. Olağan haberler için hedefler 09, 11, 13, 15, 17, 19, 21 ve 23. Her dilimde en çok bir güncel haber. Uygun haber yoksa aynı dilimde tekrar aranır.
- biquote medium ve high önem dereceleri iki ve üç yıldızdır. Her tetiklemede beş bölge taranır. Son 45 dakikanın açıklanan sayısal verileri bekletilmez. Aynı ülke ve dakikadaki veriler birlikte değerlendirilir. Programlanmış konuşma metni çıkmadan haber sayılmaz. Haber ve açıklama önemini kaynak ve konu kuralları ayrıca belirler. RSS kontrolü normalde yaklaşık üç dakika, konuşmaların ardından yaklaşık bir dakikadır.
- Sayısal etki yorumları koşulludur. Gemini içerik üretimi başarısızsa Türkçe başlık ve uygun olduğunda yerel açıklama kullanılır. Yabancı dilde metinler çeviri olmadan çıkmaz. Her haberde yön bulunmaz. Günlük Gemini çağrısı en çok 24. Botun sürekliliği hizmetlerin erişilebilirliğine ve Google kotalarına bağlıdır.
- Gönderimden önce tekrar anahtarı yazılır. Belirsiz ağ yanıtında otomatik tekrar yapılmaz. CHECK_DELIVERY, LAST_SENT, CAL_OK ve FEED_OK alanları izleme içindir. Bot uygun konularda dört tematik görselden birini kullanır. Dinamik Python görselleri bu sürümde ayrı çalışır.
- Yerel test komutu `node telegram.test.js`. Test Telegram’a bağlanmaz.
