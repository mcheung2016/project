# Overview

## Tech Stack

- Node.js
- Express
- WebSocket (`ws`)
- AngularJS

## How to Run


- npm install
- node server.js


Then open `index.html` in a browser.

## Project Structure

- `server.js` – backend API, in-memory storage, eviction logic, WebSocket broadcast
- `app.js` – AngularJS controller logic for loading, submitting, and updating the event feed
- `index.html` – frontend UI
- `package.json` – dependencies and run script

## Architecture Summary

- `POST /events` validates and stores new events
- `GET /events` returns the current buffer sorted newest first
- events are stored in memory
- WebSocket is used to push new events to connected clients
- the AngularJS frontend loads initial data with `GET /events` and listens for live updates through WebSocket

## Real-time Approach

I picked WebSocket for real-time communication because the app is a live activity feed and new events should appear immediately for connected users. WebSocket keeps a persistent connection open between the client and server, so the server can push updates as soon as an event is created.

The main trade-off is complexity. WebSocket is more efficient and lower-latency than polling, but it requires connection management, error handling, and reconnection logic. I also considered SSE and polling. SSE would be for one-way updates, but WebSocket gives more flexibility if the app later needs two-way real-time communication. Polling would be easier to implement, but it would create unnecessary repeated requests and slower updates.

## Priority-based Eviction with Persistence

Right now, eviction is simple because events are stored in memory as an array. If persistence were required, I would move the event storage to a database and shift the eviction logic into a service layer.

I would store each event with fields `type`, `message`, `priority`, and `created_at`, and add indexes on `priority` and `created_at`. When the buffer is full, the system would query for the (oldest low-priority event) first, then the (oldest normal-priority event) if no low-priority event exists. If only high-priority events remain, the request would return `429`.

Architecture
- controller layer
- service layer for eviction
- persistence layer for database access

I would also make the eviction and insert logic transactional so two requests arriving at the same time do not break the 50-event rule.

## Scaling to 10,000 Connected Clients

The first bottleneck would be the single server handling all WebSocket connections. Keeping thousands of open connections on one node would create memory, CPU, and network pressure. The second issue is that in-memory storage would not work well across multiple backend instances because each server would have its own local copy of events.

To scale, I would:
- run multiple backend instances behind a load balancer
- move shared state out of memory into Redis or a database
- use Redis so all instances can broadcast the same new events
- add monitoring for connection counts, latency, and error rates

This would make the system more scalable and allow all connected clients to stay in sync.

## What I Intentionally Left Out That I Would Add for Production

- authentication and authorization
- rate limiting
- persistent storage
- structured logging and monitoring
- automated tests
- stronger input validation
- configuration management and environment-based settings

These are important in a real application

## Trade-offs Considered

 I chose WebSocket over polling because it provides lower-latency real-time updates, but the trade-off is more connection-management complexity. I used in-memory storage because the task allowed it, but the trade-off is no persistence and limited scalability. I also kept the frontend and backend logic lightweight because I wanted to avoid over engineering.

