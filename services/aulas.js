import db from '../db/mariadb.js';

async function listar() {
    const aulas = await db.query("SELECT id_aula, nombre, edificio, planta, capacidad, equipamiento, estado FROM aulas ORDER BY nombre");
    const cursos = await db.query("SELECT id_aula, nombre FROM cursos ORDER BY nombre");

    return aulas.map(a => ({ ...a, cursos: cursos.filter(c => c.id_aula === a.id_aula).map(c => c.nombre) }));
}

export default { listar };