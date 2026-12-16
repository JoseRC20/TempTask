-- Ejecutar UNA vez como superusuario:
--   psql -U postgres -f init.sql
-- Si la base ya existe, CREATE DATABASE dará un error inofensivo: el resto se aplica igualmente.
CREATE DATABASE temporizador_tareas;

\c temporizador_tareas

-- Una fila por tarea; refleja exactamente el objeto que maneja Servidor/funcionTarea.js.
CREATE TABLE IF NOT EXISTS tareas (
    id              SERIAL PRIMARY KEY,
    titulo          VARCHAR(100) NOT NULL CHECK (length(btrim(titulo)) > 0),
    descripcion     TEXT,
    limite_ms       BIGINT NOT NULL CHECK (limite_ms > 0),
    transcurrido_ms BIGINT NOT NULL DEFAULT 0 CHECK (transcurrido_ms >= 0),
    inicio          BIGINT,  -- epoch en ms (Date.now()); NULL si no está en curso
    estado          VARCHAR(20) NOT NULL DEFAULT 'Pendiente'
                    CHECK (estado IN ('Pendiente', 'En curso', 'Pausada', 'Finalizada')),
    creada_en       TIMESTAMPTZ NOT NULL DEFAULT now(),
    -- Una tarea en curso debe tener inicio; el resto no.
    CHECK ((estado = 'En curso') = (inicio IS NOT NULL))
);

-- Segunda barrera para la regla "solo una tarea en curso": protege frente a
-- peticiones simultáneas que pasarían la comprobación en memoria a la vez.
CREATE UNIQUE INDEX IF NOT EXISTS una_tarea_en_curso
    ON tareas (estado) WHERE estado = 'En curso';
