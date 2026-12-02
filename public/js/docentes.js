let docentes = [];

const docentesTable = document.getElementById("docentes_tab");
const nDocentes = document.getElementById("n_docentes");

let filter_name = sessionStorage.getItem("filter_docentes") ? sessionStorage.getItem("filter_docentes") : "";

function createTableData(tr, text) {
    const td = document.createElement("td");
    td.textContent = text;
    tr.append(td);
}

function createTableImage(tr, route) {
    const td = document.createElement("td");
    const img = document.createElement("img");
    img.setAttribute("src", `/uploads/${route}`);
    img.style.width = "3.2rem";
    td.append(img);
    tr.append(td);
}

function drawTable() {
    const frag = document.createDocumentFragment();

    const f = filter_name.trim().toLowerCase();
    const filteredDocentes = docentes.filter((d) => d.nombre.toLowerCase().includes(f));

    let count = 0;
    for (const d of filteredDocentes) {
        const tr = document.createElement("tr");

        createTableData(tr, d.id_docente);
        createTableData(tr, d.nombre);
        createTableData(tr, d.email);
        createTableData(tr, d.especialidad);
        createTableData(tr, d.telefono);

        if(d.foto)
            createTableImage(tr, d.foto);
        else
            createTableData(tr, "");

        if (d.activo === 1) {
            createTableData(tr, "activo");
        } else {
            createTableData(tr, "inactivo");
        }

        frag.append(tr);
        count++;
    }

    docentesTable.replaceChildren(frag);
    nDocentes.textContent = count;
}

function showErrorTable(error) {
    const tr = document.createElement("tr");
    tr.classList.add("table-danger");
    const td = document.createElement("td");
    td.setAttribute("colspan", "10");
    td.classList.add("info-row");
    td.textContent = error;
    tr.append(td);
    docentesTable.replaceChildren(tr);
    nDocentes.textContent = "-";
}

function showLoadingTable() {
    const tr = document.createElement("tr");
    tr.classList.add("table-info");
    const td = document.createElement("td");
    td.setAttribute("colspan", "10");
    td.classList.add("info-row");
    td.textContent = "Cargando...";
    tr.append(td);
    docentesTable.replaceChildren(tr);
    nDocentes.textContent = "-";
}


// Filtrar nombre de docentes

const search = document.getElementById("search_docente");
search.value = sessionStorage.getItem("filter_docentes") ? sessionStorage.getItem("filter_docentes") : "";

search.addEventListener("input", function () {
    filter_name = search.value;
    try {
        sessionStorage.setItem("filter_docentes", search.value);
    } catch (err) {
        console.warn("No se pudo guardar la búsqueda en sessionStorage: ", err);
    }
    drawTable();
});


// Carga de docentes

function loadDocentes() {

    showLoadingTable();

    fetch('/api/docentes').then(async r => {
        if (!r.ok) {
            throw new Error('Error HTTP');
        }
        docentes = await r.json();
        drawTable();
    }).catch((e) => {
        console.warn(e);
        showErrorTable('No se pudo cargar el catálogo');
    });
}


// Inicializar docentes

loadDocentes();