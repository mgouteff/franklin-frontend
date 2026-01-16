// Thin HTTP transport layer for backend queries
//
// CRITICAL: This file contains NO business logic.
// - No retrieval
// - No ranking
// - No OpenAI calls
// - No document logic
//
// It only handles: HTTP request/response, error wrapping

import { API_CONFIG } from '../config/api';

/**
 * Send a query to the backend.
 *
 * @param {string} question - The user's question (required)
 * @param {object} options - Optional parameters
 * @param {string} [options.orgId] - Organisation ID for scoping
 * @param {string} [options.teamId] - Team ID for scoping
 * @param {number} [options.topK] - Number of chunks to retrieve
 * @returns {Promise<object>} Backend response
 */
export async function sendQuery(question, options = {}) {
  const url = `${API_CONFIG.BACKEND_URL}${API_CONFIG.ENDPOINTS.QUERY}`;

  const requestBody = {
    question: question,
  };

  if (options.orgId) requestBody.org_id = options.orgId;
  if (options.teamId) requestBody.team_id = options.teamId;
  if (options.topK) requestBody.top_k = options.topK;
  if (options.filename) requestBody.filename = options.filename;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.TIMEOUT);

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      console.error('[queryService] HTTP error:', response.status, response.statusText);
      return {
        status: 'error',
        message: 'Unable to reach the server. Please try again.',
        sources: [],
      };
    }

    return await response.json();

  } catch (error) {
    if (error.name === 'AbortError') {
      console.error('[queryService] Request timeout');
      return {
        status: 'error',
        message: 'Request timed out. Please try again.',
        sources: [],
      };
    }

    console.error('[queryService] Network error:', error);
    return {
      status: 'error',
      message: 'Network error. Please check your connection.',
      sources: [],
    };
  }
}
