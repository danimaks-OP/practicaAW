// Para ver quien ha iniciado sesión, se muestra el menú de su rol y si la página a la que va no puede, se le devuelve al inicio

// Página de inicio asociada a cada rol
const HOME = { visitante: "./index_unloged.html", alumno: "./index.html", admin: "./index_admin.html" };

async function loadSession() {
    let user = null;
    try {
        const res = await fetch('/api/sesion'); // Se pregunta al servidor quien ha iniciado sesión
        user = await res.json();
    } catch (e) {
        console.warn("No se pudo completar la sesión: ", e); // Si falla la conexión
    }
    const rol = user ? user.rol : "visitante"; // Si hay usuario, ver si es "alumno" o "admin", si no, "visitante"

    // Recorre los elementos que solo pueden ver los del rol del usuario
    document.querySelectorAll("[data-rol]").forEach(el => el.hidden = !el.dataset.rol.split(" ").includes(rol));
    document.querySelectorAll(".nombre-usuario").forEach(el => el.textContent = user ? user.nombre : "");

    document.querySelectorAll('a[href="./index.html"]').forEach(a => a.href = HOME[rol]);

    const access = document.body.dataset.acceso; // Comprueba si el usuario puede ver esta página
    const allowed = access === "publico" || access === rol || (access === "login" && rol !== "visitante");
    if (!allowed) location.replace(HOME[rol]);
    return { user, allowed };
}

document.getElementById("logout").addEventListener("click", async () => {
    try {
        await fetch("/api/sesion", { method: "DELETE" });
    }catch(e){
        console.warn(e);
    }
    location.href = HOME.visitante;
});

export const session = loadSession();