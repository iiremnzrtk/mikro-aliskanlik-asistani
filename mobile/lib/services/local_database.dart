import 'package:path/path.dart' as p;
import 'package:sqflite/sqflite.dart';

import '../models/lumi_models.dart';
import 'mascot_engine.dart';

/// Tamamen çevrimdışı SQLite veritabanı katmanı.
class LocalDatabase {
  LocalDatabase._({Database? testDb}) : _db = testDb;

  static final LocalDatabase instance = LocalDatabase._();

  factory LocalDatabase.forTesting(Database db) => LocalDatabase._(testDb: db);

  Database? _db;

  Future<Database> get database async {
    if (_db != null) return _db!;
    final dbPath = await getDatabasesPath();
    final fullPath = p.join(dbPath, 'lumiflow_offline.db');
    _db = await openDatabase(
      fullPath,
      version: 1,
      onCreate: createSchema,
    );
    return _db!;
  }

  static Future<void> createSchema(Database db, int version) async {
    await db.execute('''
      CREATE TABLE IF NOT EXISTS daily_checkins (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        checkin_date TEXT NOT NULL,
        time_slot TEXT NOT NULL,
        energy_level INTEGER NOT NULL,
        focus_score INTEGER NOT NULL,
        soft_mode_active INTEGER NOT NULL DEFAULT 0,
        selected_micro_task TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )
    ''');

    await db.execute('''
      CREATE TABLE IF NOT EXISTS sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        session_date TEXT NOT NULL,
        time_slot TEXT NOT NULL,
        planned_focus_min INTEGER NOT NULL DEFAULT 25,
        actual_focus_min INTEGER NOT NULL DEFAULT 0,
        planned_break_min INTEGER NOT NULL DEFAULT 5,
        eye_rest_2020_count INTEGER NOT NULL DEFAULT 0,
        is_soft_mode INTEGER NOT NULL DEFAULT 0,
        completed INTEGER NOT NULL DEFAULT 0,
        started_at TEXT NOT NULL,
        ended_at TEXT
      )
    ''');

    await db.execute('''
      CREATE TABLE IF NOT EXISTS micro_breaks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        session_id INTEGER,
        break_date TEXT NOT NULL,
        time_slot TEXT NOT NULL,
        break_type TEXT NOT NULL,
        duration_sec INTEGER NOT NULL DEFAULT 60,
        return_difficulty TEXT NOT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )
    ''');

    await db.execute('''
      CREATE TABLE IF NOT EXISTS badges (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        code TEXT NOT NULL UNIQUE,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        mascot_celebration TEXT NOT NULL,
        icon_key TEXT NOT NULL
      )
    ''');

    await db.execute('''
      CREATE TABLE IF NOT EXISTS user_badges (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        badge_id INTEGER NOT NULL UNIQUE,
        earned_at TEXT DEFAULT CURRENT_TIMESTAMP
      )
    ''');

    await db.execute('''
      CREATE TABLE IF NOT EXISTS mascot_pet_state (
        id INTEGER PRIMARY KEY,
        pet_name TEXT NOT NULL DEFAULT 'Lumi',
        level INTEGER NOT NULL DEFAULT 1,
        xp INTEGER NOT NULL DEFAULT 20,
        hunger INTEGER NOT NULL DEFAULT 65,
        happiness INTEGER NOT NULL DEFAULT 75,
        mood TEXT NOT NULL DEFAULT 'calm',
        bamboo_count INTEGER NOT NULL DEFAULT 2,
        apple_count INTEGER NOT NULL DEFAULT 1,
        berry_count INTEGER NOT NULL DEFAULT 0,
        total_feeds INTEGER NOT NULL DEFAULT 0,
        last_fed_at TEXT
      )
    ''');

    await db.insert(
      'mascot_pet_state',
      {
        'id': 1,
        'pet_name': 'Lumi',
        'level': 1,
        'xp': 20,
        'hunger': 65,
        'happiness': 75,
        'mood': 'calm',
        'bamboo_count': 2,
        'apple_count': 1,
        'berry_count': 0,
        'total_feeds': 0,
      },
      conflictAlgorithm: ConflictAlgorithm.ignore,
    );

    const seedBadges = [
      (
        'FIRST_FOCUS',
        'İlk Odak Bloğu',
        'İlk zihinsel odak oturumunu başarıyla tamamladın!',
        'Harika bir başlangıç! İlk odak tohumunu birlikte ektik 🌱✨',
        'seedling',
      ),
      (
        'EYE_HERO',
        'Ekran Molası Kahramanı',
        '5 kez 20-20-20 göz dinlendirme molası uyguladın.',
        'Gözlerin sana teşekkür ediyor! Ekran yorgunluğuna geçit vermedin 👀💜',
        'eye',
      ),
      (
        'EVENING_BALANCER',
        'Akşam Enerji Dengeleyici',
        'Akşam saat diliminde düşük enerjiyi Yumuşak Mod ile dengeledin.',
        'Kendine nazik davranarak akşam ritmini korudun, seninle gurur duyuyorum 🌙🌸',
        'moon',
      ),
      (
        'WEEKLY_STREAK',
        'Haftalık Ritim Serisi',
        'Haftanın en az 5 farklı gününde odak veya mola kaydı oluşturdun.',
        'İstikrarlı ama yormayan ritmin harika çalışıyor! 5 günlük seri tamamlandı 🎀⭐',
        'ribbon',
      ),
      (
        'BREAK_MASTER',
        'Mola Ustası',
        'Mikro molalardan sonra 5 kez Kolay geri dönüş sağladın.',
        'Doğru molanın sırrını çözdün! Kısa molalarla zihnini taze tutuyorsun 🫧🏆',
        'sparkles',
      ),
    ];

    for (final b in seedBadges) {
      await db.insert(
        'badges',
        {
          'code': b.$1,
          'title': b.$2,
          'description': b.$3,
          'mascot_celebration': b.$4,
          'icon_key': b.$5,
        },
        conflictAlgorithm: ConflictAlgorithm.ignore,
      );
    }
  }

  static String dateKey(DateTime dt) {
    final y = dt.year.toString().padLeft(4, '0');
    final m = dt.month.toString().padLeft(2, '0');
    final d = dt.day.toString().padLeft(2, '0');
    return '$y-$m-$d';
  }

  static String turkishDayName(String isoDate) {
    final dt = DateTime.tryParse(isoDate);
    if (dt == null) return isoDate;
    const names = [
      'Pazartesi',
      'Salı',
      'Çarşamba',
      'Perşembe',
      'Cuma',
      'Cumartesi',
      'Pazar',
    ];
    return names[dt.weekday - 1];
  }

  Future<({int checkinId, RhythmRecommendation recommendation})> saveCheckin({
    required TimeSlot slot,
    required int energy,
    required int focus,
    String? selectedMicroTask,
  }) async {
    final db = await database;
    final rec = MascotEngine.recommendRhythm(energy, focus);
    final id = await db.insert('daily_checkins', {
      'checkin_date': dateKey(DateTime.now()),
      'time_slot': slot.label,
      'energy_level': energy,
      'focus_score': focus,
      'soft_mode_active': rec.softModeActive ? 1 : 0,
      'selected_micro_task': selectedMicroTask,
    });
    await evaluateAndAwardBadges();
    return (checkinId: id, recommendation: rec);
  }

  Future<void> updateCheckinMicroTask(int checkinId, String task) async {
    final db = await database;
    await db.update(
      'daily_checkins',
      {'selected_micro_task': task},
      where: 'id = ?',
      whereArgs: [checkinId],
    );
  }

  Future<int> startSession({
    required TimeSlot slot,
    required int plannedFocusMin,
    required int plannedBreakMin,
    required bool isSoftMode,
  }) async {
    final db = await database;
    final now = DateTime.now();
    return db.insert('sessions', {
      'session_date': dateKey(now),
      'time_slot': slot.label,
      'planned_focus_min': plannedFocusMin,
      'actual_focus_min': 0,
      'planned_break_min': plannedBreakMin,
      'eye_rest_2020_count': 0,
      'is_soft_mode': isSoftMode ? 1 : 0,
      'completed': 0,
      'started_at': now.toIso8601String(),
    });
  }

  Future<SessionCompleteResult> completeSession({
    required int sessionId,
    required int actualFocusMin,
    required int eyeRestCount,
  }) async {
    final db = await database;
    await db.update(
      'sessions',
      {
        'actual_focus_min': actualFocusMin,
        'eye_rest_2020_count': eyeRestCount,
        'completed': 1,
        'ended_at': DateTime.now().toIso8601String(),
      },
      where: 'id = ?',
      whereArgs: [sessionId],
    );

    final reward = MascotEngine.calculateSessionReward(
      actualFocusMin,
      eyeRestCount,
    );
    final current = await getPetState();
    final xpRes = MascotEngine.applyXpAndLevel(
      current.level,
      current.xp,
      reward.xpGained,
    );
    final newHunger = (current.hunger - 5).clamp(0, 100);
    final newHappiness = (current.happiness + 10).clamp(0, 100);
    final newMood = MascotEngine.derivePetMood(newHunger, newHappiness);

    await db.update(
      'mascot_pet_state',
      {
        'level': xpRes.level,
        'xp': xpRes.xp,
        'hunger': newHunger,
        'happiness': newHappiness,
        'mood': newMood.key,
        'bamboo_count': current.bambooCount + reward.bambooGained,
        'apple_count': current.appleCount + reward.appleGained,
        'berry_count': current.berryCount + reward.berryGained,
      },
      where: 'id = 1',
    );

    final newlyEarned = await evaluateAndAwardBadges();
    final updatedPet = await getPetState();
    return SessionCompleteResult(
      newlyEarnedBadges: newlyEarned,
      reward: reward,
      petState: updatedPet,
    );
  }

  Future<({String feedback, List<BadgeItem> newlyEarned})> recordMicroBreak({
    int? sessionId,
    required TimeSlot slot,
    required BreakType breakType,
    required int durationSec,
    required ReturnDifficulty difficulty,
  }) async {
    final db = await database;
    await db.insert('micro_breaks', {
      'session_id': sessionId,
      'break_date': dateKey(DateTime.now()),
      'time_slot': slot.label,
      'break_type': breakType.label,
      'duration_sec': durationSec,
      'return_difficulty': difficulty.label,
    });
    final newlyEarned = await evaluateAndAwardBadges();
    final feedback = MascotEngine.getBreakFeedbackMessage(breakType, difficulty);
    return (feedback: feedback, newlyEarned: newlyEarned);
  }

  Future<TodaySummary> getTodaySummary() async {
    final db = await database;
    final today = dateKey(DateTime.now());

    final sessRows = await db.rawQuery(
      'SELECT COALESCE(SUM(actual_focus_min), 0) AS focus_min, '
      'COUNT(*) AS sessions_cnt, '
      'COALESCE(SUM(eye_rest_2020_count), 0) AS eye_cnt '
      'FROM sessions WHERE session_date = ? AND completed = 1',
      [today],
    );
    final brkRows = await db.rawQuery(
      'SELECT COUNT(*) AS brk_cnt FROM micro_breaks WHERE break_date = ?',
      [today],
    );
    final chkRows = await db.rawQuery(
      'SELECT energy_level, focus_score FROM daily_checkins '
      'WHERE checkin_date = ? ORDER BY id DESC LIMIT 1',
      [today],
    );

    final s = sessRows.first;
    final b = brkRows.first;
    final c = chkRows.isNotEmpty ? chkRows.first : null;

    return TodaySummary(
      focusMin: (s['focus_min'] as num?)?.toInt() ?? 0,
      sessionsCount: (s['sessions_cnt'] as num?)?.toInt() ?? 0,
      eyeRestCount: (s['eye_cnt'] as num?)?.toInt() ?? 0,
      breaksCount: (b['brk_cnt'] as num?)?.toInt() ?? 0,
      lastEnergy: (c?['energy_level'] as num?)?.toInt(),
      lastFocus: (c?['focus_score'] as num?)?.toInt(),
    );
  }

  Future<({List<WeeklyTrendRow> rows, String insight, String? topEasyBreak})>
      getWeeklyTrends() async {
    final db = await database;
    final cutoff = dateKey(DateTime.now().subtract(const Duration(days: 6)));

    final rawRows = await db.rawQuery(
      '''
      SELECT
        s.session_date,
        s.time_slot,
        COUNT(s.id) AS total_sessions,
        COALESCE(SUM(s.actual_focus_min), 0) AS total_focus_min,
        ROUND(AVG(c.energy_level), 2) AS avg_energy,
        ROUND(AVG(c.focus_score), 2) AS avg_focus,
        COALESCE(SUM(s.eye_rest_2020_count), 0) AS total_eye_rests
      FROM sessions s
      LEFT JOIN daily_checkins c
        ON c.checkin_date = s.session_date AND c.time_slot = s.time_slot
      WHERE s.session_date >= ? AND s.completed = 1
      GROUP BY s.session_date, s.time_slot
      ORDER BY s.session_date DESC, s.time_slot ASC
      ''',
      [cutoff],
    );

    final easyBreakRows = await db.rawQuery(
      '''
      SELECT break_type, COUNT(*) AS cnt
      FROM micro_breaks
      WHERE break_date >= ? AND return_difficulty = 'Kolay'
      GROUP BY break_type
      ORDER BY cnt DESC
      LIMIT 1
      ''',
      [cutoff],
    );
    final topEasyBreak = easyBreakRows.isNotEmpty
        ? easyBreakRows.first['break_type'] as String?
        : null;

    final rows = rawRows.map((r) {
      final dateStr = r['session_date'] as String;
      return WeeklyTrendRow(
        sessionDate: dateStr,
        dayName: turkishDayName(dateStr),
        timeSlot: r['time_slot'] as String,
        totalSessions: (r['total_sessions'] as num).toInt(),
        totalFocusMin: (r['total_focus_min'] as num).toInt(),
        avgEnergy: (r['avg_energy'] as num?)?.toDouble(),
        avgFocus: (r['avg_focus'] as num?)?.toDouble(),
        totalEyeRests: (r['total_eye_rests'] as num).toInt(),
        bestRecoveryBreak: topEasyBreak,
      );
    }).toList();

    final insight = MascotEngine.generateWeeklyInsight(
      rows,
      topEasyBreak: topEasyBreak,
    );

    return (rows: rows, insight: insight, topEasyBreak: topEasyBreak);
  }

  Future<List<BadgeItem>> evaluateAndAwardBadges() async {
    final db = await database;
    final eligible = <String>{};

    final sessStats = await db.rawQuery(
      'SELECT COUNT(*) AS completed_cnt, COALESCE(SUM(eye_rest_2020_count), 0) AS eye_cnt '
      'FROM sessions WHERE completed = 1',
    );
    final completedCnt = (sessStats.first['completed_cnt'] as num?)?.toInt() ?? 0;
    final eyeCnt = (sessStats.first['eye_cnt'] as num?)?.toInt() ?? 0;
    if (completedCnt >= 1) eligible.add('FIRST_FOCUS');
    if (eyeCnt >= 5) eligible.add('EYE_HERO');

    final eveningChk = await db.rawQuery(
      "SELECT COUNT(*) AS cnt FROM daily_checkins WHERE time_slot = 'Akşam' AND soft_mode_active = 1",
    );
    final eveningSes = await db.rawQuery(
      "SELECT COUNT(*) AS cnt FROM sessions WHERE time_slot = 'Akşam' AND is_soft_mode = 1 AND completed = 1",
    );
    if (((eveningChk.first['cnt'] as num?)?.toInt() ?? 0) > 0 ||
        ((eveningSes.first['cnt'] as num?)?.toInt() ?? 0) > 0) {
      eligible.add('EVENING_BALANCER');
    }

    final cutoff = dateKey(DateTime.now().subtract(const Duration(days: 6)));
    final streakRows = await db.rawQuery(
      '''
      SELECT COUNT(DISTINCT active_date) AS active_days FROM (
        SELECT session_date AS active_date FROM sessions WHERE session_date >= ?
        UNION
        SELECT break_date AS active_date FROM micro_breaks WHERE break_date >= ?
      )
      ''',
      [cutoff, cutoff],
    );
    if (((streakRows.first['active_days'] as num?)?.toInt() ?? 0) >= 5) {
      eligible.add('WEEKLY_STREAK');
    }

    final breakRows = await db.rawQuery(
      "SELECT COUNT(*) AS cnt FROM micro_breaks WHERE return_difficulty = 'Kolay'",
    );
    if (((breakRows.first['cnt'] as num?)?.toInt() ?? 0) >= 5) {
      eligible.add('BREAK_MASTER');
    }

    if (eligible.isEmpty) return [];

    final unearned = await db.rawQuery('''
      SELECT b.id, b.code, b.title, b.description, b.mascot_celebration, b.icon_key
      FROM badges b
      LEFT JOIN user_badges ub ON ub.badge_id = b.id
      WHERE ub.id IS NULL
    ''');

    final newlyEarned = <BadgeItem>[];
    for (final row in unearned) {
      final code = row['code'] as String;
      if (eligible.contains(code)) {
        final nowIso = DateTime.now().toIso8601String();
        await db.insert(
          'user_badges',
          {'badge_id': row['id'], 'earned_at': nowIso},
          conflictAlgorithm: ConflictAlgorithm.ignore,
        );
        newlyEarned.add(
          BadgeItem(
            code: code,
            title: row['title'] as String,
            description: row['description'] as String,
            mascotCelebration: row['mascot_celebration'] as String,
            iconKey: row['icon_key'] as String,
            earned: true,
            earnedAt: nowIso,
          ),
        );
      }
    }
    return newlyEarned;
  }

  Future<List<BadgeItem>> getAllBadges() async {
    final db = await database;
    final rows = await db.rawQuery('''
      SELECT b.code, b.title, b.description, b.mascot_celebration, b.icon_key, ub.earned_at
      FROM badges b
      LEFT JOIN user_badges ub ON ub.badge_id = b.id
      ORDER BY b.id ASC
    ''');

    return rows.map((r) {
      final earnedAt = r['earned_at'] as String?;
      return BadgeItem(
        code: r['code'] as String,
        title: r['title'] as String,
        description: r['description'] as String,
        mascotCelebration: r['mascot_celebration'] as String,
        iconKey: r['icon_key'] as String,
        earned: earnedAt != null,
        earnedAt: earnedAt,
      );
    }).toList();
  }

  Future<MascotPetState> getPetState({MascotMood? moodOverride}) async {
    final db = await database;
    final rows = await db.query('mascot_pet_state', where: 'id = 1');
    final row = rows.first;
    final level = (row['level'] as num).toInt();
    final hunger = ((row['hunger'] as num).toInt()).clamp(0, 100);
    final happiness = ((row['happiness'] as num).toInt()).clamp(0, 100);
    final mood = moodOverride ?? MascotMood.fromKey(row['mood'] as String);

    return MascotPetState(
      petName: row['pet_name'] as String,
      level: level,
      xp: (row['xp'] as num).toInt(),
      xpToNext: MascotEngine.computeXpToNext(level),
      hunger: hunger,
      happiness: happiness,
      mood: mood,
      bambooCount: (row['bamboo_count'] as num).toInt(),
      appleCount: (row['apple_count'] as num).toInt(),
      berryCount: (row['berry_count'] as num).toInt(),
      totalFeeds: (row['total_feeds'] as num).toInt(),
    );
  }

  Future<({MascotPetState state, MascotMood mood, String message, bool leveledUp})>
      feedPet(FoodType food) async {
    final db = await database;
    final current = await getPetState();
    final count = current.foodCount(food);
    if (count <= 0) {
      throw StateError(
        'Envanterde ${food.label} kalmadı! Yeni bir odak oturumu tamamlayarak kazanabilirsin.',
      );
    }

    final newHunger = (current.hunger + food.hungerGain).clamp(0, 100);
    final newHappiness = (current.happiness + food.happinessGain).clamp(0, 100);
    final xpRes = MascotEngine.applyXpAndLevel(
      current.level,
      current.xp,
      food.xpGain,
    );
    final newMood = xpRes.leveledUp ? MascotMood.celebrate : MascotMood.happy;

    final col = switch (food) {
      FoodType.bamboo => 'bamboo_count',
      FoodType.apple => 'apple_count',
      FoodType.berry => 'berry_count',
    };

    await db.rawUpdate(
      '''
      UPDATE mascot_pet_state
      SET level = ?, xp = ?, hunger = ?, happiness = ?, mood = ?,
          $col = $col - 1, total_feeds = total_feeds + 1, last_fed_at = ?
      WHERE id = 1
      ''',
      [
        xpRes.level,
        xpRes.xp,
        newHunger,
        newHappiness,
        newMood.key,
        DateTime.now().toIso8601String(),
      ],
    );

    final updated = await getPetState(moodOverride: newMood);
    final msg = xpRes.leveledUp
        ? 'Seviye ${xpRes.level} oldu! 🎉 ${food.reaction}'
        : food.reaction;
    return (
      state: updated,
      mood: newMood,
      message: msg,
      leveledUp: xpRes.leveledUp,
    );
  }

  Future<({MascotPetState state, MascotMood mood, String message})>
      applyMoodEvent(MoodEventType eventType) async {
    final db = await database;
    final current = await getPetState();
    late int newHappiness;
    late MascotMood newMood;
    late String msg;

    if (eventType == MoodEventType.pet) {
      newHappiness = (current.happiness + 4).clamp(0, 100);
      newMood = newHappiness >= 60 ? MascotMood.happy : MascotMood.calm;
      msg = 'Lumi başını okşamanı çok sevdi! Mırıl mırıl keyfi yerine geldi 🐾💜';
    } else {
      newHappiness = (current.happiness - 12).clamp(0, 100);
      newMood = MascotMood.angry;
      msg = 'Hey! Odak oturumunu yarıda bıraktın, Kızıl Pandan birazcık küstü 😤🎋';
    }

    await db.update(
      'mascot_pet_state',
      {'happiness': newHappiness, 'mood': newMood.key},
      where: 'id = 1',
    );
    final updated = await getPetState(moodOverride: newMood);
    return (state: updated, mood: newMood, message: msg);
  }
}
