import { ChevronDown } from 'lucide-react';
import { ALL_ROCKETS_VALUE } from '../../utils/constants';

export function RocketFilter({
  rockets,
  selectedRocket,
  onRocketChange,
  disabled = false,
}) {
  return (
    <div className="filter-control">
      <label htmlFor="rocket-filter-select" className="filter-label">
        Filter by Rocket
      </label>
      <div className="select-wrapper">
        <select
          id="rocket-filter-select"
          className="filter-select"
          value={selectedRocket}
          onChange={(e) => onRocketChange(e.target.value)}
          disabled={disabled}
        >
          <option value={ALL_ROCKETS_VALUE}>All Rockets</option>
          {rockets.map((rocket) => (
            <option key={rocket.id} value={rocket.id}>
              {rocket.name}
            </option>
          ))}
        </select>
        <ChevronDown size={16} className="select-chevron" aria-hidden="true" />
      </div>
    </div>
  );
}

