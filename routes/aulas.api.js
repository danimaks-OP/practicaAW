import { Router } from 'express';
import aulasServices from '../services/aulas.js';
import { requiereLogin } from '../middleware/auth.js';

const router = Router();

router.get('/', requiereLogin, async (req, res, next) => {
    try {
        const aulas = await aulasServices.listar();
        res.json(aulas);
    } catch (e) {
        next(e);
    }
});

export default router;