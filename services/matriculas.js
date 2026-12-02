import db from '../db/mariadb.js';
import error from '../errors.js';

async function listar(user) {
    let cursos;
    const query = "SELECT m.id_matricula, m.id_usuario, m.id_curso, c.nombre AS nombre_curso, m.fecha_matricula, m.estado FROM matriculas m JOIN cursos c ON m.id_curso = c.id_curso";
    if(user.rol == 'alumno'){
        cursos = await db.query(query + " WHERE m.id_usuario = ?", [user.id]);
    }else{
        cursos = await db.query(query);
    } 
    return cursos;
}

async function checkPlazas(conn, cursoId, plazas) {
    const cont = await conn.query("SELECT COUNT(*) AS ocupadas FROM matriculas WHERE id_curso = ? AND estado = 'activa'", [cursoId]);
    if (cont[0].ocupadas >= plazas)
        throw new error.ValidationError("No hay plazas disponibles en este curso");
}

async function insertar(id_usuario, data) {
    return db.transaction(async (conn) => {

        const curso = await conn.query("SELECT plazas FROM cursos WHERE id_curso = ? AND estado = 'activo' FOR UPDATE", [data.id_curso]);
        if (curso.length === 0)
            throw new error.ValidationError("Curso inexistente");

        const matricula = await conn.query("SELECT estado FROM matriculas WHERE id_usuario = ? AND id_curso = ?", [id_usuario, data.id_curso]);

        if (matricula.length === 0) {
            await checkPlazas(conn, data.id_curso, curso[0].plazas);
            await conn.query("INSERT INTO matriculas(id_usuario, id_curso) VALUES (?, ?)", [id_usuario, data.id_curso]);
            return true;
        } else if (matricula[0].estado === 'cancelada') {
            await checkPlazas(conn, data.id_curso, curso[0].plazas);
            await conn.query("UPDATE matriculas SET estado = 'activa', fecha_matricula = NOW() WHERE id_usuario = ? AND id_curso = ?", [id_usuario, data.id_curso]);
            return false;
        } else {
            throw new error.ValidationError("El usuario ya está matriculado en este curso");
        }
    });
}

async function eliminar(usuario, id_matricula) {
    let res;
    if(usuario.rol === 'admin'){
        res= await db.query("UPDATE matriculas SET estado = 'cancelada' WHERE id_matricula = ? AND estado = 'activa'", [id_matricula]);
    }else {
        res= await db.query("UPDATE matriculas SET estado = 'cancelada' WHERE id_matricula = ? AND id_usuario = ? AND estado = 'activa'", [id_matricula, usuario.id]);
    }
    if (res.affectedRows === 0)
        throw new error.ValidationError("No existe una matrícula con los IDs proporcionados o ya está cancelada");
}


export default { listar, insertar, eliminar };