# 🗺️ 3 Haftalık Master Yol Haritası (To-Do)

**Proje:** Mikro-Alışkanlık & Enerji Denge Asistanı (LumiFlow)  
**Süre:** 5 Hafta (34 Gün / 10 İzole Faz)  
**Geliştirme Ortamı:** Antigravity IDE + XAMPP (MySQL) + FastAPI + Vanilla ES6  

---

## 📅 HAFTA 1: Temel Mimari, MySQL Şeması & Maskot Karar Motoru

### 🔹 FAZ 1: Proje İskeleti & MySQL Veritabanı Mimarisi (Gün 1–3)
- **Branch:** `feat/faz-1-veritabani-ve-iskelet`
- **Detay Rehberi:** `fazlar/FAZ-1-mimari-veritabani.md`
- [x] Git deposunu başlat ve `feat/faz-1-veritabani-ve-iskelet` branch'ine geç.
- [x] Klasör yapısını (`app/`, `sql/`, `static/css/`, `static/js/`, `templates/`) ve `.env.example` / `.gitignore` dosyalarını oluştur.
- [x] `sql/schema.sql` içinde `sessions`, `micro_breaks`, `daily_checkins`, `badges`, `user_badges` tablolarını ve performans indekslerini yaz.
- [x] Günlere ve saat dilimlerine (`Sabah`, `Öğleden Sonra`, `Akşam`, `Gece`) göre odak, enerji ve mola geri dönüş trendlerini hesaplayan `v_weekly_slot_trends` SQL VIEW yapısını oluştur.
- [x] `sql/seed.sql` ile 7 günlük örnek (seed) test verilerini hazırla; XAMPP phpMyAdmin üzerinden `schema.sql` ve `seed.sql` dosyalarını çalıştır.
- [x] **Faz Sonu:** `git commit -m "feat(faz-1): veritabani semasi, trend view ve proje iskeleti"` at ve `main` ile birleştir.

### 🔹 FAZ 2: FastAPI Backend & Maskot Yönetici Kural Motoru (Gün 4–7)
- **Branch:** `feat/faz-2-backend-maskot-motoru`
- **Detay Rehberi:** `fazlar/FAZ-2-backend-api.md`
- [x] `feat/faz-2-backend-maskot-motoru` branch'ine geç.
- [x] `app/database.py` (parametreli güvenli MySQL bağlantısı) ve `app/schemas.py` (Pydantic veri doğrulama) dosyalarını yaz.
- [x] `app/mascot_engine.py` içinde maskotun aktif karar motorunu kodla:
  - Enerji/odak skoruna göre ritim önerisi (25/5 vs 45/10 vs Yumuşak Mod 15/5).
  - Enerji ≤ 2 olduğunda "Yumuşak / Düşük Enerji Modu" ve mikro görev önerileri.
  - Haftalık trend verisinden otomatik içgörü cümlesi üretici.
- [x] REST API uç noktalarını (`/api/checkin`, `/api/sessions`, `/api/breaks`, `/api/trends/weekly`, `/api/badges`) tamamla.
- [x] **Faz Sonu:** `git commit -m "feat(faz-2): fastapi endpointleri ve maskot karar motoru"` at ve `main` ile birleştir.

---

## 📅 HAFTA 2: Soft Pastel Tasarım Sistemi, Aktif Maskot & Zamanlayıcı Akışları

### 🔹 FAZ 3: Soft Pastel UI Sistemi & İnteraktif Maskot Rehberi (Gün 8–11)
- **Branch:** `feat/faz-3-pastel-ui-maskot`
- **Detay Rehberi:** `fazlar/FAZ-3-pastel-ui-maskot.md`
- [x] `feat/faz-3-pastel-ui-maskot` branch'ine geç.
- [x] `static/css/tokens.css` içinde renk paletini (`#D8C7F0`, `#EDE4FA`, `#FADADD`, `#F7C8D0`, `#FCFBF9`, `#3B2D4A`) ve tipografi/kart değişkenlerini tanımla.
- [x] Maskot karakter bileşenini (`static/js/mascot.js` + ruh haline göre değişen SVG ifadeleri: *Odaklı, Dinlenen, Şefkatli/Yumuşak Mod, Kutlama*) oluştur.
- [x] Oturum başında maskotun kullanıcıyı karşılayıp enerji & odak puanı (`1-5`) aldığı ve çalışma ritmini önerdiği etkileşimli başlangıç kartını kodla.
- [x] **Faz Sonu:** `git commit -m "feat(faz-3): soft pastel tasarim sistemi ve aktif maskot rehberi"` at ve `main` ile birleştir.

### 🔹 FAZ 4: Odak Zamanlayıcısı, 20-20-20 Göz Molası & Mikro Mola Kartları (Gün 12–14)
- **Branch:** `feat/faz-4-zamanlayici-mola`
- **Detay Rehberi:** `fazlar/FAZ-4-zamanlayici-mola.md`
- [x] `feat/faz-4-zamanlayici-mola` branch'ine geç.
- [x] Özelleştirilebilir Odak & Mola zamanlayıcısını (`25/5`, `45/10`, özel dakika) yüksek doğruluklu istemci saatiyle kodla.
- [x] Her 20 dakikada bir devreye giren **20-20-20 Ekran Yorgunluğu & Göz Dinlendirme** maskot uyarısını ekle.
- [x] 45–60 saniyelik **Mikro Mola Kartlarını** (*4-7-8 Nefes*, *Boyun & Omuz Esnetme*, *Uzağa Odaklanma Göz Dinlendirme*) etkileşimli sayaçla oluştur.
- [x] Mola bitiminde maskotun tek tıkla sorduğu *"Mola sonrası işe geri dönüş ne kadar kolaydı?"* (`Kolay` / `Orta` / `Zor`) modalını ve veritabanı kaydını bağla.
- [x] **Faz Sonu:** `git commit -m "feat(faz-4): odak zamanlayici, 20-20-20 uyarisi ve mikro mola geri donus takibi"` at ve `main` ile birleştir.

---

## 📅 HAFTA 3: Yumuşak Mod, Rozet Kutlamaları, Trend Analizi & Final Cilası

### 🔹 FAZ 5: Yumuşak Enerji Modu, Rozet Sistemi & Haftalık Trend Ekranı (Gün 15–18)
- **Branch:** `feat/faz-5-enerji-rozet-analiz`
- **Detay Rehberi:** `fazlar/FAZ-5-enerji-rozet-analiz.md`
- [x] `feat/faz-5-enerji-rozet-analiz` branch'ine geç.
- [x] Düşük enerji/odak tespitinde maskotun otomatik açtığı **Yumuşak / Düşük Enerji Modu** arayüzünü (hedef esnetme + düşük eforlu görev öneri listesi) entegre et.
- [x] 5 temel rozet (*İlk Odak Bloğu, Ekran Molası Kahramanı, Akşam Enerji Dengeleyici, Haftalık Ritim Serisi, Mola Ustası*) kazanım kontrolünü ve maskot kutlama animasyonunu kodla.
- [x] Haftalık Trend sekmesinde gün + saat dilimi ısı/özet tablosunu, en verimli mola türünü ve maskotun haftalık içgörü kartını oluştur.
- [x] **Faz Sonu:** `git commit -m "feat(faz-5): yumusak enerji modu, rozet sistemi ve haftalik trend analizi"` at ve `main` ile birleştir.

### 🔹 FAZ 6: Güvenlik Denetimi, Hız Optimizasyonu & Final Release (Gün 19–21)
- **Branch:** `feat/faz-6-test-performans`
- **Detay Rehberi:** `fazlar/FAZ-6-test-performans.md`
- [x] `feat/faz-6-test-performans` branch'ine geç.
- [x] Tüm API uç noktalarında SQL parametrizasyonu, Pydantic sınır kontrolleri ve XSS kaçış testlerini doğrula.
- [x] CSS/JS dosya boyutlarını ve MySQL `EXPLAIN` sorgu planlarını kontrol ederek gereksiz yükleri temizle.
- [x] Uçtan uca kullanıcı senaryosu (Check-in -> Odak -> 20-20-20 -> Mikro Mola -> Geri Dönüş -> Rozet -> Haftalık Trend) testini tamamla.
- [x] **Faz Sonu:** `git commit -m "chore(faz-6): guvenlik, performans optimizasyonu ve v1.0 surumu"` at ve `main` üzerine `v1.0.0` etiketi bas.

---

## 📅 HAFTA 4: Günlük Özet, Sapmasız Bildirimler, Test Paketi & Veri Dışa Aktarım

### 🔹 FAZ 7: Günlük Ritim Özeti, Sapmasız Zamanlayıcı & Nazik Bildirimler (Gün 22–24)
- **Branch:** `feat/faz-7-gunluk-ozet-bildirim`
- **Detay Rehberi:** `fazlar/FAZ-7-gunluk-ozet-bildirim.md`
- [x] `feat/faz-7-gunluk-ozet-bildirim` branch'ine geç.
- [x] `GET /api/today` uç noktasını ve ana çalışma alanındaki **Bugünün Özeti** şeridini oluştur.
- [x] Check-in sonrası seçilen Yumuşak Mod mikro görevini `PATCH /api/checkin/{id}/micro-task` ile kalıcı olarak kaydet.
- [x] `timer.js` içinde `Date.now()` tabanlı sapmasız sayaç, kaçırılmaz `20-20-20` eşiği, Web Audio API nazik zil sesi (`localStorage` sessiz modu) ve sekme başlığı geri sayımını ekle.
- [x] **Faz Sonu:** `git commit -m "feat(faz-7): gunluk ritim ozeti, sapmasiz zamanlayici ve nazik bildirimler"` at ve `main` ile birleştir.

### 🔹 FAZ 8: Otomatik Test Paketi & Haftalık Veri Dışa Aktarım (Gün 25–27)
- **Branch:** `feat/faz-8-test-ve-export`
- **Detay Rehberi:** `fazlar/FAZ-8-test-ve-export.md`
- [x] `feat/faz-8-test-ve-export` branch'ine geç.
- [x] `GET /api/trends/export` (CSV / JSON) uç noktasını ve Trend sekmesi indirme butonlarını ekle.
- [x] `insights.js` rozet ikon eşleşmelerini (`seedling`, `ribbon`, `sparkles`) ve Türkçe gün adlarını düzelt.
- [x] `tests/test_lumiflow.py` otomatik birim/API/güvenlik test paketini yaz ve doğrula.
- [x] **Faz Sonu:** `git commit -m "feat(faz-8): otomatik test paketi ve haftalik veri disa aktarim"` at ve `main` üzerine `v1.1.0` etiketi bas.

---

## 📅 HAFTA 5: Kızıl Panda Maskot Besleme Sistemi & Profesyonel Odak Stüdyosu

### 🔹 FAZ 9: Kızıl Panda Maskot Portresi, Duygu Motoru & Besleme Sistemi (Gün 28–31)
- **Branch:** `feat/faz-9-kizil-panda-besleme`
- **Detay Rehberi:** `fazlar/FAZ-9-kizil-panda-besleme.md`
- [x] `feat/faz-9-kizil-panda-besleme` branch'ine geç.
- [x] Paylaşılan Kızıl Panda fotoğrafını (`static/img/lumi-panda.jpg`) 8 farklı duygu animasyonu (`happy`, `sad`, `angry`, `eating`, `celebrate`, `focused`, `gentle`, `calm`) ile maskot sahnesine entegre et.
- [x] `mascot_pet_state` tablosu ve `/api/mascot/state`, `/api/mascot/feed`, `/api/mascot/mood-event` uç noktalarını oluştur; odak oturumu bitiminde otomatik XP ve yiyecek ödülü ver.
- [x] Seviye/XP, Tokluk/Mutluluk barları, Besleme Çantası (`🎋 Bambu`, `🍎 Elma`, `🍓 Altın Çilek`) ve `localStorage` çevrimdışı yedeğini ekle.
- [x] **Faz Sonu:** `git commit -m "feat(faz-9): kizil panda maskot, duygu motoru ve besleme sistemi"` at ve `main` ile birleştir.

### 🔹 FAZ 10: Profesyonel Görsel Cila, Odak Hedefi & Ortam Sesi (Gün 32–34)
- **Branch:** `feat/faz-10-profesyonel-cila`
- **Detay Rehberi:** `fazlar/FAZ-10-profesyonel-cila.md`
- [x] `feat/faz-10-profesyonel-cila` branch'ine geç.
- [x] Zamanlayıcıya **Odak Bloğu Hedefi** girişi ve `Web Audio API` tabanlı yumuşak **Odak Ortam Sesi** ekle.
- [x] Oturum yarıda bırakıldığında maskotun küsmüş/kızgın (`angry`) tepkisi vermesini bağla.
- [x] `tests/test_lumiflow.py` içinde Kızıl Panda besleme ve duygu testlerini doğrula.
- [x] **Faz Sonu:** `git commit -m "feat(faz-10): odak hedefi, ortam sesi ve v2.0 final cila"` at ve `main` üzerine `v2.0.0` etiketi bas.
