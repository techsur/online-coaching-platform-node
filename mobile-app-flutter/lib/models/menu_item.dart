import 'package:flutter/material.dart';

class MenuItem {
  final String title;
  final IconData icon;
  final Color color;

  MenuItem({
    required this.title,
    required this.icon,
    this.color = Colors.blue,
  });
}
