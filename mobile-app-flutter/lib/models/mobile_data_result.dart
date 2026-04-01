enum MobileDataSource {
  bundled,
  cache,
  remote,
}

class MobileDataResult<T> {
  final T data;
  final MobileDataSource source;
  final DateTime? cachedAt;

  const MobileDataResult({
    required this.data,
    required this.source,
    this.cachedAt,
  });

  bool get hasLiveData => source == MobileDataSource.cache || source == MobileDataSource.remote;
}
