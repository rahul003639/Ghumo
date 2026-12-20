const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const DB_FILE = path.join(__dirname, 'data.json');

app.use(cors());
app.use(express.json());

const COLORS = ['#0f766e', '#d97706', '#2563eb', '#db2777', '#7c3aed', '#16a34a'];
const uid = (p) => `${p}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

const seedDB = {
  trips: [
    {
      id: 'goa-1',
      name: 'Goa Road Trip',
      plannerName: 'Rahul',
      currentDay: 1,
      members: [
        { id: 'm1', name: 'Rahul', phone: '', color: COLORS[0], sharing: true, lat: 15.5553, lng: 73.7517, updatedAt: 'Ready' },
        { id: 'm2', name: 'Aarav', phone: '9876500001', color: COLORS[1], sharing: true, lat: 15.5126, lng: 73.7630, updatedAt: 'Ready' },
        { id: 'm3', name: 'Priya', phone: '9876500002', color: COLORS[2], sharing: false, lat: 15.4909, lng: 73.8278, updatedAt: 'Paused' }
      ],
      stops: [
        { id: 's1', day: 1, place: 'Baga Beach', time: '10:00 AM', status: 'Visited' },
        { id: 's2', day: 2, place: 'Dudhsagar Falls', time: '08:30 AM', status: 'Planned' }
      ],
      expenses: [
        { id: 'e1', title: 'Fuel', amount: 3000, category: 'Fuel', paidBy: 'm1', split: ['m1', 'm2', 'm3'] },
        { id: 'e2', title: 'Stay', amount: 6000, category: 'Stay', paidBy: 'm2', split: ['m1', 'm2', 'm3'] }
      ]
    }
  ]
};

function readDB() {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(seedDB, null, 2));
    return JSON.parse(JSON.stringify(seedDB));
  }
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  } catch {
    return JSON.parse(JSON.stringify(seedDB));
  }
}

function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.get('/api/trips', (_req, res) => {
  res.json(readDB().trips);
});

app.post('/api/trips', (req, res) => {
  const name = (req.body?.name || '').trim();
  const plannerName = (req.body?.plannerName || 'Rahul').trim();
  if (!name) return res.status(400).json({ error: 'Trip name is required' });

  const db = readDB();
  const trip = {
    id: uid('t'),
    name,
    plannerName,
    currentDay: 1,
    members: [
      { id: uid('m'), name: plannerName, phone: '', color: COLORS[0], sharing: true, lat: 23.2599, lng: 77.4126, updatedAt: 'Created' }
    ],
    stops: [],
    expenses: []
  };
  db.trips.push(trip);
  writeDB(db);
  res.status(201).json(trip);
});

app.post('/api/trips/:tripId/members', (req, res) => {
  const name = (req.body?.name || '').trim();
  const phone = (req.body?.phone || '').trim();
  if (!name) return res.status(400).json({ error: 'Member name is required' });

  const db = readDB();
  const trip = db.trips.find(t => t.id === req.params.tripId);
  if (!trip) return res.status(404).json({ error: 'Trip not found' });

  const base = trip.members[0] || { lat: 23.2599, lng: 77.4126 };
  trip.members.push({
    id: uid('m'),
    name,
    phone,
    color: COLORS[trip.members.length % COLORS.length],
    sharing: true,
    lat: base.lat + (Math.random() - 0.5) * 0.02,
    lng: base.lng + (Math.random() - 0.5) * 0.02,
    updatedAt: 'Added'
  });
  writeDB(db);
  res.status(201).json(trip);
});

app.patch('/api/trips/:tripId/members/:memberId/location', (req, res) => {
  const db = readDB();
  const trip = db.trips.find(t => t.id === req.params.tripId);
  if (!trip) return res.status(404).json({ error: 'Trip not found' });

  const member = trip.members.find(m => m.id === req.params.memberId);
  if (!member) return res.status(404).json({ error: 'Member not found' });

  if (typeof req.body?.lat === 'number') member.lat = req.body.lat;
  if (typeof req.body?.lng === 'number') member.lng = req.body.lng;
  if (typeof req.body?.sharing === 'boolean') member.sharing = req.body.sharing;
  member.updatedAt = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

  writeDB(db);
  res.json(trip);
});

app.post('/api/trips/:tripId/stops', (req, res) => {
  const place = (req.body?.place || '').trim();
  if (!place) return res.status(400).json({ error: 'Place is required' });

  const db = readDB();
  const trip = db.trips.find(t => t.id === req.params.tripId);
  if (!trip) return res.status(404).json({ error: 'Trip not found' });

  const day = Math.max(1, Number(req.body?.day) || 1);
  trip.currentDay = day;
  trip.stops.push({
    id: uid('s'),
    day,
    place,
    time: (req.body?.time || 'Flexible').trim(),
    status: 'Planned'
  });
  writeDB(db);
  res.status(201).json(trip);
});

app.patch('/api/trips/:tripId/stops/:stopId', (req, res) => {
  const db = readDB();
  const trip = db.trips.find(t => t.id === req.params.tripId);
  if (!trip) return res.status(404).json({ error: 'Trip not found' });

  const stop = trip.stops.find(s => s.id === req.params.stopId);
  if (!stop) return res.status(404).json({ error: 'Stop not found' });

  stop.status = stop.status === 'Visited' ? 'Planned' : 'Visited';
  writeDB(db);
  res.json(trip);
});

app.post('/api/trips/:tripId/expenses', (req, res) => {
  const { title, amount, category, paidBy, split } = req.body || {};
  if (!title || !Number(amount) || !paidBy || !Array.isArray(split) || !split.length) {
    return res.status(400).json({ error: 'Valid expense fields are required' });
  }

  const db = readDB();
  const trip = db.trips.find(t => t.id === req.params.tripId);
  if (!trip) return res.status(404).json({ error: 'Trip not found' });

  trip.expenses.push({
    id: uid('e'),
    title: String(title).trim(),
    amount: Number(amount),
    category: category || 'Other',
    paidBy,
    split
  });
  writeDB(db);
  res.status(201).json(trip);
});

app.listen(PORT, () => {
  console.log(`Ghumo backend running on http://localhost:${PORT}`);
});
