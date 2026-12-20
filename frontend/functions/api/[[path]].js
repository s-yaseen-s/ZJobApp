function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  })
}

function getRoute(request) {
  const path = new URL(request.url).pathname.replace(/^\/api\/?/, '')
  const [collection, id] = path.split('/')
  return { collection, id: id ? decodeURIComponent(id) : undefined }
}

async function readJson(request) {
  try {
    const body = await request.json()
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return { error: 'Request body must be a JSON object.' }
    }
    return { body }
  } catch {
    return { error: 'Request body must contain valid JSON.' }
  }
}

export async function onRequest({ request, env }) {
  const { collection, id } = getRoute(request)

  if (!['jobs', 'applications'].includes(collection)) {
    return jsonResponse({ error: 'Not found.' }, 404)
  }

  const table = collection

  if (request.method === 'GET') {
    if (id) {
      const row = await env.DB
        .prepare(`SELECT data FROM ${table} WHERE id = ?`)
        .bind(id)
        .first()
      return row
        ? jsonResponse(JSON.parse(row.data))
        : jsonResponse({ error: 'Not found.' }, 404)
    }

    const { results } = await env.DB
      .prepare(`SELECT data FROM ${table} ORDER BY rowid`)
      .all()
    return jsonResponse(results.map(row => JSON.parse(row.data)))
  }

  if (collection !== 'applications') {
    return jsonResponse({ error: 'Method not allowed.' }, 405)
  }

  if (request.method === 'POST' && !id) {
    const parsed = await readJson(request)
    if (parsed.error) return jsonResponse({ error: parsed.error }, 400)

    const record = {
      ...parsed.body,
      id: parsed.body.id ?? crypto.randomUUID(),
    }

    await env.DB
      .prepare('INSERT INTO applications (id, data) VALUES (?, ?)')
      .bind(String(record.id), JSON.stringify(record))
      .run()

    return jsonResponse(record, 201)
  }

  if (request.method === 'PATCH' && id) {
    const row = await env.DB
      .prepare('SELECT data FROM applications WHERE id = ?')
      .bind(id)
      .first()
    if (!row) return jsonResponse({ error: 'Not found.' }, 404)

    const parsed = await readJson(request)
    if (parsed.error) return jsonResponse({ error: parsed.error }, 400)

    const existing = JSON.parse(row.data)
    const record = { ...existing, ...parsed.body, id: existing.id }

    await env.DB
      .prepare('UPDATE applications SET data = ? WHERE id = ?')
      .bind(JSON.stringify(record), id)
      .run()

    return jsonResponse(record)
  }

  if (request.method === 'DELETE' && id) {
    const row = await env.DB
      .prepare('SELECT data FROM applications WHERE id = ?')
      .bind(id)
      .first()
    if (!row) return jsonResponse({ error: 'Not found.' }, 404)

    await env.DB
      .prepare('DELETE FROM applications WHERE id = ?')
      .bind(id)
      .run()

    return jsonResponse(JSON.parse(row.data))
  }

  return jsonResponse({ error: 'Method not allowed.' }, 405)
}
