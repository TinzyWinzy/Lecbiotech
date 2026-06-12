# Performance Baselines

## CMMI Level 4 - Quantitative Process Objectives

### SLIs (Service Level Indicators)

| Metric | Measurement | Target |
|--------|-------------|--------|
| **Availability** | Uptime monitoring | 99.9% |
| **Response Time (p50)** | Request duration histogram | < 100ms |
| **Response Time (p95)** | Request duration histogram | < 200ms |
| **Response Time (p99)** | Request duration histogram | < 500ms |
| **Error Rate** | HTTP 4xx/5xx responses | < 0.1% |
| **Throughput** | Requests per second | > 100 req/sec |
| **DB Query Time (p95)** | Mongoose query logging | < 50ms |
| **Memory Usage** | Process heap usage | < 500MB |
| **CPU Usage** | Process CPU usage | < 80% |

### SLOs (Service Level Objectives)

| Objective | Target | Measurement Window |
|-----------|--------|-------------------|
| Availability | 99.9% | Rolling 30 days |
| Latency | 99% of requests < 500ms | Rolling 7 days |
| Error Rate | < 0.1% of requests | Rolling 7 days |

### Error Budget

- **Monthly error budget:** 43.8 minutes of downtime
- **Weekly error budget:** ~10 minutes of downtime
- **Alert threshold:** When 50% of budget consumed

### Baselines (To be collected after deployment)

| Metric | Baseline | Notes |
|--------|----------|-------|
| Product listing (GET /products) | TBD | 25 items, no filters |
| Product search (GET /products?q=) | TBD | Text search |
| Order creation (POST /orders) | TBD | Atomic stock check |
| User authentication (POST /auth/login) | TBD | bcrypt compare |
| Analytics aggregation | TBD | Full collection scan |

### Load Testing Plan

| Scenario | Users | Duration | Expected |
|----------|-------|----------|----------|
| Baseline | 10 | 5 min | All endpoints < 200ms p95 |
| Normal load | 50 | 10 min | All endpoints < 300ms p95 |
| Peak load | 100 | 10 min | All endpoints < 500ms p95 |
| Stress test | 200 | 5 min | Identify breaking point |

### Monitoring Stack

| Tool | Purpose | Tier |
|------|---------|------|
| UptimeRobot | Uptime monitoring | Free |
| Sentry | Error tracking | Free |
| Render Metrics | Infrastructure metrics | Included |
| Winston | Application logging | Self-hosted |
| Grafana + Prometheus | Dashboards (future) | Free tier |

### Alert Rules

| Alert | Condition | Channel |
|-------|-----------|---------|
| High error rate | > 1% errors for 5 min | Email |
| High latency | p95 > 500ms for 5 min | Email |
| Service down | Health check fails 3x | Email + SMS |
| Memory critical | > 90% for 5 min | Email |
| Disk critical | > 90% for 5 min | Email |
