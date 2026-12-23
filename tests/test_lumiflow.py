"""LumiFlow kapsamlı birim, şema, API ve güvenlik testleri (unittest)."""

from contextlib import contextmanager
from datetime import date, datetime
import json
from pathlib import Path
import unittest
from unittest.mock import patch

from fastapi import HTTPException
from pydantic import ValidationError

from app import main, mascot_engine, schemas


class FakeCursor:
    """MySQL DictCursor davranışını taklit eden hafif test imleci."""

    def __init__(self, fetchone_queue=None, fetchall_queue=None, rowcount=1, lastrowid=1):
        self.fetchone_queue = list(fetchone_queue or [])
        self.fetchall_queue = list(fetchall_queue or [])
        self.rowcount = rowcount
        self.lastrowid = lastrowid
        self.executed = []

    def execute(self, query, params=None):
        self.executed.append((query, params))

    def fetchone(self):
        return self.fetchone_queue.pop(0) if self.fetchone_queue else None

    def fetchall(self):
        return self.fetchall_queue.pop(0) if self.fetchall_queue else []

    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc, tb):
        return False


class FakeConnection:
    def __init__(self, cursor: FakeCursor):
        self._cursor = cursor

    def cursor(self):
        return self._cursor


class TestMascotEngine(unittest.TestCase):
    def test_recommend_rhythm_soft_mode(self):
        rec = mascot_engine.recommend_rhythm(energy=2, focus=4)
        self.assertTrue(rec.soft_mode_active)
        self.assertEqual(rec.focus_min, 15)
        self.assertEqual(rec.break_min, 5)
        self.assertEqual(rec.mascot_mood, "gentle")
        self.assertGreaterEqual(len(rec.micro_tasks), 3)

    def test_recommend_rhythm_deep_flow(self):
        rec = mascot_engine.recommend_rhythm(energy=5, focus=4)
        self.assertFalse(rec.soft_mode_active)
        self.assertEqual(rec.focus_min, 45)
        self.assertEqual(rec.break_min, 10)
        self.assertEqual(rec.mascot_mood, "focused")
        self.assertEqual(rec.micro_tasks, [])

    def test_recommend_rhythm_balanced(self):
        rec = mascot_engine.recommend_rhythm(energy=3, focus=3)
        self.assertFalse(rec.soft_mode_active)
        self.assertEqual(rec.focus_min, 25)
        self.assertEqual(rec.break_min, 5)
        self.assertEqual(rec.mascot_mood, "calm")

    def test_weekly_insight_empty(self):
        msg = mascot_engine.generate_weekly_insight([])
        self.assertIn("Henüz haftalık ritim verisi oluşmadı", msg)

    def test_weekly_insight_with_rows_and_break(self):
        rows = [
            {"time_slot": "Sabah", "avg_focus": 4.6, "best_recovery_break": "Nefes"},
            {"time_slot": "Akşam", "avg_focus": 3.1, "best_recovery_break": "Esneme"},
        ]
        msg = mascot_engine.generate_weekly_insight(rows, top_easy_break="Nefes")
        self.assertIn("Sabah", msg)
        self.assertIn("4.6/5", msg)
        self.assertIn("Nefes", msg)

    def test_evaluate_and_award_badges(self):
        cur = FakeCursor(
            fetchone_queue=[
                {"completed_cnt": 1, "eye_cnt": 5},  # FIRST_FOCUS & EYE_HERO
                {"has_checkin": 1, "has_session": 0},  # EVENING_BALANCER
                {"active_days": 5},  # WEEKLY_STREAK
                {"easy_cnt": 5},  # BREAK_MASTER
            ],
            fetchall_queue=[
                [
                    {
                        "id": 1,
                        "code": "FIRST_FOCUS",
                        "title": "İlk Odak Bloğu",
                        "description": "İlk oturum",
                        "mascot_celebration": "Harika!",
                        "icon_key": "seedling",
                    }
                ]
            ],
            rowcount=1,
        )
        earned = mascot_engine.evaluate_and_award_badges(cur)
        self.assertEqual(len(earned), 1)
        self.assertEqual(earned[0].code, "FIRST_FOCUS")


class TestSchemas(unittest.TestCase):
    def test_checkin_bounds(self):
        with self.assertRaises(ValidationError):
            schemas.CheckinCreate(time_slot="Sabah", energy_level=0, focus_score=3)
        with self.assertRaises(ValidationError):
            schemas.CheckinCreate(time_slot="Sabah", energy_level=3, focus_score=6)
        with self.assertRaises(ValidationError):
            schemas.CheckinCreate(time_slot="Öğle", energy_level=3, focus_score=3)

    def test_micro_task_update_bounds(self):
        with self.assertRaises(ValidationError):
            schemas.CheckinMicroTaskUpdate(selected_micro_task="")


class TestApiEndpoints(unittest.TestCase):
    def _mock_db(self, cursor: FakeCursor):
        @contextmanager
        def _fake_get_db():
            yield FakeConnection(cursor)

        return patch.object(main, "get_db", _fake_get_db)

    def test_checkin_and_micro_task_patch(self):
        cur = FakeCursor(
            fetchone_queue=[
                {"completed_cnt": 0, "eye_cnt": 0},
                {"has_checkin": 0, "has_session": 0},
                {"active_days": 1},
                {"easy_cnt": 0},
            ],
            lastrowid=42,
        )
        with self._mock_db(cur):
            res = main.create_checkin(
                schemas.CheckinCreate(
                    time_slot="Akşam",
                    energy_level=2,
                    focus_score=3,
                )
            )
        self.assertEqual(res.id, 42)
        self.assertTrue(res.soft_mode_active)
        self.assertEqual(res.recommendation.focus_min, 15)

        patch_cur = FakeCursor(fetchone_queue=[{"id": 42}])
        with self._mock_db(patch_cur):
            patched = main.update_checkin_micro_task(
                42,
                schemas.CheckinMicroTaskUpdate(
                    selected_micro_task="Bugünün 3 maddelik mini özetini çıkarma"
                ),
            )
        self.assertEqual(patched["id"], 42)
        self.assertIn("3 maddelik", patched["selected_micro_task"])

        missing_cur = FakeCursor(fetchone_queue=[])
        with self._mock_db(missing_cur):
            with self.assertRaises(HTTPException) as ctx:
                main.update_checkin_micro_task(
                    999,
                    schemas.CheckinMicroTaskUpdate(selected_micro_task="Test"),
                )
            self.assertEqual(ctx.exception.status_code, 404)

    def test_today_summary_endpoint(self):
        cur = FakeCursor(
            fetchone_queue=[
                {"completed_sessions": 2, "total_focus_min": 50, "total_eye_rests": 2},
                {"total_breaks": 3},
                {"energy_level": 4, "focus_score": 4, "soft_mode_active": 0},
            ]
        )
        with self._mock_db(cur):
            summary = main.get_today_summary()
        self.assertEqual(summary.total_focus_min, 50)
        self.assertEqual(summary.completed_sessions, 2)
        self.assertEqual(summary.total_eye_rests, 2)
        self.assertEqual(summary.total_breaks, 3)
        self.assertFalse(summary.soft_mode_active)

    def test_export_weekly_trends_csv_and_json(self):
        sample_rows = [
            {
                "session_date": date(2026, 12, 16),
                "day_name": "Wednesday",
                "time_slot": "Sabah",
                "total_sessions": 1,
                "total_focus_min": 25,
                "avg_energy": 4.0,
                "avg_focus": 4.0,
                "total_eye_rests": 1,
                "best_recovery_break": "Nefes",
            }
        ]
        csv_cur = FakeCursor(fetchall_queue=[sample_rows])
        with self._mock_db(csv_cur):
            csv_resp = main.export_weekly_trends(format="csv")
        self.assertEqual(csv_resp.media_type, "text/csv; charset=utf-8")
        self.assertIn("Sabah", csv_resp.body.decode("utf-8"))

        json_cur = FakeCursor(fetchall_queue=[sample_rows])
        with self._mock_db(json_cur):
            json_resp = main.export_weekly_trends(format="json")
        self.assertEqual(json_resp.media_type, "application/json; charset=utf-8")
        parsed = json.loads(json_resp.body.decode("utf-8"))
        self.assertEqual(len(parsed), 1)
        self.assertEqual(parsed[0]["best_recovery_break"], "Nefes")

    def test_mascot_pet_feed_and_mood_events(self):
        initial_row = {
            "id": 1,
            "pet_name": "Lumi",
            "level": 1,
            "xp": 90,
            "hunger": 50,
            "happiness": 60,
            "mood": "calm",
            "bamboo_count": 2,
            "apple_count": 1,
            "berry_count": 0,
            "total_feeds": 0,
        }
        updated_row = {
            **initial_row,
            "level": 2,
            "xp": 5,
            "hunger": 70,
            "happiness": 72,
            "mood": "celebrate",
            "bamboo_count": 1,
            "total_feeds": 1,
        }
        feed_cur = FakeCursor(fetchone_queue=[initial_row, updated_row])
        with self._mock_db(feed_cur):
            res = main.feed_mascot(schemas.FeedMascotRequest(food_type="bamboo"))
        self.assertTrue(res.leveled_up)
        self.assertEqual(res.mascot_mood, "celebrate")
        self.assertEqual(res.pet.level, 2)
        self.assertEqual(res.pet.bamboo_count, 1)

        angry_row = {**updated_row, "happiness": 60, "mood": "angry"}
        mood_cur = FakeCursor(fetchone_queue=[updated_row, angry_row])
        with self._mock_db(mood_cur):
            mood_res = main.trigger_mascot_mood_event(
                schemas.MoodEventRequest(event_type="session_aborted")
            )
        self.assertEqual(mood_res.mascot_mood, "angry")
        self.assertIn("küstü", mood_res.mascot_message)

    def test_frontend_asset_budget_and_security(self):
        root = Path(__file__).resolve().parent.parent
        self.assertTrue((root / "static" / "img" / "lumi-panda.jpg").exists())
        total_bytes = sum(
            p.stat().st_size
            for p in [
                root / "templates" / "index.html",
                root / "static" / "css" / "tokens.css",
                root / "static" / "css" / "app.css",
                root / "static" / "js" / "mascot.js",
                root / "static" / "js" / "checkin.js",
                root / "static" / "js" / "timer.js",
                root / "static" / "js" / "insights.js",
            ]
        )
        self.assertLess(total_bytes, 150 * 1024, "Sayfa varlık boyutu 150 KB altında olmalı")

        # SQL f-string kontrolü
        for py_file in (root / "app").glob("*.py"):
            content = py_file.read_text(encoding="utf-8")
            self.assertNotIn('f"SELECT', content)
            self.assertNotIn("f'SELECT", content)


if __name__ == "__main__":
    unittest.main()
