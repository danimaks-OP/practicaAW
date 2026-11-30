import { Router } from 'express';
import { requiereAdmin } from '../middleware/auth.js';
import usuariosService from '../services/usuarios.js';

const router = Router();

router.get('/', requiereAdmin, async (req, res, next) => {
    try {
        const usuarios = await usuariosService.listar();
        res.json(usuarios);
    } catch (e) {
        next(e);
    }
});

router.post('/', async (req, res, next) => {
    try {
        await usuariosService.registrar(req.body);
        res.sendStatus(201);
    } catch (e) {
        next(e);
    }
})

export default router;