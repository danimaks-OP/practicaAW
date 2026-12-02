import { Router } from 'express';
import cursosService from '../services/cursos.js';
import checkRole from '../services/checkRole.js';

const router = Router();

router.get('/', checkRole.checkLoged, async (req, res, next) => {
    try {
        const cursos = await cursosService.listar();
        res.json(cursos);
    } catch (e) {
        next(e);
    }
});

router.post('/', checkRole.checkAdmin, async (req, res, next) => {
    try {
        await cursosService.insertar(req.body);
        res.sendStatus(201);
    } catch (e) {
        next(e);
    }
});

router.patch('/:id', checkRole.checkAdmin, async(req, res, next) => {
    try{
        await cursosService.actualizar(req.params.id, req.body);
        res.sendStatus(204);
    }catch(e){
        next(e);
    }
});

router.delete('/:id', checkRole.checkAdmin, async (req, res, next) => {
    try {
        await cursosService.eliminar(req.params.id)
        res.sendStatus(204);
    } catch (e) {
        next(e);
    }
});

export default router;