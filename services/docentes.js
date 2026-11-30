import db from '../db/mariadb.js';

async function listar(){
    const docentes = await db.query("SELECT id_docente, nombre, email, especialidad, telefono, foto, activo FROM docentes");
    return docentes;
}

export default { listar };