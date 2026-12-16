import { useCallback, useEffect, useState } from 'react'
import * as api from './api'
import FormularioTarea from './components/FormularioTarea'
import TarjetaTarea from './components/TarjetaTarea'

function App() {
  const [tareas, setTareas] = useState([])
  // Momento (reloj del navegador) en que se recibieron los datos del servidor.
  // El tiempo mostrado = tiempoTotalMs del servidor + lo transcurrido desde entonces.
  const [recibidoEn, setRecibidoEn] = useState(() => Date.now())
  const [ahora, setAhora] = useState(() => Date.now())
  const [error, setError] = useState(null)
  const [cargando, setCargando] = useState(true)

  const aplicarTareas = (lista) => {
    setTareas(lista)
    setRecibidoEn(Date.now())
    setAhora(Date.now())
  }

  const recargar = useCallback(async () => {
    try {
      aplicarTareas(await api.listarTareas())
    } catch {
      setError('No se pudo conectar con el servidor. ¿Está en marcha (npm run dev en Servidor)?')
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    // Carga inicial: sincroniza React con un sistema externo (la API).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    recargar()
  }, [recargar])

  // Reloj de 1 s solo mientras haya alguna tarea en curso.
  const hayEnCurso = tareas.some((t) => t.estado === 'En curso')
  useEffect(() => {
    if (!hayEnCurso) return
    const id = setInterval(() => setAhora(Date.now()), 1000)
    return () => clearInterval(id)
  }, [hayEnCurso])

  // Ejecuta una operación; si falla muestra el mensaje y resincroniza con el servidor.
  async function ejecutar(operacion) {
    try {
      await operacion()
      setError(null)
      await recargar()
      return true
    } catch (e) {
      // Se resincroniza por si el estado local quedó desfasado respecto al servidor.
      await recargar()
      setError(e.message)
      return false
    }
  }

  const crear = (datos) => ejecutar(() => api.crearTarea(datos))
  const accion = (id, nombre) => ejecutar(() => api.accionTarea(id, nombre))
  const eliminar = (id) => ejecutar(() => api.eliminarTarea(id))

  const tiempoDe = (t) =>
    t.estado === 'En curso' ? t.tiempoTotalMs + (ahora - recibidoEn) : t.tiempoTotalMs

  return (
    <div className="container py-4">
      <h1 className="mb-4">⏱️ Temporizador de tareas</h1>

      {error && (
        <div className="alert alert-danger alert-dismissible" role="alert">
          {error}
          <button type="button" className="btn-close" aria-label="Cerrar" onClick={() => setError(null)} />
        </div>
      )}

      <FormularioTarea onCrear={crear} />

      {cargando ? (
        <div className="text-center py-5">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Cargando…</span>
          </div>
        </div>
      ) : tareas.length === 0 ? (
        <p className="text-body-secondary text-center py-4">Aún no hay tareas. Crea la primera arriba.</p>
      ) : (
        <div className="row g-3">
          {tareas.map((t) => (
            <div className="col-md-6 col-lg-4" key={t.id}>
              <TarjetaTarea tarea={t} tiempoMs={tiempoDe(t)} onAccion={accion} onEliminar={eliminar} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default App
