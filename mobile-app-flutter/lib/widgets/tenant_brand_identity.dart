import 'package:flutter/material.dart';

import '../models/mobile_app_shell_config.dart';
import '../utils/color_parser.dart';

class TenantBrandIdentity extends StatelessWidget {
  final MobileBrandingConfig branding;
  final bool showTagline;
  final double logoSize;
  final double titleFontSize;
  final double subtitleFontSize;
  final MainAxisAlignment mainAxisAlignment;
  final CrossAxisAlignment crossAxisAlignment;
  final Color? titleColor;
  final Color? subtitleColor;
  final TextAlign textAlign;

  const TenantBrandIdentity({
    super.key,
    required this.branding,
    this.showTagline = false,
    this.logoSize = 46,
    this.titleFontSize = 18,
    this.subtitleFontSize = 12,
    this.mainAxisAlignment = MainAxisAlignment.start,
    this.crossAxisAlignment = CrossAxisAlignment.start,
    this.titleColor,
    this.subtitleColor,
    this.textAlign = TextAlign.start,
  });

  @override
  Widget build(BuildContext context) {
    final resolvedTitleColor = titleColor ?? ColorParser.fromHex(branding.primaryColor, fallback: Colors.blue);
    final resolvedSubtitleColor = subtitleColor ?? Colors.grey;
    final title = showTagline ? branding.appName : branding.primaryLabel;
    final subtitle = showTagline ? branding.tagline : branding.secondaryLabel;

    return Row(
      mainAxisSize: MainAxisSize.min,
      mainAxisAlignment: mainAxisAlignment,
      crossAxisAlignment: CrossAxisAlignment.center,
      children: [
        _BrandLogoMark(
          branding: branding,
          size: logoSize,
        ),
        const SizedBox(width: 12),
        Flexible(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: crossAxisAlignment,
            children: [
              Text(
                title,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                textAlign: textAlign,
                style: TextStyle(
                  fontSize: titleFontSize,
                  fontWeight: FontWeight.bold,
                  color: resolvedTitleColor,
                ),
              ),
              if (subtitle.trim().isNotEmpty)
                Text(
                  subtitle,
                  maxLines: showTagline ? 2 : 1,
                  overflow: TextOverflow.ellipsis,
                  textAlign: textAlign,
                  style: TextStyle(
                    fontSize: subtitleFontSize,
                    color: resolvedSubtitleColor,
                  ),
                ),
            ],
          ),
        ),
      ],
    );
  }
}

class _BrandLogoMark extends StatelessWidget {
  final MobileBrandingConfig branding;
  final double size;

  const _BrandLogoMark({
    required this.branding,
    required this.size,
  });

  @override
  Widget build(BuildContext context) {
    final backgroundColor = ColorParser.fromHex(
      branding.logoBackgroundColor,
      fallback: ColorParser.fromHex(branding.primaryColor, fallback: Colors.blue).withValues(alpha: 0.12),
    );
    final foregroundColor = ColorParser.fromHex(
      branding.logoForegroundColor,
      fallback: ColorParser.fromHex(branding.primaryColor, fallback: Colors.blue),
    );

    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        color: backgroundColor,
        borderRadius: BorderRadius.circular(size * 0.28),
      ),
      clipBehavior: Clip.antiAlias,
      child: _buildLogoContent(foregroundColor),
    );
  }

  Widget _buildLogoContent(Color foregroundColor) {
    final logoUrl = branding.logoUrl?.trim() ?? '';
    if (logoUrl.isNotEmpty) {
      return Image.network(
        logoUrl,
        fit: BoxFit.cover,
        errorBuilder: (_, __, ___) => _buildFallback(foregroundColor),
      );
    }

    final logoAssetPath = branding.logoAssetPath?.trim() ?? '';
    if (logoAssetPath.isNotEmpty) {
      return Image.asset(
        logoAssetPath,
        fit: BoxFit.cover,
        errorBuilder: (_, __, ___) => _buildFallback(foregroundColor),
      );
    }

    return _buildFallback(foregroundColor);
  }

  Widget _buildFallback(Color foregroundColor) {
    final fallbackText = branding.logoText.trim().isNotEmpty
        ? branding.logoText.trim().toUpperCase()
        : branding.primaryLabel.trim().substring(0, 1).toUpperCase();

    return Center(
      child: Text(
        fallbackText,
        style: TextStyle(
          color: foregroundColor,
          fontWeight: FontWeight.w800,
          fontSize: size * 0.36,
          letterSpacing: 0.5,
        ),
      ),
    );
  }
}
