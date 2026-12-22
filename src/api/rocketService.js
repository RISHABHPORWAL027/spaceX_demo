import { apiRequest } from './apiClient';

/**
 * Fetches SpaceX rocket configurations from Launch Library 2.3.0.
 * @param {AbortSignal} [signal]
 * @returns {Promise<Array>}
 */
export async function fetchRockets(signal) {
  const data = await apiRequest(
    '/launcher_configurations/?manufacturer__name=SpaceX&limit=50',
    {
      method: 'GET',
      signal,
    }
  );

  const results = Array.isArray(data?.results) ? data.results : [];

  return results.map((rocket) => ({
    id: String(rocket.id),
    name: rocket.full_name || rocket.name || 'Unknown Rocket',
    active: Boolean(rocket.active),
  }));
}
