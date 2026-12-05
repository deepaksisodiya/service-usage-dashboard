const REQUIRED_FIELDS = ['date', 'service', 'region', 'requests', 'errors', 'p95_ms', 'cost_usd']

function normalizeService(service) {
  return String(service ?? '').trim().toLowerCase()
}

function recordKey(record) {
  return REQUIRED_FIELDS.map((field) => JSON.stringify(record[field])).join('|')
}

export function cleanRecords(records) {
  const warnings = []
  const seen = new Set()
  const cleaned = []

  for (const source of records) {
    const record = { ...source, service: normalizeService(source.service) }

    if (seen.has(recordKey(record))) {
      warnings.push(`Removed duplicate record for ${record.service} on ${record.date}.`)
      continue
    }
    seen.add(recordKey(record))

    if (record.cost_usd < 0) {
      warnings.push(`Excluded negative cost for ${record.service} on ${record.date}.`)
      record.cost_usd = 0
    }

    if (record.p95_ms == null) {
      warnings.push(`Missing p95 latency for ${record.service} on ${record.date}.`)
    }

    cleaned.push(record)
  }

  return { records: cleaned, warnings }
}

function sum(records, field) {
  return records.reduce((total, record) => total + Number(record[field] || 0), 0)
}

function average(records, field) {
  const values = records.map((record) => record[field]).filter((value) => value != null)
  return values.length ? values.reduce((total, value) => total + value, 0) / values.length : null
}

export function summarize(records) {
  const requests = sum(records, 'requests')
  const errors = sum(records, 'errors')

  return {
    requests,
    errors,
    errorRate: requests ? errors / requests : 0,
    costUsd: sum(records, 'cost_usd'),
    averageP95Ms: average(records, 'p95_ms'),
  }
}

export function summarizeByService(records) {
  const services = [...new Set(records.map((record) => record.service))].sort()

  return services.map((service) => ({
    service,
    ...summarize(records.filter((record) => record.service === service)),
  }))
}

export function trendForService(records, service) {
  const selectedRecords = records.filter((record) => !service || record.service === service)
  const daily = new Map()

  for (const record of selectedRecords) {
    const current = daily.get(record.date) ?? { date: record.date, requests: 0, errors: 0, costUsd: 0, latencyValues: [] }
    current.requests += record.requests
    current.errors += record.errors
    current.costUsd += record.cost_usd
    if (record.p95_ms != null) current.latencyValues.push(record.p95_ms)
    daily.set(record.date, current)
  }

  return [...daily.values()]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map(({ latencyValues, ...day }) => ({
      ...day,
      errorRate: day.requests ? day.errors / day.requests : 0,
      p95Ms: latencyValues.length ? latencyValues.reduce((total, value) => total + value, 0) / latencyValues.length : null,
    }))
}

export function findNeedsAttention(serviceSummaries) {
  if (!serviceSummaries.length) return null

  return [...serviceSummaries].sort((a, b) => {
    const scoreA = a.errorRate * 1000 + (a.averageP95Ms ?? 0) / 100
    const scoreB = b.errorRate * 1000 + (b.averageP95Ms ?? 0) / 100
    return scoreB - scoreA
  })[0]
}
