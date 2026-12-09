const mongoose = require('mongoose');

const checkSchema = new mongoose.Schema({
  monitor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Monitor',
    required: true,
  },
  status: {
    type: String,
    enum: ['up', 'down'],
    required: true,
  },
  // real HTTP codes are 100-599 (empty if the request never got a response)
  statusCode: {
    type: Number,
    min: 100,
    max: 599,
  },
  responseTimeMs: {
    type: Number,
    min: 0,
  },
  // cut long error messages down to 300 characters before saving
  error: {
    type: String,
    trim: true,
    set: (value) => (value ? String(value).slice(0, 300) : value),
  },
  checkedAt: {
    type: Date,
    default: Date.now,
  },
});

// one index for "checks for this monitor, newest first"
checkSchema.index({ monitor: 1, checkedAt: -1 });

module.exports = mongoose.model('Check', checkSchema);