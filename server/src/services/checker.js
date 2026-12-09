const axios = require('axios');
const Monitor = require('../models/Monitor');
const Check = require('../models/Check');
const Incident = require('../models/Incident');

const TIMEOUT_MS = 10000;

// hit the url once and report what happened
async function pingUrl(url) {
  const start = Date.now();

  try {
    const res = await axios.get(url, {
      timeout: TIMEOUT_MS,
      validateStatus: () => true, // don't throw on 404/500, we judge it ourselves
    });

    const isUp = res.status >= 200 && res.status < 400;
    return {
      status: isUp ? 'up' : 'down',
      statusCode: res.status,
      responseTimeMs: Date.now() - start,
      error: isUp ? undefined : `HTTP ${res.status}`,
    };
  } catch (err) {
    return {
      status: 'down',
      responseTimeMs: Date.now() - start,
      error: err.code === 'ECONNABORTED' ? 'Request timed out' : err.message,
    };
  }
}

// check one monitor, save the result, and open/close incidents
async function checkMonitor(monitor) {
  const result = await pingUrl(monitor.url);

  // 1. save this check
  await Check.create({ monitor: monitor._id, ...result });

  const wasDown = monitor.currentStatus === 'down';

  // 2. site just went down -> open an incident (never two at once)
  if (result.status === 'down' && !wasDown) {
    const alreadyOpen = await Incident.findOne({ monitor: monitor._id, status: 'open' });
    if (!alreadyOpen) {
      await Incident.create({ monitor: monitor._id, reason: result.error });
    }
  }

  // 3. site came back -> close the open incident
  if (result.status === 'up' && wasDown) {
    await Incident.updateMany(
      { monitor: monitor._id, status: 'open' },
      { status: 'resolved', resolvedAt: new Date() }
    );
  }

  // 4. remember the latest status on the monitor
  await Monitor.updateOne(
    { _id: monitor._id },
    { currentStatus: result.status, lastCheckedAt: new Date() }
  );

  return result;
}

// called by cron every minute: only checks monitors that are actually due
async function runDueChecks() {
  const monitors = await Monitor.find({ isActive: true });
  const now = Date.now();

  const due = monitors.filter((m) => {
    if (!m.lastCheckedAt) return true; // never checked yet
    const waitMs = m.intervalMinutes * 60 * 1000;
    return now - m.lastCheckedAt.getTime() >= waitMs - 5000; // 5s wiggle room
  });

  await Promise.all(
    due.map((m) =>
      checkMonitor(m).catch((err) => console.error(`Check failed for ${m.name}:`, err.message))
    )
  );
}
module.exports = { pingUrl, checkMonitor, runDueChecks };