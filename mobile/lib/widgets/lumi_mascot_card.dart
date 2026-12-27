import 'package:flutter/material.dart';

import '../models/lumi_models.dart';
import '../theme/lumi_theme.dart';

class LumiMascotCard extends StatefulWidget {
  const LumiMascotCard({
    super.key,
    required this.petState,
    required this.message,
    required this.onPetTap,
    required this.onFeed,
  });

  final MascotPetState petState;
  final String message;
  final VoidCallback onPetTap;
  final ValueChanged<FoodType> onFeed;

  @override
  State<LumiMascotCard> createState() => _LumiMascotCardState();
}

class _LumiMascotCardState extends State<LumiMascotCard>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller;
  late final Animation<double> _floatAnim;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 2200),
    )..repeat(reverse: true);
    _floatAnim = Tween<double>(begin: -4, end: 4).animate(
      CurvedAnimation(parent: _controller, curve: Curves.easeInOut),
    );
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  (String emoji, Color bg) _moodStyle(MascotMood mood) {
    switch (mood) {
      case MascotMood.happy:
        return ('😊', LumiColors.accentMint);
      case MascotMood.focused:
        return ('🎯', LumiColors.surfaceLilac);
      case MascotMood.gentle:
        return ('🌸', LumiColors.accentPink);
      case MascotMood.sad:
        return ('🥺', const Color(0xFFEAE6F3));
      case MascotMood.angry:
        return ('😤', const Color(0xFFFFD6D6));
      case MascotMood.eating:
        return ('😋', const Color(0xFFFFF0D9));
      case MascotMood.celebrate:
        return ('🎉', const Color(0xFFFFF3C4));
      case MascotMood.calm:
        return ('🫧', LumiColors.surfaceSoft);
    }
  }

  @override
  Widget build(BuildContext context) {
    final pet = widget.petState;
    final (moodEmoji, moodBg) = _moodStyle(pet.mood);
    final xpProgress =
        pet.xpToNext > 0 ? (pet.xp / pet.xpToNext).clamp(0.0, 1.0) : 0.0;

    return Container(
      decoration: LumiTheme.softCard(),
      padding: const EdgeInsets.all(18),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              GestureDetector(
                onTap: widget.onPetTap,
                child: AnimatedBuilder(
                  animation: _floatAnim,
                  builder: (context, child) {
                    return Transform.translate(
                      offset: Offset(0, _floatAnim.value),
                      child: child,
                    );
                  },
                  child: Stack(
                    clipBehavior: Clip.none,
                    children: [
                      Container(
                        width: 84,
                        height: 84,
                        padding: const EdgeInsets.all(4),
                        decoration: BoxDecoration(
                          color: moodBg,
                          shape: BoxShape.circle,
                          border: Border.all(
                            color: LumiColors.accentPurpleStrong,
                            width: 2.5,
                          ),
                        ),
                        child: ClipOval(
                          child: Image.asset(
                            'assets/images/lumi-panda.jpg',
                            fit: BoxFit.cover,
                          ),
                        ),
                      ),
                      Positioned(
                        right: -4,
                        bottom: -4,
                        child: Container(
                          padding: const EdgeInsets.all(5),
                          decoration: BoxDecoration(
                            color: Colors.white,
                            shape: BoxShape.circle,
                            border: Border.all(color: LumiColors.borderSoft),
                          ),
                          child: Text(
                            moodEmoji,
                            style: const TextStyle(fontSize: 16),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Text(
                          pet.petName,
                          style: const TextStyle(
                            fontSize: 19,
                            fontWeight: FontWeight.w800,
                            color: LumiColors.textPlum,
                          ),
                        ),
                        const SizedBox(width: 8),
                        Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 10,
                            vertical: 3,
                          ),
                          decoration: BoxDecoration(
                            color: LumiColors.surfaceLilac,
                            borderRadius: BorderRadius.circular(999),
                          ),
                          child: Text(
                            'Sv. ${pet.level}',
                            style: const TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w700,
                              color: LumiColors.textPlum,
                            ),
                          ),
                        ),
                        const Spacer(),
                        Text(
                          pet.mood.label,
                          style: const TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w600,
                            color: LumiColors.textMuted,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 6),
                    Container(
                      width: double.infinity,
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: LumiColors.surfaceSoft,
                        borderRadius: BorderRadius.circular(16),
                      ),
                      child: Text(
                        widget.message,
                        style: const TextStyle(
                          fontSize: 13.5,
                          height: 1.38,
                          color: LumiColors.textPlum,
                        ),
                      ),
                    ),
                    const SizedBox(height: 4),
                    const Text(
                      'Okşamak için Lumi\'ye dokun 🐾',
                      style: TextStyle(
                        fontSize: 11,
                        color: LumiColors.textMuted,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 14),
          _StatBar(
            label: '✨ XP (${pet.xp}/${pet.xpToNext})',
            value: xpProgress,
            color: LumiColors.accentPurpleStrong,
          ),
          const SizedBox(height: 8),
          Row(
            children: [
              Expanded(
                child: _StatBar(
                  label: '🎋 Tokluk ${pet.hunger}%',
                  value: pet.hunger / 100.0,
                  color: const Color(0xFF8CC8A7),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: _StatBar(
                  label: '💜 Mutluluk ${pet.happiness}%',
                  value: pet.happiness / 100.0,
                  color: LumiColors.accentPinkStrong,
                ),
              ),
            ],
          ),
          const SizedBox(height: 14),
          const Text(
            'Besleme Çantası',
            style: TextStyle(
              fontSize: 12.5,
              fontWeight: FontWeight.w700,
              color: LumiColors.textMuted,
            ),
          ),
          const SizedBox(height: 8),
          Row(
            children: FoodType.values.map((food) {
              final count = pet.foodCount(food);
              return Expanded(
                child: Padding(
                  padding: EdgeInsets.only(
                    right: food == FoodType.berry ? 0 : 8,
                  ),
                  child: OutlinedButton(
                    onPressed: count > 0 ? () => widget.onFeed(food) : null,
                    style: OutlinedButton.styleFrom(
                      padding: const EdgeInsets.symmetric(
                        vertical: 10,
                        horizontal: 6,
                      ),
                      backgroundColor: count > 0
                          ? LumiColors.surfaceSoft
                          : const Color(0xFFF5F4F7),
                    ),
                    child: Column(
                      children: [
                        Text(food.emoji, style: const TextStyle(fontSize: 18)),
                        const SizedBox(height: 2),
                        Text(
                          food.label.split(' ').last,
                          style: const TextStyle(
                            fontSize: 11.5,
                            fontWeight: FontWeight.w700,
                          ),
                          overflow: TextOverflow.ellipsis,
                        ),
                        Text(
                          'x$count',
                          style: TextStyle(
                            fontSize: 11,
                            color: count > 0
                                ? LumiColors.textPlum
                                : LumiColors.textMuted,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              );
            }).toList(),
          ),
        ],
      ),
    );
  }
}

class _StatBar extends StatelessWidget {
  const _StatBar({
    required this.label,
    required this.value,
    required this.color,
  });

  final String label;
  final double value;
  final Color color;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          label,
          style: const TextStyle(
            fontSize: 11.5,
            fontWeight: FontWeight.w600,
            color: LumiColors.textPlum,
          ),
        ),
        const SizedBox(height: 4),
        ClipRRect(
          borderRadius: BorderRadius.circular(999),
          child: LinearProgressIndicator(
            value: value,
            minHeight: 7,
            backgroundColor: LumiColors.surfaceSoft,
            valueColor: AlwaysStoppedAnimation<Color>(color),
          ),
        ),
      ],
    );
  }
}
