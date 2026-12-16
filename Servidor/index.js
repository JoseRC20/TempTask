require("dotenv").config();
const express = require("express");
const cors = require("cors");
const {
    crearTarea,
    iniciarTarea,
    pausarTarea,
    reanudarTarea,
    finalizarTarea,
    tiempoTranscurrido
} = require("./funcionTarea");
const repo = require("./tareasRepo");

const app = express();
app.use(cors());
app.use(express.json());

// Se añade el tiempo total calculado por la lógica de funcionTarea.js
// para que el cliente no tenga que reimplementarla.
const serializar = (t) => ({ ...t, tiempoTotalMs: tiempoTranscurrido(t) });

// Id de ruta válido: entero positivo. Evita enviar "abc" a PostgreSQL (error 500).
const idDeRuta = (req) => {
    const id = Number(req.params.id);
    return Number.isInteger(id) && id > 0 && id <= 2147483647 ? id : null;
};

app.get("/api/tareas", async (req, res) => {
    const tareas = await repo.listar();
    res.json(tareas.map(serializar));
});

app.post("/api/tareas", async (req, res) => {
    const { titulo, descripcion, minutos } = req.body ?? {};
    let tarea;
    try {
        tarea = crearTarea(titulo, descripcion, Number(minutos));
    } catch (e) {
        return res.status(400).json({ error: e.message });
    }
    res.status(201).json(serializar(await repo.crear(tarea)));
});

// Acciones de estado: las reglas viven en funcionTarea.js; aquí se traducen
// los errores de negocio a HTTP 409 (conflicto con el estado actual).
const accion = (fn) => async (req, res) => {
    const id = idDeRuta(req);
    const tarea = id && (await repo.aplicarAccion(id, fn).catch(manejarNegocio(res)));
    if (tarea === undefined) return; // ya respondido por manejarNegocio
    if (!tarea) return res.status(404).json({ error: "Tarea no encontrada" });
    res.json(serializar(tarea));
};

const manejarNegocio = (res) => (e) => {
    if (!(e instanceof repo.ErrorNegocio)) throw e; // errores reales -> middleware de errores
    res.status(409).json({ error: e.message });
};

app.post("/api/tareas/:id/iniciar", accion(iniciarTarea));
app.post("/api/tareas/:id/pausar", accion(pausarTarea));
app.post("/api/tareas/:id/reanudar", accion(reanudarTarea));
app.post("/api/tareas/:id/finalizar", accion(finalizarTarea));

app.delete("/api/tareas/:id", async (req, res) => {
    const id = idDeRuta(req);
    if (!id || !(await repo.eliminar(id))) {
        return res.status(404).json({ error: "Tarea no encontrada" });
    }
    res.status(204).end();
});

// Express 5 envía aquí las promesas rechazadas. No se expone el detalle al cliente.
app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: "Error interno del servidor" });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`API escuchando en http://localhost:${PORT}`));
