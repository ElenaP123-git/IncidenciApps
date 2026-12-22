const { Router } = require('express');
const ctrl = require('../controllers/incidencias.controller');

const router = Router();

router.get('/', ctrl.listar);
router.get('/:id', ctrl.obtener);
router.post('/', ctrl.crear);
router.put('/:id', ctrl.modificar);
router.delete('/:id', ctrl.borrar);

module.exports = router;