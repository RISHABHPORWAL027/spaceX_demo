import { useState } from 'react';
import { Shield } from 'lucide-react';

export function MissionPatch({ smallUrl, largeUrl, missionName }) {
  const [useFallback, setUseFallback] = useState(false);
  const [hasError, setHasError] = useState(false);

  const primarySrc = smallUrl || largeUrl || null;
  const currentSrc = useFallback ? largeUrl : primarySrc;

  if (!currentSrc || hasError) {
    return (
      <div
        className="patch-container"
        title="No mission patch available"
        aria-label="No mission patch available"
      >
        <div className="patch-placeholder" aria-hidden="true">
          <Shield size={18} />
        </div>
      </div>
    );
  }

  const handleError = () => {
    if (!useFallback && smallUrl && largeUrl && smallUrl !== largeUrl) {
      setUseFallback(true);
    } else {
      setHasError(true);
    }
  };

  return (
    <div className="patch-container">
      <img
        src={currentSrc}
        alt={`${missionName || 'Mission'} patch`}
        className="patch-image"
        loading="lazy"
        onError={handleError}
      />
    </div>
  );
}

