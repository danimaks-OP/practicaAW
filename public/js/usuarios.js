import { session } from "./sesion.js";
import { createTableData, formatDate, showErrorTable, showLoadingTable } from "./comun.js";

const table = document.getElementById("table_body");
const { allowed } = await session;

function drawTable(users) {
    const frag = document.createDocumentFragment();
    for (const u of users) {
        const tr = document.createElement("tr");
        createTableData(tr, u.id_usuario);
        createTableData(tr, u.nombre);
        createTableData(tr, u.email);
        createTableData(tr, u.rol);
        createTableData(tr, formatDate(u.fecha_registro));
        createTableData(tr, u.activo ? "activo" : "inactivo");
        frag.append(tr);
    }
    table.replaceChildren(frag);
}

if (allowed) {
    showLoadingTable(table);

    fetch('/api/usuarios').then(async r => {
        if (!r.ok) {
            throw new Error('Error HTTP');
        }
        drawTable(await r.json());
    }).catch((e) => {
        console.warn(e);
        showErrorTable(table, 'No se pudieron cargar los usuarios');
    });
}