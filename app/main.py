"""LumiFlow FastAPI uygulaması ve REST API uç noktaları."""

from datetime import date, datetime
import os
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
import pymysql

from app.database import get_db
from app.mascot_engine import (
    evaluate_and_award_badges,
    generate_weekly_insight,
    get_break_feedback_message,
    recommend_rhythm,
)
from app.schemas import (
    BadgeOut,
    CheckinCreate,
    CheckinResponse,
    MicroBreakCreate,
    MicroBreakResponse,
    SessionCompleteCreate,
    SessionCompleteResponse,
    SessionStartCreate,
    SessionStartResponse,
    WeeklyTrendRow,
    WeeklyTrendsResponse,
)

BASE_DIR = Path(__file__).resolve().parent.parent
TEMPLATES_DIR = BASE_DIR / "templates"
STATIC_DIR = BASE_DIR / "static"

app = FastAPI(
    title="LumiFlow - Mikro-Alışkanlık & Enerji Denge Asistanı",
    version="0.2.0",
)

app_env = os.getenv("APP_ENV", "development")
allowed_origins = (
    ["http://127.0.0.1:8000", "http://localhost:8000"]
    if app_env == "development"
    else []
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

if STATIC_DIR.exists():
    app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")

templates = Jinja2Templates(directory=str(TEMPLATES_DIR))


@app.get("/", response_class=HTMLResponse)
def read_root(request: Request) -> HTMLResponse:
    """Ana HTML arayüzünü döndürür."""
    index_path = TEMPLATES_DIR / "index.html"
    if index_path.exists():
        return templates.TemplateResponse("index.html", {"request": request})
    return HTMLResponse(
        content=(
            "<!doctype html><html lang='tr'><head><meta charset='utf-8'>"
            "<title>LumiFlow API</title></head>"
            "<body style='font-family:sans-serif;background:#FCFBF9;color:#3B2D4A;padding:2rem;'>"
            "<h1>LumiFlow Backend Hazır</h1>"
            "<p>API dokümantasyonu için <a href='/docs'>/docs</a> adresini ziyaret edin.</p>"
            "</body></html>"
        )
    )


@app.get("/health")
def health_check() -> dict[str, str]:
    """Uygulama sağlık durumunu döner."""
    return {"status": "ok"}


@app.post("/api/checkin", response_model=CheckinResponse)
def create_checkin(payload: CheckinCreate) -> CheckinResponse:
    """Günlük enerji/odak check-in kaydı oluşturur ve maskot ritim önerisi döner."""
    checkin_date = payload.checkin_date or date.today()
    recommendation = recommend_rhythm(payload.energy_level, payload.focus_score)

    try:
        with get_db() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    "INSERT INTO daily_checkins "
                    "(checkin_date, time_slot, energy_level, focus_score, soft_mode_active, selected_micro_task) "
                    "VALUES (%s, %s, %s, %s, %s, %s)",
                    (
                        checkin_date,
                        payload.time_slot,
                        payload.energy_level,
                        payload.focus_score,
                        recommendation.soft_mode_active,
                        payload.selected_micro_task,
                    ),
                )
                checkin_id = cur.lastrowid
                evaluate_and_award_badges(cur)
    except pymysql.MySQLError as exc:
        raise HTTPException(
            status_code=500,
            detail="Veritabanı işlemi sırasında bir hata oluştu.",
        ) from exc

    return CheckinResponse(
        id=checkin_id,
        checkin_date=checkin_date,
        time_slot=payload.time_slot,
        energy_level=payload.energy_level,
        focus_score=payload.focus_score,
        soft_mode_active=recommendation.soft_mode_active,
        selected_micro_task=payload.selected_micro_task,
        recommendation=recommendation,
    )


@app.post("/api/sessions/start", response_model=SessionStartResponse)
def start_session(payload: SessionStartCreate) -> SessionStartResponse:
    """Yeni bir odak oturumu başlatır."""
    session_date = payload.session_date or date.today()
    started_at = datetime.now()

    try:
        with get_db() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    "INSERT INTO sessions "
                    "(session_date, time_slot, planned_focus_min, planned_break_min, is_soft_mode, completed, started_at) "
                    "VALUES (%s, %s, %s, %s, %s, %s, %s)",
                    (
                        session_date,
                        payload.time_slot,
                        payload.planned_focus_min,
                        payload.planned_break_min,
                        payload.is_soft_mode,
                        False,
                        started_at,
                    ),
                )
                session_id = cur.lastrowid
    except pymysql.MySQLError as exc:
        raise HTTPException(
            status_code=500,
            detail="Oturum başlatılırken bir veritabanı hatası oluştu.",
        ) from exc

    return SessionStartResponse(
        id=session_id,
        session_date=session_date,
        time_slot=payload.time_slot,
        planned_focus_min=payload.planned_focus_min,
        planned_break_min=payload.planned_break_min,
        is_soft_mode=payload.is_soft_mode,
        started_at=started_at,
    )


@app.post("/api/sessions/{session_id}/complete", response_model=SessionCompleteResponse)
def complete_session(
    session_id: int, payload: SessionCompleteCreate
) -> SessionCompleteResponse:
    """Odak oturumunu tamamlar, 20-20-20 sayacını kaydeder ve yeni rozetleri döner."""
    ended_at = datetime.now()

    try:
        with get_db() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    "SELECT id FROM sessions WHERE id = %s",
                    (session_id,),
                )
                if not cur.fetchone():
                    raise HTTPException(status_code=404, detail="Oturum bulunamadı.")

                cur.execute(
                    "UPDATE sessions "
                    "SET actual_focus_min = %s, eye_rest_2020_count = %s, completed = TRUE, ended_at = %s "
                    "WHERE id = %s",
                    (
                        payload.actual_focus_min,
                        payload.eye_rest_2020_count,
                        ended_at,
                        session_id,
                    ),
                )
                newly_earned = evaluate_and_award_badges(cur)
    except HTTPException:
        raise
    except pymysql.MySQLError as exc:
        raise HTTPException(
            status_code=500,
            detail="Oturum tamamlanırken bir veritabanı hatası oluştu.",
        ) from exc

    if newly_earned:
        mascot_mood = "celebrate"
        mascot_message = newly_earned[0].mascot_celebration
    else:
        mascot_mood = "calm"
        mascot_message = (
            f"{payload.actual_focus_min} dakikalık odak bloğunu tamamladın! "
            "Şimdi kısa bir mola verip zihnini dinlendirebilirsin 🌸"
        )

    return SessionCompleteResponse(
        id=session_id,
        completed=True,
        actual_focus_min=payload.actual_focus_min,
        eye_rest_2020_count=payload.eye_rest_2020_count,
        ended_at=ended_at,
        newly_earned_badges=newly_earned,
        mascot_mood=mascot_mood,
        mascot_message=mascot_message,
    )


@app.post("/api/breaks", response_model=MicroBreakResponse)
def create_micro_break(payload: MicroBreakCreate) -> MicroBreakResponse:
    """Mikro mola türünü ve işe geri dönüş zorluğunu kaydeder."""
    break_date = payload.break_date or date.today()

    try:
        with get_db() as conn:
            with conn.cursor() as cur:
                if payload.session_id is not None:
                    cur.execute(
                        "SELECT id FROM sessions WHERE id = %s",
                        (payload.session_id,),
                    )
                    if not cur.fetchone():
                        raise HTTPException(
                            status_code=404, detail="Bağlı oturum bulunamadı."
                        )

                cur.execute(
                    "INSERT INTO micro_breaks "
                    "(session_id, break_date, time_slot, break_type, duration_sec, return_difficulty) "
                    "VALUES (%s, %s, %s, %s, %s, %s)",
                    (
                        payload.session_id,
                        break_date,
                        payload.time_slot,
                        payload.break_type,
                        payload.duration_sec,
                        payload.return_difficulty,
                    ),
                )
                break_id = cur.lastrowid
                newly_earned = evaluate_and_award_badges(cur)
    except HTTPException:
        raise
    except pymysql.MySQLError as exc:
        raise HTTPException(
            status_code=500,
            detail="Mikro mola kaydedilirken bir veritabanı hatası oluştu.",
        ) from exc

    mascot_message = get_break_feedback_message(
        payload.break_type, payload.return_difficulty
    )

    return MicroBreakResponse(
        id=break_id,
        session_id=payload.session_id,
        break_date=break_date,
        time_slot=payload.time_slot,
        break_type=payload.break_type,
        duration_sec=payload.duration_sec,
        return_difficulty=payload.return_difficulty,
        newly_earned_badges=newly_earned,
        mascot_message=mascot_message,
    )


@app.get("/api/trends/weekly", response_model=WeeklyTrendsResponse)
def get_weekly_trends() -> WeeklyTrendsResponse:
    """7 günlük trend satırlarını, maskot içgörüsünü ve rozetleri döner."""
    try:
        with get_db() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    "SELECT session_date, day_name, time_slot, total_sessions, "
                    "total_focus_min, avg_energy, avg_focus, total_eye_rests, best_recovery_break "
                    "FROM v_weekly_slot_trends "
                    "ORDER BY session_date DESC, FIELD(time_slot, 'Sabah', 'Öğleden Sonra', 'Akşam', 'Gece')"
                )
                raw_rows = cur.fetchall()

                cur.execute(
                    "SELECT break_type, "
                    "SUM(CASE WHEN return_difficulty = %s THEN 1 ELSE 0 END) / COUNT(*) AS easy_ratio "
                    "FROM micro_breaks "
                    "WHERE break_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY) "
                    "GROUP BY break_type "
                    "ORDER BY easy_ratio DESC, COUNT(*) DESC "
                    "LIMIT 1",
                    ("Kolay",),
                )
                best_break_row = cur.fetchone()
                top_easy_break = best_break_row["break_type"] if best_break_row else None

                cur.execute(
                    "SELECT b.code, b.title, b.description, b.mascot_celebration, b.icon_key, ub.earned_at "
                    "FROM badges b "
                    "LEFT JOIN user_badges ub ON ub.badge_id = b.id "
                    "ORDER BY b.id ASC"
                )
                badge_rows = cur.fetchall()
    except pymysql.MySQLError as exc:
        raise HTTPException(
            status_code=500,
            detail="Haftalık trendler alınırken bir veritabanı hatası oluştu.",
        ) from exc

    rows = [
        WeeklyTrendRow(
            session_date=r["session_date"],
            day_name=r["day_name"],
            time_slot=r["time_slot"],
            total_sessions=int(r["total_sessions"] or 0),
            total_focus_min=int(r["total_focus_min"] or 0),
            avg_energy=float(r["avg_energy"]) if r["avg_energy"] is not None else None,
            avg_focus=float(r["avg_focus"]) if r["avg_focus"] is not None else None,
            total_eye_rests=int(r["total_eye_rests"] or 0),
            best_recovery_break=r["best_recovery_break"],
        )
        for r in raw_rows
    ]

    all_badges = [BadgeOut(**b) for b in badge_rows]
    earned_badges = [b for b in all_badges if b.earned_at is not None]
    mascot_insight = generate_weekly_insight(raw_rows, top_easy_break=top_easy_break)

    return WeeklyTrendsResponse(
        rows=rows,
        mascot_insight=mascot_insight,
        earned_badges=earned_badges,
        all_badges=all_badges,
    )


@app.get("/api/badges", response_model=list[BadgeOut])
def get_badges() -> list[BadgeOut]:
    """Tüm rozetleri ve kazanılma durumlarını döner."""
    try:
        with get_db() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    "SELECT b.code, b.title, b.description, b.mascot_celebration, b.icon_key, ub.earned_at "
                    "FROM badges b "
                    "LEFT JOIN user_badges ub ON ub.badge_id = b.id "
                    "ORDER BY b.id ASC"
                )
                rows = cur.fetchall()
    except pymysql.MySQLError as exc:
        raise HTTPException(
            status_code=500,
            detail="Rozetler alınırken bir veritabanı hatası oluştu.",
        ) from exc

    return [BadgeOut(**r) for r in rows]
