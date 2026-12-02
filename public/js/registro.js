const form = document.getElementById('register_form');

const name = form['reg_name'];
const email = form['reg_email'];
const passwd = form['reg_passwd'];
const passwd_conf = form['reg_conf_passwd'];

function showModal(title, info) {
    document.getElementById("statusTitle").textContent = title;
    document.getElementById("statusInfo").textContent = info;
    bootstrap.Modal.getOrCreateInstance(document.getElementById("registerModal")).show();
}

function clear_validity(elem) {
    elem.classList.remove('is-invalid');
    elem.parentElement.querySelector('.invalid-feedback').textContent = "";
}

function report_input(input, error) {
    input.classList.add('is-invalid');
    input.parentElement.querySelector('.invalid-feedback').textContent = error;
}

const inputs = [name, email, passwd, passwd_conf];
inputs.forEach((elem) => elem.addEventListener('input', () => clear_validity(elem)));
passwd.addEventListener('input', () => clear_validity(passwd_conf));

form.addEventListener("submit", async function (e) {
    e.preventDefault();

    if (name.validity.valueMissing || name.value.trim() === "") {
        report_input(name, "El nombre no puede ser un campo vacío");
    } else if (name.validity.tooLong) {
        report_input(name, "El nombre no puede tener más de 32 caracteres");
    }

    if (email.validity.valueMissing) {
        report_input(email, "El correo electrónico no puede ser un campo vacío");
    } else if (email.validity.typeMismatch || email.validity.patternMismatch) {
        report_input(email, "Formato de correo electrónico incorrecto");
    }

    if (passwd.validity.valueMissing) {
        report_input(passwd, "La contraseña no puede ser un campo vacío");
    } else if (passwd.validity.tooShort || passwd.validity.tooLong) {
        report_input(passwd, "La contraseña debe tener entre 8 y 64 caracteres");
    } else if (passwd.validity.patternMismatch) {
        report_input(passwd, "La contraseña debe contener letras, números y al menos un caracter especial");
    }

    if (passwd.value !== passwd_conf.value) {
        report_input(passwd_conf, "Las contraseñas deben coincidir");
    }

    const firstError = form.querySelector('.is-invalid');
    if (firstError) {
        firstError.focus();
        return;
    }

    let res;
    try{
        res = await fetch('/api/usuarios/sign-up', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ nombre: name.value.trim(), email: email.value, password: passwd.value })
        })
    }catch(e){
        showModal("ERROR", "Ha surgido un error de conexión");
        return;
    }

    if(!res.ok){
        const error_data = await res.json();
        showModal("No se ha podido registrar", error_data.error);
        return;
    }else{
        showModal("¡Bienvenido!", "Cuenta creada con éxito. Ahora podrá iniciar sesión con su cuenta.");
        form.reset();
    }

});