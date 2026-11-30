import { Router } from 'express';
import matriculasService from '../services/matriculas.js'
import { requiereLogin, requiereAlumno } from '../middleware/auth.js';

const router = Router();

// Alumno: sus matrículas. Administrador: todas
router.get('/', requiereLogin, async (req, res, next) => {
    try{
        const matriculas = await matriculasService.listar(req.session.usuario);
        res.json(matriculas);
    }catch(e){
        next(e);
    }
});

// Matricularse (o reactivar una matrícula cancelada). El alumno sale de la sesión, no del cuerpo
router.post('/', requiereAlumno, async (req, res, next) => {
    try{
        const reactivada = await matriculasService.matricular(req.session.usuario.id_usuario, req.body);
        res.sendStatus(reactivada ? 200 : 201);
    }catch(e){
        next(e);
    }
});

// Cancelar: { "estado": "cancelada" }
router.patch('/:id', requiereLogin, async (req, res, next) => {
    try{
        await matriculasService.cancelar(req.session.usuario, Number(req.params.id), req.body);
        res.sendStatus(204);
    }catch(e){
        next(e);
    }
});

export default router;
