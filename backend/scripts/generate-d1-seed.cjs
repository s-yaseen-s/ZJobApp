const fs = require('node:fs')
const path = require('node:path')
const database = require('../db.json')
const outputPath = path.resolve(
  __dirname,
  '../../frontend/migrations/0002_seed.sql',
)

function sqlString(value) {
  return `'${value.replace(/'/g, "''")}'`
}

const statements = []

for (const collection of ['jobs', 'applications']) {
  for (const record of database[collection]) {
    statements.push(
      `INSERT INTO ${collection} (id, data) VALUES (` +
        `${sqlString(String(record.id))}, ${sqlString(JSON.stringify(record))});`,
    )
  }
}

fs.writeFileSync(outputPath, `${statements.join('\n')}\n`)
console.log(`Wrote D1 seed migration to ${outputPath}`)
