"""Lumi maskot karar motoru: ritim önerisi, Yumuşak Mod, rozetler ve haftalık içgörü."""

from typing import Any, Optional

from pymysql.cursors import DictCursor

from app.schemas import BadgeOut, ReturnDifficulty, RhythmRecommendation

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
