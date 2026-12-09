const router = require('express').Router();
const c = require('../controllers/monitorController');

router.route('/').get(c.getMonitors).post(c.createMonitor);
router.route('/:id').get(c.getMonitorDetails).put(c.updateMonitor).delete(c.deleteMonitor);

module.exports = router;