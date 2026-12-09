const mongoose = require('mongoose');

const incidentSchema = new mongoose.Schema(
  {
    // which monitor this incident belongs to
    monitor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Monitor',
      required: true,
    },
    // when the site went down
    startedAt: {
      type: Date,
      default: Date.now,
    },
    // when the site came back (empty while the incident is still open)
    resolvedAt: {
      type: Date,
    },
    status: {
      type: String,
      enum: ['open', 'resolved'],
      default: 'open',
    },
    // why it went down, e.g. "Request timed out" or "HTTP 500"
    reason: {
      type: String,
      trim: true,
      set: (value) => (value ? String(value).slice(0, 300) : value),
    },
    // notes the user writes after the site recovers
    postmortem: {
      type: String,
      trim: true,
      maxlength: [2000, 'Postmortem must be 2000 characters or less'],
    },
  },
  { timestamps: true }
);

// fast lookup of incidents for one monitor, newest first
incidentSchema.index({ monitor: 1, startedAt: -1 });

module.exports = mongoose.model('Incident', incidentSchema);