# V6 entegrasyon raporu (Claude, 4 Aralık 2026)

## Yapılanlar
- V5 sitesi (`dist/index.html`, `app.mjs`, `5–8.txt`, tema/dil tercihleri, Potential energy explorer vb.) olduğu gibi korundu. Sadece çalışma alanı bağlantıları güncellendi.
- Bölüm 5'e özel çalışma alanı `dist/chapter5/` → tüm bölümler için `dist/workshop/` oldu. Eski adres yönlendirme yapıyor (`#mistakes` gibi sekme bağlantıları korunur).
- `data.js` V6 JSON dosyalarından birebir üretiliyor (`tools/build-workshop.mjs`). Hiçbir soru, çözüm veya ders yeniden yazılmadı. Kavramsal soruların bölüm eşlemesi artık elle yazılmış tablo yerine V6 alıştırma tiplerinden türetiliyor.
- Aşamalar: Bölüm 5 (test edildi, ayrı zip) → 6 → 7 → 8.

## Çıkmış sorular
- PDF'e yönlendirme yok. Her soru, özgün şekli ve metniyle sayfada görsel olarak gösteriliyor (`question-images/`, kenar boşlukları kırpıldı, içerik değişmedi). Dokununca tam ekran büyüyor.
- Tarihli sınavlarda hocanın çözümlü taraması açılır bölümde (cevap içerdiği için kapalı başlar).
- Kavramsal 1. soruların (2017–2023) sayfaları da görselleştirildi (`dated-1/7/13/19/25.png`, dated-exams.pdf'den 97 dpi). İlgili bölüme ait D/Y ifadeleri sayfanın altında çözülebiliyor.
- Seçici bölüme göre filtreli, tarihli ve tarihsiz olarak gruplu, Önceki/Sonraki düğmeleri var.

## İlerleme ve veri
- Yeni anahtar `mechanics-atlas-v6-attempts`. Eski `mechanics-atlas-v6-ch5-attempts` verisi ilk açılışta birleştirilir ve silinmez. Ana sitenin `mechanics-atlas-1` anahtarına dokunulmadı.

## Doğrulama
- `tools/physics-check.mjs`: 153 özgün alıştırmanın tamamı, sorudaki sayılardan bağımsız formüllerle yeniden hesaplandı: **153/153 eşleşti**. D/Y ifadeleri tek tek gözden geçirildi.
- `tools/smoke.mjs` (Chrome): 4 bölümün her birinde ders sayısı (10/11/9/14 = 44), Türkçe geçişi, 153 alıştırmanın arayüzden doğru kabulü, yanlış cevabın Hatalarım'a düşmesi, 60 çıkmış soru görünümünde tüm görsellerin yüklenmesi, D/Y notlama, büyütme, yenileme sonrası ilerlemenin korunması, eski adres yönlendirmesi ve veri aktarımı, 390 px mobil genişlikte 5 sekmede yatay taşma olmaması, betik hatası olmaması. **Hepsi geçti.**
- Mobil düzeltme: uzun formüller (MathML) dar ekranı taşırıyordu. Formül kutusu kendi içinde kaydırılabilir yapıldı.

## Bilinen sınırlar (V6_AUDIT'ten devralınan)
- Geçmiş sınav çözümlerinin metinleri V6'dan aynen alındı. Bu oturumda yalnız Bölüm 5'in tarihli çözümü (2023 S2) sayısal olarak yeniden kontrol edildi.
- `page-audit.json`'daki karışık konu adayları hâlâ inceleme bekliyor. Kapsam kesin değil.
- Seçilen herhangi bir metnin çevirisi yalnızca 44 ders düğümü için mevcut. Soru metinleri kaynak dilinde (İngilizce).
- Canlı siteye dağıtım yapılmadı. `dist/` klasörü olduğu gibi yayımlanabilir.
