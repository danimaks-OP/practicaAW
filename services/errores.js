// 400: datos incorrectos
export function validationError(text){
    return httpError(400, text);
}

// 401 sin sesión, 403 sin permiso, 404 no existe, 409 choca con el estado de los datos
export function httpError(status, text){
    const error = new Error(text);
    error.status = status;
    return error;
}