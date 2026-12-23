# 🔹 FAZ 2: FastAPI Backend & Maskot Karar Motoru (Gün 4–7)

> **Git Branch:** `feat/faz-2-backend-maskot-motoru`  
> **Token Tasarrufu Notu:** Yalnızca `app/database.py`, `app/schemas.py`, `app/mascot_engine.py` ve `app/main.py` dosyalarını oluşturun.

---

## ✅ Faz 2 To-Do Listesi
- [x] `git checkout -b feat/faz-2-backend-maskot-motoru` komutunu çalıştır.
- [x] `app/database.py` içinde güvenli, parametreli PyMySQL bağlantı yardımcısını yaz.
- [x] `app/schemas.py` içinde Pydantic v2 doğrulama şemalarını oluştur.
- [x] `app/mascot_engine.py` içinde aktif maskot karar kurallarını (ritim önerisi, Yumuşak Mod görev listesi, haftalık içgörü cümlesi, rozet tetikleyici) kodla.
- [x] `app/main.py` içinde REST API endpoint'lerini oluştur ve `/docs` (Swagger) üzerinden test et.
- [x] `git add . && git commit -m "feat(faz-2): fastapi endpointleri ve maskot karar motoru"` ile fazı kapat.

---

## 🧠 Maskot Karar Motoru Kuralları (`app/mascot_engine.py`)
1. **Ritim Önerisi:**
   - `energy <= 2` veya `focus <= 2` → **Yumuşak / Düşük Enerji Modu (`15 dk odak / 5 dk mola`)**, maskot ruh hali: `gentle`.
   - `energy >= 4` ve `focus >= 4` → **Derin Akış Modu (`45 dk odak / 10 dk mola`)**, maskot ruh hali: `focused`.
   - Diğer durumlar → **Dengeli Ritim (`25 dk odak / 5 dk mola`)**, maskot ruh hali: `calm`.
2. **Düşük Eforlu Görev Önerileri (Yumuşak Mod Aktifken):**
   - *"Sadece 10 dakikalık eski not/kart gözden geçirme"*
   - *"Klasör veya masaüstü dosyalarını hafifçe düzenleme"*
   - *"Bugünün 3 maddelik mini özetini çıkarma"*
3. **Haftalık Trend İçgörü Üretici:**
   - `v_weekly_slot_trends` sorgusundan `avg_focus` değeri en yüksek saat dilimini ve `Kolay` geri dönüş oranı en yüksek mikro mola türünü (`Nefes` / `Esneme` / `Göz Dinlendirme`) tek cümlede birleştirir.

---

## 🔌 API Uç Noktaları (`app/main.py`)
- `GET /` → Ana HTML arayüzünü döndürür.
- `POST /api/checkin` → Enerji/odak kaydeder, maskotun önerdiği ritmi ve (gerekirse) Yumuşak Mod görevlerini döner.
- `POST /api/sessions/start` & `POST /api/sessions/{id}/complete` → Oturumu başlatır/tamamlar, 20-20-20 sayacını kaydeder ve yeni kazanılan rozetleri döner.
- `POST /api/breaks` → Mikro mola türünü ve `return_difficulty` (`Kolay`/`Orta`/`Zor`) sonucunu kaydeder.
- `GET /api/trends/weekly` → 7 günlük tablo satırlarını + maskot içgörü özetini + kazanılan rozetleri döner.
