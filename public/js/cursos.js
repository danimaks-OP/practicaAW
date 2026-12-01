import { session } from './sesion.js';
import { createTableData, formatDate, showErrorTable, showLoadingTable, showModal, sendRequest, createButton } from './comun.js';

let courses = [];
let myCourses = [];

const coursesTable = document.getElementById("courses_tab");
const nCourses = document.getElementById("n_courses");

// Elegimos que el tipo de filtro se mantenga en local y la busqueda por nombre sea por sesion
let filter_name = sessionStorage.getItem("filter_name") ? sessionStorage.getItem("filter_name") : "";
let filter_type = localStorage.getItem("filter_type") ? localStorage.getItem("filter_type") : "";

const { user } = await session;
const isAdmin = user !== null && user.rol === "admin";
const isStudent = user !== null && user.rol === "alumno";

function createActions(c) {
    const td = document.createElement("td");
    td.append(createButton("Ver", "btn-outline-primary", () => showDetail(c), `Ver ${c.nombre}`));
    if (isAdmin) {
        td.append(createButton("Editar", "btn-outline-primary", () => editCourse(c), `Editar ${c.nombre}`));
        td.append(createButton("Eliminar", "btn-danger", () => deleteCourse(c), `Eliminar ${c.nombre}`));
    }
    return td;
}

function drawTable() {
    const frag = document.createDocumentFragment();

    const f = filter_name.trim().toLowerCase();
    const filteredCourses = courses.filter((c) => c.nombre.toLowerCase().includes(f));

    let count = 0;
    for (const c of filteredCourses) {
        const plazas_libres = c.plazas - c.matriculados;
        if (filter_type === "full" && plazas_libres <= 0)
            continue;
        const tr = document.createElement("tr");

        createTableData(tr, c.id_curso);
        // Imagen del curso (ruta relativa guardada en la base de datos)
        const tdImg = document.createElement("td");
        if (c.imagen) {
            const img = document.createElement("img");
            img.src = c.imagen;
            img.alt = `Imagen del curso ${c.nombre}`;
            img.width = 64;
            img.height = 48;
            tdImg.append(img);
        } else {
            tdImg.textContent = "-";
        }
        tr.append(tdImg);
        createTableData(tr, c.nombre);
        createTableData(tr, c.descripcion);
        createTableData(tr, c.docente);
        createTableData(tr, c.aula);
        createTableData(tr, `${formatDate(c.fecha_inicio)} - ${formatDate(c.fecha_fin)}`);
        createTableData(tr, c.horario);

        if ((plazas_libres <= 0)) tr.classList.add("table-danger");
        createTableData(tr, (plazas_libres <= 0) ? "Completo" : `${plazas_libres}/${c.plazas}`);

        createTableData(tr, c.estado);
        tr.append(createActions(c));

        frag.append(tr);
        count++;
    }

    coursesTable.replaceChildren(frag);
    nCourses.textContent = count;
}

// Filtrar nombre de cursos
const search = document.getElementById("search_course");
search.value = sessionStorage.getItem("filter_name") ? sessionStorage.getItem("filter_name") : "";

search.addEventListener("input", function () {
    filter_name = search.value;
    try {
        sessionStorage.setItem("filter_name", search.value);
    } catch (err) {
        console.warn("No se pudo guardar la búsqueda en sessionStorage: ", err);
    }
    drawTable();
});


// Filtrar cursos
const select_courses = document.getElementById("filter_courses");
select_courses.value = localStorage.getItem("filter_type") ? localStorage.getItem("filter_type") : "";

select_courses.addEventListener("change", function () {
    filter_type = select_courses.value;
    try {
        localStorage.setItem("filter_type", select_courses.value);
    } catch (err) {
        console.warn("No se pudo guardar el filtro en localStorage: ", err);
    }
    drawTable();
});


// Carga de cursos
function loadCourses() {

    showLoadingTable(coursesTable);
    nCourses.textContent = "-";

    return fetch('/api/cursos').then(async r => {
        if (!r.ok) {
            throw new Error('Error HTTP');
        }
        courses = await r.json();
        drawTable();
        updateDetail();
    }).catch((e) => {
        console.warn(e);
        showErrorTable(coursesTable, 'No se pudo cargar el catálogo');
        nCourses.textContent = "-";
    });
}

async function loadMyCourses() {
    try {
        const r = await fetch('/api/matriculas');
        if (!r.ok) {
            throw new Error("Error HTTP");
        }
        const matr = await r.json();
        myCourses = matr.filter((m) => m.estado === "activa").map((m) => m.id_curso);
    } catch (e) {
        console.warn(e);
    }
}

// Detalle del curso y matrícula
const detail = document.getElementById("course_detail");
const detailName = document.getElementById("detail_name");
const detailImage = document.getElementById("detail_image");
const enrollButton = document.getElementById("enroll_button");
let selected = null;

function fillDetail(c) {
    selected = c;
    const plazas_libres = c.plazas - c.matriculados;

    detailName.textContent = c.nombre;
    document.getElementById("detail_description").textContent = c.descripcion ?? "";
    document.getElementById("detail_teacher").textContent = c.docente;
    document.getElementById("detail_room").textContent = c.aula;
    document.getElementById("detail_dates").textContent = `${formatDate(c.fecha_inicio)} - ${formatDate(c.fecha_fin)}`;
    document.getElementById("detail_schedule").textContent = c.horario ?? "-";
    document.getElementById("detail_places").textContent = (plazas_libres <= 0) ? "Completo" : `${plazas_libres} de ${c.plazas}`;
    document.getElementById("detail_state").textContent = c.estado;

    detailImage.hidden = !c.imagen;
    if (c.imagen) {
        detailImage.src = c.imagen;
        detailImage.alt = `Imagen del curso ${c.nombre}`;
    }

    // Acceso a la matrícula (el servidor vuelve a comprobarlo todo)
    let info = "";
    let canEnroll = false;
    if (user === null) {
        info = "Inicia sesión como alumno para matricularte.";
    } else if (isStudent) {
        if (myCourses.includes(c.id_curso)) info = "Ya estás matriculado en este curso.";
        else if (c.estado !== "activo") info = "El curso no está activo y no admite matrículas.";
        else if (plazas_libres <= 0) info = "No quedan plazas libres.";
        else canEnroll = true;
    }
    document.getElementById("detail_info").textContent = info;
    enrollButton.hidden = !canEnroll;
}

function showDetail(c) {
    fillDetail(c);
    detail.hidden = false;
    detail.scrollIntoView();
    detailName.focus({ preventScroll: true });
}

// Al recargar los cursos, el detalle abierto se actualiza con los datos nuevos
function updateDetail() {
    if (detail.hidden || selected === null) return;
    const c = courses.find((course) => course.id_curso === selected.id_curso);
    if (c) fillDetail(c);
    else detail.hidden = true;
}

document.getElementById("close_detail").addEventListener("click", () => {
    detail.hidden = true;
    selected = null;
});

enrollButton.addEventListener("click", async () => {
    const course = selected;
    const res = await sendRequest('/api/matriculas', 'POST', { id_curso: course.id_curso }, "realizar la matrícula");
    if (res) {
        showModal("Éxito", res.status === 200
            ? `Se ha reactivado tu matrícula en "${course.nombre}"`
            : `Te has matriculado en "${course.nombre}"`);
    }
    await loadMyCourses();
    loadCourses();
});

// Administrador: añadir, modificar y eliminar cursos

const form = document.getElementById("course_form");

const name = form["name_course"];
const places = form["places_course"];
const state = form["state_course"];
const id_docente = form["id_docente"];
const id_aula = form["id_aula"];
const init_date = form["init_date"];
const end_date = form["end_date"];
const description = form["description_course"];
const schedule = form["schedule"];
const image = form["image_course"];

const formTitle = document.getElementById("form_title");
const submitButton = document.getElementById("submit_course");
const cancelButton = document.getElementById("cancel_edit");

let editingId = null;   // null: añadir; id del curso: modificar
let rooms = [];         // aulas, para comprobar su capacidad

const inputs = [name, places, state, id_docente, id_aula, init_date, end_date, description, schedule, image];
inputs.forEach((elem) => elem.addEventListener("input", () => elem.setCustomValidity("")));

init_date.addEventListener("input", () => end_date.setCustomValidity(""));
end_date.addEventListener("input", () => init_date.setCustomValidity(""));
id_aula.addEventListener("input", () => places.setCustomValidity(""));

// Docentes y aulas para los desplegables del formulario
async function loadOptions() {
    try {
        const [rTeachers, rRooms] = await Promise.all([fetch('/api/docentes'), fetch('/api/aulas')]);
        if (!rTeachers.ok || !rRooms.ok) {
            throw new Error('Error HTTP');
        }
        const teachers = await rTeachers.json();
        rooms = await rRooms.json();
        for (const d of teachers) id_docente.append(new Option(d.nombre, d.id_docente));
        for (const a of rooms) id_aula.append(new Option(`${a.nombre} (capacidad ${a.capacidad})`, a.id_aula));
    } catch (e) {
        console.warn(e);
        showModal("ERROR", "No se han podido cargar los docentes y las aulas del formulario");
    }
}

function resetForm() {
    editingId = null;
    form.reset();
    inputs.forEach((elem) => elem.setCustomValidity(""));
    formTitle.textContent = "Agregar curso";
    submitButton.textContent = "Añadir curso";
    cancelButton.hidden = true;
}

cancelButton.addEventListener("click", resetForm);

function editCourse(c) {
    resetForm();
    editingId = c.id_curso;

    name.value = c.nombre;
    places.value = c.plazas;
    state.value = c.estado;
    id_docente.value = c.id_docente;
    id_aula.value = c.id_aula;
    init_date.value = c.fecha_inicio.slice(0, 10);
    end_date.value = c.fecha_fin.slice(0, 10);
    schedule.value = c.horario ?? "";
    description.value = c.descripcion ?? "";

    // Si la imagen del curso no está en la lista, se añade para no perderla al guardar
    if (c.imagen && ![...image.options].some((o) => o.value === c.imagen))
        image.append(new Option(c.imagen, c.imagen));
    image.value = c.imagen ?? "";

    formTitle.textContent = `Modificar curso: ${c.nombre}`;
    submitButton.textContent = "Guardar cambios";
    cancelButton.hidden = false;
    document.getElementById("course_admin").scrollIntoView();
    name.focus({ preventScroll: true });
}

async function deleteCourse(c) {
    if (!confirm(`¿Eliminar el curso "${c.nombre}"?`)) return;

    const res = await sendRequest(`/api/cursos/${c.id_curso}`, 'DELETE', undefined, "eliminar el curso");
    if (!res) return;

    showModal("Éxito", "Se ha eliminado el curso con éxito");
    if (editingId === c.id_curso) resetForm();
    loadCourses();
}

form.addEventListener("submit", async function(e) {
    e.preventDefault();

    if (name.value.trim() === "")
        name.setCustomValidity("El nombre no puede estar vacío");

    if (places.value === "" || Number(places.value) < 1 || !Number.isInteger(Number(places.value))) {
        places.setCustomValidity("Las plazas deben ser un número entero mayor o igual a 1");
    } else {
        const room = rooms.find((a) => a.id_aula === Number(id_aula.value));
        if (room && Number(places.value) > room.capacidad)
            places.setCustomValidity(`Las plazas no pueden superar la capacidad del aula (${room.capacidad})`);
    }

    if (id_docente.value === "")
        id_docente.setCustomValidity("Seleccione el docente que impartirá el curso");

    if (id_aula.value === "")
        id_aula.setCustomValidity("Seleccione el aula del curso");

    if (init_date.value === "")
        init_date.setCustomValidity("La fecha de inicio es obligatoria");

    if (end_date.value === "")
        end_date.setCustomValidity("La fecha de fin es obligatoria");

    if (init_date.value !== "" && end_date.value !== "" && init_date.value > end_date.value)
        end_date.setCustomValidity("La fecha de fin no puede ser anterior a la fecha de inicio");

    if (!form.reportValidity()) return;

    let course = {
        nombre: name.value.trim(),
        id_docente: Number(id_docente.value),
        id_aula: Number(id_aula.value),
        plazas: Number(places.value),
        fecha_inicio: init_date.value,
        fecha_fin: end_date.value,
        estado: state.value
    };

    if(description.value.trim() !== "")
        course.descripcion = description.value.trim();

    if(schedule.value.trim() !== "")
        course.horario = schedule.value.trim();

    if(image.value !== "")
        course.imagen = image.value;

    // POST para añadir, PUT para modificar
    const res = (editingId === null)
        ? await sendRequest('/api/cursos', 'POST', course, "insertar el curso")
        : await sendRequest(`/api/cursos/${editingId}`, 'PUT', course, "modificar el curso");
    if (!res) return;

    showModal("Éxito", (editingId === null) ? "Se ha insertado el curso con éxito" : "Se ha modificado el curso con éxito");

    resetForm();
    loadCourses();
});

// Inicializar cursos

if (isStudent) await loadMyCourses();
if (isAdmin) loadOptions();
loadCourses();