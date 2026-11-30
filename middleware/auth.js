import { httpError } from "../services/errores.js";

// Se ponen en las rutas antes del controlador. Comprueban en el servidor el usuario guardado en la sesión al iniciar sesión (req.session.usuario).

export function requiereLogin(req, res, next){
    if(!req.session.usuario) return next(httpError(401, "Debes iniciar sesión"));
    next();
}

export function requiereAdmin(req, res, next){
    if(!req.session.usuario) return next(httpError(401, "Debes iniciar sesión"));

    if (req.session.usuario.rol !== "admin") return next(httpError(403, "No tienes permiso para realizar esta operación"));

    next();
}

export function requiereAlumno(req, res, next){
    if (!req.session.usuario)
        return next(httpError(401, "Debes iniciar sesión"));
    if (req.session.usuario.rol !== "alumno")
        return next(httpError(403, "Solo los alumnos pueden matricularse"));
    next();
}