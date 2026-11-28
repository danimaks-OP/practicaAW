import db from '../db/mariadb.js';
import ValidationError from '../errors.js'

async function listar() {
    let cursos = await db.query("SELECT c.id_curso, d.nombre AS docente, a.nombre AS aula, c.nombre, c.descripcion, c.fecha_inicio, c.fecha_fin, c.horario, c.plazas, c.estado, (SELECT COUNT(*) FROM matriculas m WHERE m.id_curso = c.id_curso AND m.estado = 'activa') as matriculados FROM cursos c LEFT JOIN docentes d ON c.id_docente = d.id_docente LEFT JOIN aulas a ON a.id_aula = c.id_aula");
    cursos = cursos.map(curso => ({ ...curso, matriculados: Number(curso.matriculados) }));
    return cursos;
}

async function insertar(c){
   
    const docente = await db.query("SELECT 1 FROM docentes WHERE id_docente = ?", [c.id_docente]);
    const aula = await db.query("SELECT 1 FROM aulas WHERE id_aula = ?", [c.id_aula]);
    const repetido = await db.query("SELECT 1 FROM cursos WHERE nombre = ?", [c.nombre]);
    
    if(docente.length === 0 || aula.length === 0)
        throw new ValidationError("Docente o aula inexistentes");

    if(repetido.length !== 0)
        throw new ValidationError("Ya existe un curso con el mismo nombre");

    await db.query("INSERT INTO cursos(id_docente, id_aula, nombre, descripcion, fecha_inicio, fecha_fin, horario, plazas) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", 
        [c.id_docente, c.id_aula, c.nombre, c.descripcion ?? null, c.fecha_inicio, c.fecha_fin, c.horario ?? null, c.plazas]);
}

export default { listar, insertar };