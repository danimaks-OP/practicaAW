import { Router } from 'express';
import docentesService from '../services/docentes.js';
import checkRole from '../services/checkRole.js';

const router = Router();

router.get('/', checkRole.checkLoged, async (req, res, next) => {
    try {
        const docentes = await docentesService.listar();
        res.json(docentes);
    } catch (e) {
        next(e);
    }
});

export default router; 