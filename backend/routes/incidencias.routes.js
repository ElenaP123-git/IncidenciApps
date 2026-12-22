const router = require('express').Router();
const ctrl = require('../controllers/incidencias.controller');
const { verificarToken, soloRol } = require('../middlewares/auth');

router.use(verificarToken);

router.get('/', ctrl.listar);
router.get('/:id', ctrl.obtener);
router.post('/', soloRol('trabajador'), ctrl.crear); // RN-03
router.put('/:id', ctrl.modificar); // los permisos dependen del campo: se miran en el servicio
router.delete('/:id', soloRol('admin'), ctrl.borrar);

module.exports = router;
