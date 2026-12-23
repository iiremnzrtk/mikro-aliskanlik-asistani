"""FastAPI istek ve yanıt doğrulaması için Pydantic v2 şemaları."""

from datetime import date, datetime
from typing import Literal, Optional

from pydantic import BaseModel, Field

TimeSlot = Literal["Sabah", "Öğleden Sonra", "Akşam", "Gece"]
BreakType = Literal["Nefes", "Esneme", "Göz Dinlendirme"]
ReturnDifficulty = Literal["Kolay", "Orta", "Zor"]
MascotMood = Literal[
    "gentle", "focused", "calm", "celebrate", "happy", "sad", "angry", "eating"
]
FoodType = Literal["bamboo", "apple", "berry"]
MoodEventType = Literal["pet", "session_aborted"]


class CheckinCreate(BaseModel):
    checkin_date: Optional[date] = None
    time_slot: TimeSlot
    energy_level: int = Field(..., ge=1, le=5)
    focus_score: int = Field(..., ge=1, le=5)
    selected_micro_task: Optional[str] = Field(default=None, max_length=180)


class RhythmRecommendation(BaseModel):
    mode_name: str
    focus_min: int
    break_min: int
    soft_mode_active: bool
    mascot_mood: MascotMood
    mascot_message: str
    micro_tasks: list[str] = Field(default_factory=list)


class CheckinResponse(BaseModel):
    id: int
    checkin_date: date
    time_slot: TimeSlot
    energy_level: int
    focus_score: int
    soft_mode_active: bool
    selected_micro_task: Optional[str] = None
    recommendation: RhythmRecommendation


class CheckinMicroTaskUpdate(BaseModel):
    selected_micro_task: str = Field(..., min_length=1, max_length=180)


class TodaySummaryResponse(BaseModel):
    summary_date: date
    total_focus_min: int
    completed_sessions: int
    total_eye_rests: int
    total_breaks: int
    latest_energy: Optional[int] = None
    latest_focus: Optional[int] = None
    soft_mode_active: bool = False


class SessionStartCreate(BaseModel):
    session_date: Optional[date] = None
    time_slot: TimeSlot
    planned_focus_min: int = Field(default=25, ge=5, le=120)
    planned_break_min: int = Field(default=5, ge=1, le=60)
    is_soft_mode: bool = False


class SessionStartResponse(BaseModel):
    id: int
    session_date: date
    time_slot: TimeSlot
    planned_focus_min: int
    planned_break_min: int
    is_soft_mode: bool
    started_at: datetime


class SessionCompleteCreate(BaseModel):
    actual_focus_min: int = Field(..., ge=0, le=240)
    eye_rest_2020_count: int = Field(default=0, ge=0, le=50)


class BadgeOut(BaseModel):
    code: str
    title: str
    description: str
    mascot_celebration: str
    icon_key: str
    earned_at: Optional[datetime] = None


class SessionRewardOut(BaseModel):
    xp_gained: int = 0
    bamboo_gained: int = 0
    apple_gained: int = 0
    berry_gained: int = 0


class MascotPetStateOut(BaseModel):
    pet_name: str = "Lumi"
    level: int
    xp: int
    xp_to_next: int
    hunger: int
    happiness: int
    mood: MascotMood
    bamboo_count: int
    apple_count: int
    berry_count: int
    total_feeds: int


class FeedMascotRequest(BaseModel):
    food_type: FoodType


class FeedMascotResponse(BaseModel):
    pet: MascotPetStateOut
    mascot_mood: MascotMood
    mascot_message: str
    leveled_up: bool = False


class MoodEventRequest(BaseModel):
    event_type: MoodEventType


class SessionCompleteResponse(BaseModel):
    id: int
    completed: bool
    actual_focus_min: int
    eye_rest_2020_count: int
    ended_at: datetime
    newly_earned_badges: list[BadgeOut] = Field(default_factory=list)
    mascot_mood: MascotMood
    mascot_message: str
    reward: Optional[SessionRewardOut] = None
    pet: Optional[MascotPetStateOut] = None


class MicroBreakCreate(BaseModel):
    session_id: Optional[int] = Field(default=None, ge=1)
    break_date: Optional[date] = None
    time_slot: TimeSlot
    break_type: BreakType
    duration_sec: int = Field(default=60, ge=10, le=1800)
    return_difficulty: ReturnDifficulty


class MicroBreakResponse(BaseModel):
    id: int
    session_id: Optional[int] = None
    break_date: date
    time_slot: TimeSlot
    break_type: BreakType
    duration_sec: int
    return_difficulty: ReturnDifficulty
    newly_earned_badges: list[BadgeOut] = Field(default_factory=list)
    mascot_message: str


class WeeklyTrendRow(BaseModel):
    session_date: date
    day_name: str
    time_slot: TimeSlot
    total_sessions: int
    total_focus_min: int
    avg_energy: Optional[float] = None
    avg_focus: Optional[float] = None
    total_eye_rests: int
    best_recovery_break: Optional[BreakType] = None


class WeeklyTrendsResponse(BaseModel):
    rows: list[WeeklyTrendRow]
    mascot_insight: str
    earned_badges: list[BadgeOut]
    all_badges: list[BadgeOut]
