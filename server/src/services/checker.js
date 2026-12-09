const axios = require('axios');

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

module.exports = { pingUrl };