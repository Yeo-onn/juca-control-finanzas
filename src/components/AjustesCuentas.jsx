import { useState } from 'react'
import Icon from './Icon'
import { saldoCuenta } from '../utils/finanzas'
import { money, moneyShort } from '../utils/format'

export default function AjustesCuentas({ state, actions }) {
  const { cuentas, movimientos, bolsas } = state
  const [nombre, setNombre] = useState('')
  const [tipo, setTipo] = useState('debito')
  const [saldo, setSaldo] = useState('')
  const [aviso, setAviso] = useState('')

  const agregar = (e) => {
    e.preventDefault()
    if (!nombre.trim()) return setAviso('Escribe el nombre de la cuenta.')
    actions.guardarCuenta({ nombre: nombre.trim(), tipo, saldoInicial: Number(saldo) || 0 })
    setNombre(''); setSaldo(''); setAviso('Cuenta agregada.')
  }

  const quitar = (c) => {
    const usada = movimientos.some((m) => m.medio === `cuenta:${c.id}` || m.origen === `cuenta:${c.id}` || m.destino === `cuenta:${c.id}`)
    if (usada) return setAviso(`«${c.nombre}» tiene movimientos y no se puede eliminar.`)
    actions.eliminarCuenta(c.id)
  }

  return (
    <>
      <section className="card">
        <h2 style={{ marginBottom: 6 }}>Efectivo y débito</h2>
        {cuentas.map((c) => (
          <div className="fila-edit" key={c.id}>
            <span className="swatch" style={{ background: c.tipo === 'efectivo' ? '#16a34a' : '#0e8f8a' }} />
            <span><strong>{c.nombre}</strong><small>{c.tipo === 'efectivo' ? 'Efectivo' : 'Débito'} · saldo inicial {moneyShort(c.saldoInicial)}</small></span>
            <b>{money(saldoCuenta(c, movimientos))}</b>
            <button className="icon-btn" onClick={() => quitar(c)} aria-label={`Eliminar ${c.nombre}`}><Icon name="trash" size={18} /></button>
          </div>
        ))}
      </section>

      <form className="card form" onSubmit={agregar}>
        <h2>Agregar cuenta</h2>
        <div className="segmentos">
          <button type="button" className={tipo === 'debito' ? 'on' : ''} onClick={() => setTipo('debito')}>Débito</button>
          <button type="button" className={tipo === 'efectivo' ? 'on' : ''} onClick={() => setTipo('efectivo')}>Efectivo</button>
        </div>
        <label className="campo"><span>Nombre</span><input value={nombre} maxLength={30} onChange={(e) => setNombre(e.target.value)} placeholder="Ej. Débito personal" /></label>
        <label className="campo"><span>Saldo actual</span><input type="number" inputMode="decimal" value={saldo} onChange={(e) => setSaldo(e.target.value)} placeholder="0.00" /></label>
        <button className="btn grande ingreso" type="submit">Agregar cuenta</button>
        {aviso && <p className="aviso" role="status">{aviso}</p>}
      </form>

      <section className="card form">
        <h2>Saldo inicial de las bolsas</h2>
        <p className="ayuda">Lo que ya tenías separado antes de empezar a usar JuCa.</p>
        {bolsas.map((b) => (
          <label className="campo" key={b.id}>
            <span>{b.nombre}</span>
            <input type="number" inputMode="decimal" defaultValue={b.saldoInicial} onBlur={(e) => actions.setSaldoBolsa(b.id, Number(e.target.value) || 0)} />
          </label>
        ))}
      </section>
    </>
  )
}
