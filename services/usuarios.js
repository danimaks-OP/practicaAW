import db from '../db/mariadb.js'
import error from '../errors.js';

async function listar() {
    const res = await db.query("SELECT id_usuario, nombre, email, rol, fecha_registro, activo FROM usuarios");
    return res;
}

async function obtener_credencial(user){
    const res = await db.query("SELECT id_usuario, rol FROM usuarios WHERE email = ? AND password = ? AND activo", [user.email, user.password]);
    return res.length === 0 ? null : res[0];
}

async function registrar(u){
    const name = await db.query("SELECT 1 FROM usuarios WHERE nombre = ?", [u.nombre]);
    if(name.length !== 0)
        throw new error.ValidationError("Ya existe un usuario con dicho nombre");

    const email = await db.query("SELECT 1 FROM usuarios WHERE email = ?", [u.email]);
    if(email.length !== 0)
        throw new error.ValidationError("Ya se ha registrado un usuario con el mismo email");

    await db.query("INSERT INTO usuarios(nombre, email, password) VALUES (?, ?, ?)", [u.nombre, u.email, u.password]);
}

export default { listar, obtener_credencial, registrar };
