import 'package:flutter/material.dart';

class ColorParser {
  static Color fromHex(String? value, {Color fallback = Colors.blue}) {
    if (value == null || value.trim().isEmpty) {
      return fallback;
    }

    final cleaned = value.replaceAll('#', '').trim();
    final buffer = StringBuffer();
    if (cleaned.length == 6) {
      buffer.write('ff');
    }
    buffer.write(cleaned);

    return Color(int.parse(buffer.toString(), radix: 16));
  }
}
