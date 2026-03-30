const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

let events = [];

// send a new event to all connected websocket clients
function broadcast(event) {
  wss.clients.forEach(function(client) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(event));
    }
  });
}

// keep only 50 events
// remove the oldest low-priority event first
// if no low exists, remove the oldest normal-priority event
// if all events are high-priority, reject the new event
function evictIfNeeded() {
  if (events.length < 50) {
    return true;
  }

  let index = events.findIndex(function(event) {
    return event.priority === 'low';
  });

  if (index !== -1) {
    events.splice(index, 1);
    return true;
  }

  index = events.findIndex(function(event) {
    return event.priority === 'normal';
  });

  if (index !== -1) {
    events.splice(index, 1);
    return true;
  }

  return false;
}

// create a new event
app.post('/events', function(req, res) {
  const type = req.body.type;
  const message = req.body.message;
  const priority = req.body.priority;

  // validate required fields and allowed priority values
  if (!type || !message || !['low', 'normal', 'high'].includes(priority)) {
    return res.status(400).json({ error: 'invalid input' });
  }

  // reject if buffer is full of only high-priority events
  if (!evictIfNeeded()) {
    return res.status(429).json({
      error: 'buffer full of high-priority events'
    });
  }

  const event = {
    type: type,
    message: message,
    priority: priority,
    timestamp: Date.now()
  };

  // add newest event to the front so results stay in descending timestamp order
  events.unshift(event);

  // push new event to connected clients in real time
  broadcast(event);

  res.status(201).json(event);
});

// return the current buffer with newest events first
app.get('/events', function(req, res) {
  res.json(events);
});

// log when a client connects
wss.on('connection', function() {
  console.log('client connected');
});

server.listen(3000, function() {
  console.log('server running on http://localhost:3000');
});
