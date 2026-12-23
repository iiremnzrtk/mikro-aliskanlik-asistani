# 🔹 FAZ 8: Otomatik Test Paketi & Haftalık Veri Dışa Aktarım (Gün 25–27)

> **Git Branch:** `feat/faz-8-test-ve-export`  
> **Token Tasarrufu Notu:** Testler için ek paket kurmadan Python standart `unittest` + sahte veritabanı imleci (`FakeCursor`) kullanın.

---

## ✅ Faz 8 To-Do Listesi
- [x] `git checkout -b feat/faz-8-test-ve-export` komutunu çalıştır.
- [x] `app/main.py` içinde son 7 günlük trendleri UTF-8 BOM destekli **CSV** ve **JSON** olarak indiren `GET /api/trends/export` uç noktasını oluştur.
- [x] `templates/index.html` Trend sekmesine **CSV İndir** ve **JSON İndir** butonlarını ekle.
- [x] `static/js/insights.js` içinde rozet ikon anahtarlarını (`seedling`, `ribbon`, `sparkles`) veritabanıyla eşle ve gün isimlerini Türkçeleştir.
- [x] `tests/test_lumiflow.py` içinde maskot karar motoru, Pydantic sınır doğrulamaları, API uç noktaları ve 150 KB varlık bütçesi testlerini yaz ve `python -m unittest discover -s tests -v` ile doğrula.
- [x] `git add . && git commit -m "feat(faz-8): otomatik test paketi ve haftalik veri disa aktarim"` ile fazı kapat.
