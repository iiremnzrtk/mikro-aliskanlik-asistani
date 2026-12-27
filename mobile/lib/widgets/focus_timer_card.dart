import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../theme/lumi_theme.dart';

class FocusTimerCard extends StatefulWidget {
  const FocusTimerCard({
    super.key,
    required this.recommendedFocusMin,
    required this.recommendedBreakMin,
    required this.isSoftMode,
    required this.onSessionStart,
    required this.onSessionComplete,
    required this.onSessionAbandon,
  });

  final int recommendedFocusMin;
  final int recommendedBreakMin;
  final bool isSoftMode;
  final Future<int> Function(int focusMin, int breakMin) onSessionStart;
  final Future<void> Function(int sessionId, int actualMin, int eyeRestCount)
      onSessionComplete;
  final Future<void> Function() onSessionAbandon;

  @override
  State<FocusTimerCard> createState() => _FocusTimerCardState();
}

class _FocusTimerCardState extends State<FocusTimerCard> {
  final TextEditingController _goalController = TextEditingController();
  int _focusMin = 25;
  int _breakMin = 5;

  bool _running = false;
  bool _paused = false;
  bool _isBreakPhase = false;
  int? _activeSessionId;
  int _eyeRestCount = 0;
  int _lastEyePromptMinute = 0;

  DateTime? _targetEndTime;
  int _remainingSeconds = 25 * 60;
  Timer? _ticker;

  @override
  void initState() {
    super.initState();
    _focusMin = widget.recommendedFocusMin;
    _breakMin = widget.recommendedBreakMin;
    _remainingSeconds = _focusMin * 60;
  }

  @override
  void didUpdateWidget(covariant FocusTimerCard oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (!_running &&
        (oldWidget.recommendedFocusMin != widget.recommendedFocusMin ||
            oldWidget.recommendedBreakMin != widget.recommendedBreakMin)) {
      setState(() {
        _focusMin = widget.recommendedFocusMin;
        _breakMin = widget.recommendedBreakMin;
        _remainingSeconds = _focusMin * 60;
      });
    }
  }

  @override
  void dispose() {
    _ticker?.cancel();
    _goalController.dispose();
    super.dispose();
  }

  void _selectPreset(int focus, int brk) {
    if (_running) return;
    setState(() {
      _focusMin = focus;
      _breakMin = brk;
      _isBreakPhase = false;
      _remainingSeconds = focus * 60;
    });
  }

  Future<void> _startTimer() async {
    if (_running && !_paused) return;
    if (!_running) {
      final sid = await widget.onSessionStart(_focusMin, _breakMin);
      _activeSessionId = sid;
      _eyeRestCount = 0;
      _lastEyePromptMinute = 0;
      _isBreakPhase = false;
      _remainingSeconds = _focusMin * 60;
    }

    _targetEndTime = DateTime.now().add(Duration(seconds: _remainingSeconds));
    setState(() {
      _running = true;
      _paused = false;
    });

    _ticker?.cancel();
    _ticker = Timer.periodic(const Duration(milliseconds: 500), (_) {
      _tick();
    });
  }

  void _tick() {
    if (!_running || _paused || _targetEndTime == null) return;
    final diff = _targetEndTime!.difference(DateTime.now()).inSeconds;

    if (!_isBreakPhase) {
      final elapsedSec = (_focusMin * 60) - diff;
      final elapsedMin = elapsedSec ~/ 60;
      if (elapsedMin >= 20 &&
          elapsedMin % 20 == 0 &&
          elapsedMin != _lastEyePromptMinute &&
          diff > 10) {
        _lastEyePromptMinute = elapsedMin;
        _showEyeRestDialog();
      }
    }

    if (diff <= 0) {
      _ticker?.cancel();
      HapticFeedback.mediumImpact();
      if (!_isBreakPhase) {
        _finishFocusPhase();
      } else {
        setState(() {
          _running = false;
          _paused = false;
          _isBreakPhase = false;
          _remainingSeconds = _focusMin * 60;
        });
      }
    } else {
      setState(() => _remainingSeconds = diff);
    }
  }

  Future<void> _finishFocusPhase() async {
    final sid = _activeSessionId;
    if (sid != null) {
      await widget.onSessionComplete(sid, _focusMin, _eyeRestCount);
    }
    if (!mounted) return;
    setState(() {
      _isBreakPhase = true;
      _remainingSeconds = _breakMin * 60;
      _targetEndTime = DateTime.now().add(Duration(seconds: _remainingSeconds));
    });
    _ticker = Timer.periodic(const Duration(milliseconds: 500), (_) => _tick());
  }

  void _pauseTimer() {
    _ticker?.cancel();
    setState(() => _paused = true);
  }

  Future<void> _completeEarly() async {
    _ticker?.cancel();
    final sid = _activeSessionId;
    final elapsedMin =
        (((_focusMin * 60) - _remainingSeconds) / 60).ceil().clamp(1, _focusMin);

    if (sid != null && !_isBreakPhase) {
      await widget.onSessionComplete(sid, elapsedMin, _eyeRestCount);
    }
    if (!mounted) return;
    setState(() {
      _running = false;
      _paused = false;
      _isBreakPhase = false;
      _activeSessionId = null;
      _remainingSeconds = _focusMin * 60;
    });
  }

  Future<void> _abandonSession() async {
    _ticker?.cancel();
    await widget.onSessionAbandon();
    if (!mounted) return;
    setState(() {
      _running = false;
      _paused = false;
      _isBreakPhase = false;
      _activeSessionId = null;
      _remainingSeconds = _focusMin * 60;
    });
  }

  void _showEyeRestDialog() {
    HapticFeedback.lightImpact();
    showDialog<void>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: LumiColors.bgMain,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
        title: const Text('👀 20-20-20 Göz Dinlendirme'),
        content: const Text(
          '20 dakikadır ekrana bakıyorsun! 20 saniye boyunca yaklaşık 6 metre (20 feet) uzağa bakarak gözlerini dinlendir.',
        ),
        actions: [
          ElevatedButton(
            onPressed: () {
              setState(() => _eyeRestCount += 1);
              Navigator.of(ctx).pop();
            },
            child: const Text('Gözlerimi Dinlendirdim ✨'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final totalSec = (_isBreakPhase ? _breakMin : _focusMin) * 60;
    final progress = totalSec > 0
        ? (1.0 - (_remainingSeconds / totalSec)).clamp(0.0, 1.0)
        : 0.0;
    final mm = (_remainingSeconds ~/ 60).toString().padLeft(2, '0');
    final ss = (_remainingSeconds % 60).toString().padLeft(2, '0');

    return Container(
      decoration: LumiTheme.softCard(),
      padding: const EdgeInsets.all(18),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Text(
                _isBreakPhase ? '🍵 Mola Zamanı' : '⏱️ Odak Zamanlayıcısı',
                style: const TextStyle(
                  fontSize: 16.5,
                  fontWeight: FontWeight.w800,
                  color: LumiColors.textPlum,
                ),
              ),
              const Spacer(),
              if (widget.isSoftMode)
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 10,
                    vertical: 4,
                  ),
                  decoration: BoxDecoration(
                    color: LumiColors.accentPink,
                    borderRadius: BorderRadius.circular(999),
                  ),
                  child: const Text(
                    'Yumuşak Mod',
                    style: TextStyle(
                      fontSize: 11,
                      fontWeight: FontWeight.w700,
                      color: LumiColors.textPlum,
                    ),
                  ),
                ),
            ],
          ),
          const SizedBox(height: 12),
          TextField(
            controller: _goalController,
            enabled: !_running,
            decoration: InputDecoration(
              hintText: 'Bu odak bloğundaki hedefin ne? (isteğe bağlı)',
              hintStyle: const TextStyle(
                fontSize: 13,
                color: LumiColors.textMuted,
              ),
              filled: true,
              fillColor: LumiColors.surfaceSoft,
              contentPadding: const EdgeInsets.symmetric(
                horizontal: 14,
                vertical: 11,
              ),
              border: OutlineInputBorder(
                borderRadius: BorderRadius.circular(16),
                borderSide: BorderSide.none,
              ),
            ),
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              _PresetButton(
                label: '15/5',
                selected: _focusMin == 15 && _breakMin == 5,
                onTap: () => _selectPreset(15, 5),
              ),
              const SizedBox(width: 8),
              _PresetButton(
                label: '25/5',
                selected: _focusMin == 25 && _breakMin == 5,
                onTap: () => _selectPreset(25, 5),
              ),
              const SizedBox(width: 8),
              _PresetButton(
                label: '45/10',
                selected: _focusMin == 45 && _breakMin == 10,
                onTap: () => _selectPreset(45, 10),
              ),
              const Spacer(),
              TextButton.icon(
                onPressed: _showEyeRestDialog,
                icon: const Icon(Icons.visibility_outlined, size: 17),
                label: Text('20-20-20 ($_eyeRestCount)'),
              ),
            ],
          ),
          const SizedBox(height: 16),
          Center(
            child: SizedBox(
              width: 178,
              height: 178,
              child: Stack(
                alignment: Alignment.center,
                children: [
                  SizedBox(
                    width: 178,
                    height: 178,
                    child: CircularProgressIndicator(
                      value: progress,
                      strokeWidth: 11,
                      backgroundColor: LumiColors.surfaceSoft,
                      valueColor: AlwaysStoppedAnimation<Color>(
                        _isBreakPhase
                            ? LumiColors.accentMintStrong
                            : LumiColors.accentPurpleStrong,
                      ),
                    ),
                  ),
                  Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Text(
                        '$mm:$ss',
                        style: const TextStyle(
                          fontSize: 38,
                          fontWeight: FontWeight.w800,
                          letterSpacing: 1,
                          color: LumiColors.textPlum,
                        ),
                      ),
                      Text(
                        _isBreakPhase
                            ? 'Dinlenme'
                            : _running
                                ? (_paused ? 'Duraklatıldı' : 'Odaklanılıyor')
                                : 'Hazır',
                        style: const TextStyle(
                          fontSize: 12.5,
                          fontWeight: FontWeight.w600,
                          color: LumiColors.textMuted,
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 16),
          Row(
            children: [
              Expanded(
                child: ElevatedButton.icon(
                  onPressed: (!_running || _paused) ? _startTimer : _pauseTimer,
                  icon: Icon(
                    (!_running || _paused)
                        ? Icons.play_arrow_rounded
                        : Icons.pause_rounded,
                  ),
                  label: Text(
                    !_running
                        ? 'Başlat'
                        : (_paused ? 'Devam Et' : 'Duraklat'),
                  ),
                ),
              ),
              if (_running) ...[
                const SizedBox(width: 8),
                OutlinedButton(
                  onPressed: _completeEarly,
                  child: const Text('Tamamla'),
                ),
                const SizedBox(width: 8),
                IconButton(
                  tooltip: 'Oturumu Yarıda Bırak',
                  onPressed: _abandonSession,
                  icon: const Icon(
                    Icons.stop_circle_outlined,
                    color: Colors.redAccent,
                  ),
                ),
              ],
            ],
          ),
        ],
      ),
    );
  }
}

class _PresetButton extends StatelessWidget {
  const _PresetButton({
    required this.label,
    required this.selected,
    required this.onTap,
  });

  final String label;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      borderRadius: BorderRadius.circular(14),
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 7),
        decoration: BoxDecoration(
          color: selected ? LumiColors.surfaceLilac : LumiColors.surfaceSoft,
          borderRadius: BorderRadius.circular(14),
          border: Border.all(
            color: selected
                ? LumiColors.accentPurpleStrong
                : LumiColors.borderSoft,
          ),
        ),
        child: Text(
          label,
          style: TextStyle(
            fontSize: 12.5,
            fontWeight: selected ? FontWeight.w800 : FontWeight.w600,
            color: LumiColors.textPlum,
          ),
        ),
      ),
    );
  }
}
