import { DashboardLayout } from './components/layout/DashboardLayout';
import { LaunchTable } from './components/launches/LaunchTable';
import { useInfiniteScroll } from './hooks/useInfiniteScroll';
import { useLaunches } from './hooks/useLaunches';
import { useRockets } from './hooks/useRockets';

export default function App() {
  const { rockets, rocketMap } = useRockets();
  const {
    launches,
    selectedRocket,
    hasMore,
    initialLoading,
    loadingMore,
    error,
    infiniteScrollEnabled,
    onRocketChange,
    loadMore,
    retry,
  } = useLaunches();

  const sentinelRef = useInfiniteScroll({
    enabled: infiniteScrollEnabled,
    hasMore,
    isLoading: loadingMore || initialLoading,
    onLoadMore: loadMore,
  });

  return (
    <DashboardLayout>
      <div className="page-intro">
        <h1 className="page-title">SpaceX Launches</h1>
      </div>

      <LaunchTable
        launches={launches}
        rockets={rockets}
        rocketMap={rocketMap}
        selectedRocket={selectedRocket}
        onRocketChange={onRocketChange}
        initialLoading={initialLoading}
        loadingMore={loadingMore}
        error={error}
        hasMore={hasMore}
        infiniteScrollEnabled={infiniteScrollEnabled}
        sentinelRef={sentinelRef}
        onLoadMore={loadMore}
        onRetry={retry}
      />
    </DashboardLayout>
  );
}
