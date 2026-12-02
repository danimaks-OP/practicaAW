let aulas = [];

const aulasTable = document.getElementById("aulas_tab");
const nAulas = document.getElementById("n_aulas");

let filter_name = sessionStorage.getItem("filter_aulas") ? sessionStorage.getItem("filter_aulas") : "";

function createTableData(tr, text) {
    const td = document.createElement("td");
    td.textContent = text;
    tr.append(td);
}

function drawTable() {
    const frag = document.createDocumentFragment();

    const f = filter_name.trim().toLowerCase();
    const filteredAulas = aulas.filter((a) => a.nombre.toLowerCase().includes(f));

    let count = 0;
    for (const a of filteredAulas) {
        const tr = document.createElement("tr");

        createTableData(tr, a.id_aula);
        createTableData(tr, a.nombre);
        createTableData(tr, a.edificio);
        createTableData(tr, a.planta);
        createTableData(tr, a.capacidad);
        createTableData(tr, a.equipamiento);
        createTableData(tr, a.estado);

        frag.append(tr);
        count++;
    }

    aulasTable.replaceChildren(frag);
    nAulas.textContent = count;
}

function showErrorTable(error) {
    const tr = document.createElement("tr");
    tr.classList.add("table-danger");
    const td = document.createElement("td");
    td.setAttribute("colspan", "10");
    td.classList.add("info-row");
    td.textContent = error;
    tr.append(td);
    aulasTable.replaceChildren(tr);
    nAulas.textContent = "-";
}

function showLoadingTable() {
    const tr = document.createElement("tr");
    tr.classList.add("table-info");
    const td = document.createElement("td");
    td.setAttribute("colspan", "10");
    td.classList.add("info-row");
    td.textContent = "Cargando...";
    tr.append(td);
    aulasTable.replaceChildren(tr);
    nAulas.textContent = "-";
}


// Filtrar nombre de aulas

const search = document.getElementById("search_aula");
search.value = sessionStorage.getItem("filter_aulas") ? sessionStorage.getItem("filter_aulas") : "";

search.addEventListener("input", function () {
    filter_name = search.value;
    try {
        sessionStorage.setItem("filter_aulas", search.value);
    } catch (err) {
        console.warn("No se pudo guardar la búsqueda en sessionStorage: ", err);
    }
    drawTable();
});


// Carga de aulas

function loadAulas() {

    showLoadingTable();

    fetch('/api/aulas').then(async r => {
        if (!r.ok) {
            throw new Error('Error HTTP');
        }
        aulas = await r.json();
        drawTable();
    }).catch((e) => {
        console.warn(e);
        showErrorTable('No se pudo cargar el catálogo');
    });
}


// Inicializar aulas

loadAulas();