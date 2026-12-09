# Gökyüzünü Dinle

Görme engelli bireylerin de kullanabileceği, astronomi verilerini sese dönüştüren (sonifikasyon) erişilebilir bir web uygulaması.

Uygulama ekrana bakmadan, yalnızca **klavye ve kulaklıkla** kullanılabilir. Gezegenlerin Güneş etrafındaki hareketi bir ritme, Güneş'e uzaklıkları ise ses perdesine dönüştürülür: Hızlı dönen gezegen sık, Güneş'e yakın gezegen ince ses çıkarır.

> Bu depo, TÜBİTAK 2204-A Lise Öğrencileri Araştırma Projeleri Yarışması kapsamında geliştirilen "Gökyüzünü Dinle" projesinin web uygulamasını içerir.

## Kullanım

Kulaklık takın ve sayfayı açın.

| Tuş | İşlev |
| --- | --- |
| 1–8 | Gezegeni çalar ya da durdurur (1 = Merkür, 8 = Neptün) |
| G | Güneş'in sesini çalar |
| T | Kulak testinde yeni soru |
| ← / → | Kulak testinde "sol daha hızlı" / "sağ daha hızlı" cevabı |
| Esc | Tüm sesleri durdurur |
| Tab | Düğmeler arasında gezinme |

Yönergeler tarayıcının Türkçe seslendirme özelliğiyle okunur. Ekran okuyucu kullananlar "Sesli yönlendirme" seçeneğini kapatabilir; mesajlar ekran okuyucuya ayrıca iletilir.

## Veriden sese nasıl dönüşüyor?

| Veri | Ses özelliği | Kural |
| --- | --- | --- |
| Yörünge süresi (T, Dünya yılı) | Seslerin sıklığı | Ses aralığı = T × zaman ölçeği |
| Güneş'e uzaklık (a, astronomik birim) | Ses perdesi | Frekans = 880 ÷ √a Hz |
| Kulak testindeki konum | Sağ ya da sol kulak | Stereo yön |

Ayarlar bölümünden iki ses türü seçilebilir:

- **Çalgı kayıtları** (varsayılan): Her gezegen için bir müzik öğretmeninin kaydettiği nota çalar. Kayıtlardaki perdeler yaklaşık 367 ÷ √a Hz'dir; yani yukarıdaki kuralın 2,4'te biri. Dünya'nın kaydı henüz olmadığı için bu seçenekte Dünya, aynı orana göre üretilen yapay sesle çalar.
- **Yapay ses**: Sesler, tarayıcının ses motoruyla (Web Audio API) kod içinde üretilir.

Her iki seçenekte de sesin ne zaman çalacağına veri karar verir. Güneş sesi de müzik öğretmeni tarafından kaydedilmiştir.

Uzayda ses yayılmaz; bu uygulamadaki sesler uzaydan alınmış kayıtlar değil, gök cisimlerine ait sayısal verilerin sese dönüştürülmüş hâlidir.

## Dosya yapısı

```
gokyuzunu-dinle/
├── index.html        Sayfanın yapısı
├── css/style.css     Görünüm
├── js/veri.js        Gezegen verileri (yörünge süresi, uzaklık)
├── js/app.js         Ses üretimi, klavye kontrolleri, kulak testi
├── js/calgi-sesleri.js  Çalgı notaları (sayfaya gömülü MP3 verisi)
├── sounds/notalar/   Sitede kullanılan tek nota örnekleri
├── sounds/kayitlar/  Müzik öğretmeninin 4 saniyelik kayıtları (ses düzeyi dengelenmiş)
├── sounds/           Güneş sesi ve lisans bilgisi
├── LICENSE           Kaynak kod lisansı (MIT)
└── README.md
```

Yeni bir gezegen verisi eklemek ya da bir değeri değiştirmek için yalnızca `js/veri.js` dosyasını düzenlemek yeterlidir.

## Bilgisayarda çalıştırma

Ek bir program gerekmez. `index.html` dosyasını Chrome, Edge ya da Firefox ile açın. Ses, sayfada bir düğmeye ya da tuşa ilk basıldığında başlar; tarayıcılar sesi kullanıcı etkileşimi olmadan başlatmaya izin vermez.

## GitHub Pages ile yayınlama

1. GitHub'da yeni bir depo (repository) oluşturun, örneğin `gokyuzunu-dinle`. Depo türü **Public** olmalıdır.
2. Bu klasördeki tüm dosyaları depoya yükleyin (**Add file → Upload files**). `index.html` deponun ana dizininde olmalıdır.
3. **Settings → Pages** bölümüne gidin.
4. **Source** olarak **Deploy from a branch**, dal olarak **main** ve klasör olarak **/ (root)** seçip **Save** düğmesine basın.
5. Birkaç dakika sonra site şu adreste yayında olur: `https://<kullanıcı-adı>.github.io/gokyuzunu-dinle/`

## Kaynaklar

- Williams, D. R. (2021). *Planetary fact sheet*. NASA Space Science Data Coordinated Archive. https://nssdc.gsfc.nasa.gov/planetary/factsheet/
- World Wide Web Consortium. (2023). *Web content accessibility guidelines (WCAG) 2.2*. https://www.w3.org/TR/WCAG22/

## Lisans

Kaynak kod MIT lisansıyla paylaşılmıştır (bkz. `LICENSE`). Ses kayıtları bu lisansın kapsamında değildir (bkz. `sounds/LISANS.md`).
