const router = require('express').Router();
const auth = require('../middleware/auth');
const c = require('../controllers/goalsController');
router.get('/', auth, c.getAll);
router.post('/', auth, c.create);
router.put('/:id', auth, c.update);
router.post('/:id/savings', auth, c.addSavings);
router.delete('/:id', auth, c.remove);
module.exports = router;
