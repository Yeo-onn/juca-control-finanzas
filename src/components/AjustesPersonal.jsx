import { useState } from 'react'
import Icon from './Icon'

export default function AjustesPersonal({ state, actions }) {
  const [editId, setEditId] = useState(null)
  const [nombre, setNombre] = useState('')
  const [puesto, setPuesto] = useState('Trabajadora')
  const [error, setError] = useState('')

  const empezar = (p) => { setEditId(p ? p.id : 'nueva'); setNombre(p ? p.nombre : ''); setPuesto(p ? p.puesto : 'Trabajadora'); setError('') }
  const guardar = (e) => {
    e.preventDefault()
    if (!nombre.trim()) return setError('Escribe el nombre.')
    actions.guardarPersona({ ...(editId !== 'nueva' ? { id: editId } : {}), nombre: nombre.trim(), puesto: puesto.trim() || 'Trabajadora' })
    setEditId(null)
  }
  const quitar = (p) => {
    const pagos = state.movimientos.filter((m) => m.personalId === p.id).length
    if (window.confirm(pagos ? `${p.nombre} tiene ${pagos} pagos registrados. Se conservarán sin nombre. ¿Quitarla?` : `¿Quitar a ${p.nombre}?`)) actions.eliminarPersona(p.id)
  }

  return (
    <section className="card">
      <h2 style={{ marginBottom: 6 }}>Personal del negocio</h2>
      {state.personal.map((p) => (
        <div className="fila-edit" key={p.id}>
          <span className="swatch" style={{ background: '#e84393' }} />
          <span><strong>{p.nombre}</strong><small>{p.puesto}</small></span>
          <button className="icon-btn" onClick={() => empezar(p)} aria-label={`Editar ${p.nombre}`}><Icon name="edit" size={18} /></button>
          <button className="icon-btn" onClick={() => quitar(p)} aria-label={`Quitar ${p.nombre}`}><Icon name="trash" size={18} /></button>
        </div>
      ))}
      {editId ? (
        <form className="inline-box" onSubmit={guardar} style={{ marginTop: 10 }}>
          <label className="campo"><span>Nombre</span><input value={nombre} maxLength={30} onChange={(e) => setNombre(e.target.value)} /></label>
          <label className="campo"><span>Puesto</span><input value={puesto} maxLength={30} onChange={(e) => setPuesto(e.target.value)} /></label>
          {error && <em className="error">{error}</em>}
          <div className="acciones2">
            <button type="button" className="btn chico" onClick={() => setEditId(null)}>Cancelar</button>
            <button type="submit" className="btn chico ingreso">Guardar</button>
          </div>
        </form>
      ) : (
        <button className="btn" style={{ marginTop: 12, width: '100%' }} onClick={() => empezar(null)}><Icon name="plus" size={18} /> Agregar persona</button>
      )}
    </section>
  )
}
