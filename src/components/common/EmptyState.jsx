import { SearchX } from 'lucide-react';

export function EmptyState({
  title = 'No launches found for this rocket.',
  description = 'Try selecting a different rocket from the filter above.',
}) {
  return (
    <div className="state-container" role="status">
      <div className="state-icon" aria-hidden="true">
        <SearchX size={20} />
      </div>
      <h3 className="state-title">{title}</h3>
      {description && <p className="state-description">{description}</p>}
    </div>
  );
}

