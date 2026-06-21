# BizOPD Platform — Order Management & Production Control Hub

BizOPD is a full-stack web application designed for businesses that handle custom orders. It tracks orders sequentially through a multi-stage production pipeline, calculates real-time dashboard analytics, and offers robust, case-insensitive lookup search functionality.

Built using **TypeScript**, **Next.js (App Router)**, **Express.js**, **PostgreSQL (via Prisma)**, and **Redis**, the entire ecosystem is containerized for instant local orchestration.

---

## Setup & Local Orchestration Instructions

The entire system is orchestrated using Docker Compose. It initializes the web server, handles API routing, hooks up a Redis instance, provisions a PostgreSQL container, and automatically configures database tables with zero manual intervention.

### Prerequisites
Make sure you have [Docker and Docker Compose](https://www.docker.com/products/docker-desktop/) installed on your machine.

### Execution Tiers
1. **Clone the Repository** and position your terminal context inside the root directory.
2. **Launch the Application**:
   ```bash
   docker compose up --build



### Architectural Assumptions Made

1. Sequential Pipeline Enforcement: The core business engine treats production updates strictly as a state machine. Orders can only progress exactly one step forward sequentially (e.g., Printing -> Framing). Any requests attempting to skip stages, move backward, or edit a Delivered order will fail with explicit validation errors.

2. Immediate Cache Eviction (High Consistency): The operational dashboard values are treated with a high priority for accuracy. Any mutations (POST /orders or PATCH /orders/:id/stage) immediately evict the Redis cache reference to keep the visual state uniform.

3. Layout Defensiveness: The interface assumes that user inputs can sometimes be erratic or malicious. String parsing boundaries (maxLength constraints up to 50–100 chars) are active alongside CSS text-truncation text layouts (ellipsis) to protect table grids from stretching out of proportion. 


### Caching Strategy
The /dashboard aggregation endpoint uses a Read-Through / Explicit Invalidation caching pattern backed by Redis:

1. On Cache Hit: The endpoint instantly fulfills the metric lookup from Redis in $O(1)$ time, bypassing database lookups completely.

2. On Cache Miss: The system aggregates live record weights from PostgreSQL, serializes the response, caches it in Redis with a 60-second Time-To-Live (TTL) safety frame, and finishes by sending the payload down to the client.

3. Mutation Eviction Handler: To prevent stale text errors while retaining the performance properties of a 60-second TTL cache, creating a new order or advancing a pipeline stage calls an explicit eviction (redis.del('dashboard_stats')). This guarantees that metrics lookups remain lightning-fast but update instantly when a user takes action.


### Scaling to 2 Million Orders (Performance & Scalability Considerations)

# Scenario
The application scales to 2 million orders, causing the /dashboard endpoint loading duration to degrade to 7 seconds.

# Core Bottleneck Identification
A 7-second degradation indicates that PostgreSQL is running resource-heavy sequential table scans (COUNT(*)) across millions of unindexed records on every cache miss. This places a heavy strain on the database CPU and blocks the connection pool.
Without altering the API response payload contract, the following tiered architectural enhancements would be deployed:


1. Database Indexing (Quickest Performance Win) Apply a composite or single B-Tree structural index directly across the tracking status columns inside PostgreSQL:

SQLCREATE INDEX idx_orders_stage ON "Order"("stage");

This forces the database query optimizer to bypass slow sequential table scans completely, replacing them with extremely efficient index-only scans. It drops the query lookup footprint significantly.


2. Event-Driven Write-Through Counters (The $O(1)$ Memory Layer)Instead of forcing the application to query the relational database on cache misses, we can delegate the tracking totals to Redis permanently using atomic integer changes:

a. Order Generation (POST): Trigger concurrent atomic pipeline additions using Redis HINCRBY:
HINCRBY dashboard_stats totalOrders 1
HINCRBY dashboard_stats inProduction 1

b. Order Completion (PATCH): When an item transitions into Delivered, decrement active volumes and increment completed sets:
HINCRBY dashboard_stats inProduction -1
HINCRBY dashboard_stats delivered 1

Why it works: The /dashboard route reads directly from Redis memory space in true $O(1)$ time. This scales smoothly regardless of whether the database holds 2 million or 200 million rows, keeping response times well under 10ms.


3. PostgreSQL Materialized Views (Cold Storage Alternative)If Redis data persistence isn't an option, move the computational aggregation workloads away from the core transactional records entirely by building a Materialized View:

CREATE MATERIALIZED VIEW mv_dashboard_stats AS
SELECT 
  COUNT(*) as "totalOrders",
  COUNT(*) FILTER (WHERE stage != 'Delivered') as "inProduction",
  COUNT(*) FILTER (WHERE stage = 'Delivered') as "delivered"
FROM "Order";

A background worker or system cron-job refreshes this view concurrently on a set schedule (e.g., every 5 minutes). The /dashboard route queries this pre-computed view instead of running operations on the live Order table, keeping transactional paths clear.


4. Database Replication (Read/Write Separation)Isolate the primary database write operations from read-heavy lookup requests by introducing a Primary-Replica Topology:

All writes (POST, PATCH) route to the Primary database instance. Analytical and filtering lookups (GET /dashboard, GET /orders?search=) are balance-distributed across one or more Read Replicas.
This completely eliminates resource lockouts, ensuring that heavy lookups don't impact customer checkouts or order pipeline adjustments.