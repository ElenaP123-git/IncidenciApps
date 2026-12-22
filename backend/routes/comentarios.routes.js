const router = require('express').Router();
const servicio = require('../services/comentarios.service');
const { verificarToken } = require('../middlewares/auth');

router.use(verificarToken);

router.put('/:id', async (req, res) => res.json(await servicio.modificar(req.params.id, req.body, req.usuario)));
router.delete('/:id', async (req, res) => {
  await servicio.eliminar(req.params.id, req.usuario);
  res.json({ mensaje: 'Comentario eliminado' });
});

module.exports = router;
