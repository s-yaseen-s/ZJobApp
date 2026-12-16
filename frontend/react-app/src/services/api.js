const configuredApiUrl = import.meta.env.VITE_API_URL

if (!configuredApiUrl) {
  throw new Error(
    'VITE_API_URL is required. Set it in frontend/react-app/.env.local.',
  )
}

export const API_BASE_URL = configuredApiUrl.replace(/\/+$/, '')

export async function apiRequest(path, options = {}) {
  const { headers, ...requestOptions } = options
  let response

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...requestOptions,
      headers: {
        ...(requestOptions.body
          ? { 'Content-Type': 'application/json' }
          : {}),
        ...headers,
      },
    })
  } catch (error) {
    throw new Error(
      'Could not connect to the DevTrack API. Check VITE_API_URL and confirm the API server is running.',
      { cause: error },
    )
  }

  if (!response.ok) {
    throw new Error(
      `API request failed: ${response.status} ${response.statusText}`,
    )
  }

  if (response.status === 204) {
    return null
  }

  return response.json()
}

export const api = {
  get: (path) => apiRequest(path),
  post: (path, data) =>
    apiRequest(path, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  patch: (path, data) =>
    apiRequest(path, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  delete: (path) =>
    apiRequest(path, {
      method: 'DELETE',
    }),
}
