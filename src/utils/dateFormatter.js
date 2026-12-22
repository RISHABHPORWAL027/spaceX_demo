const launchDateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: '2-digit',
  year: 'numeric',
  timeZone: 'UTC',
});

const headerDateFormatter = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: '2-digit',
  year: 'numeric',
});

/**
 * Formats an ISO UTC date string into "Sep 07, 2014".
 * @param {string|null|undefined} dateString
 * @returns {string}
 */
export function formatLaunchDate(dateString) {
  if (!dateString) return 'TBD';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return 'Invalid Date';
  return launchDateFormatter.format(date);
}

/**
 * Formats the current date for the application header.
 * @param {Date} date
 * @returns {string}
 */
export function formatHeaderDate(date = new Date()) {
  return headerDateFormatter.format(date);
}

