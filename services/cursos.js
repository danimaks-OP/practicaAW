import db from '../db/mariadb.js';
import { validationError, httpError } from './errores.js';

const IMAGEN = /^(\.\/)?[\w-]+(\/[\w-]+)*\.(jpg|jpeg|png|gif|webp)$/i;

function validarFecha(fecha) {
    if (typeof fecha !== 'string') return false;
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(fecha)) return false;
    const date = new Date(fecha + 'T00:00:00Z');
    return !isNaN(date) && date.toISOString().slice(0, 10) === fecha;
}

// Comprobaciones para crear y modificar
function validarId(id) {
    if (!Number.isInteger(id) || id <= 0) throw validationError("Identificador de curso no válido")
}

async function validarCurso(c) {
    // Eroores relacionados con c
    if (!c || typeof c !== 'object')
        throw validationError("Cuerpo de la petición no válido");

    if (typeof c.nombre !== 'string' || c.nombre.trim() === '')
        throw validationError("El nombre es obligatorio");

    if (!validarFecha(c.fecha_inicio) || !validarFecha(c.fecha_fin))
        throw validationError("Formato de fecha incorrecto");

    if (c.fecha_fin < c.fecha_inicio)
        throw validationError("La fecha de fin no puede ser anterior a la de inicio");

    if (!Number.isInteger(c.plazas) || c.plazas <= 0)
        throw validationError("Las plazas deben ser un entero positivo");

    if (!Number.isInteger(c.id_docente) || !Number.isInteger(c.id_aula))
        throw validationError("Docente y aula deben ser identificadores numéricos");

    if (c.nombre.trim().length > 100)
        throw validationError("El nombre no puede tener más de 100 caracteres");

    if (c.estado !== 'activo' && c.estado !== 'inactivo')
        throw validationError("El estado debe ser activo o inactivo");

    if (c.descripcion !== undefined && typeof c.descripcion !== 'string')
        throw validationError("La descripción debe ser un texto");

    if (c.horario !== undefined && (typeof c.horario !== 'string' || c.horario.length > 100))
        throw validationError("El horario debe ser un texto de 100 caracteres como máximo");

    if (c.imagen !== undefined && (typeof c.imagen !== 'string' || c.imagen.length > 255 || !IMAGEN.test(c.imagen)))
        throw validationError("La imagen debe ser la ruta relativa de una imagen del proyecto");

    const docente = await db.query("SELECT 1 FROM docentes WHERE id_docente = ?", [c.id_docente]);
    const aula = await db.query("SELECT capacidad FROM aulas WHERE id_aula = ?", [c.id_aula]);

    // Errores relacionados con docente
    if (docente.length === 0 || aula.length === 0)
        throw validationError("Docente o aula inexistentes");

    // Errores relacionados con aulas
    if (c.plazas > aula[0].capacidad)
        throw validationError(`Las plazas no pueden superar la capacidad del aula (${aula[0].capacidad})`);
}

async function listar() {
    let cursos = await db.query("SELECT c.id_curso, c.id_docente, c.id_aula, d.nombre AS docente, a.nombre AS aula, c.nombre, c.descripcion, c.fecha_inicio, c.fecha_fin, c.horario, c.plazas, c.imagen, c.estado, (SELECT COUNT(*) FROM matriculas m WHERE m.id_curso = c.id_curso AND m.estado = 'activa') as matriculados FROM cursos c LEFT JOIN docentes d ON c.id_docente = d.id_docente LEFT JOIN aulas a ON a.id_aula = c.id_aula ORDER BY c.fecha_inicio");
    cursos = cursos.map(curso => ({ ...curso, matriculados: Number(curso.matriculados) }));
    return cursos;
}

async function insertar(c) {
    await validarCurso(c);

    await db.query("INSERT INTO cursos(id_docente, id_aula, nombre, descripcion, fecha_inicio, fecha_fin, horario, plazas, imagen, estado) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [c.id_docente, c.id_aula, c.nombre.trim(), c.descripcion ?? null, c.fecha_inicio, c.fecha_fin, c.horario ?? null, c.plazas, c.imagen ?? null, c.estado]);
}

async function actualizar(id, c) {

    validarId(id);
    await validarCurso(c);

    const existe = await db.query("SELECT 1 FROM cursos WHERE id_curso = ?", [id]);
    if (existe.length === 0) throw new httpError(404, "El curso no existe");

    const activas = await db.query("SELECT COUNT(*) AS n FROM matriculas WHERE id_curso = ? AND estado = 'activa'", [id]);
    if (c.plazas < activas[0].n) throw validationError(`Hay ${activas[0].n} alumnos matriculados: las plazas no pueden ser menos`);

    await db.query("UPDATE cursos SET id_docente = ?, id_aula = ?, nombre = ?, descripcion = ?, fecha_inicio = ?, fecha_fin = ?, horario = ?, plazas = ?, imagen = ?, estado = ? WHERE id_curso = ?",
        [c.id_docente, c.id_aula, c.nombre.trim(), c.descripcion ?? null, c.fecha_inicio, c.fecha_fin, c.horario ?? null, c.plazas, c.imagen ?? null, c.estado, id]
    )

}

async function eliminar(id) {
    validarId(id);

    const existe = await db.query("SELECT 1 FROM cursos WHERE id_curso = ?", [id]);
    if (existe.length === 0) throw httpError(404, "El curso no existe");

    const matriculas = await db.query("SELECT COUNT(*) AS n FROM matriculas WHERE id_curso = ?", [id]);
    if (matriculas[0].n > 0)
        throw httpError(409, "El curso tiene matrículas y no se puede eliminar. Puedes cambiar su estado a inactivo.");

    await db.query("DELETE FROM cursos WHERE id_curso = ?", [id]);
}

export default { listar, insertar, actualizar, eliminar };