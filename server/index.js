import express from 'express'
import rawRecords from '../data/service-usage.json' with { type: 'json' }
import {
  cleanRecords,
  findNeedsAttention,
  summarize,
  summarizeByService,
  trendForService,
} from '../src/lib/metrics.js'

const app = express()
const port = process.env.API_PORT || 3001
const cleaned = cleanRecords(rawRecords)

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' })
})

app.get('/api/usage', (request, response) => {
  const service = request.query.service || ''
  const records = service
    ? cleaned.records.filter((record) => record.service === service)
    : cleaned.records
  const serviceSummaries = summarizeByService(records)

  response.json({
    records,
    summary: summarize(records),
    services: serviceSummaries,
    trend: trendForService(records, service),
    needsAttention: findNeedsAttention(serviceSummaries),
    warnings: cleaned.warnings,
  })
})

app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`)
})
