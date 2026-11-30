const form = document.getElementById("login_form");

// Coge los campos del formulario
const email = form["login_email"];
const passwd = form["login_passwd"];

// Cuando el usuario va escribiendo, se va validando a la vez
const inputs = [email, passwd];
inputs.forEach((elem) => elem.addEventListener('input', () => {
    elem.classList.remove('is-invalid');
    elem.parentElement.querySelector('.invalid-feedback').textContent = "";
    
}));

// Marca un error al rellenar el formulario
function report_input(input, error) {
    input.classList.add('is-invalid');
    input.parentElement.querySelector('.invalid-feedback').textContent = error;
}


form.addEventListener("submit", async function (e) {
    e.preventDefault(); // Evita que el navegador envíe el formulario y se recargue la página

    if (email.validity.valueMissing) {
        report_input(email, "Por favor, introduzca su correo electrónico");
    } else if (email.validity.typeMismatch || email.validity.patternMismatch) {
        report_input(email, "Formato de correo electrónico incorrecto");
    }

    if (passwd.validity.valueMissing) {
        report_input(passwd, "Por favor, introduzca su contraseña");
    } else if (passwd.validity.tooShort || passwd.validity.tooLong) {
        report_input(passwd, "La contraseña debe tener entre 8 y 64 caracteres");
    }

    // Se marca el primer error que se comete en el relleno del formulario
    const firstError = form.querySelector('.is-invalid');
    if (firstError) {
        firstError.focus();
        return;
    }

    // Enviar lo nuevo al servidor
    let res;
    try{
        res = await fetch('/api/sesion', {
            method: 'POST', 
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({email: email.value, password: passwd.value})
        });
    } catch(e){
        report_input(passwd, "No se ha podido iniciar sesión por un error en la conexión");
        return;
    }

    // Leemos y tratamos la respuesta
    const data = await res.json();
    if(!res.ok){
        report_input(passwd, data.error);
        passwd.focus();
        return;
    }

    // Si todo va bien, se redirige al rol
    location.href = data.rol === "admin" ? "./index_admin.html" : "./index.html";
});