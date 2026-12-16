async function peticion(url, opciones = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...opciones,
  })
  if (res.status === 204) return null
  const datos = await res.json()
  if (!res.ok) throw new Error(datos.error || 'Error en la petición')
  return datos
}

export const listarTareas = () => peticion('/api/tareas')

export const crearTarea = (tarea) =>
  peticion('/api/tareas', { method: 'POST', body: JSON.stringify(tarea) })

export const accionTarea = (id, accion) =>
  peticion(`/api/tareas/${id}/${accion}`, { method: 'POST' })

export const eliminarTarea = (id) =>
  peticion(`/api/tareas/${id}`, { method: 'DELETE' })
