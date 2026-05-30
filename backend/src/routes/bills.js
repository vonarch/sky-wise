const router = require('express').Router();
const auth = require('../middleware/auth');
const c = require('../controllers/billsController');
router.get('/', auth, c.getAll);
router.post('/', auth, c.create);
router.put('/:id', auth, c.update);
router.post('/:id/paid', auth, c.markPaid);
router.delete('/:id', auth, c.remove);
module.exports = router;
