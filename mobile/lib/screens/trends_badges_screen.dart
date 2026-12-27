import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../models/lumi_models.dart';
import '../theme/lumi_theme.dart';

class TrendsBadgesScreen extends StatelessWidget {
  const TrendsBadgesScreen({
    super.key,
    required this.insight,
    required this.topEasyBreak,
    required this.trends,
    required this.badges,
    required this.onRefresh,
  });

  final String insight;
  final String? topEasyBreak;
  final List<WeeklyTrendRow> trends;
  final List<BadgeItem> badges;
  final Future<void> Function() onRefresh;

  String _badgeEmoji(String iconKey) {
    switch (iconKey) {
      case 'seedling':
        return '🌱';
      case 'eye':
        return '👀';
      case 'moon':
        return '🌙';
      case 'ribbon':
        return '🎀';
      case 'sparkles':
        return '🫧';
      default:
        return '⭐';
    }
  }

  void _copyCsvToClipboard(BuildContext context) {
    final buf = StringBuffer(
      'Tarih,Gun,SaatDilimi,Oturum,OdakDk,OrtEnerji,OrtOdak,GozMolasi\n',
    );
    for (final r in trends) {
      buf.writeln(
        '${r.sessionDate},${r.dayName},${r.timeSlot},${r.totalSessions},'
        '${r.totalFocusMin},${r.avgEnergy ?? ""},${r.avgFocus ?? ""},${r.totalEyeRests}',
      );
    }
    Clipboard.setData(ClipboardData(text: buf.toString()));
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Haftalık CSV verisi panoya kopyalandı 📋✨'),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return RefreshIndicator(
      onRefresh: onRefresh,
      child: ListView(
        padding: const EdgeInsets.fromLTRB(16, 8, 16, 28),
        children: [
          Container(
            decoration: LumiTheme.softCard(color: LumiColors.surfaceLilac),
            padding: const EdgeInsets.all(18),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  '🦊 Lumi Haftalık İçgörü',
                  style: TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w800,
                    color: LumiColors.textPlum,
                  ),
                ),
                const SizedBox(height: 8),
                Text(
                  insight,
                  style: const TextStyle(
                    fontSize: 13.5,
                    height: 1.4,
                    color: LumiColors.textPlum,
                  ),
                ),
                if (topEasyBreak != null) ...[
                  const SizedBox(height: 10),
                  Chip(
                    avatar: const Text('✨'),
                    label: Text('En Verimli Mola: $topEasyBreak'),
                    backgroundColor: Colors.white,
                    side: BorderSide.none,
                  ),
                ],
              ],
            ),
          ),
          const SizedBox(height: 16),
          Row(
            children: [
              const Text(
                '🏆 Rozetler',
                style: TextStyle(
                  fontSize: 17,
                  fontWeight: FontWeight.w800,
                  color: LumiColors.textPlum,
                ),
              ),
              const Spacer(),
              Text(
                '${badges.where((b) => b.earned).length}/${badges.length} kazanıldı',
                style: const TextStyle(
                  fontSize: 12.5,
                  fontWeight: FontWeight.w700,
                  color: LumiColors.textMuted,
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),
          GridView.builder(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            itemCount: badges.length,
            gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
              crossAxisCount: 2,
              crossAxisSpacing: 10,
              mainAxisSpacing: 10,
              childAspectRatio: 1.18,
            ),
            itemBuilder: (context, index) {
              final badge = badges[index];
              return Container(
                decoration: LumiTheme.softCard(
                  color: badge.earned
                      ? LumiColors.surfaceCard
                      : const Color(0xFFF4F1F8),
                ),
                padding: const EdgeInsets.all(14),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Text(
                          _badgeEmoji(badge.iconKey),
                          style: TextStyle(
                            fontSize: 24,
                            color: badge.earned ? null : Colors.grey,
                          ),
                        ),
                        const Spacer(),
                        Icon(
                          badge.earned
                              ? Icons.verified_rounded
                              : Icons.lock_outline_rounded,
                          size: 18,
                          color: badge.earned
                              ? LumiColors.accentPurpleStrong
                              : LumiColors.textMuted,
                        ),
                      ],
                    ),
                    const Spacer(),
                    Text(
                      badge.title,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(
                        fontSize: 13.5,
                        fontWeight: FontWeight.w800,
                        color: badge.earned
                            ? LumiColors.textPlum
                            : LumiColors.textMuted,
                      ),
                    ),
                    const SizedBox(height: 3),
                    Text(
                      badge.description,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(
                        fontSize: 11,
                        color: LumiColors.textMuted,
                      ),
                    ),
                  ],
                ),
              );
            },
          ),
          const SizedBox(height: 18),
          Row(
            children: [
              const Text(
                '📊 Haftalık Saat Dilimi Özeti',
                style: TextStyle(
                  fontSize: 16.5,
                  fontWeight: FontWeight.w800,
                  color: LumiColors.textPlum,
                ),
              ),
              const Spacer(),
              TextButton.icon(
                onPressed: trends.isEmpty
                    ? null
                    : () => _copyCsvToClipboard(context),
                icon: const Icon(Icons.copy_rounded, size: 16),
                label: const Text('CSV Kopyala'),
              ),
            ],
          ),
          const SizedBox(height: 8),
          if (trends.isEmpty)
            Container(
              decoration: LumiTheme.softCard(),
              padding: const EdgeInsets.all(20),
              child: const Text(
                'Son 7 günde tamamlanmış odak oturumu bulunmuyor. İlk oturumunu tamamladığında veriler burada görünecek 🌱',
                style: TextStyle(fontSize: 13, color: LumiColors.textMuted),
              ),
            )
          else
            ...trends.map(
              (r) => Padding(
                padding: const EdgeInsets.only(bottom: 8),
                child: Container(
                  decoration: LumiTheme.softCard(radius: 18),
                  padding: const EdgeInsets.all(14),
                  child: Row(
                    children: [
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              '${r.dayName} • ${r.timeSlot}',
                              style: const TextStyle(
                                fontWeight: FontWeight.w800,
                                fontSize: 13.5,
                                color: LumiColors.textPlum,
                              ),
                            ),
                            const SizedBox(height: 3),
                            Text(
                              '${r.sessionDate} • ${r.totalSessions} oturum • 👀 ${r.totalEyeRests}',
                              style: const TextStyle(
                                fontSize: 11.5,
                                color: LumiColors.textMuted,
                              ),
                            ),
                          ],
                        ),
                      ),
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 10,
                          vertical: 6,
                        ),
                        decoration: BoxDecoration(
                          color: LumiColors.accentMint,
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: Text(
                          '${r.totalFocusMin} dk',
                          style: const TextStyle(
                            fontWeight: FontWeight.w800,
                            fontSize: 13,
                            color: LumiColors.textPlum,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }
}
