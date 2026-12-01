import db from '../db/mariadb.js';

async function listar() {
    const docentes = await db.query("SELECT id_docente, nombre, email, especialidad, telefono, foto, activo FROM docentes ORDER BY nombre");
    const cursos = await db.query("SELECT id_docente, nombre FROM cursos ORDER BY nombre");

    return docentes.map(d => ({ ...d, cursos: cursos.filter(c => c.id_docente === d.id_docente).map(c => c.nombre) }));
}

export default { listar };