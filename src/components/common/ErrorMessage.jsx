import { AlertTriangle, RefreshCw } from 'lucide-react';

export function ErrorMessage({
  message = 'Something went wrong while fetching launch data.',
  onRetry,
}) {
  return (
    <div className="state-container" role="alert">
      <div className="state-icon state-icon--error" aria-hidden="true">
        <AlertTriangle size={20} />
      </div>
      <h3 className="state-title">Unable to Load Launches</h3>
      <p className="state-description">{message}</p>
      {onRetry && (
        <button type="button" className="retry-btn" onClick={onRetry}>
          <RefreshCw size={14} aria-hidden="true" />
          <span>Retry</span>
        </button>
      )}
    </div>
  );
}

