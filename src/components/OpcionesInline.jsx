import { useState } from 'react'

export const BOLSAS_BASE = ['resurtido', 'ganancias', 'fondo']

// Mini formularios para agregar opciones sin salir del formulario de un movimiento
export function NuevaBolsa({ onCrear, onCerrar }) {
  const [nombre, setNombre] = useState('')
  const [saldo, setSaldo] = useState('')
  const [error, setError] = useState('')
  const crear = () => {
    if (!nombre.trim()) return setError('Escribe el nombre de la bolsa.')
    onCrear({ nombre: nombre.trim(), saldoInicial: Number(saldo) || 0 })
    onCerrar()
  }
  return (
    <div className="inline-box">
      <label className="campo"><span>Nombre de la bolsa</span>
        <input value={nombre} maxLength={30} onChange={(e) => setNombre(e.target.value)} placeholder="Ej. Ahorro para equipo" />
      </label>
      <label className="campo"><span>Cuánto tiene ahorita (opcional)</span>
        <input type="number" inputMode="decimal" value={saldo} onChange={(e) => setSaldo(e.target.value)} placeholder="0.00" />
      </label>
      {error && <em className="error">{error}</em>}
      <div className="acciones2">
        <button type="button" className="btn chico" onClick={onCerrar}>Cancelar</button>
        <button type="button" className="btn chico ingreso" onClick={crear}>Crear bolsa</button>
      </div>
    </div>
  )
}

export function NuevaPersona({ onCrear, onCerrar }) {
  const [nombre, setNombre] = useState('')
  const [error, setError] = useState('')
  const crear = () => {
    if (!nombre.trim()) return setError('Escribe el nombre.')
    onCrear({ nombre: nombre.trim() })
    onCerrar()
  }
  return (
    <div className="inline-box">
      <label className="campo"><span>Nombre de la persona</span>
        <input value={nombre} maxLength={30} onChange={(e) => setNombre(e.target.value)} placeholder="Ej. Karla" />
      </label>
      {error && <em className="error">{error}</em>}
      <div className="acciones2">
        <button type="button" className="btn chico" onClick={onCerrar}>Cancelar</button>
        <button type="button" className="btn chico ingreso" onClick={crear}>Agregar</button>
      </div>
    </div>
  )
}

// Agrega una cuenta (efectivo o débito) o una tarjeta de crédito
export function NuevoMedio({ soloCuentas, onCrearCuenta, onCrearTarjeta, onCerrar }) {
  const [tipo, setTipo] = useState('debito')
  const [nombre, setNombre] = useState('')
  const [saldo, setSaldo] = useState('')
  const [limite, setLimite] = useState('')
  const [corte, setCorte] = useState('')
  const [pago, setPago] = useState('')
  const [error, setError] = useState('')
  const dia = (v) => Number(v) >= 1 && Number(v) <= 31

  const crear = () => {
    if (!nombre.trim()) return setError('Escribe el nombre.')
    if (tipo === 'credito') {
      if (!(Number(limite) > 0)) return setError('Escribe el límite de crédito.')
      if (!dia(corte) || !dia(pago)) return setError('El día de corte y de pago deben ser del 1 al 31.')
      onCrearTarjeta({ nombre: nombre.trim(), limite: Number(limite), diaCorte: Number(corte), diaPago: Number(pago), saldoInicial: Number(saldo) || 0 })
    } else {
      onCrearCuenta({ nombre: nombre.trim(), tipo, saldoInicial: Number(saldo) || 0 })
    }
    onCerrar()
  }

  return (
    <div className="inline-box">
      <div className="segmentos">
        <button type="button" className={tipo === 'debito' ? 'on' : ''} onClick={() => setTipo('debito')}>Débito</button>
        <button type="button" className={tipo === 'efectivo' ? 'on' : ''} onClick={() => setTipo('efectivo')}>Efectivo</button>
        {!soloCuentas && <button type="button" className={tipo === 'credito' ? 'on' : ''} onClick={() => setTipo('credito')}>Crédito</button>}
      </div>
      <label className="campo"><span>Nombre</span>
        <input value={nombre} maxLength={30} onChange={(e) => setNombre(e.target.value)} placeholder={tipo === 'credito' ? 'Ej. Crédito D' : 'Ej. Débito personal'} />
      </label>
      {tipo === 'credito' ? (
        <>
          <label className="campo"><span>Límite de crédito</span>
            <input type="number" inputMode="decimal" value={limite} onChange={(e) => setLimite(e.target.value)} placeholder="0.00" />
          </label>
          <div className="fila2">
            <label className="campo"><span>Día de corte</span><input type="number" min="1" max="31" value={corte} onChange={(e) => setCorte(e.target.value)} /></label>
            <label className="campo"><span>Día de pago</span><input type="number" min="1" max="31" value={pago} onChange={(e) => setPago(e.target.value)} /></label>
          </div>
          <label className="campo"><span>Cuánto has usado ya (opcional)</span>
            <input type="number" inputMode="decimal" value={saldo} onChange={(e) => setSaldo(e.target.value)} placeholder="0.00" />
          </label>
        </>
      ) : (
        <label className="campo"><span>Saldo actual</span>
          <input type="number" inputMode="decimal" value={saldo} onChange={(e) => setSaldo(e.target.value)} placeholder="0.00" />
        </label>
      )}
      {error && <em className="error">{error}</em>}
      <div className="acciones2">
        <button type="button" className="btn chico" onClick={onCerrar}>Cancelar</button>
        <button type="button" className="btn chico ingreso" onClick={crear}>Agregar</button>
      </div>
    </div>
  )
}
