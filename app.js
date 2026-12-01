import "dotenv/config";
import express from 'express';
import session from 'express-session';
import error from './errors.js';
import cursosRouter from './routes/cursos.api.js';
import docentesRouter from './routes/docentes.api.js';
import aulasRouter from './routes/aulas.api.js';
import authRouter from './routes/authorization.api.js'

const app = express();

app.use(express.json());

app.set("view engine", "ejs");

app.use(session({secret: process.env.SESSION_SECRET, resave: false, saveUninitialized: false}));

app.use(express.static('./public'));

// Gate para usuarios no logeados
app.use((req, res, next) => {
    const rutasPermitidas = ['/', '/index.html', '/registro.html', '/api/login'];
    if(!req.session.usuario && !rutasPermitidas.includes(req.path)){
        res.sendStatus(403);
    }else{
        next();
    }   
});

app.use('/api/', authRouter);

app.use('/api/cursos', cursosRouter);

app.use('/api/docentes', docentesRouter);

app.use('/api/aulas', aulasRouter);

app.get(['/', '/index', '/index.html'], (req, res) => {
    res.render('index', {rol: req.session.usuario?.rol}); 
});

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

