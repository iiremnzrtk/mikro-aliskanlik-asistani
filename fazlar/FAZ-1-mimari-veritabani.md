# 🔹 FAZ 1: Mimari İskelet & MySQL Veritabanı Şeması (Gün 1–3)

> **Git Branch:** `feat/faz-1-veritabani-ve-iskelet`  
> **Token Tasarrufu Notu:** Bu fazda yalnızca klasör yapısını ve `sql/schema.sql` dosyasını oluşturun. Henüz UI veya API kodlamasına geçmeyin.

---

## ✅ Faz 1 To-Do Listesi
- [x] `git checkout -b feat/faz-1-veritabani-ve-iskelet` komutunu çalıştır.
- [x] Aşağıdaki klasör ağacını ve yapılandırma dosyalarını oluştur:
  - `app/__init__.py`, `sql/schema.sql`, `requirements.txt`, `.env.example`, `.gitignore`
- [x] `sql/schema.sql` dosyasını phpMyAdmin (XAMPP) üzerinde çalıştırarak tabloları ve `v_weekly_slot_trends` görünümünü doğrula.
- [x] `git add . && git commit -m "feat(faz-1): mysql sema, trend view ve proje iskeleti"` ile fazı kapat.

---

## 📦 Hazır Şablon: `requirements.txt` & `.env.example`
```text
# requirements.txt
fastapi==0.115.6
uvicorn[standard]==0.34.0
pymysql==1.1.1
pydantic==2.10.4
python-dotenv==1.0.1
jinja2==3.1.5
```

```env
# .env.example
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=mikro_aliskanlik_db
APP_ENV=development
```

---

## 🗄️ Hazır Şablon: `sql/schema.sql` (XAMPP / MySQL 8.0+ & MariaDB Uyumlu)
```sql
CREATE DATABASE IF NOT EXISTS mikro_aliskanlik_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE mikro_aliskanlik_db;

-- 1. Günlük Enerji & Odak Check-in Tablosu
CREATE TABLE IF NOT EXISTS daily_checkins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  checkin_date DATE NOT NULL,
  time_slot ENUM('Sabah', 'Öğleden Sonra', 'Akşam', 'Gece') NOT NULL,
  energy_level TINYINT NOT NULL CHECK (energy_level BETWEEN 1 AND 5),
  focus_score TINYINT NOT NULL CHECK (focus_score BETWEEN 1 AND 5),
  soft_mode_active BOOLEAN NOT NULL DEFAULT FALSE,
  selected_micro_task VARCHAR(180) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_checkin_date_slot (checkin_date, time_slot)
) ENGINE=InnoDB;

-- 2. Odak & Mola Oturumları Tablosu
CREATE TABLE IF NOT EXISTS sessions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  session_date DATE NOT NULL,
  time_slot ENUM('Sabah', 'Öğleden Sonra', 'Akşam', 'Gece') NOT NULL,
  planned_focus_min SMALLINT NOT NULL DEFAULT 25,
  actual_focus_min SMALLINT NOT NULL DEFAULT 0,
  planned_break_min SMALLINT NOT NULL DEFAULT 5,
  eye_rest_2020_count TINYINT NOT NULL DEFAULT 0,
  is_soft_mode BOOLEAN NOT NULL DEFAULT FALSE,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  started_at DATETIME NOT NULL,
  ended_at DATETIME NULL,
  INDEX idx_session_date_slot (session_date, time_slot)
) ENGINE=InnoDB;

-- 3. Mikro Mola & Geri Dönüş Zorluğu Tablosu
CREATE TABLE IF NOT EXISTS micro_breaks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  session_id INT NULL,
  break_date DATE NOT NULL,
  time_slot ENUM('Sabah', 'Öğleden Sonra', 'Akşam', 'Gece') NOT NULL,
  break_type ENUM('Nefes', 'Esneme', 'Göz Dinlendirme') NOT NULL,
  duration_sec SMALLINT NOT NULL DEFAULT 60,
  return_difficulty ENUM('Kolay', 'Orta', 'Zor') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_break_session FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE SET NULL,
  INDEX idx_break_type_diff (break_type, return_difficulty)
) ENGINE=InnoDB;

-- 4. Rozet Tanımları & Kazanılan Rozetler
CREATE TABLE IF NOT EXISTS badges (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(50) NOT NULL UNIQUE,
  title VARCHAR(100) NOT NULL,
  description VARCHAR(255) NOT NULL,
  mascot_celebration TEXT NOT NULL,
  icon_key VARCHAR(50) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS user_badges (
  id INT AUTO_INCREMENT PRIMARY KEY,
  badge_id INT NOT NULL,
  earned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_user_badge (badge_id),
  CONSTRAINT fk_user_badge FOREIGN KEY (badge_id) REFERENCES badges(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 5. Haftalık Gün & Saat Dilimi Trend VIEW
CREATE OR REPLACE VIEW v_weekly_slot_trends AS
SELECT
  s.session_date,
  DAYNAME(s.session_date) AS day_name,
  s.time_slot,
  COUNT(s.id) AS total_sessions,
  SUM(s.actual_focus_min) AS total_focus_min,
  ROUND(AVG(c.energy_level), 2) AS avg_energy,
  ROUND(AVG(c.focus_score), 2) AS avg_focus,
  SUM(s.eye_rest_2020_count) AS total_eye_rests,
  (
    SELECT mb.break_type
    FROM micro_breaks mb
    WHERE mb.break_date = s.session_date AND mb.time_slot = s.time_slot AND mb.return_difficulty = 'Kolay'
    GROUP BY mb.break_type
    ORDER BY COUNT(*) DESC
    LIMIT 1
  ) AS best_recovery_break
FROM sessions s
LEFT JOIN daily_checkins c
  ON c.checkin_date = s.session_date AND c.time_slot = s.time_slot
WHERE s.session_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
GROUP BY s.session_date, s.time_slot;

-- Başlangıç Rozetleri Seed Verisi
INSERT IGNORE INTO badges (code, title, description, mascot_celebration, icon_key) VALUES
('FIRST_FOCUS', 'İlk Odak Bloğu', 'İlk zihinsel odak oturumunu başarıyla tamamladın!', 'Harika bir başlangıç! İlk odak tohumunu birlikte ektik 🌱✨', 'seedling'),
('EYE_HERO', 'Ekran Molası Kahramanı', '5 kez 20-20-20 göz dinlendirme molası uyguladın.', 'Gözlerin sana teşekkür ediyor! Ekran yorgunluğuna geçit vermedin 👀💜', 'eye'),
('EVENING_BALANCER', 'Akşam Enerji Dengeleyici', 'Akşam saat diliminde düşük enerjiyi Yumuşak Mod ile dengeledin.', 'Kendine nazik davranarak akşam ritmini korudun, seninle gurur duyuyorum 🌙🌸', 'moon'),
('WEEKLY_STREAK', 'Haftalık Ritim Serisi', 'Haftanın en az 5 farklı gününde odak veya mola kaydı oluşturdun.', 'İstikrarlı ama yormayan ritmin harika çalışıyor! 5 günlük seri tamamlandı 🎀⭐', 'ribbon'),
('BREAK_MASTER', 'Mola Ustası', 'Mikro molalardan sonra 5 kez Kolay geri dönüş sağladın.', 'Doğru molanın sırrını çözdün! Kısa molalarla zihnini taze tutuyorsun 🫧🏆', 'sparkles');
```
