import { Loader2 } from 'lucide-react';

export function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="spinner-wrapper" role="status" aria-live="polite">
      <Loader2 size={16} className="spinner-icon" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

