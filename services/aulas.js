import db from '../db/mariadb.js';

async function listar(){
    const aulas = await db.query("SELECT id_aula, nombre, edificio, planta, capacidad, equipamiento, estado FROM aulas");
    return aulas;
}

export default { listar };