# 🛡️ Antigravity IDE Geliştirme Kuralları (Rules)

Bu dosya, **Mikro-Alışkanlık & Enerji Denge Asistanı** projesinde Antigravity ajanının kod üretirken uyması gereken **güvenlik, hız/performans, UI/UX, token tasarrufu ve modern mimari** kurallarını tanımlar.

---

## 1. 🪙 Token Dostu Geliştirme Kuralları (Kritik)
- **Tek Faz / Tek Dosya Odaklılık:** Aynı anda tüm projeyi yazdırma. Yalnızca aktif Git branch'indeki fazın ilgili 1-2 dosyası üzerinde çalış.
- **Tam Dosya Yerine Hedefli Diff:** Mevcut bir dosyada küçük değişiklik yapılacaksa tüm dosyayı baştan yazdırmak yerine yalnızca değişen fonksiyonu/bileşeni üret.
- **Sıfır Gereksiz Açıklama:** Kod üretirken uzun giriş/çıkış paragrafları yazma; doğrudan temiz, yorum satırları özlü kodu üret.
- **Bağımlılık Minimalizmi:** Ağır frontend framework'leri (`node_modules`, Webpack, Vite vb.) kurma. Saf, modern **HTML5 + Vanilla ES6+ Modülleri + CSS Variables** ve backend'de **FastAPI + PyMySQL** kullanarak sıfır build süresi ve minimum token tüketimi sağla.
- **Kısa Bağlam Penceresi:** Her faza başlarken yalnızca `ROADMAP.md` ve ilgili `fazlar/FAZ-X-*.md` dosyasını bağlama dahil et.

---

## 2. 🔒 Güvenlik Kuralları
- **SQL Injection Koruması:** Ham string birleştirme (`f"SELECT * FROM ... {val}"`) KESİNLİKLE YASAKTIR. Tüm MySQL sorgularında parametreli sorgular (`%s` placeholder) kullan.
- **Ortam Değişkenleri (`.env`):** Veritabanı kullanıcı adı, şifre, port ve gizli anahtarları kod içine gömme; `.env` dosyasından (`python-dotenv` / `pydantic-settings`) oku ve `.env` dosyasını `.gitignore` içine ekle.
- **Girdi Doğrulama (Pydantic):** Tüm FastAPI istek gövdelerini (`energy_level: conint(ge=1, le=5)`, `focus_score: conint(ge=1, le=5)`, `return_difficulty: Literal['Kolay', 'Orta', 'Zor']`) sıkı şemalarla doğrula.
- **XSS Koruması:** Frontend'de kullanıcıdan gelen not/görev metinlerini `innerHTML` ile değil `textContent` ile DOM'a bas.
- **CORS & Rate Limit:** Yerel geliştirme dışında CORS kökenlerini kısıtla; temel hata mesajlarında sunucu stack-trace bilgisini kullanıcıya sızdırma.

---

## 3. ⚡ Hız & Performans Kuralları
- **Veritabanı İndeksleme & VIEW Kullanımı:** Haftalık ve saat dilimi bazlı trend hesaplamalarını Python döngülerinde değil, doğrudan MySQL `VIEW` ve kompozit indeksler (`idx_session_date_slot`) üzerinden tek sorguda çek.
- **Bağlantı Havuzu / Tekil Bağlantı Yönetimi:** Her istekte açık kalan MySQL bağlantısı bırakma; `try...finally` veya context manager (`with get_db() as conn:`) kullan.
- **Sıfır Gecikmeli Zamanlayıcı:** Odak ve 20-20-20 sayaçlarını sunucuya saniye başı istek atarak değil, istemci tarafında `performance.now()` / `Date.now()` farkı üzerinden çalıştır; yalnızca oturum başlangıcı ve bitişinde API'ye yaz.
- **Hafif Varlıklar:** İkonlar ve maskot ifadeleri için harici ağır kütüphaneler yerine satır içi optimize SVG'ler ve Canva uyumlu hafif PNG/WebP varlıkları kullan.

---

## 4. 🎨 UI / UX & Maskot Yönetici Kuralları
- **Zorunlu Renk Paleti (CSS Tokens):**
  - `--bg-main: #FCFBF9;` (Kırık Beyaz)
  - `--surface-lilac: #EDE4FA;` (Lila Kart Yüzeyi)
  - `--accent-purple: #D8C7F0;` (Yumuşak Mor Vurgu)
  - `--accent-pink: #FADADD;` ve `--accent-pink-strong: #F7C8D0;` (Pastel Pembe)
  - `--text-plum: #3B2D4A;` (Koyu Erik / Mürdüm Tipografi)
- **Yargılamayan Dil (Non-Judgmental UX):** Kullanıcı düşük enerji (`1-2`) veya düşük odak girdiğinde asla kırmızı uyarı, ceza puanı veya "Başarısız oldun" dili kullanma. Maskot otomatik olarak **"Yumuşak / Düşük Enerji Modu"**nu devreye alıp hedefi küçültsün.
- **Tek Tıkla Etkileşim:** Mola sonrası geri dönüş zorluğu (`Kolay` / `Orta` / `Zor`) ve enerji check-in seçimleri en fazla 1 tık ile tamamlanabilmelidir.
- **Erişilebilirlik & Duyarlılık:** Tüm metinlerde `#3B2D4A` ile yüksek kontrast sağla; kartlarda `border-radius: 20px` ve ferah iç boşluk (`padding: 20px-24px`) uygula; mobil ve masaüstünde tek sütun/iki sütun akışkan grid kullan.

---

## 5. 🏗️ Modern Şablon & Kod Standartları
- **Katmanlı Backend Yapısı:** `app/main.py` (rotalar), `app/database.py` (DB bağlantısı), `app/schemas.py` (Pydantic modelleri), `app/mascot_engine.py` (maskot karar kuralları).
- **Modüler Frontend Yapısı:** `static/css/tokens.css`, `static/css/components.css`, `static/js/mascot.js`, `static/js/timer.js`, `static/js/api.js`.
- **Anlamlı Commit Mesajları:** Conventional Commits standardını (`feat(faz-X): ...`, `fix(faz-X): ...`, `perf(faz-X): ...`) takip et.
