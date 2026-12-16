# 🌸 Mikro-Alışkanlık & Enerji Denge Asistanı (LumiFlow)
> **Maskot Merkezli, Soft Pastel Tasarımlı Zihinsel Odak, Ekran Molası & Enerji Yönetimi Uygulaması**

Bu depo, **Antigravity IDE** üzerinde **token dostu**, **modüler** ve **Git branch-per-phase (her faz için ayrı branch & commit)** iş akışıyla **3 haftada** geliştirilmek üzere kurgulanmış tam kapsamlı proje yol haritası, mimari kurallar ve kod şablonlarını içerir.

---

## 🎯 Proje Vizyonu & Temel Felsefe
Morbik (diyet/hidrasyon/kalori) yaklaşımından farklı olarak bu uygulama **zihinsel odak, 20-20-20 ekran dinlendirme, mikro molalar ve enerji ritmi** üzerine kuruludur.
- **Maskot Yönetici Rolü (Lumi):** Maskot pasif bir ikon değildir. Oturum ritmini önerir, 20-20-20 ve 45-60 sn mikro mola kartlarını devreye sokar, mola sonrası *"İşe geri dönüş ne kadar kolaydı?"* sorusunu sorar, enerji düştüğünde yargılamadan **Yumuşak / Düşük Enerji Modu**nu açar, haftalık trendleri yorumlar ve rozetleri sunar.
- **Soft Pastel Tasarım Dili:** Yumuşak mor (`#D8C7F0`), lila (`#EDE4FA`), pastel pembe (`#FADADD` / `#F7C8D0`), kırık beyaz (`#FCFBF9`) yüzeyler ve koyu mürdüm (`#3B2D4A`) tipografi.

---

## 📂 Depo Yapısı
```text
mikro_aliskanlik_enerji_asistani_roadmap/
├── README.md                        # Proje özeti, kurulum ve Git branch iş akışı
├── ROADMAP.md                       # 3 Haftalık (6 Faz) Master To-Do Yol Haritası
├── .agent/
│   └── rules.md                     # Antigravity IDE Token Dostu Geliştirme, Güvenlik, Hız ve UI Kuralları
└── fazlar/
    ├── FAZ-1-mimari-veritabani.md   # Hafta 1 (Gün 1-3): MySQL Şeması, VIEW'lar ve Temel İskelet
    ├── FAZ-2-backend-api.md         # Hafta 1 (Gün 4-7): FastAPI Endpoint'leri & Maskot Karar Motoru
    ├── FAZ-3-pastel-ui-maskot.md    # Hafta 2 (Gün 8-11): Soft Pastel UI & Aktif Maskot Bileşeni
    ├── FAZ-4-zamanlayici-mola.md    # Hafta 2 (Gün 12-14): Odak Zamanlayıcı, 20-20-20 & Geri Dönüş Takibi
    ├── FAZ-5-enerji-rozet-analiz.md # Hafta 3 (Gün 15-18): Yumuşak Mod, Rozet Sistemi & Haftalık Trend
    └── FAZ-6-test-performans.md     # Hafta 3 (Gün 19-21): Güvenlik, Hız Optimizasyonu & Final Release
```

---

## 🌿 Git Branch & Commit İş Akışı (Zorunlu Akış)
Token israfını önlemek ve her fazı izole geliştirmek için **her faza başlamadan önce yeni bir branch açın, fazın To-Do maddelerini bitirip commit atın ve sonraki faza geçin**:

```bash
# 0. Ana depoyu başlatma
git init
git checkout -b main
git add .
git commit -m "chore: proje yol haritasi ve antigravity kurallari eklendi"

# Faz 1 Örneği:
git checkout -b feat/faz-1-veritabani-ve-iskelet
# ... Faz 1 görevlerini tamamla ...
git add .
git commit -m "feat(faz-1): mysql sema, haftalik trend view ve fast-api iskeleti tamamlandi"
git checkout main && git merge feat/faz-1-veritabani-ve-iskelet

# Faz 2 Örneği:
git checkout -b feat/faz-2-backend-maskot-motoru
# ... Faz 2 görevlerini tamamla ...
git add .
git commit -m "feat(faz-2): odak, mikro mola, enerji ve maskot kural motoru api eklendi"
git checkout main && git merge feat/faz-2-backend-maskot-motoru
```
*(Aynı döngüyü `feat/faz-3-pastel-ui-maskot`, `feat/faz-4-zamanlayici-mola`, `feat/faz-5-enerji-rozet-analiz`, `feat/faz-6-test-performans` branch'leri için tekrarlayın.)*

---

## ⚡ Hızlı Kurulum (XAMPP + FastAPI)
1. **XAMPP** kontrol panelinden **Apache** ve **MySQL** servislerini başlatın.
2. `http://localhost/phpmyadmin` üzerinden `mikro_aliskanlik_db` veritabanını oluşturun ve `sql/schema.sql` dosyasını içe aktarın.
3. Python sanal ortamını kurup çalıştırın:
   ```bash
   python -m venv venv
   venv\Scripts\activate
   pip install -r requirements.txt
   uvicorn app.main:app --reload --port 8000
   ```
4. Tarayıcıda `http://127.0.0.1:8000` adresini açın.
