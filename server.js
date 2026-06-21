const express = require('express');
const session = require('express-session');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const FLAG = process.env.FLAG || 'FLAG{method_master_2026}';

const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'TRACE'];

app.use(session({
  secret: 'method-chall-secret-key',
  resave: false,
  saveUninitialized: true,
  cookie: { httpOnly: true }
}));

app.use((req, res, next) => {
  if (req.method === 'OPTIONS') {
    if (req.path === '/') {
      return res.set('Allow', 'GET').sendStatus(204);
    }
    if (req.path === '/interesting') {
      return res.set('Allow', 'TRACE').sendStatus(204);
    }
  }
  next();
});

app.get('/', (req, res) => {
  req.session.state = [false, false, false, false, false, false];
  req.session.count = 0;
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.use(express.static(path.join(__dirname, 'public')));

app.all('/interesting', (req, res) => {
  if (!req.session.state) {
    return res.status(400).json({ error: 'visit / first to get a session' });
  }
  const idx = METHODS.indexOf(req.method);
  if (idx === -1) {
    return res.status(405).json({ error: 'method not allowed' });
  }
  if (!req.session.state[idx]) {
    req.session.state[idx] = true;
    req.session.count++;
  }
  if (req.session.count === 6 && req.session.state.every(Boolean)) {
    res.json({ flag: FLAG });
  } else {
    res.json({ box: idx });
  }
});

app.get('/state', (req, res) => {
  if (!req.session.state) {
    return res.json([false, false, false, false, false, false]);
  }
  res.json(req.session.state);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
