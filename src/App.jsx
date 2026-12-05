import { useEffect, useMemo, useState } from 'react'

const numberFormatter = new Intl.NumberFormat('en-US')
const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

function formatPercent(value) {
  return `${(value * 100).toFixed(2)}%`
}

function formatService(service) {
  return service.replaceAll('-', ' ')
}

function App() {
  const [dashboard, setDashboard] = useState(null)
  const [service, setService] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    setDashboard(null)
    fetch(`/api/usage${service ? `?service=${encodeURIComponent(service)}` : ''}`)
      .then((response) => {
        if (!response.ok) throw new Error('The usage data could not be loaded.')
        return response.json()
      })
      .then(setDashboard)
      .catch((requestError) => setError(requestError.message))
  }, [service])

  const trendMax = useMemo(
    () => Math.max(...(dashboard?.trend.map((point) => point.requests) ?? [1])),
    [dashboard],
  )

  if (error) {
    return <main className="page-shell"><div className="error-state"><strong>Dashboard unavailable</strong><span>{error}</span></div></main>
  }

  if (!dashboard) {
    return <main className="page-shell"><div className="loading-state">Loading the morning readout<span className="loading-dot">.</span></div></main>
  }

  const { summary, services, needsAttention, trend, warnings } = dashboard

  return (
    <main className="page-shell">
      <header className="topbar">
        <div>
          <p className="kicker">Operations / morning readout</p>
          <h1>Service health at a glance.</h1>
          <p className="lede">Thirty days of usage, shaped into the few signals worth acting on first.</p>
        </div>
        <div className="date-mark"><span>Window</span><strong>01—30 Oct 2026</strong></div>
      </header>

      <section className="decision-strip" aria-label="Needs attention">
        <div className="signal-dot" />
        <div><p className="section-label">Needs attention</p><h2>{needsAttention ? formatService(needsAttention.service) : 'No signal yet'}</h2></div>
        <p className="signal-copy">{needsAttention ? `${formatPercent(needsAttention.errorRate)} error rate · ${Math.round(needsAttention.averageP95Ms ?? 0)} ms average p95` : 'There is not enough data to rank a service.'}</p>
      </section>

      <section className="toolbar" aria-label="Dashboard filters">
        <div><p className="section-label">Scope</p><label htmlFor="service-filter">Service</label></div>
        <select id="service-filter" value={service} onChange={(event) => setService(event.target.value)}>
          <option value="">All services</option>
          {services.map((item) => <option key={item.service} value={item.service}>{formatService(item.service)}</option>)}
        </select>
        <span className="record-count">{dashboard.records.length} cleaned records</span>
      </section>

      <section className="metrics-grid" aria-label="Summary metrics">
        <article className="metric-card metric-card--dark"><p className="section-label">Requests</p><strong>{numberFormatter.format(summary.requests)}</strong><span>traffic served</span></article>
        <article className="metric-card"><p className="section-label">Error rate</p><strong>{formatPercent(summary.errorRate)}</strong><span>{numberFormatter.format(summary.errors)} errors recorded</span></article>
        <article className="metric-card"><p className="section-label">Cost</p><strong>{currencyFormatter.format(summary.costUsd)}</strong><span>after data cleanup</span></article>
      </section>

      <section className="content-grid">
        <article className="panel service-panel">
          <div className="panel-heading"><div><p className="section-label">Compare</p><h2>Where the load is landing</h2></div><span className="panel-note">Sorted by service</span></div>
          <div className="table-wrap"><table><thead><tr><th>Service</th><th>Requests</th><th>Error rate</th><th>Avg p95</th><th>Cost</th></tr></thead><tbody>
            {services.map((item) => <tr key={item.service} className={item.service === needsAttention?.service ? 'is-attention' : ''}><td><span className="service-name">{formatService(item.service)}</span>{item.service === needsAttention?.service && <span className="attention-tag">watch</span>}</td><td>{numberFormatter.format(item.requests)}</td><td>{formatPercent(item.errorRate)}</td><td>{item.averageP95Ms == null ? '—' : `${Math.round(item.averageP95Ms)} ms`}</td><td>{currencyFormatter.format(item.costUsd)}</td></tr>)}
          </tbody></table></div>
        </article>

        <article className="panel trend-panel">
          <div className="panel-heading"><div><p className="section-label">Daily volume</p><h2>{service ? formatService(service) : 'All services'}</h2></div><span className="panel-note">requests / day</span></div>
          <div className="bar-chart" aria-label="Daily request volume">{trend.map((point) => <div className="bar-column" key={`${point.date}-${point.requests}`} title={`${point.date}: ${numberFormatter.format(point.requests)} requests`}><div className="bar" style={{ height: `${Math.max(4, (point.requests / trendMax) * 100)}%` }} /></div>)}</div>
          <div className="chart-axis"><span>{trend[0]?.date ?? '—'}</span><span>{trend.at(-1)?.date ?? '—'}</span></div>
        </article>
      </section>

      <section className="notes-grid"><article className="note-block"><p className="section-label">Data notes</p><h2>{warnings.length} cleanup signals</h2><p>Duplicates, missing latency, and invalid cost values are called out instead of being silently folded into the totals.</p></article><article className="note-block note-block--quiet"><p className="section-label">Reading this page</p><h2>Start with the coral signal.</h2><p>Then filter to a service and use the daily bars to see whether the issue is isolated or persistent.</p></article></section>
    </main>
  )
}

export default App
