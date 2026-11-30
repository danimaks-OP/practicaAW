import { session } from './sesion.js';
import { createTableData, showErrorTable, showLoadingTable } from './comun.js';

const table = document.getElementById("table_body");
const { allowed } = await session;

function drawTable(aulas) {
    const frag = document.createDocumentFragment();
    for (const a of aulas) {
        const tr = document.createElement("tr");
        createTableData(tr, a.nombre);
        createTableData(tr, a.edificio);
        createTableData(tr, a.planta ?? "-");
        createTableData(tr, a.capacidad);
        createTableData(tr, a.equipamiento ?? "-");
        createTableData(tr, a.estado);
        createTableData(tr, a.cursos.join(", ") || "-");
        frag.append(tr);
    }
    table.replaceChildren(frag);
}

if(allowed){
    showLoadingTable(table);

    fetch('/api/aulas').then(async r => {
        if(!r.ok){
            throw new Error("Error HTTP");
        }
        drawTable(await r.json());
    }).catch((e) => {
        console.warn(e);
        showErrorTable(table, "No se pudieron cargar las aulas");
    });
}