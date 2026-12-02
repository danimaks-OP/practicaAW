let matriculas = [];

// Modal

function showModal(title, info) {
    document.getElementById("statusTitle").textContent = title;
    document.getElementById("statusInfo").textContent = info;
    bootstrap.Modal.getOrCreateInstance(document.getElementById("statusModal")).show();
}


// Cancelar matrículas

async function cancelarMatricula(id) {
    let res;
    try {
        res = await fetch(`/api/matriculas/${id}`, { method: 'DELETE' });
    } catch (e) {
        showModal("ERROR", "No se ha podido cancelar la matrícula por un error en la conexión");
        return;
    }

    if (!res.ok) {
        const error_data = await res.json();
        showModal("Error al cancelar", error_data.error);
        return;
    }

    cargarMatriculas();
}

function createDeleteButton(matriculaId) {
    const btn = document.createElement("button");
    btn.textContent = "Cancelar";
    btn.classList.add("btn", "btn-danger");
    btn.addEventListener("click", async () => cancelarMatricula(matriculaId));
    const td_btn = document.createElement("td");
    td_btn.append(btn);
    td_btn.classList.add("delete-btn");
    return td_btn;
}


// Activar matrículas

async function activarMatricula(id) {
    let res;
    try {
        res = await fetch('/api/matriculas/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json'},
            body: JSON.stringify({ id_curso: id })
        });
    } catch (e) {
        showModal("ERROR", "No se ha podido activar la matrícula por un error en la conexión");
        return;
    }

    if (!res.ok) {
        const error_data = await res.json();
        showModal("Error al activar", error_data.error);
        return;
    }

    cargarMatriculas();
}

function createActivateButton(matriculaId) {
    const btn = document.createElement("button");
    btn.textContent = "Activar";
    btn.classList.add("btn", "btn-success");
    btn.addEventListener("click", async () => activarMatricula(matriculaId));
    const td_btn = document.createElement("td");
    td_btn.append(btn);
    td_btn.classList.add("activate-btn");
    return td_btn;
}


// Dibujar tabla

const matriculasTable = document.getElementById("matriculas_tab");
const nMatriculas = document.getElementById("n_matriculas");

function formatDate(date) {
    const [y, m, d] = date.slice(0, 10).split("-");
    return `${d}/${m}/${y}`;
}

function createTableData(tr, text) {
    const td = document.createElement("td");
    td.textContent = text;
    tr.append(td);
}

function drawTable() {
    const frag = document.createDocumentFragment();

    let count = 0;
    for (const m of matriculas) {
        const tr = document.createElement("tr");

        createTableData(tr, m.id_matricula);
        createTableData(tr, m.id_usuario);
        createTableData(tr, m.nombre_curso);
        createTableData(tr, m.id_curso);
        createTableData(tr, formatDate(m.fecha_matricula));
        createTableData(tr, m.estado);

        if (m.estado === "activa") {
            tr.append(createDeleteButton(m.id_matricula));
        } else {
            tr.append(createActivateButton(m.id_curso));
        }

        frag.append(tr);
        count++;
    }

    matriculasTable.replaceChildren(frag);
    nMatriculas.textContent = count;
}

function showErrorTable(error) {
    const tr = document.createElement("tr");
    tr.classList.add("table-danger");
    const td = document.createElement("td");
    td.setAttribute("colspan", "10");
    td.classList.add("info-row");
    td.textContent = error;
    tr.append(td);
    matriculasTable.replaceChildren(tr);
    nMatriculas.textContent = "-";
}

function showLoadingTable() {
    const tr = document.createElement("tr");
    tr.classList.add("table-info");
    const td = document.createElement("td");
    td.setAttribute("colspan", "10");
    td.textContent = "Cargando...";
    td.classList.add("info-row");
    tr.append(td);
    matriculasTable.replaceChildren(tr);
    nMatriculas.textContent = "-";
}


// Carga de matriculas

function cargarMatriculas() {

    showLoadingTable();

    fetch('/api/matriculas').then(async r => {
        if (!r.ok) {
            throw new Error('Error HTTP');
        }
        matriculas = await r.json();
        drawTable();
    }).catch((e) => {
        console.warn(e);
        showErrorTable('No se pudo cargar el catálogo');
    });
}


// Inicializar matriculas

cargarMatriculas();


// Formulario

const create_form = document.getElementById("create_form");

const curso = create_form["id_curso"];

curso.addEventListener("input", () => curso.setCustomValidity(""));

create_form.addEventListener("submit", async function (e) {
    e.preventDefault();

    if (curso.value === "" || Number(curso.value) < 1)
        curso.setCustomValidity("El ID del curso debe ser un número mayor o igual a 1");

    if (!create_form.reportValidity()) return;

    let matricula = { id_curso: Number(curso.value) };

    let res;
    try {
        res = await fetch('/api/matriculas', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json'},
            body: JSON.stringify(matricula)
        });
    } catch (e) {
        showModal("ERROR", "No se ha podido insertar la matrícula por un error en la conexión");
        return;
    }

    if (!res.ok) {
        const error_data = await res.json();
        showModal("Error al insertar", error_data.error);
        return;
    }

    if(res.status === 201){
        showModal("Éxito", "Se ha insertado la matrícula con éxito");
    }else{
        showModal("Éxito", "Se ha reactivado la matrícula con éxito");
    }
    
    create_form.reset();

    cargarMatriculas();
});
