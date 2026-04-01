class MobileActionItem {
  final String id;
  final String title;
  final String iconKey;
  final String? colorHex;
  final int badgeCount;
  final String actionType;
  final String? target;
  final String? tapMessage;

  const MobileActionItem({
    required this.id,
    required this.title,
    required this.iconKey,
    this.colorHex,
    this.badgeCount = 0,
    this.actionType = 'message',
    this.target,
    this.tapMessage,
  });

  factory MobileActionItem.fromJson(Map<String, dynamic> json) {
    return MobileActionItem(
      id: json['id'] as String,
      title: json['title'] as String,
      iconKey: json['iconKey'] as String,
      colorHex: json['colorHex'] as String?,
      badgeCount: json['badgeCount'] as int? ?? 0,
      actionType: json['actionType'] as String? ?? 'message',
      target: json['target'] as String?,
      tapMessage: json['tapMessage'] as String?,
    );
  }
}
