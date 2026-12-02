const form = document.getElementById("login_form");

const email = form["login_email"];
const passwd = form["login_passwd"];

const inputs = [email, passwd];
inputs.forEach((elem) => elem.addEventListener('input', () => {
    elem.classList.remove('is-invalid');
    elem.parentElement.querySelector('.invalid-feedback').textContent = "";
    
}));

function report_input(input, error) {
    input.classList.add('is-invalid');
    input.parentElement.querySelector('.invalid-feedback').textContent = error;
}

form.addEventListener("submit", async function (e) {
    e.preventDefault();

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

    const firstError = form.querySelector('.is-invalid');
    if (firstError) {
        firstError.focus();
        return;
    }

    const errorLabel = document.getElementById("loginError");

    let res;
    try{
        res = await fetch('/api/usuarios/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email: email.value, password: passwd.value })
        });
    }catch(e){
        errorLabel.textContent = "Ha ocurrido un error de conexión";
    }
console.log("a");
    if(!res.ok){
        console.log("b");
        const err = await res.json();
        errorLabel.textContent = err.error;
    }else{
        console.log("c");
        window.location.href = "/";
    }
    console.log("d");
});