const router = require('express').Router();
const ctrl = require('../controllers/incidencias.controller');
const comentarios = require('../services/comentarios.service');
const { verificarToken, soloRol } = require('../middlewares/auth');

router.use(verificarToken);

router.get('/', ctrl.listar);
router.get('/:id', ctrl.obtener);
router.post('/', soloRol('trabajador'), ctrl.crear); // RN-03
router.put('/:id', ctrl.modificar); // los permisos dependen del campo: se miran en el servicio
router.delete('/:id', soloRol('admin'), ctrl.borrar);

router.get('/:id/comentarios', async (req, res) =>
  res.json(await comentarios.listar(req.params.id, req.usuario)));
router.post('/:id/comentarios', async (req, res) =>
  res.status(201).json(await comentarios.crear(req.params.id, req.body, req.usuario)));

module.exports = router;
