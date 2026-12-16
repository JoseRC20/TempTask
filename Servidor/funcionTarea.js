function crearTarea(titulo, descripcion, minutos) {
    if (typeof titulo !== "string" || !titulo.trim() || titulo.length > 100) {
        throw new Error("Titulo invalido");
    }

    if (typeof minutos !== "number" || !Number.isFinite(minutos) || minutos <= 0) {
        throw new Error("El tiempo debe ser mayor a 0");
    }

    return {
        id: Date.now(),
        titulo: titulo.trim(),
        descripcion,
        limiteMs: minutos * 60 * 1000,
        transcurridoMs: 0,
        inicio: null,
        estado: "Pendiente"
    };
}

// `tareas` es la lista completa: se necesita para garantizar que solo haya una tarea en curso.
function iniciarTarea(tarea, tareas) {
    if (tarea.estado !== "Pendiente") throw new Error("No se puede iniciar esta tarea");

    const hayOtraEnCurso = tareas.some(t => t.estado === "En curso");
    if (hayOtraEnCurso) {
        throw new Error("Ya hay una tarea en curso. Páusala o finalízala primero");
    }

    tarea.estado = "En curso";
    tarea.inicio = Date.now();
}

function pausarTarea(tarea) {
    if (tarea.estado !== "En curso") throw new Error("Solo se puede pausar una tarea en curso");

    tarea.transcurridoMs += Date.now() - tarea.inicio;
    tarea.inicio = null;
    tarea.estado = "Pausada";
}

// `tareas` es necesaria por la misma regla que en iniciarTarea: no puede haber dos en curso.
function reanudarTarea(tarea, tareas) {
    if (tarea.estado !== "Pausada") throw new Error("Solo se puede reanudar una tarea pausada");

    const hayOtraEnCurso = tareas.some(t => t.estado === "En curso");
    if (hayOtraEnCurso) {
        throw new Error("Ya hay una tarea en curso. Páusala o finalízala primero");
    }

    tarea.inicio = Date.now();
    tarea.estado = "En curso";
}

function finalizarTarea(tarea) {
    if (tarea.estado !== "En curso") throw new Error("Solo se puede finalizar una tarea en curso");

    // Se acumula el último tramo; si no, ese tiempo se perdería.
    tarea.transcurridoMs += Date.now() - tarea.inicio;
    tarea.inicio = null;
    tarea.estado = "Finalizada";
}

function tiempoTranscurrido(tarea) {
    let total = tarea.transcurridoMs;

    if (tarea.estado === "En curso") {
        total += Date.now() - tarea.inicio;
    }

    return total;
}

module.exports = {
    crearTarea,
    iniciarTarea,
    pausarTarea,
    reanudarTarea,
    finalizarTarea,
    tiempoTranscurrido
};
