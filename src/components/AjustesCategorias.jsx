import { useState } from 'react'
import Icon from './Icon'
import CatDot from './CatDot'
import { COLORES, iconoDe } from '../data/categorias'
import SelectorIcono from './SelectorIcono'

export default function AjustesCategorias({ state, actions }) {
  const [tipo, setTipo] = useState('egreso')
  const [editId, setEditId] = useState(null)
  const [nombre, setNombre] = useState('')
  const [color, setColor] = useState(COLORES[0])
  const [icono, setIcono] = useState('tag')
  const [subTxt, setSubTxt] = useState({})
  const [aviso, setAviso] = useState('')
  const lista = state.categorias[tipo]

  const empezar = (c) => { setEditId(c ? c.id : 'nueva'); setNombre(c ? c.nombre : ''); setColor(c ? c.color : COLORES[0]); setIcono(c ? iconoDe(c) : 'tag'); setAviso('') }
  const guardar = (e) => {
    e.preventDefault()
    if (!nombre.trim()) return setAviso('Escribe un nombre.')
    actions.guardarCategoria(tipo, { ...(editId !== 'nueva' ? { id: editId } : {}), nombre: nombre.trim(), color, icono })
    setEditId(null)
  }
  const usos = (id) => state.movimientos.filter((m) => m.tipo === tipo && m.categoriaId === id).length
  const borrar = (c) => {
    const n = usos(c.id)
    const msg = n > 0 ? `«${c.nombre}» tiene ${n} movimientos. Se pasarán a «Otros». ¿Eliminar?` : `¿Eliminar «${c.nombre}»?`
    if (window.confirm(msg)) actions.eliminarCategoria(tipo, c.id)
  }

  return (
    <section className="card">
      <h2 style={{ marginBottom: 10 }}>Categorías</h2>
      <div className="segmentos" style={{ marginBottom: 8 }}>
        <button className={tipo === 'egreso' ? 'on' : ''} onClick={() => { setTipo('egreso'); setEditId(null) }}>Gastos</button>
        <button className={tipo === 'ingreso' ? 'on' : ''} onClick={() => { setTipo('ingreso'); setEditId(null) }}>Ingresos</button>
      </div>
      {lista.map((c) => (
        <div key={c.id} style={{ borderBottom: '1px solid var(--borde)', padding: '10px 0' }}>
          <div className="fila-edit" style={{ border: 0, padding: 0 }}>
            <CatDot cat={c} size={36} />
            <span><strong>{c.nombre}</strong><small>{usos(c.id)} movimientos</small></span>
            <button className="icon-btn" onClick={() => empezar(c)} aria-label={`Editar ${c.nombre}`}><Icon name="edit" size={18} /></button>
            <button className="icon-btn" onClick={() => borrar(c)} aria-label={`Eliminar ${c.nombre}`}><Icon name="trash" size={18} /></button>
          </div>
          <div className="chips-sub">
            {c.subs.map((s) => (
              <span className="chip-sub" key={s}>{s}<button onClick={() => actions.quitarSub(tipo, c.id, s)} aria-label={`Quitar ${s}`}>×</button></span>
            ))}
            <form onSubmit={(e) => { e.preventDefault(); const v = (subTxt[c.id] || '').trim(); if (v) { actions.agregarSub(tipo, c.id, v); setSubTxt({ ...subTxt, [c.id]: '' }) } }} style={{ display: 'flex', gap: 6 }}>
              <input className="chip-input" style={{ border: '1.5px solid var(--borde)', borderRadius: 999, padding: '4px 10px', fontSize: 12.5, width: 130 }} placeholder="+ subcategoría" value={subTxt[c.id] || ''} onChange={(e) => setSubTxt({ ...subTxt, [c.id]: e.target.value })} />
            </form>
          </div>
          {editId === c.id && <FormCat {...{ nombre, setNombre, color, setColor, icono, setIcono, guardar, cancelar: () => setEditId(null), aviso }} />}
        </div>
      ))}
      {editId === 'nueva'
        ? <FormCat {...{ nombre, setNombre, color, setColor, icono, setIcono, guardar, cancelar: () => setEditId(null), aviso }} />
        : <button className="btn" style={{ marginTop: 12, width: '100%' }} onClick={() => empezar(null)}><Icon name="plus" size={18} /> Nueva categoría</button>}
    </section>
  )
}

function FormCat({ nombre, setNombre, color, setColor, icono, setIcono, guardar, cancelar, aviso }) {
  return (
    <form className="inline-box" onSubmit={guardar} style={{ marginTop: 10 }}>
      <label className="campo"><span>Nombre</span><input value={nombre} maxLength={30} onChange={(e) => setNombre(e.target.value)} /></label>
      <div className="colores">
        {COLORES.map((c) => <button type="button" key={c} className={`color-op ${color === c ? 'on' : ''}`} style={{ background: c }} onClick={() => setColor(c)} aria-label={`Color ${c}`} />)}
      </div>
      <SelectorIcono valor={icono} color={color} onChange={setIcono} />
      {aviso && <em className="error">{aviso}</em>}
      <div className="acciones2">
        <button type="button" className="btn chico" onClick={cancelar}>Cancelar</button>
        <button type="submit" className="btn chico ingreso">Guardar</button>
      </div>
    </form>
  )
}
