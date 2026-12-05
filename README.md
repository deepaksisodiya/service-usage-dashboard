# Service Usage Dashboard

A focused morning readout for an operations lead reviewing 30 days of usage across eight services.

## Run it

```bash
npm install
npm run dev
```

The frontend runs at `http://localhost:5173` and the API runs at `http://localhost:3001`.

Useful commands:

```bash
npm test       # run the data-layer tests
npm run build  # create a production frontend build
```

## What is included

- Summary KPIs for requests, error rate, and cost.
- A service filter and comparison table.
- A 30-day daily request-volume view.
- A needs-attention signal based on error rate and average p95 latency.
- Data-quality notes surfaced in the interface.

## API

`GET /api/usage` returns cleaned records, aggregate metrics, service summaries, trend points, warnings, and the needs-attention service.

Pass `?service=search` to return the dashboard scoped to one service.

## Data-quality decisions

The source data contains a few intentional rough edges. The API:

- Normalizes service names to lowercase.
- Removes the exact duplicate `payments-api` record from October 12.
- Preserves missing p95 values as missing and excludes them from latency averages.
- Replaces negative cost values with zero after recording a warning.
- Returns warnings so corrections are visible rather than silent.

## Design decisions

The page is organized as a morning decision sequence: the attention signal comes first, followed by the KPI summary, service comparison, and daily trend. The dark ink and coral treatment reserve visual emphasis for the action signal while keeping the data area quiet and readable.

## If I had more time

I would add a date-range control and a more explicit anomaly explanation that compares each service with its previous week, while keeping the current one-screen readout as the default.
