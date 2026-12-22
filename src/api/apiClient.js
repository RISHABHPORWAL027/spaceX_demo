import { SPACEX_API_BASE_URL } from '../utils/constants';

/**
 * Lightweight Fetch API wrapper with AbortController support and structured errors.
 */
export async function apiRequest(endpoint, options = {}) {
  const url = `${SPACEX_API_BASE_URL}${endpoint}`;
  const { headers = {}, ...restOptions } = options;

  const response = await fetch(url, {
    ...restOptions,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  });

  if (!response.ok) {
    let errorMessage = `API request failed with status ${response.status}`;
    try {
      const errorText = await response.text();
      if (errorText) {
        errorMessage = `${errorMessage}: ${errorText}`;
      }
    } catch {
      // Ignore body parse errors
    }
    const error = new Error(errorMessage);
    error.status = response.status;
    throw error;
  }

  return response.json();
}

