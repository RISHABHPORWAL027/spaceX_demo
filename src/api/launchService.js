import { apiRequest } from './apiClient';
import { ALL_ROCKETS_VALUE, PAGE_SIZE } from '../utils/constants';

/**
 * Fetches paginated SpaceX launches from Launch Library 2.3.0.
 */
export async function fetchLaunches({
  page = 1,
  limit = PAGE_SIZE,
  rocketId = ALL_ROCKETS_VALUE,
  signal,
}) {
  const offset = (page - 1) * limit;
  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
    lsp__name: 'SpaceX',
    ordering: '-net',
  });

  if (rocketId && rocketId !== ALL_ROCKETS_VALUE) {
    params.set('rocket__configuration__id', String(rocketId));
  }

  const response = await apiRequest(`/launches/?${params.toString()}`, {
    method: 'GET',
    signal,
  });

  const results = Array.isArray(response?.results) ? response.results : [];

  const docs = results.map((item) => ({
    id: item.id,
    name: item.name || 'Unnamed Mission',
    flight_number: item.agency_launch_attempt_count ?? null,
    date_utc: item.net || null,
    details: item.mission?.description || '',
    rocket: item.rocket?.configuration?.id
      ? String(item.rocket.configuration.id)
      : '',
    rocketName:
      item.rocket?.configuration?.full_name ||
      item.rocket?.configuration?.name ||
      '',
    links: {
      patch: {
        small: item.image?.thumbnail_url || null,
        large: item.image?.image_url || null,
      },
    },
  }));

  const totalDocs = typeof response?.count === 'number' ? response.count : 0;

  return {
    docs,
    totalDocs,
    page,
    totalPages: Math.max(1, Math.ceil(totalDocs / limit)),
    hasNextPage: Boolean(response?.next),
  };
}

/**
 * Fetches aggregate launch statistics.
 */
export async function fetchLaunchStats(signal) {
  const totalRes = await apiRequest('/launches/?limit=1&lsp__name=SpaceX', {
    method: 'GET',
    signal,
  });

  return {
    totalLaunches: totalRes?.count ?? 0,
    successfulLaunches: 0,
    upcomingLaunches: 0,
  };
}
