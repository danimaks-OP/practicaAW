import db from '../db/mariadb.js';
import { validationError, httpError } from './errores.js';

async function listar(usuario) {
    const sql = "SELECT m.id_matricula, m.id_curso, m.fecha_matricula, m.estado, u.nombre AS alumno, u.email, c.nombre AS curso, c.estado AS estado_curso FROM matriculas m JOIN usuarios u ON u.id_usuario = m.id_usuario JOIN cursos c ON c.id_curso = m.id_curso";
    if (usuario.rol === 'admin')
        return await db.query(sql + " ORDER BY m.fecha_matricula DESC");

    return await db.query(sql + " WHERE m.id_usuario = ? ORDER BY m.fecha_matricula DESC", [usuario.id_usuario]);
}

// Matricula al alumno o reactiva su matrícula cancelada. Devuelve true si se ha reactivado.
async function matricular(idUsuario, datos) {

    if (!datos || !Number.isInteger(datos.id_curso) || datos.id_curso <= 0) throw validationError("Selecciona un curso");

    const idCurso = datos.id_curso;

    // Transacción: las comprobaciones y la escritura se hacen sobre los datos actuales
    // y nadie puede ocupar la plaza entre medias
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        // FOR UPDATE bloquea la fila del curso hasta el commit: si dos alumnos piden
        // la última plaza a la vez, el segundo espera y después ya no la encuentra libre
        const cursos = await connection.query("SELECT plazas, estado FROM cursos WHERE id_curso = ? FOR UPDATE", [idCurso]);
        if (cursos.length === 0)
            throw httpError(404, "El curso no existe");
        if (cursos[0].estado !== 'activo')
            throw httpError(409, "El curso no está activo y no admite matrículas");

        const previas = await connection.query("SELECT id_matricula, estado FROM matriculas WHERE id_usuario = ? AND id_curso = ?", [idUsuario, idCurso]);
        if (previas.length > 0 && previas[0].estado === 'activa')
            throw httpError(409, "Ya estás matriculado en este curso");

        const ocupadas = await connection.query("SELECT COUNT(*) AS n FROM matriculas WHERE id_curso = ? AND estado = 'activa'", [idCurso]);
        if (ocupadas[0].n >= cursos[0].plazas)
            throw httpError(409, "No quedan plazas libres en este curso");

        let reactivada = false;
        if (previas.length > 0) {
            // Ya tenía una matrícula cancelada: se reactiva la misma fila
            await connection.query("UPDATE matriculas SET estado = 'activa', fecha_matricula = NOW() WHERE id_matricula = ?", [previas[0].id_matricula]);
            reactivada = true;
        } else {
            await connection.query("INSERT INTO matriculas(id_usuario, id_curso, fecha_matricula, estado) VALUES (?, ?, NOW(), 'activa')", [idUsuario, idCurso]);
        }

        await connection.commit();
        return reactivada;
    } catch (e) {
        await connection.rollback();
        throw e;
    } finally {
        await connection.release();
    }
}

// Cancelar no borra la matrícula: cambia su estado a cancelada
async function cancelar(usuario, idMatricula, datos) {

    if (!Number.isInteger(idMatricula) || idMatricula <= 0)
        throw validationError("Identificador de matrícula no válido");

    if (!datos || datos.estado !== 'cancelada')
        throw validationError("Solo se puede cambiar el estado a cancelada");

    const matriculas = await db.query("SELECT id_usuario, estado FROM matriculas WHERE id_matricula = ?", [idMatricula]);
    if (matriculas.length === 0)
        throw httpError(404, "La matrícula no existe");

    // El alumno solo puede cancelar las suyas; el administrador, cualquiera
    if (usuario.rol !== 'admin' && matriculas[0].id_usuario !== usuario.id_usuario)
        throw httpError(403, "No puedes cancelar matrículas de otros alumnos");

    if (matriculas[0].estado === 'cancelada')
        throw httpError(409, "La matrícula ya está cancelada");

    await db.query("UPDATE matriculas SET estado = 'cancelada' WHERE id_matricula = ?", [idMatricula]);
}

export default { listar, matricular, cancelar };