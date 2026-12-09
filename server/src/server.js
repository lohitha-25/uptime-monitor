require('dotenv').config();
const cron = require('node-cron');
const app = require('./app');
const connectDB = require('./config/db');
const { runDueChecks } = require('./services/checker');

const PORT = process.env.PORT || 5000;

async function start() {
  await connectDB();

  // runs every minute; the busy flag stops two rounds overlapping if one is slow
  let busy = false;
  cron.schedule('* * * * *', async () => {
    if (busy) return;
    busy = true;
    try {
      await runDueChecks();
    } catch (err) {
      console.error('Cron run failed:', err.message);
    } finally {
      busy = false;
    }
  });

  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

start();