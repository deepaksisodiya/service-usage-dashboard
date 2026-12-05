# Service Usage Dashboard — Mini-PRD

## 1. Goal

Help an operations lead use ten minutes each morning to identify which service needs attention across the last 30 days of usage data.

## 2. Core user flow

1. Open the dashboard and see the overall health of the system.
2. Review the most important totals and the service that currently looks most concerning.
3. Filter to one service to understand its request volume, errors, latency, and cost.
4. Use the service-level data to decide what to investigate next.

## 3. Core scope

### API

- Serve the cleaned usage records from one API endpoint.
- Keep the data transformation in a small, testable function.

### Dashboard

- Summary cards for:
  - Total requests
  - Overall error rate
  - Total cost
- A service filter with an “All services” option.
- A service comparison table showing requests, error rate, p95 latency, and cost.
- A simple trend view for the selected service, using date on the horizontal axis.
- A visible “needs attention” insight based on error rate and latency.

## 4. Data decisions

- Treat service names case-insensitively, so `Payments-API` maps to `payments-api`.
- Remove the exact duplicate `payments-api` record for 2026-10-12.
- Preserve missing `p95_ms` values as missing; do not invent a latency number.
- Exclude the negative cost from totals and flag it as a data-quality issue.
- Keep a small list of data-quality warnings available to the UI or README.
- Do not silently hide corrections; explain them in the project documentation.

## 5. Derived metrics

- Error rate = `errors / requests`.
- Total requests and errors are summed across records.
- Total cost is summed after invalid negative costs are excluded.
- Service p95 latency is calculated from available values only.
- “Needs attention” is the service with the strongest combination of elevated error rate and latency; the rule should be simple and explainable.

## 6. Non-goals

- Authentication or multi-user support.
- Persistent database storage.
- Editing or uploading usage data.
- A full observability platform.
- Optional date-range filtering, search, or advanced charts unless time remains.

## 7. Acceptance criteria

- The project runs with one documented command.
- The API returns the cleaned usage data.
- The initial page shows the three summary metrics and service comparison.
- Filtering changes the displayed service data.
- Missing and invalid data do not crash the page.
- At least one test covers the data-cleaning or metric logic.
- The README explains setup, data-quality decisions, and one possible future improvement.

## 8. Timebox

- 10 minutes: project setup and data transformation.
- 15 minutes: API endpoint and tests.
- 25 minutes: dashboard layout and filtering.
- 10 minutes: polish, README, and verification.

