-- LumiFlow 7 Günlük Örnek (Seed) Test Verisi
-- Not: Önce sql/schema.sql dosyasını çalıştırın, ardından bu dosyayı içe aktarın.

USE mikro_aliskanlik_db;

-- Son 5 güne ait örnek check-in kayıtları
INSERT INTO daily_checkins (checkin_date, time_slot, energy_level, focus_score, soft_mode_active, selected_micro_task) VALUES
(DATE_SUB(CURDATE(), INTERVAL 4 DAY), 'Sabah', 4, 4, FALSE, NULL),
(DATE_SUB(CURDATE(), INTERVAL 3 DAY), 'Öğleden Sonra', 3, 4, FALSE, NULL),
(DATE_SUB(CURDATE(), INTERVAL 2 DAY), 'Akşam', 2, 2, TRUE, 'Bugünün 3 maddelik mini özetini çıkarma'),
(DATE_SUB(CURDATE(), INTERVAL 1 DAY), 'Sabah', 5, 4, FALSE, NULL),
(CURDATE(), 'Sabah', 3, 3, FALSE, NULL);

-- Son 5 güne ait örnek odak oturumları
INSERT INTO sessions (session_date, time_slot, planned_focus_min, actual_focus_min, planned_break_min, eye_rest_2020_count, is_soft_mode, completed, started_at, ended_at) VALUES
(DATE_SUB(CURDATE(), INTERVAL 4 DAY), 'Sabah', 45, 45, 10, 2, FALSE, DATE_SUB(NOW(), INTERVAL 4 DAY), DATE_ADD(DATE_SUB(NOW(), INTERVAL 4 DAY), INTERVAL 45 MINUTE)),
(DATE_SUB(CURDATE(), INTERVAL 3 DAY), 'Öğleden Sonra', 25, 25, 5, 1, FALSE, DATE_SUB(NOW(), INTERVAL 3 DAY), DATE_ADD(DATE_SUB(NOW(), INTERVAL 3 DAY), INTERVAL 25 MINUTE)),
(DATE_SUB(CURDATE(), INTERVAL 2 DAY), 'Akşam', 15, 15, 5, 1, TRUE, DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_ADD(DATE_SUB(NOW(), INTERVAL 2 DAY), INTERVAL 15 MINUTE)),
(DATE_SUB(CURDATE(), INTERVAL 1 DAY), 'Sabah', 45, 45, 10, 2, FALSE, DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_ADD(DATE_SUB(NOW(), INTERVAL 1 DAY), INTERVAL 45 MINUTE)),
(CURDATE(), 'Sabah', 25, 25, 5, 1, FALSE, DATE_SUB(NOW(), INTERVAL 1 HOUR), DATE_SUB(NOW(), INTERVAL 35 MINUTE));

-- Örnek mikro mola kayıtları
INSERT INTO micro_breaks (session_id, break_date, time_slot, break_type, duration_sec, return_difficulty) VALUES
(NULL, DATE_SUB(CURDATE(), INTERVAL 4 DAY), 'Sabah', 'Nefes', 45, 'Kolay'),
(NULL, DATE_SUB(CURDATE(), INTERVAL 3 DAY), 'Öğleden Sonra', 'Esneme', 60, 'Orta'),
(NULL, DATE_SUB(CURDATE(), INTERVAL 2 DAY), 'Akşam', 'Göz Dinlendirme', 45, 'Kolay'),
(NULL, DATE_SUB(CURDATE(), INTERVAL 1 DAY), 'Sabah', 'Nefes', 45, 'Kolay'),
(NULL, CURDATE(), 'Sabah', 'Nefes', 45, 'Kolay');

-- Maskot başlangıç yiyecek & seviye verisi
UPDATE mascot_pet_state
SET level = 2, xp = 45, hunger = 70, happiness = 82, mood = 'happy', bamboo_count = 3, apple_count = 2, berry_count = 1, total_feeds = 4
WHERE id = 1;
