CENTRO DE FORMACIÓN
Práctica de Aplicaciones Web - Grupo 30
Daniel Maksymiv y Guillermo Patiño

Web para gestionar los cursos y las matrículas de un centro de formación.
Hay dos tipos de usuario: alumno y administrador.


QUÉ NECESITAS
- XAMPP (para la base de datos).
- Node.js. Para comprobar que está instalado, escribe "node -v" en una
  terminal: si sale un número de versión, está bien.
- Internet la primera vez, para descargar las dependencias.


CÓMO ARRANCARLO

1. Base de datos
   - Abre XAMPP y pulsa "Start" en Apache y en MySQL.
   - Entra en http://localhost/phpmyadmin y ve a la pestaña "Importar".
   - Importa aw_practica.sql y después los scripts de datos iniciales
     del Campus.
   - A la izquierda debe aparecer la base de datos aw_practica con
     5 tablas.

2. Configuración
   En la carpeta del proyecto (donde está app.js) crea un archivo llamado
   .env con este contenido:

      PORT=3000
      DB_HOST=localhost
      DB_USER=root
      DB_PASSWORD=
      DB_NAME=aw_practica
      SESSION_SECRET=cualquier_texto

   - DB_PASSWORD se deja vacío si root no tiene contraseña (lo normal
     en XAMPP).

3. Instalar y arrancar
   Abre una terminal en la carpeta del proyecto y escribe:

      npm install      (solo la primera vez)
      npm start

   Debe salir "Servidor desplegado en http://localhost:3000".
   No cierres la terminal. Para parar el servidor: Ctrl + C.

4. Abre http://localhost:3000 en el navegador.


USUARIOS PARA PROBAR
- Alumno: pulsa "Registrarse" en la web. Todas las cuentas que se crean
  así son de alumno.
- Administrador: regístrate en la web y después, en phpMyAdmin
  (base de datos aw_practica, pestaña "SQL"), ejecuta:

      UPDATE usuarios SET rol = 'admin' WHERE email = 'tu@correo.es';

  Si tenías la sesión abierta, ciérrala y vuelve a entrar.


QUÉ SE PUEDE HACER
- Alumno: ver cursos, docentes y aulas; matricularse, cancelar y volver
  a matricularse; cambiar la accesibilidad (modo oscuro, contraste y
  tamaño de letra).
- Administrador: añadir, modificar y eliminar cursos; ver docentes y
  aulas; ver y cancelar matrículas; ver los usuarios registrados.

El uso de cada pantalla está explicado en Manual.pdf.


SI ALGO FALLA
- "npm" no se reconoce: falta instalar Node.js.
- "Cannot find module": falta hacer "npm install" o la terminal no está
  en la carpeta del proyecto.
- "Error interno del servidor" o las tablas no cargan: MySQL está
  apagado en XAMPP o el .env está mal.
- "EADDRINUSE": el puerto 3000 está ocupado. Pon PORT=3001 en el .env y
  entra en http://localhost:3001
- Sale un texto como {"error":"No autorizado..."}: no has iniciado
  sesión o tu usuario no tiene permiso para esa página.
