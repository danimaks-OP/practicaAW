import {session} from './sesion.js';
import {createTableData, showErrorTable, showLoadingTable} from './comun.js';

const table = document.getElementById("table_body");
const {allowed} = await session;

function drawTable(docentes){
    const frag = document.createDocumentFragment();
    for(const d of docentes){
        const tr = document.createElement("tr");
        const tdFoto = document.createElement("td");
        if (d.foto) {
            const img = document.createElement("img");
            img.src = d.foto;
            img.alt = `Foto de ${d.nombre}`;
            img.width = 48;
            img.height = 48;
            tdFoto.append(img);
        } else {
            tdFoto.textContent = "-";
        }
        tr.append(tdFoto);
        createTableData(tr, d.nombre);
        createTableData(tr, d.especialidad);
        createTableData(tr, d.email);
        createTableData(tr, d.telefono ?? "-");
        createTableData(tr, d.activo ? "activo" : "inactivo");
        createTableData(tr, d.cursos.join(", ") || "-");
        frag.append(tr);
    }
    table.replaceChildren(frag);
}

if(allowed){
    showLoadingTable(table);

    fetch('/api/docentes').then(async r => {
        if(!r.ok){
            throw new Error("Error HTTP");
        }
        drawTable(await r.json());
    }).catch((e) => {
        console.warn(e);
        showErrorTable(table, "No se pudieron cargar los docentes");
    });
}