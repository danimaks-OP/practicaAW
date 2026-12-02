import { Router } from 'express';
import matriculasService from '../services/matriculas.js';
import checkRole from '../services/checkRole.js';

const router = Router();

router.get('/', checkRole.checkLoged, async (req, res, next) => {
    try {
        const matriculas = await matriculasService.listar(req.session.usuario);
        res.json(matriculas);
    } catch (e) {
        next(e);
    }
});

router.post('/', checkRole.checkAlumno, async (req, res, next) => {
    try {
        await matriculasService.insertar(req.session.usuario.id, req.body);
        res.sendStatus(201);
    } catch (e) {
        next(e);
    }
});

router.delete('/:id', checkRole.checkAlumno, async (req, res, next) => {
    try {
        await matriculasService.eliminar(req.params.id)
        res.sendStatus(204);
    } catch (e) {
        next(e);
    }
});

export default router;