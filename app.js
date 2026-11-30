import "dotenv/config";
import express from 'express';
import cursosRouter from './routes/cursos.api.js';
import usuariosRouter from './routes/usuarios.api.js';
import sesionRouter from './routes/sesion.api.js';
import docentesRouter from './routes/docentes.api.js';
import aulasRouter from './routes/aulas.api.js';
import matriculasRouter from './routes/matriculas.api.js';
import session from 'express-session';

const app = express();

app.use(express.json());

app.use(express.static('./public'));

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false
}));

app.use('/api/cursos', cursosRouter);
app.use('/api/usuarios', usuariosRouter);
app.use('/api/sesion', sesionRouter);
app.use('/api/docentes', docentesRouter);
app.use('/api/aulas', aulasRouter);
app.use('/api/matriculas', matriculasRouter);

app.use((err, req, res, next) => {
    console.log(err);
    if (err.status === 400) {
        res.status(400).json({ error: `Datos incorrectos - ${err.message}` });
    } else if (err.status) {
        res.status(err.status).json({ error: err.message });
    }
    else {
        res.status(500).json({ error: "Error interno del servidor" });
    }
});

app.use((req, res) => { res.status(404).send("<h1>Página no encontrada (Error 404)</h1>"); });

app.listen(process.env.PORT, () => console.log(`Servidor desplegado en http://localhost:${process.env.PORT}`));

