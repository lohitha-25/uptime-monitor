const router = require('express').Router();
const c = require('../controllers/incidentController');

router.get('/', c.getIncidents);
router.patch('/:id/postmortem', c.updatePostmortem);

module.exports = router;