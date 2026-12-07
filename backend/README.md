# ScaleURL

### A Distributed URL Shortening Service

ScaleURL is a URL shortening service built to explore backend scalability, caching, load balancing, and performance monitoring.

It converts long URLs into compact links and redirects users to their original destinations. The system uses FastAPI, PostgreSQL, and Redis, with multiple backend instances distributed behind an Nginx load balancer.

## Features

- **URL Shortening:** Generate unique short codes for long URLs.
- **Authentication:** Secure user registration and login using JWT authentication.
- **URL Management:** Create, retrieve, and manage shortened URLs associated with user accounts.
- **URL Expiration:** Configure expiration dates for shortened URLs.
- **Redis Caching:** Cache frequently accessed URLs to reduce database reads and redirect latency.
- **Rate Limiting:** Enforce per-user request limits using Redis and atomic Lua scripts.
- **Click Analytics:** Track link clicks and provide URL-level and account-level analytics.
- **Load Balancing:** Distribute incoming requests across three FastAPI instances using Nginx.
- **Monitoring:** Collect application and infrastructure metrics using Prometheus and Grafana.
- **Load Testing:** Measure throughput, latency, and failure rates using Locust.
- **Containerization:** Run application services using Docker Compose.

## System Architecture

```mermaid
flowchart TD
    A[Client / React Frontend] --> B[Nginx Load Balancer]

    B --> C[FastAPI Instance 1]
    B --> D[FastAPI Instance 2]
    B --> E[FastAPI Instance 3]

    C --> F[Redis Cache]
    D --> F
    E --> F

    C --> G[PostgreSQL]
    D --> G
    E --> G

    C --> H[Prometheus Metrics]
    D --> H
    E --> H

    H --> I[Grafana Dashboard]

    J[Locust Load Testing] --> B
```

### URL Redirect Flow

1. A user requests a shortened URL.
2. Nginx forwards the request to one of the FastAPI instances.
3. The backend checks Redis for the requested short code.
4. On a cache hit, the backend retrieves the original URL from Redis.
5. On a cache miss, the backend retrieves the URL from PostgreSQL and populates Redis.
6. The backend records a click event in PostgreSQL.
7. The server returns an HTTP 307 redirect to the original destination.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, TypeScript, Tailwind CSS |
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Database Migrations | Alembic |
| Caching | Redis |
| Authentication | JWT |
| Rate Limiting | Redis, Lua |
| Load Balancer | Nginx |
| Containerization | Docker, Docker Compose |
| Monitoring | Prometheus, Grafana |
| Container Metrics | cAdvisor |
| Load Testing | Locust |
| Automated Testing | Pytest |
| API Testing | FastAPI Swagger UI |

## Performance Benchmarking

Performance testing was conducted using Locust to evaluate redirect performance with Redis caching enabled and disabled.

### Test Configuration

- Load testing tool: Locust
- Request entry point: Nginx
- Test duration: 60 seconds per run
- Spawn rate: 5 users per second
- Wait time: 0.1–0.5 seconds
- Three runs per configuration
- Same shortened URL across comparisons
- Automatic redirect following disabled

### Redis Enabled vs. Disabled

| Concurrent Users | Redis | Throughput (RPS) | P50 | P95 | P99 |
|---:|---|---:|---:|---:|---:|
| 25 | Enabled | 77.4 | 15.3 ms | 28 ms | 45 ms |
| 25 | Disabled | 75.1 | 20.3 ms | 40 ms | 58 ms |
| 50 | Enabled | 152.3 | 21.7 ms | 52.3 ms | 87.3 ms |
| 50 | Disabled | 144.8 | 33.3 ms | 110 ms | 163.3 ms |

### Key Observations

- At 25 concurrent users, Redis reduced P95 latency by approximately 30%.
- At 50 concurrent users, Redis reduced P95 latency by approximately 52.4%.
- At 50 concurrent users, throughput increased by approximately 5.2% with Redis enabled.
- All controlled 25-user and 50-user benchmark runs completed with zero failures.

### Higher-Concurrency Test

A separate test with 200 concurrent users and Redis enabled produced the following results:

| Metric | Result |
|---|---:|
| Total Requests | 8,792 |
| Throughput | 185.9 RPS |
| P50 Latency | 440 ms |
| P95 Latency | 1,300 ms |
| P99 Latency | 1,800 ms |
| Average Latency | 528.91 ms |
| Maximum Latency | 3,412 ms |
| Failed Requests | 0 |

These results represent local Docker-based testing, not guaranteed production capacity.

**Note:** The 25-user and 50-user percentile values are arithmetic averages of three individual runs, not pooled percentiles. The 200-user test is a separate benchmark and should not be directly compared with the controlled Redis ON/OFF runs.

## Monitoring and Observability

ScaleURL uses Prometheus and Grafana to monitor application performance and infrastructure resources.

The Grafana dashboard contains 12 panels covering:

**Application Metrics**
- HTTP requests per second
- HTTP 5xx errors per second
- P50 request latency
- P95 request latency
- P99 request latency
- Request rate per backend instance

**Infrastructure Metrics**
- Backend CPU utilization
- Backend memory usage
- Docker container CPU utilization
- Docker container memory usage
- Container network receive rate
- Container network transmit rate

### Alerting

A Grafana alert monitors high P95 request latency.

- Alert threshold: 500 ms
- Pending duration: 2 minutes
- Notification: Webhook
- Alert evaluation and webhook delivery tested successfully

## Testing

The backend uses Pytest for automated testing.

**Latest backend test result: 28 tests passed.**

Locust is used for concurrent load testing and performance comparisons.

The project also includes testing of authentication, URL creation, redirects, expiration, rate limiting, analytics, and multi-user data isolation.

## Getting Started

### Prerequisites

- Python 3.14+
- uv
- Node.js and npm
- Docker Desktop
- mkcert (optional, for local HTTPS development)

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd ScaleURL
```

### 2. Configure Environment Variables

Create a `backend/.env` file and configure the required environment variables.

At minimum, configure the database connection and authentication settings required by the application.

Do not commit `.env` files, passwords, JWT secrets, or private keys to GitHub.

### 3. Start PostgreSQL and Redis

From the project root:

```bash
docker compose up -d postgres redis
```

### 4. Set Up the Backend

Open a terminal and navigate to the backend directory:

```powershell
cd backend
uv sync
```

#### Option A: Run Backend Using HTTP

For simple local development:

```powershell
uv run uvicorn app.main:app --reload
```

Backend:

`http://localhost:8000`

API documentation:

`http://localhost:8000/docs`

#### Option B: Run Backend Using HTTPS

For local HTTPS development, install and configure [mkcert](https://github.com/FiloSottile/mkcert).

Generate and trust local development certificates:

```powershell
mkcert -install
mkcert localhost 127.0.0.1 ::1
```

The generated certificate and private key can be renamed to:

- `localhost.pem`
- `localhost-key.pem`

Start FastAPI with HTTPS:

```powershell
uv run uvicorn app.main:app --reload --ssl-keyfile localhost-key.pem --ssl-certfile localhost.pem
```

Backend:

`https://localhost:8000`

API documentation:

`https://localhost:8000/docs`

**Security note:** These certificates are for local development only. Never commit certificate files or private keys to GitHub.

### 5. Configure the Frontend Proxy

Open `frontend/vite.config.ts`.

The proxy protocol must match the protocol used by the backend.

#### For HTTP Backend

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
})
```

#### For HTTPS Backend

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'https://127.0.0.1:8000',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
```

`secure: false` disables certificate verification for the Vite-to-backend proxy connection. Use proper certificate verification in production.

### 6. Start the Frontend

Open another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Frontend:

`http://localhost:5173`

Restart the Vite development server whenever you change the proxy configuration.

## Running with Docker Compose

ScaleURL supports running its backend infrastructure through Docker Compose.

From the project root:

```bash
docker compose up --build -d
```

Check running containers:

```bash
docker compose ps
```

View container logs:

```bash
docker compose logs -f backend-1
```

The Docker setup runs three FastAPI instances behind Nginx, with PostgreSQL and Redis as supporting services.

In the current Docker configuration, Nginx receives HTTP traffic and forwards requests to the backend instances over the internal Docker network. HTTPS termination can be configured at Nginx for deployment.

## Service URLs

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Local HTTP Backend | http://localhost:8000 |
| Local HTTPS Backend | https://localhost:8000 |
| Docker API through Nginx | http://localhost:8000 |
| API Documentation | http://localhost:8000/docs |
| Prometheus | http://localhost:9090 |
| Grafana | http://localhost:3000 |
| cAdvisor | http://localhost:8080 |
| Locust | http://localhost:8089 |

The local HTTP and HTTPS backend options are alternatives. Do not run both on the same port simultaneously. The Docker API and local backend also share port 8000 in the current setup, so use only one at a time.

## Project Structure

```text
ScaleURL/
│
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── models.py
│   │   ├── database.py
│   │   └── ...
│   │
│   ├── migrations/
│   ├── tests/
│   ├── Dockerfile
│   ├── locustfile.py
│   └── pyproject.toml
│
├── frontend/
│
├── nginx/
│   └── nginx.conf
│
├── prometheus/
│
├── docker-compose.yml
│
└── README.md
```

## Engineering Concepts Explored

Through this project, I explored:

- Cache-aside caching strategy
- Cache hits, misses, and eviction
- Database connection pooling
- JWT-based authentication
- Atomic rate limiting using Redis Lua scripts
- Reverse proxies and round-robin load balancing
- Multiple backend instances
- HTTP redirect semantics
- TLS and HTTPS configuration
- Application and infrastructure monitoring
- Latency percentiles and throughput benchmarking
- Automated backend testing
- Container orchestration using Docker Compose

## Future Improvements

- Asynchronous click-event processing
- More extensive failure and recovery testing
- Production HTTPS configuration
- Performance optimization based on profiling
- Deployment to a cloud environment

---

**ScaleURL** is a backend engineering project focused on understanding how caching, load balancing, database access, and monitoring influence the performance and reliability of a web service.