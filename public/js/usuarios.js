let usuarios = [];

const usuariosTable = document.getElementById("usuarios_tab");
const nUsuarios = document.getElementById("n_usuarios");

let filter_name = sessionStorage.getItem("filter_usuarios") ? sessionStorage.getItem("filter_usuarios") : "";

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

    const f = filter_name.trim().toLowerCase();
    const filteredUsuarios = usuarios.filter((u) => u.nombre.toLowerCase().includes(f));

    let count = 0;
    for (const u of filteredUsuarios) {
        const tr = document.createElement("tr");

        createTableData(tr, u.id_usuario);
        createTableData(tr, u.nombre);
        createTableData(tr, u.email);
        createTableData(tr, u.rol);
        createTableData(tr, formatDate(u.fecha_registro));
        createTableData(tr, u.activo === 1 ? "Activo" : "Inactivo");

        frag.append(tr);
        count++;
    }

    usuariosTable.replaceChildren(frag);
    nUsuarios.textContent = count;
}

function showErrorTable(error) {
    const tr = document.createElement("tr");
    tr.classList.add("table-danger");
    const td = document.createElement("td");
    td.setAttribute("colspan", "10");
    td.classList.add("info-row");
    td.textContent = error;
    tr.append(td);
    usuariosTable.replaceChildren(tr);
    nUsuarios.textContent = "-";
}

function showLoadingTable() {
    const tr = document.createElement("tr");
    tr.classList.add("table-info");
    const td = document.createElement("td");
    td.setAttribute("colspan", "10");
    td.classList.add("info-row");
    td.textContent = "Cargando...";
    tr.append(td);
    usuariosTable.replaceChildren(tr);
    nUsuarios.textContent = "-";
}


// Filtrar nombre de usuarios

const search = document.getElementById("search_usuario");
search.value = sessionStorage.getItem("filter_usuarios") ? sessionStorage.getItem("filter_usuarios") : "";

search.addEventListener("input", function () {
    filter_name = search.value;
    try {
        sessionStorage.setItem("filter_usuarios", search.value);
    } catch (err) {
        console.warn("No se pudo guardar la búsqueda en sessionStorage: ", err);
    }
    drawTable();
});


// Carga de usuarios

function loadUsuarios() {

    showLoadingTable();

    fetch('/api/usuarios').then(async r => {
        if (!r.ok) {
            throw new Error('Error HTTP');
        }
        usuarios = await r.json();
        drawTable();
    }).catch((e) => {
        console.warn(e);
        showErrorTable('No se pudo cargar el catálogo');
    });
}


// Inicializar usuarios

loadUsuarios();