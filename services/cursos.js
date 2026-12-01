import db from '../db/mariadb.js';
import error from '../errors.js';

async function listar() {
    let cursos = await db.query("SELECT c.id_curso, d.nombre AS docente, a.nombre AS aula, c.nombre, c.descripcion, c.fecha_inicio, c.fecha_fin, c.horario, c.plazas, c.estado, c.imagen, (SELECT COUNT(*) FROM matriculas m WHERE m.id_curso = c.id_curso AND m.estado = 'activa') as matriculados FROM cursos c LEFT JOIN docentes d ON c.id_docente = d.id_docente LEFT JOIN aulas a ON a.id_aula = c.id_aula");
    cursos = cursos.map(curso => ({ ...curso, matriculados: Number(curso.matriculados) }));
    return cursos;
}


async function insertar(c) {

    const docente = await db.query("SELECT 1 FROM docentes WHERE id_docente = ? AND activo", [c.id_docente]);
    const aula = await db.query("SELECT 1 FROM aulas WHERE id_aula = ? AND estado = 'activa'", [c.id_aula]);
    const repetido = await db.query("SELECT 1 FROM cursos WHERE nombre = ? AND estado = 'activo'", [c.nombre]);

    if (docente.length === 0)
        throw new error.ValidationError("Docente inexistente");

    if (aula.length === 0)
        throw new error.ValidationError("Aula inexistente");

    if (repetido.length !== 0)
        throw new error.ValidationError("Ya existe un curso con el mismo nombre");

    await db.query("INSERT INTO cursos(id_docente, id_aula, nombre, descripcion, fecha_inicio, fecha_fin, horario, plazas) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        [c.id_docente, c.id_aula, c.nombre, c.descripcion ?? null, c.fecha_inicio, c.fecha_fin, c.horario ?? null, c.plazas]);
}


async function actualizar(id, c) {

    const curso = await db.query("SELECT DATE_FORMAT(fecha_inicio, '%Y-%m-%d') AS fecha_inicio, DATE_FORMAT(fecha_fin, '%Y-%m-%d') AS fecha_fin FROM cursos WHERE id_curso = ? AND estado = 'activo'", [id]);
    if (curso.length === 0)
        throw new error.ValidationError("No existe un curso activo con el ID proporcionado");

    if(c.nombre){
        const repetido = await db.query("SELECT 1 FROM cursos WHERE nombre = ? AND estado = 'activo'", [c.nombre]);
        if(repetido.length !== 0)
            throw new error.ValidationError("Ya existe un curso con el mismo nombre");
    }

    if(c.id_docente){
        const docente = await db.query("SELECT 1 FROM docentes WHERE id_docente = ? AND activo", [c.id_docente]);
        if (docente.length === 0)
            throw new error.ValidationError("Docente inexistente");
    }

    if(c.id_aula){
        const aula = await db.query("SELECT 1 FROM aulas WHERE id_aula = ? AND estado = 'activa'", [c.id_aula]);
        if (aula.length === 0)
            throw new error.ValidationError("Aula inexistente");
    }

    if (c.plazas) {
        const cant = await db.query("SELECT COUNT(*) AS ocupadas FROM matriculas WHERE id_curso = ? AND estado = 'activa'", [id]);
        if (c.plazas < Number(cant[0].ocupadas))
            throw new error.ValidationError("El número de plazas no puede ser inferior a las plazas ya ocupadas actualmente");
    }

    if(c.fecha_inicio && c.fecha_inicio > curso[0].fecha_fin)
        throw new error.ValidationError("La fecha de inicio no puede ser posterior a la de fin");

    if(c.fecha_fin && c.fecha_fin < curso[0].fecha_inicio)
        throw new error.ValidationError("La fecha de fin no puede ser inferior a la de inicio");

    console.log(c.fecha_inicio);
    console.log(c.fecha_fin);
    await db.query("UPDATE cursos SET nombre = COALESCE(?,nombre), id_docente = COALESCE(?, id_docente), id_aula = COALESCE(?, id_aula), plazas = COALESCE(?, plazas), descripcion = COALESCE(?,descripcion), fecha_inicio = COALESCE(?,fecha_inicio), fecha_fin = COALESCE(?, fecha_fin), horario = COALESCE(?, horario) WHERE id_curso = ? AND estado = 'activo'", 
        [c.nombre ?? null, c.id_docente ?? null, c.id_aula ?? null, c.plazas ?? null, c.descripcion ?? null, c.fecha_inicio ?? null, c.fecha_fin ?? null, c.horario ?? null, id]);
}


async function eliminar(id) {
    const res = await db.query("UPDATE cursos SET estado = 'inactivo' WHERE id_curso = ? AND estado = 'activo'", [id]);
    if (res.affectedRows === 0)
        throw new error.ValidationError("No existe un curso con el ID proporcionado o ya está inactivo");
}


export default { listar, insertar, actualizar, eliminar };