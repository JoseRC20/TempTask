const pool = require("./db");

// pg devuelve BIGINT como string (puede exceder Number.MAX_SAFE_INTEGER en general);
// aquí son milisegundos, que caben de sobra, así que se convierten a número.
function deFila(f) {
    return {
        id: f.id,
        titulo: f.titulo,
        descripcion: f.descripcion,
        limiteMs: Number(f.limite_ms),
        transcurridoMs: Number(f.transcurrido_ms),
        inicio: f.inicio === null ? null : Number(f.inicio),
        estado: f.estado
    };
}

async function listar() {
    const { rows } = await pool.query("SELECT * FROM tareas ORDER BY id");
    return rows.map(deFila);
}

async function crear(t) {
    const { rows } = await pool.query(
        `INSERT INTO tareas (titulo, descripcion, limite_ms, transcurrido_ms, inicio, estado)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
        [t.titulo, t.descripcion ?? null, t.limiteMs, t.transcurridoMs, t.inicio, t.estado]
    );
    return deFila(rows[0]);
}

async function eliminar(id) {
    const { rowCount } = await pool.query("DELETE FROM tareas WHERE id = $1", [id]);
    return rowCount > 0;
}

// Ejecuta una transición de estado de forma atómica:
//   1. bloquea la fila (FOR UPDATE) para que dos peticiones sobre la misma tarea se serialicen,
//   2. carga las tareas en curso, que es lo que necesitan iniciar/reanudar para su validación,
//   3. aplica la función de negocio sobre el objeto y persiste el resultado.
// Devuelve la tarea actualizada, o null si no existe.
async function aplicarAccion(id, fn) {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");

        const { rows } = await client.query("SELECT * FROM tareas WHERE id = $1 FOR UPDATE", [id]);
        if (rows.length === 0) {
            await client.query("ROLLBACK");
            return null;
        }
        const tarea = deFila(rows[0]);

        const enCurso = await client.query("SELECT * FROM tareas WHERE estado = 'En curso'");
        const lista = enCurso.rows.map(deFila);

        try {
            fn(tarea, lista);
        } catch (e) {
            // Error de regla de negocio (de funcionTarea.js), no de base de datos.
            await client.query("ROLLBACK");
            throw new ErrorNegocio(e.message);
        }

        await client.query(
            `UPDATE tareas
                SET transcurrido_ms = $2, inicio = $3, estado = $4
              WHERE id = $1`,
            [id, tarea.transcurridoMs, tarea.inicio, tarea.estado]
        );
        await client.query("COMMIT");
        return tarea;
    } catch (e) {
        if (!(e instanceof ErrorNegocio)) await client.query("ROLLBACK").catch(() => {});
        // 23505 = unique_violation: el índice una_tarea_en_curso frenó una carrera.
        if (e.code === "23505") {
            throw new ErrorNegocio("Ya hay una tarea en curso. Páusala o finalízala primero");
        }
        throw e;
    } finally {
        client.release();
    }
}

class ErrorNegocio extends Error {}

module.exports = { listar, crear, eliminar, aplicarAccion, ErrorNegocio };
