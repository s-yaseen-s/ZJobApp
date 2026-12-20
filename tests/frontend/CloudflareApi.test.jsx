import { describe, expect, it } from 'vitest'
import { onRequest } from '../../frontend/functions/api/[[path]].js'

function createDatabase(seed = {}) {
  const tables = {
    jobs: new Map((seed.jobs || []).map(record => [
      String(record.id),
      JSON.stringify(record),
    ])),
    applications: new Map((seed.applications || []).map(record => [
      String(record.id),
      JSON.stringify(record),
    ])),
  }

  return {
    prepare(sql) {
      let parameters = []
      return {
        bind(...values) {
          parameters = values
          return this
        },
        async all() {
          const table = sql.match(/FROM (jobs|applications)/)[1]
          return {
            results: [...tables[table].values()].map(data => ({ data })),
          }
        },
        async first() {
          const table = sql.match(/FROM (jobs|applications)/)[1]
          const data = tables[table].get(String(parameters[0]))
          return data ? { data } : null
        },
        async run() {
          if (sql.startsWith('INSERT INTO applications')) {
            tables.applications.set(String(parameters[0]), parameters[1])
          } else if (sql.startsWith('UPDATE applications')) {
            tables.applications.set(String(parameters[1]), parameters[0])
          } else if (sql.startsWith('DELETE FROM applications')) {
            tables.applications.delete(String(parameters[0]))
          }
          return { success: true }
        },
      }
    },
  }
}

async function call(method, path, db, body) {
  const request = new Request(`https://devtrack.example${path}`, {
    method,
    headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  return onRequest({ request, env: { DB: db } })
}

describe('Cloudflare D1 API', () => {
  it('lists seeded jobs and returns 404 for an unknown job', async () => {
    const db = createDatabase({
      jobs: [{ id: 'job-1', title: 'Frontend Developer' }],
    })

    const listResponse = await call('GET', '/api/jobs', db)
    expect(await listResponse.json()).toEqual([
      { id: 'job-1', title: 'Frontend Developer' },
    ])

    const missingResponse = await call('GET', '/api/jobs/missing', db)
    expect(missingResponse.status).toBe(404)
  })

  it('creates, patches, and deletes an application', async () => {
    const db = createDatabase()
    const createResponse = await call('POST', '/api/applications', db, {
      jobTitle: 'Developer',
      company: 'Test Company',
      status: 'applied',
    })
    const created = await createResponse.json()

    expect(createResponse.status).toBe(201)
    expect(created.id).toBeTruthy()

    const patchResponse = await call(
      'PATCH',
      `/api/applications/${created.id}`,
      db,
      { status: 'interview', id: 'attempted-change' },
    )
    expect(await patchResponse.json()).toEqual({
      ...created,
      status: 'interview',
    })

    const deleteResponse = await call(
      'DELETE',
      `/api/applications/${created.id}`,
      db,
    )
    expect(deleteResponse.status).toBe(200)
    expect((await call(
      'GET',
      `/api/applications/${created.id}`,
      db,
    )).status).toBe(404)
  })

  it('rejects invalid request bodies and unsupported job mutations', async () => {
    const db = createDatabase()

    const invalidBodyResponse = await onRequest({
      request: new Request('https://devtrack.example/api/applications', {
        method: 'POST',
        body: '{invalid',
      }),
      env: { DB: db },
    })
    expect(invalidBodyResponse.status).toBe(400)

    const jobWriteResponse = await call('POST', '/api/jobs', db, {
      title: 'Not allowed',
    })
    expect(jobWriteResponse.status).toBe(405)
  })
})
