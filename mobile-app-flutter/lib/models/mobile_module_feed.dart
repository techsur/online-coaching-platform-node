class MobileModuleFeedItem {
  final String id;
  final String title;
  final String subtitle;
  final String description;
  final String iconKey;
  final String? colorHex;
  final String? badgeLabel;
  final String? actionLabel;
  final String? actionType;
  final String? target;
  final String? tapMessage;

  const MobileModuleFeedItem({
    required this.id,
    required this.title,
    required this.subtitle,
    required this.description,
    required this.iconKey,
    this.colorHex,
    this.badgeLabel,
    this.actionLabel,
    this.actionType,
    this.target,
    this.tapMessage,
  });

  factory MobileModuleFeedItem.fromJson(Map<String, dynamic> json) {
    return MobileModuleFeedItem(
      id: json['id'] as String,
      title: json['title'] as String,
      subtitle: json['subtitle'] as String? ?? '',
      description: json['description'] as String? ?? '',
      iconKey: json['iconKey'] as String? ?? 'apps',
      colorHex: json['colorHex'] as String?,
      badgeLabel: json['badgeLabel'] as String?,
      actionLabel: json['actionLabel'] as String?,
      actionType: json['actionType'] as String?,
      target: json['target'] as String?,
      tapMessage: json['tapMessage'] as String?,
    );
  }
}

class MobileModuleFeed {
  final String moduleId;
  final String title;
  final String subtitle;
  final String emptyState;
  final List<MobileModuleFeedItem> items;

  const MobileModuleFeed({
    required this.moduleId,
    required this.title,
    required this.subtitle,
    required this.emptyState,
    required this.items,
  });

  factory MobileModuleFeed.fromJson(Map<String, dynamic> json) {
    return MobileModuleFeed(
      moduleId: json['moduleId'] as String,
      title: json['title'] as String,
      subtitle: json['subtitle'] as String? ?? '',
      emptyState: json['emptyState'] as String? ?? 'No items available.',
      items: (json['items'] as List<dynamic>)
          .map((item) => MobileModuleFeedItem.fromJson(item as Map<String, dynamic>))
          .toList(),
    );
  }
}
