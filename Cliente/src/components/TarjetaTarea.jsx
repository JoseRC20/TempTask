import { formatearTiempo } from '../formato'

const COLOR_ESTADO = {
  Pendiente: 'secondary',
  'En curso': 'primary',
  Pausada: 'warning',
  Finalizada: 'success',
}

export default function TarjetaTarea({ tarea, tiempoMs, onAccion, onEliminar }) {
  const excedida = tiempoMs > tarea.limiteMs
  const progreso = Math.min(100, (tiempoMs / tarea.limiteMs) * 100)
  const color = COLOR_ESTADO[tarea.estado]

  return (
    <div className={`card shadow-sm h-100 ${excedida ? 'border-danger' : ''}`}>
      <div className="card-body d-flex flex-column">
        <div className="d-flex justify-content-between align-items-start mb-2">
          <h3 className="h5 mb-0">{tarea.titulo}</h3>
          <span className={`badge text-bg-${color}`}>{tarea.estado}</span>
        </div>

        {tarea.descripcion && <p className="text-body-secondary small">{tarea.descripcion}</p>}

        <div className={`display-6 font-monospace my-2 ${excedida ? 'text-danger' : ''}`}>
          {formatearTiempo(tiempoMs)}
        </div>
        <div className="small text-body-secondary mb-2">
          Límite: {formatearTiempo(tarea.limiteMs)}
          {excedida && <strong className="text-danger"> · ¡Tiempo excedido!</strong>}
        </div>

        <div
          className="progress mb-3"
          role="progressbar"
          aria-label={`Progreso de ${tarea.titulo}`}
          aria-valuenow={Math.round(progreso)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className={`progress-bar ${excedida ? 'bg-danger' : ''}`}
            style={{ width: `${progreso}%` }}
          />
        </div>

        <div className="mt-auto d-flex gap-2">
          {tarea.estado === 'Pendiente' && (
            <button className="btn btn-primary btn-sm" onClick={() => onAccion(tarea.id, 'iniciar')}>
              Iniciar
            </button>
          )}
          {tarea.estado === 'En curso' && (
            <>
              <button className="btn btn-warning btn-sm" onClick={() => onAccion(tarea.id, 'pausar')}>
                Pausar
              </button>
              <button className="btn btn-success btn-sm" onClick={() => onAccion(tarea.id, 'finalizar')}>
                Finalizar
              </button>
            </>
          )}
          {tarea.estado === 'Pausada' && (
            <button className="btn btn-primary btn-sm" onClick={() => onAccion(tarea.id, 'reanudar')}>
              Reanudar
            </button>
          )}
          <button
            className="btn btn-outline-danger btn-sm ms-auto"
            onClick={() => onEliminar(tarea.id)}
          >
            Eliminar
          </button>
        </div>
      </div>
    </div>
  )
}
