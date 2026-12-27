import 'package:flutter/material.dart';

import '../models/lumi_models.dart';
import '../theme/lumi_theme.dart';

class TodaySummaryCard extends StatelessWidget {
  const TodaySummaryCard({
    super.key,
    required this.summary,
    required this.dailyGoalHours,
    required this.onGoalChanged,
  });

  final TodaySummary summary;
  final double dailyGoalHours;
  final ValueChanged<double> onGoalChanged;

  @override
  Widget build(BuildContext context) {
    final goalMin = (dailyGoalHours * 60).round();
    final pct = goalMin > 0
        ? ((summary.focusMin / goalMin) * 100).clamp(0, 100).round()
        : 0;
    final fill = goalMin > 0 ? (summary.focusMin / goalMin).clamp(0.0, 1.0) : 0.0;

    final hrs = summary.focusMin ~/ 60;
    final mins = summary.focusMin % 60;

    return Container(
      decoration: LumiTheme.softCard(),
      padding: const EdgeInsets.all(18),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              const Text('☀️', style: TextStyle(fontSize: 20)),
              const SizedBox(width: 8),
              const Expanded(
                child: Text(
                  'Bugünün Özeti & Hedef',
                  style: TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w800,
                    color: LumiColors.textPlum,
                  ),
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                decoration: BoxDecoration(
                  color: LumiColors.accentMint,
                  borderRadius: BorderRadius.circular(999),
                ),
                child: Text(
                  '%$pct',
                  style: const TextStyle(
                    fontSize: 12,
                    fontWeight: FontWeight.w800,
                    color: LumiColors.textPlum,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 8),
          Text(
            'Bugün: $hrs sa $mins dk / Hedef: ${dailyGoalHours.toStringAsFixed(dailyGoalHours % 1 == 0 ? 0 : 1)} sa',
            style: const TextStyle(
              fontSize: 13.5,
              fontWeight: FontWeight.w700,
              color: LumiColors.textPlum,
            ),
          ),
          const SizedBox(height: 8),
          ClipRRect(
            borderRadius: BorderRadius.circular(999),
            child: LinearProgressIndicator(
              value: fill,
              minHeight: 9,
              backgroundColor: LumiColors.surfaceSoft,
              valueColor: const AlwaysStoppedAnimation<Color>(
                LumiColors.accentPurpleStrong,
              ),
            ),
          ),
          const SizedBox(height: 10),
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Row(
              children: [2.0, 4.0, 6.0, 8.0].map((g) {
                final active = (dailyGoalHours - g).abs() < 0.05;
                return Padding(
                  padding: const EdgeInsets.only(right: 6),
                  child: ChoiceChip(
                    label: Text('${g.toInt()} sa'),
                    selected: active,
                    selectedColor: LumiColors.surfaceLilac,
                    backgroundColor: LumiColors.surfaceSoft,
                    labelStyle: TextStyle(
                      fontSize: 12,
                      fontWeight: active ? FontWeight.w700 : FontWeight.w500,
                      color: LumiColors.textPlum,
                    ),
                    side: BorderSide.none,
                    onSelected: (_) => onGoalChanged(g),
                  ),
                );
              }).toList(),
            ),
          ),
          const SizedBox(height: 10),
          Row(
            children: [
              _MiniStat(emoji: '⏱️', label: 'Odak', value: '${summary.focusMin} dk'),
              const SizedBox(width: 8),
              _MiniStat(emoji: '🔥', label: 'Oturum', value: '${summary.sessionsCount}'),
              const SizedBox(width: 8),
              _MiniStat(emoji: '👀', label: '20-20-20', value: '${summary.eyeRestCount}'),
              const SizedBox(width: 8),
              _MiniStat(emoji: '🫧', label: 'Mola', value: '${summary.breaksCount}'),
            ],
          ),
        ],
      ),
    );
  }
}

class _MiniStat extends StatelessWidget {
  const _MiniStat({
    required this.emoji,
    required this.label,
    required this.value,
  });

  final String emoji;
  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 6),
        decoration: BoxDecoration(
          color: LumiColors.surfaceSoft,
          borderRadius: BorderRadius.circular(14),
        ),
        child: Column(
          children: [
            Text(emoji, style: const TextStyle(fontSize: 15)),
            const SizedBox(height: 2),
            Text(
              value,
              style: const TextStyle(
                fontSize: 13,
                fontWeight: FontWeight.w800,
                color: LumiColors.textPlum,
              ),
            ),
            Text(
              label,
              style: const TextStyle(
                fontSize: 10.5,
                color: LumiColors.textMuted,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
