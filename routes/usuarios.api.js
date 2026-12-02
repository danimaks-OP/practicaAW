import { Router } from 'express';
import usersService from '../services/usuarios.js';
import error from '../errors.js';
import checkRole from '../services/checkRole.js';

const router = Router();

router.get('/', checkRole.checkAdmin, async (req, res, next) => {
    try{
        const usuarios = await usersService.listar();
        res.json(usuarios);
    }catch(e){
        next(e);
    }
});

router.post('/login', checkRole.checkUnloged, async (req, res, next) => {
    try{
        const user = await usersService.obtener_credencial(req.body);
        if(user){
            req.session.usuario = {
                id: user.id_usuario,
                rol: user.rol
            };
            res.sendStatus(200);
        }else{
            throw new error.UnauthorizedError("Email o contraseña incorrectos");
        }
    }catch(e){
        next(e);
    }
});

router.post('/sign-up', async (req, res, next) => {
    try{
        await usersService.registrar(req.body);
        res.sendStatus(204);
    }catch(e){
        next(e);
    }
});

router.get('/logout', checkRole.checkLoged, (req, res, next) => {
    req.session.destroy(err => {
        if(err) next(err);
        else res.redirect('/');
    });
});

export default router;