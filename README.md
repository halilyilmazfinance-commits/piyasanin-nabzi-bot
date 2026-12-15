# Piyasanın Nabzı • 0.2
Türkçe finans haberleri için bağımsız Telegram prototipi. İlk kurulum yalnızca önizleme yapar. Örneklerdeki rakamlar temsilîdir.

## Ortam
Python 3.12, DejaVu Sans ve Pillow. Proje klasöründe çalıştırılır.

```sh
python -m pip install -r requirements.txt
python -m unittest -v
python poster.py
python service.py
```

- poster.py dört konuda beşer yerleşimle 20 adet 1080 × 1350 örnek üretir. Görsel ve açıklama aynı analizden gelir. Arka planlar yapay zekâ ile üretilmiştir.
- monitor.py yedi RSS/Atom kaynağını tarar. Son 90 dakikadaki adayları kaynağa göre ayırır. Başlık ve bağlantı tekrarlarını süzer. Sıfır aday bir kaynağın tam çalıştığını kanıtlamaz.
- service.py uygun başlık çiftlerini Gemini ile ayrıştırabilir. Yalnızca kamuya açık haber başlıkları modele gider. Anahtar eksikse haber taraması sürer. 24 saat içinde en fazla 12 aday çifti işlenir.
- Otomatik eşleştirme ABD yıllık manşet TÜFE, Fed faiz üst sınırı ve ABD ham petrol stoklarıyla sınırlıdır. Bitcoin fon akışı yalnızca yapılandırılmış girdi ve örneklerde desteklenir. Birincil kaynaktaki rakamın ikinci başlıkta da bulunması ve ikinci başlıkta beklenti ile önceki değerin yer alması gerekir. Beklentiye eşit sonuç yönlendirme üretmez.
- Deneysel rakam kontrolü dönem, birim ve revizyonu bağımsız olarak doğrulamaz. Pek çok başlık eksik olduğu için yayın çıkmayabilir. Gerçek veriyle inceleme ve özel test grubu denemesi tamamlanmadan canlı kullanım önerilmez.
- poll işlevi İstanbul saatine göre hafta içi 12.30–12.45 arasında günde tek anonim anket deneyebilir. Bağımsız etkinleştirilir.

## Yapılandırma
Gerçek değerleri yalnızca çalıştırma ortamının özel ayarlarında saklayın. GitHub deposuna, örneklere, ekran görüntülerine ve günlüklere eklemeyin.

| Değişken | Amaç |
| --- | --- |
| PN_GEMINI_KEY | Ayrı Google Cloud projesindeki Gemini anahtarı |
| PN_MODEL | İlgili projede ücretsiz erişim doğrulanmış model kimliği |
| PN_TOKEN | Bu bota özel Telegram anahtarı |
| PN_CHAT_ID | Hedef grubun @kullanıcı_adı veya sayısal kimliği |
| PN_LOOP | YES ile on dakikalık aralıklarla tekrar |
| PN_LIVE | YES ile canlı gönderime izin |
| PN_AUTO | YES ile doğrulanan haber adayını gönderme denemesi |
| PN_POLLS | YES ile anketleri etkinleştirme |

Her gönderimde grup türü ve yapılandırılan kullanıcı adı doğrulanır. Sayısal ayarda grup adı da kontrol edilir. İlk çözümlemede sayısal kimlik yerel veritabanına sabitlenir. Yalnızca tek süreç ve kalıcı history.db kullanılmalıdır. Belirsiz Telegram yanıtları otomatik olarak tekrar gönderilmez. GitHub deposu kendi başına servis çalıştırmaz. Bu sürümde sürekli barındırma, bültenler ve canlı hizmet bağlantıları hazır değildir.
