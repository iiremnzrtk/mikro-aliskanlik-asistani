import 'dart:async';

import 'package:flutter/material.dart';

import '../models/lumi_models.dart';
import '../theme/lumi_theme.dart';

class MicroBreaksCard extends StatelessWidget {
  const MicroBreaksCard({
    super.key,
    required this.onBreakCompleted,
  });

  final Future<void> Function(
    BreakType breakType,
    int durationSec,
    ReturnDifficulty difficulty,
  ) onBreakCompleted;

  void _openBreakSheet(BuildContext context, BreakType type) {
    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      backgroundColor: LumiColors.bgMain,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
      ),
      builder: (ctx) => _BreakCountdownSheet(
        breakType: type,
        onComplete: (difficulty) async {
          Navigator.of(ctx).pop();
          await onBreakCompleted(type, type.defaultSec, difficulty);
        },
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: LumiTheme.softCard(),
      padding: const EdgeInsets.all(18),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            '🫧 Mikro Mola Kartları (45–60 sn)',
            style: TextStyle(
              fontSize: 16.5,
              fontWeight: FontWeight.w800,
              color: LumiColors.textPlum,
            ),
          ),
          const SizedBox(height: 6),
          const Text(
            'Kısa ve nazik molalarla zihnini tazele, mola sonrası geri dönüşünü değerlendir.',
            style: TextStyle(
              fontSize: 12.5,
              color: LumiColors.textMuted,
            ),
          ),
          const SizedBox(height: 12),
          ...BreakType.values.map((b) {
            return Padding(
              padding: const EdgeInsets.only(bottom: 8),
              child: InkWell(
                borderRadius: BorderRadius.circular(18),
                onTap: () => _openBreakSheet(context, b),
                child: Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 14,
                    vertical: 12,
                  ),
                  decoration: BoxDecoration(
                    color: LumiColors.surfaceSoft,
                    borderRadius: BorderRadius.circular(18),
                  ),
                  child: Row(
                    children: [
                      Text(b.emoji, style: const TextStyle(fontSize: 22)),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              b.title,
                              style: const TextStyle(
                                fontSize: 14,
                                fontWeight: FontWeight.w700,
                                color: LumiColors.textPlum,
                              ),
                            ),
                            Text(
                              '${b.defaultSec} saniye • ${b.label}',
                              style: const TextStyle(
                                fontSize: 12,
                                color: LumiColors.textMuted,
                              ),
                            ),
                          ],
                        ),
                      ),
                      const Icon(
                        Icons.play_circle_fill_rounded,
                        color: LumiColors.accentPurpleStrong,
                        size: 28,
                      ),
                    ],
                  ),
                ),
              ),
            );
          }),
        ],
      ),
    );
  }
}

class _BreakCountdownSheet extends StatefulWidget {
  const _BreakCountdownSheet({
    required this.breakType,
    required this.onComplete,
  });

  final BreakType breakType;
  final ValueChanged<ReturnDifficulty> onComplete;

  @override
  State<_BreakCountdownSheet> createState() => _BreakCountdownSheetState();
}

class _BreakCountdownSheetState extends State<_BreakCountdownSheet> {
  late int _secondsLeft;
  Timer? _timer;
  bool _finished = false;

  @override
  void initState() {
    super.initState();
    _secondsLeft = widget.breakType.defaultSec;
    _timer = Timer.periodic(const Duration(seconds: 1), (_) {
      if (!mounted) return;
      if (_secondsLeft <= 1) {
        _timer?.cancel();
        setState(() {
          _secondsLeft = 0;
          _finished = true;
        });
      } else {
        setState(() => _secondsLeft -= 1);
      }
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(24, 24, 24, 32),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Text(widget.breakType.emoji, style: const TextStyle(fontSize: 44)),
          const SizedBox(height: 8),
          Text(
            widget.breakType.title,
            style: const TextStyle(
              fontSize: 20,
              fontWeight: FontWeight.w800,
              color: LumiColors.textPlum,
            ),
          ),
          const SizedBox(height: 16),
          if (!_finished) ...[
            Text(
              '$_secondsLeft sn',
              style: const TextStyle(
                fontSize: 42,
                fontWeight: FontWeight.w800,
                color: LumiColors.accentPurpleStrong,
              ),
            ),
            const SizedBox(height: 10),
            TextButton(
              onPressed: () {
                _timer?.cancel();
                setState(() {
                  _secondsLeft = 0;
                  _finished = true;
                });
              },
              child: const Text('Molayı Şimdi Bitir'),
            ),
          ] else ...[
            const Text(
              'Mola sonrası işe geri dönüş ne kadar kolaydı?',
              textAlign: TextAlign.center,
              style: TextStyle(
                fontSize: 15,
                fontWeight: FontWeight.w700,
                color: LumiColors.textPlum,
              ),
            ),
            const SizedBox(height: 14),
            Row(
              children: ReturnDifficulty.values.map((diff) {
                return Expanded(
                  child: Padding(
                    padding: EdgeInsets.only(
                      right: diff == ReturnDifficulty.zor ? 0 : 8,
                    ),
                    child: ElevatedButton(
                      onPressed: () => widget.onComplete(diff),
                      child: Text(diff.label),
                    ),
                  ),
                );
              }).toList(),
            ),
          ],
        ],
      ),
    );
  }
}
