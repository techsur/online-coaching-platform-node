import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:url_launcher/url_launcher.dart';

import '../config/mobile_icon_registry.dart';
import '../models/mobile_data_result.dart';
import '../models/mobile_module_feed.dart';
import '../services/mobile_experience_repository.dart';
import '../utils/color_parser.dart';

class ModuleFeedScreen extends StatefulWidget {
  final String moduleId;
  final String fallbackTitle;
  final String tenantSlug;
  final String? goal;
  final MobileExperienceRepository experienceRepository;

  const ModuleFeedScreen({
    super.key,
    required this.moduleId,
    required this.fallbackTitle,
    required this.tenantSlug,
    required this.experienceRepository,
    this.goal,
  });

  @override
  State<ModuleFeedScreen> createState() => _ModuleFeedScreenState();
}

class _ModuleFeedScreenState extends State<ModuleFeedScreen> {
  MobileModuleFeed? _feed;
  MobileDataSource _contentSource = MobileDataSource.bundled;
  bool _backendReachable = false;
  DateTime? _lastSyncedAt;
  bool _isLoading = true;
  bool _isRefreshing = false;
  String? _statusMessage;

  bool get _hasContentData => _contentSource != MobileDataSource.bundled;

  @override
  void initState() {
    super.initState();
    _bootstrapFeed();
  }

  Future<void> _bootstrapFeed() async {
    final localFeed = await widget.experienceRepository.loadModuleFeed(
      moduleId: widget.moduleId,
      tenantSlug: widget.tenantSlug,
      goal: widget.goal,
    );

    if (!mounted) {
      return;
    }

    setState(() {
      _feed = localFeed.data;
      _contentSource = localFeed.source;
      _backendReachable = false;
      _lastSyncedAt = localFeed.cachedAt;
      _isLoading = false;
      _statusMessage = _buildStatusMessage(localFeed.source, localFeed.cachedAt);
    });

    unawaited(_syncFeed(silent: true));
  }

  Future<void> _syncFeed({bool silent = false}) async {
    if (!silent && mounted) {
      setState(() {
        _isRefreshing = true;
      });
    }

    final remoteFeed = await widget.experienceRepository.syncModuleFeed(
      moduleId: widget.moduleId,
      tenantSlug: widget.tenantSlug,
      goal: widget.goal,
    );

    if (!mounted) {
      return;
    }

    if (remoteFeed != null) {
      setState(() {
        _feed = remoteFeed.data;
        _contentSource = remoteFeed.source;
        _backendReachable = true;
        _lastSyncedAt = remoteFeed.cachedAt;
        _statusMessage = null;
      });
    } else if (_feed != null) {
      setState(() {
        if (_contentSource == MobileDataSource.remote) {
          _contentSource = MobileDataSource.cache;
        }
        _backendReachable = false;
        _statusMessage = _buildStatusMessage(_contentSource, _lastSyncedAt);
      });

      if (!silent) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(
              _hasContentData
                  ? 'Offline. Showing last synced data.'
                  : 'Offline. Connect to the internet to load data.',
            ),
          ),
        );
      }
    }

    setState(() {
      _isRefreshing = false;
    });
  }

  Future<void> _handleItemTap(MobileModuleFeedItem item) async {
    if (!_hasContentData || !_backendReachable) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Offline. Connect to the internet to load data.')),
      );
      return;
    }

    final target = item.target;
    if (item.actionType == 'external_url' && target != null && target.isNotEmpty) {
      final uri = Uri.tryParse(target);
      if (uri != null) {
        final launched = await launchUrl(uri, mode: LaunchMode.externalApplication);
        if (launched) {
          return;
        }
      }
    }

    if (item.actionType == 'copy_text' && target != null && target.isNotEmpty) {
      await Clipboard.setData(ClipboardData(text: target));
      if (!mounted) {
        return;
      }
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Copied to clipboard.')),
      );
      return;
    }

    if (!mounted) {
      return;
    }

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text(item.tapMessage ?? item.description)),
    );
  }

  String _buildStatusMessage(MobileDataSource source, DateTime? cachedAt) {
    switch (source) {
      case MobileDataSource.cache:
        final suffix = cachedAt == null ? '' : ' Last synced ${_formatSyncTime(cachedAt)}.';
        return 'Offline mode: showing last synced data.$suffix';
      case MobileDataSource.remote:
        final fallbackSuffix = cachedAt == null ? '' : ' Last synced ${_formatSyncTime(cachedAt)}.';
        return 'Offline mode: showing last synced data.$fallbackSuffix';
      case MobileDataSource.bundled:
        return 'Offline mode: showing the module shell only. Data will load when the backend is reachable.';
    }
  }

  String _formatSyncTime(DateTime value) {
    final local = value.toLocal();
    final minute = local.minute.toString().padLeft(2, '0');
    final hour = local.hour % 12 == 0 ? 12 : local.hour % 12;
    final meridiem = local.hour >= 12 ? 'PM' : 'AM';
    return '${local.day}/${local.month}/${local.year} $hour:$minute $meridiem';
  }

  @override
  Widget build(BuildContext context) {
    final feed = _feed;

    return Scaffold(
      appBar: AppBar(
        title: Text(widget.fallbackTitle),
      ),
      body: RefreshIndicator(
        onRefresh: () => _syncFeed(silent: false),
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            if (_statusMessage != null)
              Container(
                margin: const EdgeInsets.only(bottom: 16),
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: Colors.amber.shade50,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: Colors.amber.shade200),
                ),
                child: Row(
                  children: [
                    Icon(Icons.cloud_off, color: Colors.amber.shade800),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Text(
                        _statusMessage!,
                        style: TextStyle(color: Colors.amber.shade900),
                      ),
                    ),
                    if (_isRefreshing)
                      const SizedBox(
                        width: 18,
                        height: 18,
                        child: CircularProgressIndicator(strokeWidth: 2),
                      ),
                  ],
                ),
              ),
            if (_isLoading)
              const Padding(
                padding: EdgeInsets.only(top: 80),
                child: Center(child: CircularProgressIndicator()),
              )
            else if (feed == null)
              Padding(
                padding: const EdgeInsets.only(top: 80),
                child: Center(
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      const Text(
                        'Unable to load this module.',
                        textAlign: TextAlign.center,
                      ),
                      const SizedBox(height: 16),
                      ElevatedButton(
                        onPressed: _bootstrapFeed,
                        child: const Text('Retry'),
                      ),
                    ],
                  ),
                ),
              )
            else if (feed.items.isEmpty)
              Padding(
                padding: const EdgeInsets.only(top: 80),
                child: Center(
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(
                        Icons.cloud_off,
                        size: 42,
                        color: Colors.amber.shade700,
                      ),
                      const SizedBox(height: 16),
                      Text(feed.emptyState, textAlign: TextAlign.center),
                    ],
                  ),
                ),
              )
            else ...[
              Text(feed.title, style: Theme.of(context).textTheme.headlineSmall),
              const SizedBox(height: 6),
              Text(feed.subtitle, style: Theme.of(context).textTheme.bodyMedium),
              const SizedBox(height: 16),
              ...feed.items.map((item) {
                final color = ColorParser.fromHex(
                  item.colorHex,
                  fallback: Theme.of(context).colorScheme.primary,
                );

                return Card(
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
                  child: ListTile(
                    contentPadding: const EdgeInsets.all(16),
                    leading: CircleAvatar(
                      backgroundColor: color.withValues(alpha: 0.14),
                      child: Icon(MobileIconRegistry.resolve(item.iconKey), color: color),
                    ),
                    title: Text(item.title),
                    subtitle: Padding(
                      padding: const EdgeInsets.only(top: 6),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          if (item.subtitle.isNotEmpty) Text(item.subtitle),
                          if (item.description.isNotEmpty)
                            Padding(
                              padding: const EdgeInsets.only(top: 4),
                              child: Text(item.description),
                            ),
                          if (item.badgeLabel != null && item.badgeLabel!.isNotEmpty)
                            Padding(
                              padding: const EdgeInsets.only(top: 8),
                              child: Container(
                                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                                decoration: BoxDecoration(
                                  color: color.withValues(alpha: 0.1),
                                  borderRadius: BorderRadius.circular(999),
                                ),
                                child: Text(
                                  item.badgeLabel!,
                                  style: TextStyle(color: color, fontWeight: FontWeight.w600),
                                ),
                              ),
                            ),
                        ],
                      ),
                    ),
                    onTap: () => _handleItemTap(item),
                    trailing: item.actionLabel == null
                        ? null
                        : TextButton(
                            onPressed: () => _handleItemTap(item),
                            child: Text(item.actionLabel!),
                          ),
                  ),
                );
              }),
            ],
          ],
        ),
      ),
    );
  }
}
