const Incident = require('../models/Incident');

// GET /api/incidents - optional filters: ?status=open&monitor=<id>
exports.getIncidents = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.monitor) filter.monitor = req.query.monitor;

    const incidents = await Incident.find(filter)
      .populate('monitor', 'name url')
      .sort({ startedAt: -1 });

    res.json(incidents);
  } catch (err) {
    next(err);
  }
};

// PATCH /api/incidents/:id/postmortem - save the user's notes
exports.updatePostmortem = async (req, res, next) => {
  try {
    const { postmortem } = req.body || {};
    if (typeof postmortem !== 'string') {
      return res.status(400).json({ message: 'Postmortem must be text' });
    }

    const incident = await Incident.findByIdAndUpdate(
      req.params.id,
      { postmortem },
      { new: true, runValidators: true }
    );

    if (!incident) {
      return res.status(404).json({ message: 'Incident not found' });
    }
    res.json(incident);
  } catch (err) {
    next(err);
  }
};