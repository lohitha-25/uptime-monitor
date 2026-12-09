const express = require('express');
const cors = require('cors');
const monitorRoutes = require('./routes/monitors');
const incidentRoutes = require('./routes/incidents');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());

// quick check that the server is alive
app.get('/api/health', (req, res) => res.json({ ok: true }));

app.use('/api/monitors', monitorRoutes);
app.use('/api/incidents', incidentRoutes);

// these two must stay last
app.use(notFound);
app.use(errorHandler);

module.exports = app;