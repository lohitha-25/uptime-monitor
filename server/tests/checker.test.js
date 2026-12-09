require('dotenv').config();
const mongoose = require('mongoose');
const Monitor = require('../src/models/Monitor');
const Check = require('../src/models/Check');
const Incident = require('../src/models/Incident');
const { checkMonitor } = require('../src/services/checker');

let monitor;

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI);
});

beforeEach(async () => {
  monitor = await Monitor.create({ name: 'CHECKER_test', url: 'http://localhost:9999' });
});

afterEach(async () => {
  await Check.deleteMany({ monitor: monitor._id });
  await Incident.deleteMany({ monitor: monitor._id });
  await Monitor.deleteOne({ _id: monitor._id });
});

afterAll(async () => {
  await mongoose.disconnect();
});

const openCount = () => Incident.countDocuments({ monitor: monitor._id, status: 'open' });

describe('checkMonitor incident logic', () => {
  test('opens one incident when a site goes down', async () => {
    await checkMonitor(monitor);
    expect(await openCount()).toBe(1);
  });

  test('does not open a duplicate while the site stays down', async () => {
    await checkMonitor(monitor);
    const fresh = await Monitor.findById(monitor._id);
    await checkMonitor(fresh);
    expect(await openCount()).toBe(1);
  });

  test('resolves the incident when the site recovers', async () => {
    await checkMonitor(monitor);
    await Monitor.updateOne({ _id: monitor._id }, { url: 'https://example.com' });
    const fresh = await Monitor.findById(monitor._id);
    await checkMonitor(fresh);

    expect(await openCount()).toBe(0);
    expect(await Incident.countDocuments({ monitor: monitor._id, status: 'resolved' })).toBe(1);
  });
});