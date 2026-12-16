# 🔹 FAZ 3: Soft Pastel UI Sistemi & Aktif Maskot Rehberi (Gün 8–11)

> **Git Branch:** `feat/faz-3-pastel-ui-maskot`  
> **Token Tasarrufu Notu:** Tek bir temiz HTML şablonu (`templates/index.html`), tasarım tokenları (`static/css/tokens.css`) ve maskot kontrolcüsü (`static/js/mascot.js`) oluşturun.

---

## ✅ Faz 3 To-Do Listesi
- [ ] `git checkout -b feat/faz-3-pastel-ui-maskot` komutunu çalıştır.
- [ ] `static/css/tokens.css` içine soft pastel palet değişkenlerini ve yumuşak kart gölgelerini yaz.
- [ ] `static/js/mascot.js` içinde maskotun 4 farklı SVG ruh halini (`calm`, `focused`, `gentle`, `celebrate`) ve konuşma balonu geçişlerini kodla.
- [ ] Oturum başlangıcında maskotun kullanıcıyı karşılayıp enerji (`1-5`) ve odak (`1-5`) puanını tek tıkla aldığı **Başlangıç Check-in Kartı**nı oluştur.
- [ ] `git add . && git commit -m "feat(faz-3): soft pastel tasarim sistemi ve aktif maskot rehberi"` ile fazı kapat.

---

## 🎨 Tasarım Tokenları (`static/css/tokens.css`)
```css
:root {
  --bg-main: #FCFBF9;
  --surface-card: #FFFFFF;
  --surface-lilac: #EDE4FA;
  --accent-purple: #D8C7F0;
  --accent-pink: #FADADD;
  --accent-pink-strong: #F7C8D0;
  --text-plum: #3B2D4A;
  --text-muted: #6E5D80;
  --radius-xl: 24px;
  --radius-md: 16px;
  --shadow-soft: 0 10px 30px rgba(59, 45, 74, 0.06);
  --transition-smooth: all 0.28s cubic-bezier(0.22, 1, 0.36, 1);
}
```
