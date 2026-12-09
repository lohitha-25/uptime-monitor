const mongoose = require('mongoose');

const monitorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Monitor name is required'],
      trim: true,
      maxlength: 60,
    },
    url: {
      type: String,
      required: [true, 'Monitor URL is required'],
      trim: true,
      validate: {
        validator(value) {
          try {
            const parsedUrl = new URL(value);
            return ['http:', 'https:'].includes(parsedUrl.protocol) && Boolean(parsedUrl.hostname);
          } catch {
            return false;
          }
        },
        message: 'URL must be a valid HTTP or HTTPS URL',
      },
    },
    intervalMinutes: {
      type: Number,
      default: 1,
      min: 1,
      max: 60,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    currentStatus: {
      type: String,
      enum: ['up', 'down', 'unknown'],
      default: 'unknown',
    },
    lastCheckedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Monitor', monitorSchema);