import { useState } from 'react'

export default function FormularioTarea({ onCrear }) {
  const [titulo, setTitulo] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [minutos, setMinutos] = useState(25)
  const [enviando, setEnviando] = useState(false)

  async function manejarEnvio(e) {
    e.preventDefault()
    setEnviando(true)
    // onCrear devuelve true si la tarea se creó; solo entonces se limpia el formulario.
    const ok = await onCrear({ titulo, descripcion, minutos: Number(minutos) })
    setEnviando(false)
    if (ok) {
      setTitulo('')
      setDescripcion('')
    }
  }

  return (
    <form onSubmit={manejarEnvio} className="card card-body mb-4 shadow-sm">
      <h2 className="h5 mb-3">Nueva tarea</h2>
      <div className="row g-3">
        <div className="col-md-6">
          <label htmlFor="titulo" className="form-label">Título</label>
          <input
            id="titulo"
            className="form-control"
            value={titulo}
            maxLength={100}
            onChange={(e) => setTitulo(e.target.value)}
            required
          />
        </div>
        <div className="col-md-6">
          <label htmlFor="minutos" className="form-label">Límite (minutos)</label>
          <input
            id="minutos"
            type="number"
            min="1"
            className="form-control"
            value={minutos}
            onChange={(e) => setMinutos(e.target.value)}
            required
          />
        </div>
        <div className="col-12">
          <label htmlFor="descripcion" className="form-label">Descripción</label>
          <textarea
            id="descripcion"
            className="form-control"
            rows={2}
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
          />
        </div>
        <div className="col-12">
          <button className="btn btn-primary" disabled={enviando}>
            {enviando ? 'Creando…' : 'Crear tarea'}
          </button>
        </div>
      </div>
    </form>
  )
}
