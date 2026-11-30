import { Router } from 'express';
import aulasService from '../services/aulas.js';

const router = Router();

router.get('/', async (req, res, next) => {
    try {
        const aulas = await aulasService.listar();
        res.json(aulas);
    } catch (e) {
        next(e);
    }
});

export default router;