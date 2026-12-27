import '../models/lumi_models.dart';

/// Lumi maskot karar motoru: ritim önerisi, Yumuşak Mod, XP ve haftalık içgörü.
class MascotEngine {
  static const List<String> softModeTasks = [
    'Sadece 10 dakikalık eski not/kart gözden geçirme',
    'Klasör veya masaüstü dosyalarını hafifçe düzenleme',
    'Bugünün 3 maddelik mini özetini çıkarma',
  ];

  static RhythmRecommendation recommendRhythm(int energy, int focus) {
    if (energy <= 2 || focus <= 2) {
      return const RhythmRecommendation(
        modeName: 'Yumuşak / Düşük Enerji Modu',
        focusMin: 15,
        breakMin: 5,
        softModeActive: true,
        mascotMood: MascotMood.gentle,
        mascotMessage:
            'Bugün enerjini zorlamıyoruz. 15 dakikalık nazik bir adımla '
            'başlayıp 5 dakika dinlenelim; istersen aşağıdaki hafif görevlerden birini seçebilirsin.',
        microTasks: softModeTasks,
      );
    }

    if (energy >= 4 && focus >= 4) {
      return const RhythmRecommendation(
        modeName: 'Derin Akış Modu',
        focusMin: 45,
        breakMin: 10,
        softModeActive: false,
        mascotMood: MascotMood.focused,
        mascotMessage:
            'Enerjin ve odağın harika görünüyor! 45 dakikalık derin akış '
            'bloğu ve ardından 10 dakikalık yenilenme molası seni bekliyor.',
        microTasks: [],
      );
    }

    return const RhythmRecommendation(
      modeName: 'Dengeli Ritim',
      focusMin: 25,
      breakMin: 5,
      softModeActive: false,
      mascotMood: MascotMood.calm,
      mascotMessage:
          'Dengeli ve sürdürülebilir bir tempodayız. 25 dakika odaklanıp '
          '5 dakika kısa bir mola vererek ritmimizi koruyalım.',
      microTasks: [],
    );
  }

  static String getBreakFeedbackMessage(
    BreakType breakType,
    ReturnDifficulty difficulty,
  ) {
    switch (difficulty) {
      case ReturnDifficulty.kolay:
        return '${breakType.label} molası zihnini harika tazeledi! Akışa yumuşakça geri döndün ✨';
      case ReturnDifficulty.orta:
        return '${breakType.label} molası sonrası ritmini tekrar yakalıyorsun, acele etme 🌸';
      case ReturnDifficulty.zor:
        return '${breakType.label} sonrası dönüş biraz zorladıysa sorun değil; '
            'istersen bir sonraki blokta Yumuşak Modu deneyebiliriz 💜';
    }
  }

  static int computeXpToNext(int level) => level < 1 ? 100 : level * 100;

  static MascotMood derivePetMood(int hunger, int happiness) {
    if (hunger <= 15 || happiness <= 20) return MascotMood.angry;
    if (hunger < 40 || happiness < 45) return MascotMood.sad;
    if (hunger >= 70 && happiness >= 75) return MascotMood.happy;
    return MascotMood.calm;
  }

  static ({int level, int xp, bool leveledUp}) applyXpAndLevel(
    int level,
    int xp,
    int gainedXp,
  ) {
    var newXp = xp + gainedXp;
    var newLevel = level;
    var leveledUp = false;
    while (newXp >= computeXpToNext(newLevel)) {
      newXp -= computeXpToNext(newLevel);
      newLevel += 1;
      leveledUp = true;
    }
    return (level: newLevel, xp: newXp, leveledUp: leveledUp);
  }

  static SessionReward calculateSessionReward(
    int actualFocusMin,
    int eyeRestCount,
  ) {
    var bamboo = actualFocusMin >= 5 ? 1 : 0;
    final apple = actualFocusMin >= 25 ? 1 : 0;
    final berry = actualFocusMin >= 45 ? 1 : 0;
    if (actualFocusMin >= 45) bamboo += 1;

    final xpGained = (actualFocusMin < 5 ? 5 : actualFocusMin) + (eyeRestCount * 5);
    return SessionReward(
      xpGained: xpGained,
      bambooGained: bamboo,
      appleGained: apple,
      berryGained: berry,
    );
  }

  static String generateWeeklyInsight(
    List<WeeklyTrendRow> trendRows, {
    String? topEasyBreak,
  }) {
    if (trendRows.isEmpty) {
      return 'Henüz haftalık ritim verisi oluşmadı; ilk odak oturumunla birlikte '
          'sana özel saat ve mola içgörünü burada paylaşacağım ✨';
    }

    final slotFocusTotals = <String, List<double>>{};
    final fallbackBreaks = <String, int>{};

    for (final row in trendRows) {
      if (row.avgFocus != null) {
        slotFocusTotals.putIfAbsent(row.timeSlot, () => []).add(row.avgFocus!);
      }
      if (row.bestRecoveryBreak != null) {
        fallbackBreaks[row.bestRecoveryBreak!] =
            (fallbackBreaks[row.bestRecoveryBreak!] ?? 0) + 1;
      }
    }

    String? bestSlot;
    var bestSlotAvg = -1.0;
    for (final entry in slotFocusTotals.entries) {
      final mean = entry.value.reduce((a, b) => a + b) / entry.value.length;
      if (mean > bestSlotAvg) {
        bestSlotAvg = mean;
        bestSlot = entry.key;
      }
    }

    var chosenBreak = topEasyBreak;
    if (chosenBreak == null && fallbackBreaks.isNotEmpty) {
      chosenBreak = fallbackBreaks.entries
          .reduce((a, b) => a.value >= b.value ? a : b)
          .key;
    }

    if (bestSlot != null && chosenBreak != null) {
      return 'Bu hafta en yüksek odak ortalamanı $bestSlot diliminde yakaladın '
          '(${bestSlotAvg.toStringAsFixed(1)}/5) ve işe en kolay dönüşü $chosenBreak molalarıyla sağladın ✨';
    }
    if (bestSlot != null) {
      return 'Bu hafta en yüksek odak ortalamanı $bestSlot diliminde yakaladın '
          '(${bestSlotAvg.toStringAsFixed(1)}/5); önemli işlerini bu saatlere denk getirmek ritmini güçlendirebilir 🌸';
    }
    if (chosenBreak != null) {
      return 'Bu hafta molalardan işe en kolay geri dönüşü $chosenBreak molalarıyla sağladın; '
          'bu mikro molayı rutininin merkezine alabilirsin 🫧';
    }

    return 'Haftalık odak ve mola kayıtların birikiyor; düzenli check-in ile ritmin daha da netleşecek 💜';
  }
}
