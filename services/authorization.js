import db from '../db/mariadb.js'
import ValidationError from '../errors.js';

async function obtener_credencial(user){
    const res = await db.query("SELECT id_usuario, rol FROM usuarios WHERE email = ? AND password = ?", [user.email, user.password]);
    return res.length === 0 ? null : res[0];
}

async function registrar(){

}

export default { obtener_credencial, registrar };
