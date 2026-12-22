const router = require('express').Router();
const servicio = require('../services/auth.service');
const { verificarToken } = require('../middlewares/auth');

router.post('/registro', async (req, res) => res.status(201).json(await servicio.registrar(req.body)));
router.post('/login', async (req, res) => res.json(await servicio.login(req.body)));
router.get('/yo', verificarToken, async (req, res) => res.json(await servicio.yo(req.usuario)));

module.exports = router;
