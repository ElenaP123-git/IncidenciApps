const router = require('express').Router();
const servicio = require('../services/tipos.service');
const { verificarToken, soloRol } = require('../middlewares/auth');

router.use(verificarToken);

router.get('/', async (req, res) => res.json(await servicio.listar(req.usuario)));
router.get('/:id', async (req, res) => res.json(await servicio.obtener(req.params.id, req.usuario)));
router.post('/', soloRol('admin'), async (req, res) =>
  res.status(201).json(await servicio.crear(req.body, req.usuario)));
router.put('/:id', soloRol('admin'), async (req, res) =>
  res.json(await servicio.modificar(req.params.id, req.body, req.usuario)));
router.delete('/:id', soloRol('admin'), async (req, res) => {
  await servicio.eliminar(req.params.id, req.usuario);
  res.json({ mensaje: 'Tipo eliminado' });
});

module.exports = router;
