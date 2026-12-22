import { useState } from 'react';
import { formatLaunchDate } from '../../utils/dateFormatter';
import { MissionPatch } from './MissionPatch';

const DETAILS_TRUNCATE_LENGTH = 115;

export function LaunchCard({ launch, rocketName }) {
  const [expanded, setExpanded] = useState(false);

  const missionName = launch?.name || 'Unnamed Mission';
  const flightNumber =
    typeof launch?.flight_number === 'number'
      ? `Flight #${launch.flight_number}`
      : 'Flight #—';
  const formattedDate = formatLaunchDate(launch?.date_utc);
  const details = launch?.details?.trim() || '';
  const isLongDetails = details.length > DETAILS_TRUNCATE_LENGTH;

  const displayedDetails =
    isLongDetails && !expanded
      ? `${details.slice(0, DETAILS_TRUNCATE_LENGTH).trimEnd()}...`
      : details;

  return (
    <article className="launch-card">
      <div className="launch-card-top">
        <div className="launch-card-title-group">
          <div className="mission-name">{missionName}</div>
          <div className="mission-meta">{flightNumber}</div>
        </div>
        <MissionPatch
          smallUrl={launch?.links?.patch?.small}
          largeUrl={launch?.links?.patch?.large}
          missionName={missionName}
        />
      </div>

      <div className="launch-card-meta">
        <span className="rocket-pill">{rocketName}</span>
        <span className="date-cell">{formattedDate}</span>
      </div>

      <div>
        {details ? (
          <p className="details-text">
            {displayedDetails}
            {isLongDetails && (
              <button
                type="button"
                className="details-toggle"
                onClick={() => setExpanded((prev) => !prev)}
                aria-expanded={expanded}
              >
                {expanded ? 'Show less' : 'Read more'}
              </button>
            )}
          </p>
        ) : (
          <span className="details-empty">No mission details available.</span>
        )}
      </div>
    </article>
  );
}
