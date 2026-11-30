import { Router } from 'express';
import usuarioService from '../services/usuarios.js';

const router = Router();

router.get('/', (req, res) => {
    res.json(req.session.usuario ?? null);
});


// Iniciar sesión
router.post('/', async (req, res, next) => {
    try {
        const usuario = await usuarioService.login(req.body);
        req.session.usuario = usuario;
        res.json(usuario);
    } catch (e) {
        next(e);
    }
});

// Cerrar sesión
router.delete('/', (req, res, next) => {
    req.session.destroy((err) => {
        if(err) return next(err);
        res.clearCookie('connect.sid');
        res.sendStatus(204);
    });
});

export default router;