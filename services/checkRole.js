import error from '../errors.js';

function checkLoged(req, res, next) {
    if(req.session.usuario){
        next();
    }else{
        next(new error.UnauthorizedError("Se debe iniciar sesión para poder acceder a esta página"));
    } 
}

function checkAlumno(req, res, next) {
    if(req.session.usuario?.rol === 'alumno'){
        next();
    }else{
        next(new error.UnauthorizedError("Solo un alumno puede realizar esta acción"));
    }
}

function checkAdmin(req, res, next) {
    if(req.session.usuario?.rol === 'admin'){
        next();
    }else{
        next(new error.UnauthorizedError("Solo un administrador puede realizar esta acción"));
    }
}

function checkUnloged(req, res, next) {
    if(!req.session.usuario){
        next();
    }else{
        next(new error.UnauthorizedError("Una vez iniciada sesión no se puede acceder a este recurso"));
    }
}

export default { checkLoged, checkAlumno, checkAdmin, checkUnloged };