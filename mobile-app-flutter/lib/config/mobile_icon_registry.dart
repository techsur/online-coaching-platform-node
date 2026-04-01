import 'package:flutter/material.dart';

class MobileIconRegistry {
  static IconData resolve(String iconKey) {
    switch (iconKey) {
      case 'home':
        return Icons.home;
      case 'shopping_cart':
        return Icons.shopping_cart;
      case 'settings':
        return Icons.settings;
      case 'chat':
        return Icons.chat;
      case 'star':
        return Icons.star;
      case 'share':
        return Icons.share;
      case 'description':
        return Icons.description;
      case 'logout':
        return Icons.logout;
      case 'menu_book':
        return Icons.menu_book;
      case 'live_tv':
        return Icons.live_tv;
      case 'ondemand_video':
        return Icons.ondemand_video;
      case 'assignment':
        return Icons.assignment;
      case 'quiz':
        return Icons.quiz;
      case 'videocam':
        return Icons.videocam;
      case 'newspaper':
        return Icons.newspaper;
      case 'download':
        return Icons.download;
      case 'store':
        return Icons.store;
      case 'help':
        return Icons.help;
      case 'link':
        return Icons.link;
      case 'video_collection':
        return Icons.video_collection;
      case 'notifications':
        return Icons.notifications_none;
      case 'library_books':
        return Icons.library_books;
      case 'search':
        return Icons.search;
      case 'emoji_events':
        return Icons.emoji_events;
      default:
        return Icons.apps;
    }
  }
}
