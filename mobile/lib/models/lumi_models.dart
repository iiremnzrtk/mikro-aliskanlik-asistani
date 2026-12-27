/// LumiFlow çevrimdışı mobil uygulaması veri modelleri.

enum TimeSlot {
  sabah('Sabah'),
  ogledenSonra('Öğleden Sonra'),
  aksam('Akşam'),
  gece('Gece');

  const TimeSlot(this.label);
  final String label;

  static TimeSlot fromHour(int hour) {
    if (hour >= 5 && hour < 12) return TimeSlot.sabah;
    if (hour >= 12 && hour < 17) return TimeSlot.ogledenSonra;
    if (hour >= 17 && hour < 22) return TimeSlot.aksam;
    return TimeSlot.gece;
  }

  static TimeSlot fromLabel(String value) {
    return TimeSlot.values.firstWhere(
      (s) => s.label == value,
      orElse: () => TimeSlot.sabah,
    );
  }
}

enum MascotMood {
  calm('calm', 'Sakin'),
  focused('focused', 'Odaklı'),
  gentle('gentle', 'Yumuşak Mod'),
  happy('happy', 'Mutlu'),
  sad('sad', 'Üzgün'),
  angry('angry', 'Kızgın / Küsmüş'),
  eating('eating', 'Besleniyor'),
  celebrate('celebrate', 'Kutlama');

  const MascotMood(this.key, this.label);
  final String key;
  final String label;

  static MascotMood fromKey(String key) {
    return MascotMood.values.firstWhere(
      (m) => m.key == key,
      orElse: () => MascotMood.calm,
    );
  }
}

enum FoodType {
  bamboo('bamboo', 'Taze Bambu', '🎋', 20, 12, 15, 'Kıtır kıtır taze bambu! Kızıl Pandan Lumi çok mutlu oldu 🎋✨'),
  apple('apple', 'Kırmızı Elma', '🍎', 30, 20, 25, 'Mis gibi elma! Lumi yanaklarını şişirip keyifle çiğniyor 🍎💛'),
  berry('berry', 'Altın Çilek', '🍓', 45, 30, 45, 'Vay canına, Altın Çilek! Lumi sevinçten zıplıyor 🍓🌟');

  const FoodType(
    this.key,
    this.label,
    this.emoji,
    this.hungerGain,
    this.happinessGain,
    this.xpGain,
    this.reaction,
  );

  final String key;
  final String label;
  final String emoji;
  final int hungerGain;
  final int happinessGain;
  final int xpGain;
  final String reaction;
}

enum BreakType {
  nefes('Nefes', '4-7-8 Nefes Egzersizi', '🌬️', 45),
  esneme('Esneme', 'Boyun & Omuz Esnetme', '🧘', 60),
  goz('Göz Dinlendirme', '20-20-20 Uzağa Odaklanma', '👀', 45);

  const BreakType(this.label, this.title, this.emoji, this.defaultSec);
  final String label;
  final String title;
  final String emoji;
  final int defaultSec;
}

enum ReturnDifficulty {
  kolay('Kolay'),
  orta('Orta'),
  zor('Zor');

  const ReturnDifficulty(this.label);
  final String label;
}

enum MoodEventType { pet, abandon }

class RhythmRecommendation {
  const RhythmRecommendation({
    required this.modeName,
    required this.focusMin,
    required this.breakMin,
    required this.softModeActive,
    required this.mascotMood,
    required this.mascotMessage,
    required this.microTasks,
  });

  final String modeName;
  final int focusMin;
  final int breakMin;
  final bool softModeActive;
  final MascotMood mascotMood;
  final String mascotMessage;
  final List<String> microTasks;
}

class MascotPetState {
  const MascotPetState({
    required this.petName,
    required this.level,
    required this.xp,
    required this.xpToNext,
    required this.hunger,
    required this.happiness,
    required this.mood,
    required this.bambooCount,
    required this.appleCount,
    required this.berryCount,
    required this.totalFeeds,
  });

  final String petName;
  final int level;
  final int xp;
  final int xpToNext;
  final int hunger;
  final int happiness;
  final MascotMood mood;
  final int bambooCount;
  final int appleCount;
  final int berryCount;
  final int totalFeeds;

  int foodCount(FoodType type) {
    switch (type) {
      case FoodType.bamboo:
        return bambooCount;
      case FoodType.apple:
        return appleCount;
      case FoodType.berry:
        return berryCount;
    }
  }
}

class SessionReward {
  const SessionReward({
    required this.xpGained,
    required this.bambooGained,
    required this.appleGained,
    required this.berryGained,
  });

  final int xpGained;
  final int bambooGained;
  final int appleGained;
  final int berryGained;
}

class BadgeItem {
  const BadgeItem({
    required this.code,
    required this.title,
    required this.description,
    required this.mascotCelebration,
    required this.iconKey,
    required this.earned,
    this.earnedAt,
  });

  final String code;
  final String title;
  final String description;
  final String mascotCelebration;
  final String iconKey;
  final bool earned;
  final String? earnedAt;
}

class TodaySummary {
  const TodaySummary({
    required this.focusMin,
    required this.sessionsCount,
    required this.eyeRestCount,
    required this.breaksCount,
    required this.lastEnergy,
    required this.lastFocus,
  });

  final int focusMin;
  final int sessionsCount;
  final int eyeRestCount;
  final int breaksCount;
  final int? lastEnergy;
  final int? lastFocus;
}

class WeeklyTrendRow {
  const WeeklyTrendRow({
    required this.sessionDate,
    required this.dayName,
    required this.timeSlot,
    required this.totalSessions,
    required this.totalFocusMin,
    required this.avgEnergy,
    required this.avgFocus,
    required this.totalEyeRests,
    this.bestRecoveryBreak,
  });

  final String sessionDate;
  final String dayName;
  final String timeSlot;
  final int totalSessions;
  final int totalFocusMin;
  final double? avgEnergy;
  final double? avgFocus;
  final int totalEyeRests;
  final String? bestRecoveryBreak;
}

class SessionCompleteResult {
  const SessionCompleteResult({
    required this.newlyEarnedBadges,
    required this.reward,
    required this.petState,
  });

  final List<BadgeItem> newlyEarnedBadges;
  final SessionReward reward;
  final MascotPetState petState;
}
