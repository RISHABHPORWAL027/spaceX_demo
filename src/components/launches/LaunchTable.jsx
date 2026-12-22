import { EmptyState } from '../common/EmptyState';
import { ErrorMessage } from '../common/ErrorMessage';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { SkeletonLoader } from '../common/SkeletonLoader';
import { LaunchCard } from './LaunchCard';
import { LaunchRow } from './LaunchRow';
import { RocketFilter } from './RocketFilter';

export function LaunchTable({
  launches,
  rockets,
  rocketMap,
  selectedRocket,
  onRocketChange,
  initialLoading,
  loadingMore,
  error,
  hasMore,
  infiniteScrollEnabled,
  sentinelRef,
  onLoadMore,
  onRetry,
}) {
  const resolveRocketName = (launch) =>
    launch?.rocketName || rocketMap.get(launch?.rocket) || 'Unknown Rocket';

  const showEmptyState = !initialLoading && !error && launches.length === 0;
  const showErrorOnly = !initialLoading && error && launches.length === 0;

  return (
    <section className="launches-section" aria-label="SpaceX Launches">
      <div className="section-toolbar">
        <RocketFilter
          rockets={rockets}
          selectedRocket={selectedRocket}
          onRocketChange={onRocketChange}
          disabled={initialLoading && launches.length === 0}
        />
      </div>

      {showErrorOnly ? (
        <ErrorMessage message={error} onRetry={onRetry} />
      ) : showEmptyState ? (
        <EmptyState />
      ) : (
        <>
          <div className="table-wrapper">
            <table className="launch-table">
              <thead>
                <tr>
                  <th scope="col">Mission Name</th>
                  <th scope="col">Rocket Name</th>
                  <th scope="col">Launch Date</th>
                  <th scope="col">Details</th>
                  <th scope="col">Patch</th>
                </tr>
              </thead>
              <tbody>
                {initialLoading ? (
                  <SkeletonLoader rows={3} />
                ) : (
                  launches.map((launch) => (
                    <LaunchRow
                      key={launch.id}
                      launch={launch}
                      rocketName={resolveRocketName(launch)}
                    />
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="launch-cards-list">
            {!initialLoading &&
              launches.map((launch) => (
                <LaunchCard
                  key={launch.id}
                  launch={launch}
                  rocketName={resolveRocketName(launch.rocket)}
                />
              ))}
          </div>

          {!initialLoading && (
            <div className="table-footer">
              {error && launches.length > 0 && (
                <ErrorMessage message={error} onRetry={onRetry} />
              )}

              {hasMore && !infiniteScrollEnabled && (
                <button
                  type="button"
                  className="load-more-btn"
                  onClick={onLoadMore}
                  disabled={loadingMore}
                >
                  {loadingMore ? (
                    <LoadingSpinner label="Loading launches..." />
                  ) : (
                    'Load More'
                  )}
                </button>
              )}

              {hasMore && infiniteScrollEnabled && (
                <div ref={sentinelRef} className="infinite-sentinel">
                  {loadingMore && (
                    <LoadingSpinner label="Loading more launches..." />
                  )}
                </div>
              )}

              {!hasMore && launches.length > 0 && (
                <p className="end-message">
                  You&apos;ve reached the end of the launch history.
                </p>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}
