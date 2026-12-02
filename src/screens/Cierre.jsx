import { useState } from 'react'
import Icon from '../components/Icon'
import { crearCierre, repartoCierre } from '../utils/finanzas'
import { dayLabel, money, moneyShort, todayISO } from '../utils/format'

export default function Cierre({ state, onGuardar }) {
  const { cuentas, cierres } = state
  const efectivos = cuentas.filter((c) => c.tipo === 'efectivo')
  const debitos = cuentas.filter((c) => c.tipo === 'debito')

  const [fecha, setFecha] = useState(todayISO())
  const [ventaEfectivo, setVentaEfectivo] = useState('')
  const [ventaTarjeta, setVentaTarjeta] = useState('')
  const [ganancia, setGanancia] = useState('')
  const [separado, setSeparado] = useState('')
  const [cuentaEfectivo, setCuentaEfectivo] = useState(efectivos[0]?.id || '')
  const [cuentaTarjeta, setCuentaTarjeta] = useState(debitos[0]?.id || '')
  const [errores, setErrores] = useState({})
  const [ok, setOk] = useState('')

  const vE = Number(ventaEfectivo) || 0
  const vT = Number(ventaTarjeta) || 0
  const r = repartoCierre({ ventaEfectivo: vE, ventaTarjeta: vT, ganancia: Number(ganancia), separado: Number(separado) })
  const yaExiste = cierres.some((c) => c.fecha === fecha)

  const guardar = (e) => {
    e.preventDefault()
    const err = {}
    if (vE + vT <= 0) err.venta = 'Escribe la venta del día (efectivo o tarjeta).'
    if (vE > 0 && !cuentaEfectivo) err.cuenta = 'Agrega una cuenta de efectivo en Ajustes.'
    if (vT > 0 && !cuentaTarjeta) err.cuenta = 'Agrega una cuenta de débito en Ajustes.'
    if (Number(separado) > vE + vT) err.separado = 'Lo separado no puede ser mayor que la venta.'
    if (Number(ganancia) > vE + vT) err.ganancia = 'La ganancia no puede ser mayor que la venta.'
    setErrores(err)
    if (Object.keys(err).length) return
    onGuardar(crearCierre({ fecha, ventaEfectivo: vE, ventaTarjeta: vT, ganancia: Number(ganancia) || 0, separado: Number(separado) || 0, cuentaEfectivo, cuentaTarjeta }))
    setOk(`Cierre del ${dayLabel(fecha).toLowerCase()} guardado.`)
    setVentaEfectivo(''); setVentaTarjeta(''); setGanancia(''); setSeparado('')
  }

  return (
    <>
      <form className="card form" onSubmit={guardar} noValidate>
        <h2>Cierre del día</h2>
        <p className="ayuda">Captura al terminar de vender: cuánto vendiste, cuánta fue la ganancia y cuánto separas para resurtir. JuCa reparte el dinero en tus bolsas.</p>
        <label className="campo">
          <span>Fecha</span>
          <input type="date" value={fecha} max={todayISO()} onChange={(e) => { setFecha(e.target.value); setOk('') }} />
          {yaExiste && <span className="ayuda alerta">Ya hay un cierre en esta fecha. Al guardar se reemplaza.</span>}
        </label>
        <div className="fila2">
          <label className="campo"><span>Venta en efectivo</span>
            <input type="number" inputMode="decimal" step="0.01" min="0" placeholder="0.00" value={ventaEfectivo} onChange={(e) => setVentaEfectivo(e.target.value)} />
          </label>
          <label className="campo"><span>Venta con tarjeta</span>
            <input type="number" inputMode="decimal" step="0.01" min="0" placeholder="0.00" value={ventaTarjeta} onChange={(e) => setVentaTarjeta(e.target.value)} />
          </label>
        </div>
        {errores.venta && <em className="error">{errores.venta}</em>}
        <label className="campo"><span>Ganancia del día (la que te da tu sistema)</span>
          <input type="number" inputMode="decimal" step="0.01" min="0" placeholder="0.00" value={ganancia} onChange={(e) => setGanancia(e.target.value)} />
          {errores.ganancia && <em className="error">{errores.ganancia}</em>}
        </label>
        <label className="campo"><span>Dinero separado para resurtir</span>
          <input type="number" inputMode="decimal" step="0.01" min="0" placeholder="0.00" value={separado} onChange={(e) => setSeparado(e.target.value)} />
          {errores.separado && <em className="error">{errores.separado}</em>}
        </label>
        <div className="fila2">
          <label className="campo"><span>El efectivo entra a</span>
            <select value={cuentaEfectivo} onChange={(e) => setCuentaEfectivo(e.target.value)}>
              {efectivos.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
          </label>
          <label className="campo"><span>La tarjeta entra a</span>
            <select value={cuentaTarjeta} onChange={(e) => setCuentaTarjeta(e.target.value)}>
              {debitos.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
          </label>
        </div>
        {errores.cuenta && <em className="error">{errores.cuenta}</em>}

        <div className="tres">
          <div className="mini"><small>Resurtido</small><strong>{moneyShort(r.resurtido)}</strong></div>
          <div className="mini ing"><small>Ganancias</small><strong>{moneyShort(r.ganancias)}</strong></div>
          <div className="mini"><small>Fondo de caja</small><strong>{moneyShort(r.fondo)}</strong></div>
        </div>
        <p className="ayuda">
          Venta total {money(r.venta)}. Lo separado va a Resurtido, la ganancia a Ganancias y lo que sobra queda como Fondo de caja.
        </p>

        <button type="submit" className="btn grande fucsia">Guardar cierre</button>
        {ok && <p className="aviso" role="status"><Icon name="check" size={16} /> {ok}</p>}
      </form>

      <section className="card">
        <h2 style={{ marginBottom: 8 }}>Cierres recientes</h2>
        {[...cierres].sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 7).map((c) => (
          <div className="persona-fila" key={c.id}>
            <span>{dayLabel(c.fecha)}</span>
            <span style={{ textAlign: 'right' }}>
              <b>{moneyShort(c.venta)}</b>
              <small style={{ display: 'block', color: 'var(--suave)' }}>ganancia {moneyShort(c.ganancia)} · separado {moneyShort(c.separado)}</small>
            </span>
          </div>
        ))}
        {cierres.length === 0 && <p className="vacio">Aún no hay cierres.</p>}
      </section>
    </>
  )
}
