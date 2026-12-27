import 'package:flutter/material.dart';

/// LumiFlow Soft Pastel tasarım tokenları ve Material 3 teması.
class LumiColors {
  static const bgMain = Color(0xFFFCFBF9);
  static const surfaceCard = Color(0xFFFFFFFF);
  static const surfaceLilac = Color(0xFFEDE4FA);
  static const surfaceSoft = Color(0xFFF7F3FC);
  static const accentPurple = Color(0xFFD8C7F0);
  static const accentPurpleStrong = Color(0xFFB99CE4);
  static const accentPink = Color(0xFFFADADD);
  static const accentPinkStrong = Color(0xFFF7C8D0);
  static const accentMint = Color(0xFFDFF3EA);
  static const accentMintStrong = Color(0xFF9AD4BA);
  static const textPlum = Color(0xFF3B2D4A);
  static const textMuted = Color(0xFF6E5D80);
  static const borderSoft = Color(0x143B2D4A);
}

class LumiTheme {
  static ThemeData build() {
    final base = ThemeData(
      useMaterial3: true,
      scaffoldBackgroundColor: LumiColors.bgMain,
      colorScheme: ColorScheme.fromSeed(
        seedColor: LumiColors.accentPurpleStrong,
        surface: LumiColors.surfaceCard,
        onSurface: LumiColors.textPlum,
        primary: LumiColors.accentPurpleStrong,
        onPrimary: Colors.white,
        secondary: LumiColors.accentPinkStrong,
        onSecondary: LumiColors.textPlum,
      ),
      fontFamily: 'Roboto',
    );

    return base.copyWith(
      appBarTheme: const AppBarTheme(
        backgroundColor: LumiColors.bgMain,
        foregroundColor: LumiColors.textPlum,
        elevation: 0,
        scrolledUnderElevation: 0,
        centerTitle: false,
      ),
      cardTheme: CardThemeData(
        color: LumiColors.surfaceCard,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(24),
          side: const BorderSide(color: LumiColors.borderSoft),
        ),
        margin: EdgeInsets.zero,
      ),
      navigationBarTheme: NavigationBarThemeData(
        backgroundColor: LumiColors.surfaceCard,
        indicatorColor: LumiColors.surfaceLilac,
        labelTextStyle: WidgetStateProperty.resolveWith((states) {
          final isSelected = states.contains(WidgetState.selected);
          return TextStyle(
            fontSize: 12,
            fontWeight: isSelected ? FontWeight.w700 : FontWeight.w500,
            color: isSelected ? LumiColors.textPlum : LumiColors.textMuted,
          );
        }),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: LumiColors.accentPurpleStrong,
          foregroundColor: Colors.white,
          elevation: 0,
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(18),
          ),
          textStyle: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15),
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          foregroundColor: LumiColors.textPlum,
          side: const BorderSide(color: LumiColors.accentPurple),
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(18),
          ),
          textStyle: const TextStyle(fontWeight: FontWeight.w600, fontSize: 14),
        ),
      ),
    );
  }

  static BoxDecoration softCard({
    Color color = LumiColors.surfaceCard,
    double radius = 24,
    Color? borderColor,
  }) {
    return BoxDecoration(
      color: color,
      borderRadius: BorderRadius.circular(radius),
      border: Border.all(color: borderColor ?? LumiColors.borderSoft),
      boxShadow: const [
        BoxShadow(
          color: Color(0x0F3B2D4A),
          blurRadius: 24,
          offset: Offset(0, 8),
        ),
      ],
    );
  }
}
