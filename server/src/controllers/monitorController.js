const Monitor = require('../models/Monitor');
const Check = require('../models/Check');
const Incident = require('../models/Incident');

const MAX_MONITORS = 20;

// GET /api/monitors - list all monitors, newest first
exports.getMonitors = async (req, res, next) => {
  try {
    const monitors = await Monitor.find().sort({ createdAt: -1 });
    res.json(monitors);
  } catch (err) {
    next(err);
  }
};

// GET /api/monitors/:id - one monitor + last 24h of checks + uptime %
exports.getMonitorDetails = async (req, res, next) => {
  try {
    const monitor = await Monitor.findById(req.params.id);
    if (!monitor) {
      return res.status(404).json({ message: 'Monitor not found' });
    }

    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const checks = await Check.find({ monitor: monitor._id, checkedAt: { $gte: since } }).sort({
      checkedAt: 1,
    });

    const upCount = checks.filter((c) => c.status === 'up').length;
    const uptime = checks.length ? Number(((upCount / checks.length) * 100).toFixed(2)) : null;

    res.json({ monitor, uptime, checks });
  } catch (err) {
    next(err);
  }
};

// POST /api/monitors - create a monitor
exports.createMonitor = async (req, res, next) => {
  try {
    const count = await Monitor.countDocuments();
    if (count >= MAX_MONITORS) {
      return res.status(400).json({ message: `Limit reached: max ${MAX_MONITORS} monitors` });
    }

    const { name, url, intervalMinutes } = req.body || {};
    const monitor = await Monitor.create({ name, url, intervalMinutes });
    res.status(201).json(monitor);
  } catch (err) {
    next(err);
  }
};

// PUT /api/monitors/:id - update allowed fields only
// PUT /api/monitors/:id - update allowed fields only
exports.updateMonitor = async (req, res, next) => {
  try {
    const body = req.body || {};
    const updates = {};
    ['name', 'url', 'intervalMinutes', 'isActive'].forEach((field) => {
      if (body[field] !== undefined) updates[field] = body[field];
    });

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'No valid fields to update' });
    }

   const monitor = await Monitor.findByIdAndUpdate(req.params.id, updates, {
  returnDocument: 'after',
  runValidators: true,
});
    if (!monitor) {
      return res.status(404).json({ message: 'Monitor not found' });
    }
    res.json(monitor);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/monitors/:id - delete monitor and everything linked to it
exports.deleteMonitor = async (req, res, next) => {
  try {
    const monitor = await Monitor.findByIdAndDelete(req.params.id);
    if (!monitor) {
      return res.status(404).json({ message: 'Monitor not found' });
    }

    await Check.deleteMany({ monitor: monitor._id });
    await Incident.deleteMany({ monitor: monitor._id });

    res.json({ message: 'Monitor deleted' });
  } catch (err) {
    next(err);
  }
};