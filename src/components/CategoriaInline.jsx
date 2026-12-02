import { useState } from 'react'
import { COLORES } from '../data/categorias'
import SelectorIcono from './SelectorIcono'

// Mini formulario para crear una categoría nueva sin salir del formulario del movimiento
export function NuevaCategoria({ tipo, onCrear, onCerrar }) {
  const [nombre, setNombre] = useState('')
  const [color, setColor] = useState(COLORES[0])
  const [icono, setIcono] = useState('tag')
  const [error, setError] = useState('')

  const crear = () => {
    if (!nombre.trim()) return setError('Escribe el nombre de la categoría.')
    onCrear(tipo, { nombre: nombre.trim(), color, icono })
    onCerrar()
  }

  return (
    <div className="inline-box">
      <label className="campo">
        <span>Nombre de la categoría</span>
        <input value={nombre} maxLength={30} onChange={(e) => setNombre(e.target.value)} placeholder="Ej. Bolsas y empaques" />
      </label>
      <div className="colores" role="group" aria-label="Color">
        {COLORES.map((c) => (
          <button key={c} type="button" className={`color-op ${color === c ? 'on' : ''}`} style={{ background: c }} onClick={() => setColor(c)} aria-label={`Color ${c}`} />
        ))}
      </div>
      <SelectorIcono valor={icono} color={color} onChange={setIcono} />
      {error && <em className="error">{error}</em>}
      <div className="acciones2">
        <button type="button" className="btn chico" onClick={onCerrar}>Cancelar</button>
        <button type="button" className="btn chico ingreso" onClick={crear}>Crear categoría</button>
      </div>
    </div>
  )
}

export function NuevaSub({ onCrear, onCerrar }) {
  const [nombre, setNombre] = useState('')
  return (
    <div className="inline-box">
      <label className="campo">
        <span>Nombre de la subcategoría</span>
        <input value={nombre} maxLength={30} onChange={(e) => setNombre(e.target.value)} placeholder="Ej. Tienda del centro" />
      </label>
      <div className="acciones2">
        <button type="button" className="btn chico" onClick={onCerrar}>Cancelar</button>
        <button type="button" className="btn chico ingreso" onClick={() => { if (nombre.trim()) { onCrear(nombre.trim()); onCerrar() } }}>Agregar</button>
      </div>
    </div>
  )
}
