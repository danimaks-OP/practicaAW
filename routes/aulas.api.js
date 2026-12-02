import { Router } from 'express';
import aulasService from '../services/aulas.js';
import checkRole from '../services/checkRole.js';

const router = Router();

router.get('/', checkRole.checkLoged, async (req, res, next) => {
    try {
        const aulas = await aulasService.listar();
        res.json(aulas);
    } catch (e) {
        next(e);
    }
});

export default router;