# 🔹 FAZ 9: Kızıl Panda Maskot Portresi, Duygu Motoru & Besleme Sistemi (Gün 28–31)

> **Git Branch:** `feat/faz-9-kizil-panda-besleme`  
> **Amaç:** Kullanıcının paylaştığı Kızıl Panda fotoğrafını uygulamanın canlı, beslenebilir ve duygulara tepki veren ana maskotu haline getirmek.

---

## ✅ Faz 9 To-Do Listesi
- [x] `git checkout -b feat/faz-9-kizil-panda-besleme` komutunu çalıştır.
- [x] Kızıl Panda görselini `static/img/lumi-panda.jpg` olarak ekle ve `static/js/mascot.js` içinde 8 farklı duygu durumunu (`calm`, `focused`, `gentle`, `happy`, `celebrate`, `sad`, `angry`, `eating`) animasyonlu efektlerle oluştur.
- [x] `sql/schema.sql` ve `sql/seed.sql` içine `mascot_pet_state` tablosunu (seviye, XP, tokluk, mutluluk, `bamboo_count`, `apple_count`, `berry_count`) ekle.
- [x] `app/mascot_engine.py`, `app/schemas.py` ve `app/main.py` içinde `GET /api/mascot/state`, `POST /api/mascot/feed` ve `POST /api/mascot/mood-event` uç noktalarını oluştur; odak oturumu tamamlandığında otomatik XP ve yiyecek ödülü ver.
- [x] Maskot kartına Seviye/XP barı, Tokluk/Mutluluk göstergeleri, Besleme Çantası (`🎋 Bambu`, `🍎 Elma`, `🍓 Altın Çilek`), **🐾 Sev** butonu ve duygu önizleme kısayollarını ekle; veritabanı kapalıyken `localStorage` yedeğiyle çalışmasını sağla.
- [x] `git add . && git commit -m "feat(faz-9): kizil panda maskot, duygu motoru ve besleme sistemi"` ile fazı kapat.
