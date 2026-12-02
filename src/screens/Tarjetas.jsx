import { useState } from 'react'
import Icon from '../components/Icon'
import { disponibleTarjeta, gastoTarjetasMes, msiActivos, restanteTope, usoTarjeta } from '../utils/finanzas'
import { diasPara, money, moneyShort, monthKey, textoDias, todayISO } from '../utils/format'

const VACIA = { nombre: '', limite: '', diaCorte: '', diaPago: '', saldoInicial: '' }

function FormTarjeta({ inicial, onGuardar, onCancelar, onEliminar, bloqueada }) {
  const [f, setF] = useState(inicial ? Object.fromEntries(Object.entries(inicial).map(([k, v]) => [k, String(v)])) : VACIA)
  const [error, setError] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const guardar = (e) => {
    e.preventDefault()
    const lim = Number(f.limite), corte = Number(f.diaCorte), pago = Number(f.diaPago)
    if (!f.nombre.trim()) return setError('Escribe el nombre de la tarjeta.')
    if (!(lim > 0)) return setError('El límite debe ser mayor a 0.')
    if (!(corte >= 1 && corte <= 31) || !(pago >= 1 && pago <= 31)) return setError('Los días de corte y pago deben estar entre 1 y 31.')
    onGuardar({ ...(inicial?.id ? { id: inicial.id } : {}), nombre: f.nombre.trim(), limite: lim, diaCorte: corte, diaPago: pago, saldoInicial: Number(f.saldoInicial) || 0 })
  }

  return (
    <form className="card form" onSubmit={guardar} noValidate>
      <h2>{inicial?.id ? 'Editar tarjeta' : 'Agregar tarjeta'}</h2>
      <label className="campo"><span>Nombre</span><input value={f.nombre} maxLength={30} onChange={set('nombre')} placeholder="Ej. Crédito A" /></label>
      <label className="campo"><span>Límite de crédito (MXN)</span><input type="number" inputMode="decimal" value={f.limite} onChange={set('limite')} placeholder="40000" /></label>
      <div className="fila2">
        <label className="campo"><span>Día de corte</span><input type="number" min="1" max="31" value={f.diaCorte} onChange={set('diaCorte')} placeholder="5" /></label>
        <label className="campo"><span>Día de pago</span><input type="number" min="1" max="31" value={f.diaPago} onChange={set('diaPago')} placeholder="25" /></label>
      </div>
      <label className="campo"><span>Saldo que ya debes (opcional)</span><input type="number" inputMode="decimal" value={f.saldoInicial} onChange={set('saldoInicial')} placeholder="0.00" /></label>
      {error && <em className="error">{error}</em>}
      <div className="acciones2">
        <button type="button" className="btn" onClick={onCancelar}>Cancelar</button>
        <button type="submit" className="btn ingreso">Guardar</button>
      </div>
      {inicial?.id && (
        <>
          <button type="button" className="btn peligro" disabled={bloqueada} onClick={() => onEliminar(inicial.id)}><Icon name="trash" size={18} /> Eliminar tarjeta</button>
          {bloqueada && <p className="ayuda">No se puede eliminar porque tiene movimientos registrados.</p>}
        </>
      )}
    </form>
  )
}

export default function Tarjetas({ state, onIr, actions }) {
  const { tarjetas, movimientos, topeMensual } = state
  const mes = monthKey(todayISO())
  const [editando, setEditando] = useState(null) // null | 'nueva' | tarjeta
  const [tope, setTope] = useState(String(topeMensual))
  const [aviso, setAviso] = useState('')

  const comprometido = gastoTarjetasMes(movimientos, mes)
  const restante = restanteTope(topeMensual, movimientos, mes)
  const pct = topeMensual > 0 ? Math.min(100, Math.round((comprometido / topeMensual) * 100)) : 0

  const guardarTope = (e) => {
    e.preventDefault()
    const n = Number(tope)
    if (!(n > 0)) return setAviso('El tope debe ser mayor a 0.')
    actions.setTope(n)
    setAviso('Tope mensual actualizado.')
  }

  if (editando) {
    const t = editando === 'nueva' ? null : editando
    return (
      <FormTarjeta
        inicial={t}
        bloqueada={t ? movimientos.some((m) => m.medio === `tarjeta:${t.id}` || m.destino === `tarjeta:${t.id}`) : false}
        onGuardar={(x) => { actions.guardarTarjeta(x); setEditando(null) }}
        onCancelar={() => setEditando(null)}
        onEliminar={(id) => { actions.eliminarTarjeta(id); setEditando(null) }}
      />
    )
  }

  return (
    <>
      <section className="card">
        <div className="card-head"><h2>Tope mensual en tarjetas</h2><span className={restante < 0 ? 'alerta' : 'ok'}>{pct}%</span></div>
        <div className="progreso"><div className={restante < 0 ? 'rojo' : ''} style={{ width: `${pct}%` }} /></div>
        <p className="nota-chica">
          Comprometido este mes: {money(comprometido)} (compras del mes + mensualidades). {restante < 0 ? `Te pasaste ${money(-restante)}.` : `Aún puedes gastar ${money(restante)}.`}
        </p>
        <form onSubmit={guardarTope} className="fila2" style={{ marginTop: 12 }}>
          <label className="campo"><span>Tope de este mes (MXN)</span>
            <input type="number" inputMode="decimal" value={tope} onChange={(e) => setTope(e.target.value)} />
          </label>
          <button className="btn" type="submit" style={{ alignSelf: 'end' }}>Guardar tope</button>
        </form>
        {aviso && <p className="aviso" role="status" style={{ marginTop: 10 }}>{aviso}</p>}
      </section>

      {tarjetas.map((t) => {
        const uso = usoTarjeta(t, movimientos)
        const pctUso = Math.min(100, Math.round((uso / t.limite) * 100))
        const msis = msiActivos(t.id, movimientos, mes)
        return (
          <section className="card tarjeta" key={t.id}>
            <div className="tarjeta-top">
              <div><h3>{t.nombre}</h3><small>Límite {moneyShort(t.limite)} · usado {money(uso)}</small></div>
              <div className="tarjeta-disp"><strong>{money(disponibleTarjeta(t, movimientos))}</strong><span>disponible</span></div>
            </div>
            <div className="progreso"><div className={pctUso > 85 ? 'rojo' : pctUso > 60 ? 'naranja' : ''} style={{ width: `${pctUso}%` }} /></div>
            <div className="fechas">
              <div><small>Próximo corte (día {t.diaCorte})</small><strong>{textoDias(diasPara(t.diaCorte))}</strong></div>
              <div><small>Fecha límite de pago (día {t.diaPago})</small><strong>{textoDias(diasPara(t.diaPago))}</strong></div>
            </div>
            {msis.length > 0 && (
              <div className="msi-lista">
                <small style={{ color: 'var(--suave)', fontWeight: 700 }}>Compras a meses activas</small>
                {msis.map((x) => (
                  <div className="msi-fila" key={x.mov.id}>
                    <span>{x.mov.nota || 'Compra a meses'}<small>Faltan {x.restantes} de {x.mov.msi.meses} mensualidades</small></span>
                    <b>{money(x.mensualidad)}/mes</b>
                  </div>
                ))}
              </div>
            )}
            <div className="acciones3">
              <button className="btn egreso" onClick={() => onIr('nuevo', { tipo: 'egreso', medio: `tarjeta:${t.id}` })}>Nueva compra</button>
              <button className="btn" onClick={() => onIr('nuevo', { tipo: 'transferencia', subtipo: 'pagoTarjeta', destino: `tarjeta:${t.id}` })}>Pagar tarjeta</button>
              <button className="btn" onClick={() => setEditando(t)} aria-label={`Editar ${t.nombre}`}><Icon name="edit" size={18} /></button>
            </div>
          </section>
        )
      })}
      {tarjetas.length === 0 && <p className="vacio card">Aún no agregas tarjetas de crédito.</p>}
      <button className="btn grande" onClick={() => setEditando('nueva')}><Icon name="plus" size={18} /> Agregar tarjeta</button>
    </>
  )
}
