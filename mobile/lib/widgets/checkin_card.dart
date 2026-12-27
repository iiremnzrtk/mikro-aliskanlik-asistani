import 'package:flutter/material.dart';

import '../models/lumi_models.dart';
import '../theme/lumi_theme.dart';

class CheckinCard extends StatefulWidget {
  const CheckinCard({
    super.key,
    required this.selectedSlot,
    required this.activeRecommendation,
    required this.selectedMicroTask,
    required this.onCheckinSubmit,
    required this.onMicroTaskSelect,
  });

  final TimeSlot selectedSlot;
  final RhythmRecommendation? activeRecommendation;
  final String? selectedMicroTask;
  final void Function(int energy, int focus) onCheckinSubmit;
  final ValueChanged<String> onMicroTaskSelect;

  @override
  State<CheckinCard> createState() => _CheckinCardState();
}

class _CheckinCardState extends State<CheckinCard> {
  int _energy = 3;
  int _focus = 3;

  @override
  Widget build(BuildContext context) {
    final rec = widget.activeRecommendation;

    return Container(
      decoration: LumiTheme.softCard(),
      padding: const EdgeInsets.all(18),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              const Text(
                '🌸 Enerji & Odak Check-in',
                style: TextStyle(
                  fontSize: 16.5,
                  fontWeight: FontWeight.w800,
                  color: LumiColors.textPlum,
                ),
              ),
              const Spacer(),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                decoration: BoxDecoration(
                  color: LumiColors.surfaceLilac,
                  borderRadius: BorderRadius.circular(999),
                ),
                child: Text(
                  widget.selectedSlot.label,
                  style: const TextStyle(
                    fontSize: 11.5,
                    fontWeight: FontWeight.w700,
                    color: LumiColors.textPlum,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 14),
          _RatingRow(
            title: '⚡ Enerji Seviyen',
            value: _energy,
            onChanged: (v) => setState(() => _energy = v),
          ),
          const SizedBox(height: 12),
          _RatingRow(
            title: '🎯 Odak Puanın',
            value: _focus,
            onChanged: (v) => setState(() => _focus = v),
          ),
          const SizedBox(height: 14),
          SizedBox(
            width: double.infinity,
            child: ElevatedButton.icon(
              onPressed: () => widget.onCheckinSubmit(_energy, _focus),
              icon: const Icon(Icons.auto_awesome_rounded, size: 18),
              label: const Text('Ritmi Öner & Kaydet'),
            ),
          ),
          if (rec != null) ...[
            const SizedBox(height: 14),
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: rec.softModeActive
                    ? LumiColors.accentPink.withValues(alpha: 0.45)
                    : LumiColors.accentMint.withValues(alpha: 0.55),
                borderRadius: BorderRadius.circular(18),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    '✨ Önerilen: ${rec.modeName} (${rec.focusMin}/${rec.breakMin} dk)',
                    style: const TextStyle(
                      fontWeight: FontWeight.w800,
                      fontSize: 13.5,
                      color: LumiColors.textPlum,
                    ),
                  ),
                  if (rec.softModeActive && rec.microTasks.isNotEmpty) ...[
                    const SizedBox(height: 8),
                    const Text(
                      'Yumuşak Mod Mikro Görevleri (birini seç):',
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w700,
                        color: LumiColors.textMuted,
                      ),
                    ),
                    const SizedBox(height: 6),
                    ...rec.microTasks.map((task) {
                      final isSelected = widget.selectedMicroTask == task;
                      return Padding(
                        padding: const EdgeInsets.only(bottom: 6),
                        child: InkWell(
                          borderRadius: BorderRadius.circular(12),
                          onTap: () => widget.onMicroTaskSelect(task),
                          child: Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 12,
                              vertical: 9,
                            ),
                            decoration: BoxDecoration(
                              color: isSelected
                                  ? Colors.white
                                  : Colors.white.withValues(alpha: 0.6),
                              borderRadius: BorderRadius.circular(12),
                              border: Border.all(
                                color: isSelected
                                    ? LumiColors.accentPurpleStrong
                                    : LumiColors.borderSoft,
                                width: isSelected ? 1.8 : 1,
                              ),
                            ),
                            child: Row(
                              children: [
                                Icon(
                                  isSelected
                                      ? Icons.check_circle_rounded
                                      : Icons.radio_button_unchecked_rounded,
                                  size: 18,
                                  color: isSelected
                                      ? LumiColors.accentPurpleStrong
                                      : LumiColors.textMuted,
                                ),
                                const SizedBox(width: 8),
                                Expanded(
                                  child: Text(
                                    task,
                                    style: const TextStyle(
                                      fontSize: 12.5,
                                      color: LumiColors.textPlum,
                                      fontWeight: FontWeight.w600,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                      );
                    }),
                  ],
                ],
              ),
            ),
          ],
        ],
      ),
    );
  }
}

class _RatingRow extends StatelessWidget {
  const _RatingRow({
    required this.title,
    required this.value,
    required this.onChanged,
  });

  final String title;
  final int value;
  final ValueChanged<int> onChanged;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          title,
          style: const TextStyle(
            fontSize: 13,
            fontWeight: FontWeight.w700,
            color: LumiColors.textPlum,
          ),
        ),
        const SizedBox(height: 6),
        Row(
          children: List.generate(5, (idx) {
            final score = idx + 1;
            final selected = score == value;
            return Expanded(
              child: Padding(
                padding: EdgeInsets.only(right: score == 5 ? 0 : 6),
                child: InkWell(
                  borderRadius: BorderRadius.circular(14),
                  onTap: () => onChanged(score),
                  child: AnimatedContainer(
                    duration: const Duration(milliseconds: 180),
                    padding: const EdgeInsets.symmetric(vertical: 10),
                    decoration: BoxDecoration(
                      color: selected
                          ? LumiColors.accentPurpleStrong
                          : LumiColors.surfaceSoft,
                      borderRadius: BorderRadius.circular(14),
                    ),
                    alignment: Alignment.center,
                    child: Text(
                      '$score',
                      style: TextStyle(
                        fontWeight: FontWeight.w800,
                        fontSize: 14,
                        color: selected ? Colors.white : LumiColors.textPlum,
                      ),
                    ),
                  ),
                ),
              ),
            );
          }),
        ),
      ],
    );
  }
}
