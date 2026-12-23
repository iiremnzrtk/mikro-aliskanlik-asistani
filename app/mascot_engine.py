"""Lumi maskot karar motoru: ritim önerisi, Yumuşak Mod, rozetler ve haftalık içgörü."""

from datetime import datetime
from typing import Any, Optional

from pymysql.cursors import DictCursor

from app.schemas import (
    BadgeOut,
    FoodType,
    MascotMood,
    MascotPetStateOut,
    MoodEventType,
    ReturnDifficulty,
    RhythmRecommendation,
    SessionRewardOut,
)

SOFT_MODE_TASKS: list[str] = [
    "Sadece 10 dakikalık eski not/kart gözden geçirme",
    "Klasör veya masaüstü dosyalarını hafifçe düzenleme",
    "Bugünün 3 maddelik mini özetini çıkarma",
]


def recommend_rhythm(energy: int, focus: int) -> RhythmRecommendation:
    """Enerji ve odak puanına göre çalışma ritmi ve maskot ruh halini belirler."""
    if energy <= 2 or focus <= 2:
        return RhythmRecommendation(
            mode_name="Yumuşak / Düşük Enerji Modu",
            focus_min=15,
            break_min=5,
            soft_mode_active=True,
            mascot_mood="gentle",
            mascot_message=(
                "Bugün enerjini zorlamıyoruz. 15 dakikalık nazik bir adımla "
                "başlayıp 5 dakika dinlenelim; istersen aşağıdaki hafif görevlerden birini seçebilirsin."
            ),
            micro_tasks=list(SOFT_MODE_TASKS),
        )

    if energy >= 4 and focus >= 4:
        return RhythmRecommendation(
            mode_name="Derin Akış Modu",
            focus_min=45,
            break_min=10,
            soft_mode_active=False,
            mascot_mood="focused",
            mascot_message=(
                "Enerjin ve odağın harika görünüyor! 45 dakikalık derin akış "
                "bloğu ve ardından 10 dakikalık yenilenme molası seni bekliyor."
            ),
            micro_tasks=[],
        )

    return RhythmRecommendation(
        mode_name="Dengeli Ritim",
        focus_min=25,
        break_min=5,
        soft_mode_active=False,
        mascot_mood="calm",
        mascot_message=(
            "Dengeli ve sürdürülebilir bir tempodayız. 25 dakika odaklanıp "
            "5 dakika kısa bir mola vererek ritmimizi koruyalım."
        ),
        micro_tasks=[],
    )


def get_break_feedback_message(break_type: str, return_difficulty: ReturnDifficulty) -> str:
    """Mola sonrası geri dönüş zorluğuna göre yargılamayan maskot mesajı döner."""
    if return_difficulty == "Kolay":
        return f"{break_type} molası zihnini harika tazeledi! Akışa yumuşakça geri döndün ✨"
    if return_difficulty == "Orta":
        return f"{break_type} molası sonrası ritmini tekrar yakalıyorsun, acele etme 🌸"
    return (
        f"{break_type} sonrası dönüş biraz zorladıysa sorun değil; "
        "istersen bir sonraki blokta Yumuşak Modu deneyebiliriz 💜"
    )


def generate_weekly_insight(
    trend_rows: list[dict[str, Any]],
    top_easy_break: Optional[str] = None,
) -> str:
    """v_weekly_slot_trends satırlarından ve mola verisinden tek cümlelik içgörü üretir."""
    if not trend_rows:
        return (
            "Henüz haftalık ritim verisi oluşmadı; ilk odak oturumunla birlikte "
            "sana özel saat ve mola içgörünü burada paylaşacağım ✨"
        )

    slot_focus_totals: dict[str, list[float]] = {}
    fallback_breaks: dict[str, int] = {}

    for row in trend_rows:
        slot = row.get("time_slot")
        avg_focus = row.get("avg_focus")
        if slot and avg_focus is not None:
            slot_focus_totals.setdefault(slot, []).append(float(avg_focus))
        best_break = row.get("best_recovery_break")
        if best_break:
            fallback_breaks[best_break] = fallback_breaks.get(best_break, 0) + 1

    best_slot: Optional[str] = None
    best_slot_avg: float = -1.0
    for slot, values in slot_focus_totals.items():
        mean_val = sum(values) / len(values)
        if mean_val > best_slot_avg:
            best_slot_avg = mean_val
            best_slot = slot

    chosen_break = top_easy_break
    if not chosen_break and fallback_breaks:
        chosen_break = max(fallback_breaks, key=lambda k: fallback_breaks[k])

    if best_slot and chosen_break:
        return (
            f"Bu hafta en yüksek odak ortalamanı {best_slot} diliminde yakaladın ({best_slot_avg:.1f}/5) "
            f"ve işe en kolay dönüşü {chosen_break} molalarıyla sağladın ✨"
        )
    if best_slot:
        return (
            f"Bu hafta en yüksek odak ortalamanı {best_slot} diliminde yakaladın ({best_slot_avg:.1f}/5); "
            "önemli işlerini bu saatlere denk getirmek ritmini güçlendirebilir 🌸"
        )
    if chosen_break:
        return (
            f"Bu hafta molalardan işe en kolay geri dönüşü {chosen_break} molalarıyla sağladın; "
            "bu mikro molayı rutininin merkezine alabilirsin 🫧"
        )

    return "Haftalık odak ve mola kayıtların birikiyor; düzenli check-in ile ritmin daha da netleşecek 💜"


def _check_badge_conditions(cur: DictCursor) -> set[str]:
    """Veritabanındaki güncel durumdan hak edilen rozet kodlarını hesaplar."""
    eligible: set[str] = set()

    cur.execute(
        "SELECT COUNT(*) AS completed_cnt, COALESCE(SUM(eye_rest_2020_count), 0) AS eye_cnt "
        "FROM sessions WHERE completed = TRUE"
    )
    session_stats = cur.fetchone() or {}
    if int(session_stats.get("completed_cnt") or 0) >= 1:
        eligible.add("FIRST_FOCUS")
    if int(session_stats.get("eye_cnt") or 0) >= 5:
        eligible.add("EYE_HERO")

    cur.execute(
        "SELECT EXISTS("
        "  SELECT 1 FROM daily_checkins "
        "  WHERE time_slot = %s AND soft_mode_active = TRUE"
        ") AS has_checkin, "
        "EXISTS("
        "  SELECT 1 FROM sessions "
        "  WHERE time_slot = %s AND is_soft_mode = TRUE AND completed = TRUE"
        ") AS has_session",
        ("Akşam", "Akşam"),
    )
    evening_row = cur.fetchone() or {}
    if evening_row.get("has_checkin") or evening_row.get("has_session"):
        eligible.add("EVENING_BALANCER")

    cur.execute(
        "SELECT COUNT(DISTINCT active_date) AS active_days FROM ("
        "  SELECT session_date AS active_date FROM sessions "
        "  WHERE session_date >= DATE_SUB(CURDATE(), INTERVAL 6 DAY) "
        "  UNION "
        "  SELECT break_date AS active_date FROM micro_breaks "
        "  WHERE break_date >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)"
        ") AS days_union"
    )
    streak_row = cur.fetchone() or {}
    if int(streak_row.get("active_days") or 0) >= 5:
        eligible.add("WEEKLY_STREAK")

    cur.execute(
        "SELECT COUNT(*) AS easy_cnt FROM micro_breaks WHERE return_difficulty = %s",
        ("Kolay",),
    )
    break_row = cur.fetchone() or {}
    if int(break_row.get("easy_cnt") or 0) >= 5:
        eligible.add("BREAK_MASTER")

    return eligible


def evaluate_and_award_badges(cur: DictCursor) -> list[BadgeOut]:
    """Yeni kazanılan rozetleri user_badges tablosuna ekler ve listesini döner."""
    eligible_codes = _check_badge_conditions(cur)
    if not eligible_codes:
        return []

    cur.execute(
        "SELECT b.id, b.code, b.title, b.description, b.mascot_celebration, b.icon_key "
        "FROM badges b "
        "LEFT JOIN user_badges ub ON ub.badge_id = b.id "
        "WHERE ub.id IS NULL"
    )
    unearned_badges = cur.fetchall()

    newly_earned: list[BadgeOut] = []
    for badge in unearned_badges:
        if badge["code"] in eligible_codes:
            cur.execute(
                "INSERT IGNORE INTO user_badges (badge_id) VALUES (%s)",
                (badge["id"],),
            )
            if cur.rowcount > 0:
                newly_earned.append(
                    BadgeOut(
                        code=badge["code"],
                        title=badge["title"],
                        description=badge["description"],
                        mascot_celebration=badge["mascot_celebration"],
                        icon_key=badge["icon_key"],
                    )
                )

    return newly_earned


FOOD_CONFIG: dict[FoodType, dict[str, Any]] = {
    "bamboo": {
        "col": "bamboo_count",
        "label": "Taze Bambu Yaprağı",
        "hunger": 20,
        "happiness": 12,
        "xp": 15,
        "reaction": "Kıtır kıtır taze bambu! Kızıl Pandan Lumi çok mutlu oldu 🎋✨",
    },
    "apple": {
        "col": "apple_count",
        "label": "Tatlı Kırmızı Elma",
        "hunger": 30,
        "happiness": 20,
        "xp": 25,
        "reaction": "Mis gibi elma! Lumi yanaklarını şişirip keyifle çiğniyor 🍎💛",
    },
    "berry": {
        "col": "berry_count",
        "label": "Altın Çilek",
        "hunger": 45,
        "happiness": 30,
        "xp": 45,
        "reaction": "Vay canına, Altın Çilek! Lumi sevinçten zıplıyor 🍓🌟",
    },
}


def compute_xp_to_next(level: int) -> int:
    return max(100, level * 100)


def derive_pet_mood(hunger: int, happiness: int) -> MascotMood:
    if hunger <= 15 or happiness <= 20:
        return "angry"
    if hunger < 40 or happiness < 45:
        return "sad"
    if hunger >= 70 and happiness >= 75:
        return "happy"
    return "calm"


def _row_to_pet_out(row: dict[str, Any], mood_override: Optional[MascotMood] = None) -> MascotPetStateOut:
    level = int(row.get("level") or 1)
    hunger = max(0, min(100, int(row.get("hunger") or 0)))
    happiness = max(0, min(100, int(row.get("happiness") or 0)))
    mood: MascotMood = mood_override or row.get("mood") or derive_pet_mood(hunger, happiness)
    return MascotPetStateOut(
        pet_name=row.get("pet_name") or "Lumi",
        level=level,
        xp=int(row.get("xp") or 0),
        xp_to_next=compute_xp_to_next(level),
        hunger=hunger,
        happiness=happiness,
        mood=mood,
        bamboo_count=int(row.get("bamboo_count") or 0),
        apple_count=int(row.get("apple_count") or 0),
        berry_count=int(row.get("berry_count") or 0),
        total_feeds=int(row.get("total_feeds") or 0),
    )


def ensure_pet_state(cur: DictCursor) -> dict[str, Any]:
    cur.execute("SELECT * FROM mascot_pet_state WHERE id = 1")
    row = cur.fetchone()
    if row:
        return row
    cur.execute(
        "INSERT IGNORE INTO mascot_pet_state "
        "(id, pet_name, level, xp, hunger, happiness, mood, bamboo_count, apple_count, berry_count, total_feeds) "
        "VALUES (1, %s, 1, 20, 65, 75, %s, 2, 1, 0, 0)",
        ("Lumi", "calm"),
    )
    cur.execute("SELECT * FROM mascot_pet_state WHERE id = 1")
    return cur.fetchone() or {
        "id": 1,
        "pet_name": "Lumi",
        "level": 1,
        "xp": 20,
        "hunger": 65,
        "happiness": 75,
        "mood": "calm",
        "bamboo_count": 2,
        "apple_count": 1,
        "berry_count": 0,
        "total_feeds": 0,
    }


def _apply_xp_and_level(level: int, xp: int, gained_xp: int) -> tuple[int, int, bool]:
    new_xp = xp + gained_xp
    new_level = level
    leveled_up = False
    while new_xp >= compute_xp_to_next(new_level):
        new_xp -= compute_xp_to_next(new_level)
        new_level += 1
        leveled_up = True
    return new_level, new_xp, leveled_up


def award_session_rewards(
    cur: DictCursor, actual_focus_min: int, eye_rest_count: int
) -> tuple[SessionRewardOut, MascotPetStateOut]:
    row = ensure_pet_state(cur)
    bamboo = 1 if actual_focus_min >= 5 else 0
    apple = 1 if actual_focus_min >= 25 else 0
    berry = 1 if actual_focus_min >= 45 else 0
    if actual_focus_min >= 45:
        bamboo += 1

    xp_gained = max(5, actual_focus_min) + (eye_rest_count * 5)
    new_level, new_xp, _ = _apply_xp_and_level(int(row["level"]), int(row["xp"]), xp_gained)
    new_hunger = max(0, int(row["hunger"]) - 5)
    new_happiness = min(100, int(row["happiness"]) + 10)
    new_mood = derive_pet_mood(new_hunger, new_happiness)

    cur.execute(
        "UPDATE mascot_pet_state SET "
        "level = %s, xp = %s, hunger = %s, happiness = %s, mood = %s, "
        "bamboo_count = bamboo_count + %s, apple_count = apple_count + %s, berry_count = berry_count + %s "
        "WHERE id = 1",
        (new_level, new_xp, new_hunger, new_happiness, new_mood, bamboo, apple, berry),
    )
    updated = ensure_pet_state(cur)
    return (
        SessionRewardOut(
            xp_gained=xp_gained,
            bamboo_gained=bamboo,
            apple_gained=apple,
            berry_gained=berry,
        ),
        _row_to_pet_out(updated),
    )


def feed_pet(cur: DictCursor, food_type: FoodType) -> tuple[MascotPetStateOut, MascotMood, str, bool]:
    row = ensure_pet_state(cur)
    cfg = FOOD_CONFIG[food_type]
    col = cfg["col"]
    if int(row.get(col) or 0) <= 0:
        raise ValueError(f"Envanterde {cfg['label']} kalmadı! Yeni bir odak oturumu tamamlayarak kazanabilirsin.")

    new_hunger = min(100, int(row["hunger"]) + cfg["hunger"])
    new_happiness = min(100, int(row["happiness"]) + cfg["happiness"])
    new_level, new_xp, leveled_up = _apply_xp_and_level(
        int(row["level"]), int(row["xp"]), cfg["xp"]
    )
    new_mood: MascotMood = "celebrate" if leveled_up else "happy"

    cur.execute(
        f"UPDATE mascot_pet_state SET "
        f"level = %s, xp = %s, hunger = %s, happiness = %s, mood = %s, "
        f"{col} = {col} - 1, total_feeds = total_feeds + 1, last_fed_at = %s "
        f"WHERE id = 1",
        (new_level, new_xp, new_hunger, new_happiness, new_mood, datetime.now()),
    )
    updated = ensure_pet_state(cur)
    msg = (
        f"Seviye {new_level} oldu! 🎉 {cfg['reaction']}"
        if leveled_up
        else cfg["reaction"]
    )
    return _row_to_pet_out(updated, mood_override=new_mood), new_mood, msg, leveled_up


def apply_mood_event(
    cur: DictCursor, event_type: MoodEventType
) -> tuple[MascotPetStateOut, MascotMood, str]:
    row = ensure_pet_state(cur)
    hunger = int(row["hunger"])
    happiness = int(row["happiness"])

    if event_type == "pet":
        happiness = min(100, happiness + 4)
        mood: MascotMood = "happy" if happiness >= 60 else "calm"
        msg = "Lumi başını okşamanı çok sevdi! Mırıl mırıl keyfi yerine geldi 🐾💜"
    else:
        happiness = max(0, happiness - 12)
        mood = "angry"
        msg = "Hey! Odak oturumunu yarıda bıraktın, Kızıl Pandan birazcık küstü 😤🎋"

    cur.execute(
        "UPDATE mascot_pet_state SET happiness = %s, mood = %s WHERE id = 1",
        (happiness, mood),
    )
    updated = ensure_pet_state(cur)
    return _row_to_pet_out(updated, mood_override=mood), mood, msg
