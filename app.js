import "dotenv/config";
import express from 'express';
import session from 'express-session';
import error from './errors.js';
import cursosRouter from './routes/cursos.api.js';
import docentesRouter from './routes/docentes.api.js';
import aulasRouter from './routes/aulas.api.js';
import usersRouter from './routes/usuarios.api.js';
import matriculasRouter from './routes/matriculas.api.js';
import checkRole from "./services/checkRole.js";

const app = express();

app.use(express.json());

app.set("view engine", "ejs");

app.use(session({secret: process.env.SESSION_SECRET, resave: false, saveUninitialized: false}));

app.use(express.static('./public'));

app.use('/api/usuarios', usersRouter);

app.use('/api/cursos', cursosRouter);

app.use('/api/docentes', docentesRouter);

app.use('/api/aulas', aulasRouter);

app.use('/api/matriculas', matriculasRouter);

app.get(['/', '/index.html'], (req, res) => {
    res.render('index', {rol: req.session.usuario?.rol}); 
});

app.get('/registro.html', (req, res) => { res.render('registro', {rol: req.session.usuario?.rol}); });

app.get('/cursos.html', checkRole.checkLoged, (req, res) => { res.render('cursos', {rol: req.session.usuario.rol}); });

app.get('/docentes.html', checkRole.checkLoged, (req, res) => { res.render('docentes', {rol: req.session.usuario.rol}); });

app.get('/aulas.html', checkRole.checkLoged, (req, res) => { res.render('aulas', {rol: req.session.usuario.rol}); });

app.get('/matriculas.html', checkRole.checkLoged, (req, res) => { res.render('matriculas', {rol: req.session.usuario.rol}); });

app.get('/accesibilidad.html', checkRole.checkLoged, (req, res) => { res.render('accesibilidad', {rol: req.session.usuario.rol}); });

app.get('/contacto.html', checkRole.checkLoged, (req, res) => { res.render('contacto', {rol: req.session.usuario.rol}); });

app.get('/perfil.html', checkRole.checkLoged, (req, res) => { res.render('perfil', {rol: req.session.usuario.rol}); });

app.get('/configuracion.html', checkRole.checkAdmin, (req, res) => { res.render('configuracion'); });

app.get('/estadisticas.html', checkRole.checkAdmin, (req, res) => { res.render('estadisticas'); });

app.get('/importar-datos.html', checkRole.checkAdmin, (req, res) => { res.render('importar-datos'); });

app.get('/usuarios.html', checkRole.checkAdmin, (req, res) => { res.render('usuarios'); });

app.use((err, req, res, next) => { 
    console.log(err);
    if(err instanceof error.ValidationError){
        res.status(400).json({error: `Datos incorrectos: ${err.message}`}); 
    }else if(err instanceof error.UnauthorizedError){
        res.status(401).json({error: `No autorizado: ${err.message}`}); 
    }else{
        res.status(500).json({error: "Error interno del servidor"}); 
    }
});

app.use((req, res) => { res.status(404).send("<h1>Página no encontrada (Error 404)</h1>"); });

app.listen(process.env.PORT, () => console.log(`Servidor desplegado en http://localhost:${process.env.PORT}`));

