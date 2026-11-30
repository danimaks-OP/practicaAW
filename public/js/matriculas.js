import { session } from "./sesion.js";
import { createTableData, formatDate, showErrorTable, showLoadingTable, showInfoTable, showModal, sendRequest, createButton } from "./comun.js";

const table = document.getElementById("table_body");
const tableHead = document.getElementById("table_head");

const { user, allowed } = await session;
const isAdmin = user !== null && user.rol === "admin";

function drawTable(enrollments) {
    const frag = document.createDocumentFragment();

    for (const m of enrollments) {
        const tr = document.createElement("tr");
        if (isAdmin) {
            createTableData(tr, m.alumno);
            createTableData(tr, m.email);
        }
        createTableData(tr, m.curso);
        createTableData(tr, formatDate(m.fecha_matricula));
        createTableData(tr, m.estado);

        // Activa: se puede cancelar. Cancelada: el alumno puede volver a matricularse si el curso sigue activo
        const td = document.createElement("td");
        if (m.estado === "activa")
            td.append(createButton("Cancelar", "btn-danger", () => cancelEnrollment(m), `Cancelar matrícula en ${m.curso}`));
        else if (!isAdmin && m.estado_curso === "activo")
            td.append(createButton("Volver a matricularme", "btn-outline-primary", () => enrollAgain(m), `Volver a matricularme en ${m.curso}`));
        tr.append(td);

        frag.append(tr);
    }

    if (enrollments.length === 0)
        showInfoTable(table, "No hay matrículas");
    else
        table.replaceChildren(frag);
}

function loadEnrollments() {
    showLoadingTable(table);

    fetch('/api/matriculas').then(async r => {
        if (!r.ok) {
            throw new Error('Error HTTP');
        }
        drawTable(await r.json());
    }).catch((e) => {
        console.warn(e);
        showErrorTable(table, 'No se pudieron cargar las matrículas');
    });
}

// Cancelar: la matrícula pasa a "cancelada", no se borra
async function cancelEnrollment(m) {
    if (!confirm(`¿Cancelar la matrícula en "${m.curso}"?`)) return;

    const res = await sendRequest(`/api/matriculas/${m.id_matricula}`, 'PATCH', { estado: "cancelada" }, "cancelar la matrícula");
    if (res) showModal("Éxito", `Se ha cancelado la matrícula en "${m.curso}"`);
    loadEnrollments();
}

// Volver a matricularse: el servidor reactiva la misma matrícula
async function enrollAgain(m) {
    const res = await sendRequest('/api/matriculas', 'POST', { id_curso: m.id_curso }, "realizar la matrícula");
    if (res) showModal("Éxito", `Se ha reactivado tu matrícula en "${m.curso}"`);
    loadEnrollments();
}

if (allowed) {
    const columns = isAdmin
        ? ["Alumno", "Correo electrónico", "Curso", "Fecha de matrícula", "Estado", "Acciones"]
        : ["Curso", "Fecha de matrícula", "Estado", "Acciones"];
    for (const text of columns) {
        const th = document.createElement("th");
        th.textContent = text;
        tableHead.append(th);
    }
    if (isAdmin) document.getElementById("page_title").textContent = "Matrículas del centro";
    loadEnrollments();
}