# Mechanics Atlas — ODTÜ PHYS 109 (Bölüm 5–8)

Statik bir web sitesi: derleme adımı gerekmeden `dist/` klasörü olduğu gibi yayımlanır.

## Yapı

```
dist/                     ← yayımlanan site (GitHub Pages / Vercel / Netlify / herhangi bir statik sunucu)
  index.html, app.mjs …   ← ana site (konu haritası, soru bankası, ilerleme) — korunmuş V5 kodu
  5.txt … 8.txt           ← ana sitenin soru tipleri
  workshop/               ← V6 çalışma alanı (konu anlatımı, özgün alıştırmalar, çıkmış sorular)
    index.html, study.js
    data.js               ← data/v6/*.json'dan üretilir (elle düzenlemeyin)
    question-images/      ← çıkmış soruların özgün sayfa görüntüleri (kenar boşlukları kırpılmış)
    dated-exams.pdf, question-bank.pdf
  chapter5/index.html     ← eski bağlantılar için workshop'a yönlendirme
data/v6/                  ← V6 paketinin JSON verisi (tek doğruluk kaynağı)
docs/v6/                  ← V6 denetim notları (V6_AUDIT.md, TEXTBOOK_REFERENCE.md, validation.json)
tools/                    ← derleme ve test betikleri
```

## Komutlar

```bash
npm run build     # data/v6 → dist/workshop/data.js
npm run check     # özgün alıştırmaların bağımsız fizik kontrolü
npm install && npx playwright install chromium   # yalnız testler için
npm test          # tarayıcı testi (masaüstü + mobil, ilerleme kaydı, görseller)
npm run serve     # http://localhost:8080
```

`tools/smoke.mjs` Chrome yolunu `/usr/bin/google-chrome` olarak kullanır; farklıysa `executablePath` satırını değiştirin veya silin.

## Yayımlama

- **Vercel:** depoyu içe aktarın; `vercel.json` çıktı klasörünü `dist` olarak ayarlar, derleme komutu yoktur.
- **GitHub Pages:** Settings → Pages → kaynak olarak `dist` klasörünü yayımlayan bir Action ya da `dist` içeriğini `gh-pages` dalına koyun.
- **ChatGPT barındırma:** `.openai/hosting.json` korunmuştur (`static.directory: dist`).

## Kullanıcı verisi (localStorage)

| Anahtar | İçerik |
|---|---|
| `mechanics-atlas-1` | ana site denemeleri (değiştirilmedi) |
| `mechanics-atlas-v6-attempts` | workshop denemeleri, yanlışlar, sınav cevapları |
| `mechanics-atlas-v6-ch5-attempts` | eski Bölüm 5 workshop verisi — silinmez; ilk açılışta yeni anahtara birleştirilir |
| `atlas-language`, `atlas-palette`, `atlas-workshop-chapter` | dil, tema ve son açılan bölüm |

Veriler tarayıcıya bağlıdır; aynı alan adında yayımlandığı sürece korunur.
