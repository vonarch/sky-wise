const router = require('express').Router();
const auth = require('../middleware/auth');
const c = require('../controllers/transactionsController');

router.get('/', auth, c.getAll);
router.get('/summary', auth, c.getSummary);
router.get('/:id', auth, c.getOne);
router.post('/', auth, c.create);
router.put('/:id', auth, c.update);
router.delete('/:id', auth, c.remove);

module.exports = router;
