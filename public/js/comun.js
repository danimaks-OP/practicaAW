// Funciones que se usan en varios archivos

export function createTableData(tr, text) {
    const td = document.createElement("td");
    td.textContent = text;
    tr.append(td);
}

export function formatDate(date) {
    const [y, m, d] = date.slice(0, 10).split("-");
    return `${d}/${m}/${y}`;
}

function showRow(table, text, style) {
    const tr = document.createElement("tr");
    tr.classList.add(style);
    const td = document.createElement("td");
    td.setAttribute("colspan", "10");
    td.textContent = text;
    tr.append(td);
    table.replaceChildren(tr);
}

export function showErrorTable(table, error) {
    showRow(table, error, "table-danger");
}

export function showLoadingTable(table) {
    showRow(table, "Cargando...", "table-info");
}

export function showInfoTable(table, text) {
    showRow(table, text, "table-info");
}

export function showModal(title, info) {
    document.getElementById("statusTitle").textContent = title;
    document.getElementById("statusInfo").textContent = info;
    bootstrap.Modal.getOrCreateInstance(document.getElementById("statusModal")).show();
}

export async function sendRequest(url, method, data, action) {
    let res;
    try {
        res = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: data === undefined ? undefined : JSON.stringify(data)
        });
    } catch (e) {
        showModal("ERROR", `No se ha podido ${action} por un error en la conexión`);
        return null;
    }

    if (!res.ok) {
        const error_data = await res.json();
        showModal("ERROR", `Se ha producido un error al intentar ${action}: ${error_data.error}`);
        return null;
    }

    return res;
}

export function createButton(text, style, action, label) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = text;
    if (label) btn.setAttribute("aria-label", label);
    btn.classList.add("btn", "btn-sm", style, "me-1", "mb-1");
    btn.addEventListener("click", action);
    return btn;
}