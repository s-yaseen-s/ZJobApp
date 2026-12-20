import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
} from 'vitest'

let fetchMock

beforeEach(() => {
  vi.resetModules()
  vi.stubEnv('VITE_API_URL', '/api')

  fetchMock = vi.fn()
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

function mockResponse(data, status = 200, statusText = 'OK') {
  fetchMock.mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    statusText,
    json: vi.fn().mockResolvedValue(data),
  })
}

describe('API service', () => {
  it('normalizes the API base URL', async () => {
    vi.stubEnv('VITE_API_URL', 'http://localhost:3001///')

    const { API_BASE_URL } = await import('../services/api')

    expect(API_BASE_URL).toBe('http://localhost:3001')
  })

  it('defaults to the same-origin API proxy when no URL is configured', async () => {
    vi.stubEnv('VITE_API_URL', '')

    const { API_BASE_URL, api } = await import('../services/api')
    mockResponse([])

    expect(API_BASE_URL).toBe('/api')
    await api.get('/jobs')
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/jobs',
      expect.any(Object),
    )
  })

  it('performs a GET request', async () => {
    const jobs = [{ id: 'job-1', title: 'Developer' }]
    mockResponse(jobs)

    const { api } = await import('../services/api')

    expect(await api.get('/jobs')).toEqual(jobs)

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/jobs',
      expect.any(Object),
    )
  })

  it('performs a POST request', async () => {
    const application = {
      jobTitle: 'Developer',
      status: 'applied',
    }

    mockResponse({ id: 'app-test', ...application }, 201)

    const { api } = await import('../services/api')

    const result = await api.post('/applications', application)

    expect(result.id).toBe('app-test')

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/applications',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify(application),
      }),
    )
  })

  it('performs a PATCH request', async () => {
    const update = { status: 'interview' }

    mockResponse({ id: 'app-test', ...update })

    const { api } = await import('../services/api')

    const result = await api.patch(
      '/applications/app-test',
      update,
    )

    expect(result.status).toBe('interview')

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/applications/app-test',
      expect.objectContaining({
        method: 'PATCH',
        body: JSON.stringify(update),
      }),
    )
  })

  it('performs a DELETE request', async () => {
    mockResponse({})

    const { api } = await import('../services/api')

    await api.delete('/applications/app-test')

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/applications/app-test',
      expect.objectContaining({
        method: 'DELETE',
      }),
    )
  })

  it('returns null for a 204 response', async () => {
    mockResponse(null, 204, 'No Content')

    const { api } = await import('../services/api')

    expect(
      await api.delete('/applications/app-test')
    ).toBeNull()
  })

  it('handles a 404 error', async () => {
    mockResponse({}, 404, 'Not Found')

    const { api } = await import('../services/api')

    await expect(
      api.get('/jobs/missing')
    ).rejects.toThrow('API request failed: 404 Not Found')
  })

  it('handles a 500 error', async () => {
    mockResponse({}, 500, 'Internal Server Error')

    const { api } = await import('../services/api')

    await expect(
      api.get('/jobs')
    ).rejects.toThrow('API request failed: 500')
  })

  it('handles a network failure', async () => {
    fetchMock.mockRejectedValue(
      new Error('Network unavailable')
    )

    const { api } = await import('../services/api')

    await expect(
      api.get('/jobs')
    ).rejects.toThrow('Could not connect to the DevTrack API')
  })

  it('adds JSON content type for request bodies', async () => {
    mockResponse({})

    const { api } = await import('../services/api')

    await api.post('/applications', {
      status: 'saved',
    })

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/applications',
      expect.objectContaining({
        headers: expect.objectContaining({
          'Content-Type': 'application/json',
        }),
      }),
    )
  })

  it('preserves custom request headers', async () => {
    mockResponse({})

    const { apiRequest } = await import('../services/api')

    await apiRequest('/jobs', {
      headers: {
        'X-Test-Header': 'test-value',
      },
    })

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/jobs',
      expect.objectContaining({
        headers: expect.objectContaining({
          'X-Test-Header': 'test-value',
        }),
      }),
    )
  })
})
