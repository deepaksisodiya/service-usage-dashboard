import { describe, expect, it } from 'vitest'
import {
  cleanRecords,
  findNeedsAttention,
  summarize,
  summarizeByService,
  trendForService,
} from './metrics.js'

describe('cleanRecords', () => {
  it('normalizes service names, removes duplicates, and replaces negative cost with zero', () => {
    const input = [
      { date: '2026-10-01', service: 'Payments-API', region: 'x', requests: 10, errors: 1, p95_ms: 20, cost_usd: 4 },
      { date: '2026-10-01', service: 'payments-api', region: 'x', requests: 10, errors: 1, p95_ms: 20, cost_usd: 4 },
      { date: '2026-10-02', service: 'search', region: 'x', requests: 20, errors: 2, p95_ms: null, cost_usd: -5 },
    ]

    const result = cleanRecords(input)

    expect(result.records).toHaveLength(2)
    expect(result.records[0].service).toBe('payments-api')
    expect(result.records[1].cost_usd).toBe(0)
    expect(result.warnings).toHaveLength(3)
  })
})

describe('metrics', () => {
  const records = [
    { date: '2026-10-01', service: 'auth-api', requests: 100, errors: 2, p95_ms: 50, cost_usd: 10 },
    { date: '2026-10-02', service: 'auth-api', requests: 200, errors: 4, p95_ms: null, cost_usd: 20 },
    { date: '2026-10-01', service: 'search', requests: 100, errors: 20, p95_ms: 500, cost_usd: 30 },
  ]

  it('calculates aggregate error rate and ignores missing latency values', () => {
    expect(summarize(records)).toMatchObject({
      requests: 400,
      errors: 26,
      errorRate: 0.065,
      costUsd: 60,
      averageP95Ms: 275,
    })
  })

  it('creates one summary per service and identifies the most concerning service', () => {
    const summaries = summarizeByService(records)

    expect(summaries).toHaveLength(2)
    expect(findNeedsAttention(summaries).service).toBe('search')
  })

  it('aggregates the all-services trend to one point per day', () => {
    expect(trendForService(records, '')).toMatchObject([
      { date: '2026-10-01', requests: 200, errors: 22 },
      { date: '2026-10-02', requests: 200, errors: 4 },
    ])
  })
})
