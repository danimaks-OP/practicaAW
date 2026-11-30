import db from '../db/mariadb.js'
import { validationError, httpError } from './errores.js';

// Mismas reglas que el formulario de registro
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PASSWORD = /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[^a-zA-Z0-9]).{8,64}$/;

async function registrar(u) {
    if (!u || typeof u !== 'object') throw validationError("Cuerpo de la petición no válido");

    if (typeof u.nombre !== 'string' || u.nombre.trim() === '') throw validationError("El nombre es obligatorio");

    if (u.nombre.trim().length > 32) throw validationError("El nombre no puede tener más de 32 caracteres");

    if (typeof u.email !== 'string' || u.email.length > 150 || !EMAIL.test(u.email)) throw validationError("Formato de correo electrónico incorrecto");

    if (typeof u.password !== 'string' || !PASSWORD.test(u.password)) throw validationError("La contraseña debe tener entre 8 y 64 caracteres, con letras, números y al menos un carácter especial");

    if (u.password !== u.confirmacion) throw validationError("Las contraseñas deben coincidir");

    const existe = await db.query("SELECT 1 FROM usuarios WHERE email = ?", [u.email]);
    if (existe.length > 0) throw httpError(409, "Ya existe una cuenta con ese correo electrónico");

    await db.query("INSERT INTO usuarios(nombre, email, password, rol, fecha_registro, activo) VALUES (?, ?, ?, 'alumno', NOW(), TRUE)", [u.nombre.trim(), u.email, hash]);
}

async function login(datos) {
    if (!datos || typeof datos.email !== 'string' || typeof datos.password !== 'string' || datos.email === '' || datos.password === '') throw validationError("Introduce el correo electrónico y la contraseña");

    const usuarios = await db.query("SELECT id_usuario, nombre, email, password, rol, activo FROM usuarios WHERE email = ?", [datos.email]);

    // Mismo mensaje si el correo no existe o si la contraseña no coincide con el hash guardado
    if (usuarios.length === 0 || usuarios[0].password !== datos.password) throw httpError(401, "Correo electrónico o contraseña incorrectos");

    const u = usuarios[0];
    if (!u.activo) throw httpError(403, "Tu cuenta está desactivada");

    return { id_usuario: u.id_usuario, nombre: u.nombre, email: u.email, rol: u.rol };
}

async function listar() {
    return await db.query("SELECT id_usuario, nombre, email, rol, fecha_registro, activo FROM usuarios ORDER BY id_usuario");
}

export default { registrar, login, listar };