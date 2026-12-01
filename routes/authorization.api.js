import { Router } from 'express';
import authService from '../services/authorization.js';
import error from '../errors.js';

const router = Router();

router.post('/login', async (req, res, next) => {
    try{
        const user = await authService.obtener_credencial(req.body);
        if(user){
            req.session.usuario = {
                email: user.id_usuario,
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
        await authService.registrar();
        
    }catch(e){
        next(e);
    }
});

export default router;