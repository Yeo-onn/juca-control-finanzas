import { useState } from 'react'
import Donut from '../components/Donut'
import WeekBars from '../components/WeekBars'
import Icon from '../components/Icon'
import { getCategoria } from '../data/categorias'
import { egresoEnMes, egresosPorCategoria, pagosPorPersona, porSemana } from '../utils/finanzas'
import { money, moneyShort, monthKey, monthLabel, shiftMonth, todayISO } from '../utils/format'

export default function Resumen({ state }) {
  const { movimientos, categorias, cierres, personal } = state
  const [mes, setMes] = useState(monthKey(todayISO()))

  const ingresos = movimientos.filter((m) => m.tipo === 'ingreso' && monthKey(m.fecha) === mes).reduce((a, m) => a + m.monto, 0)
  const egresos = movimientos.reduce((a, m) => a + egresoEnMes(m, mes), 0)
  const cats = egresosPorCategoria(movimientos, mes).map((c) => ({ ...c, color: getCategoria(categorias, 'egreso', c.id).color }))
  const semanas = porSemana(movimientos, mes)
  const cierresMes = cierres.filter((c) => monthKey(c.fecha) === mes)
  const venta = cierresMes.reduce((a, c) => a + c.venta, 0)
  const ganancia = cierresMes.reduce((a, c) => a + c.ganancia, 0)
  const pagos = pagosPorPersona(movimientos, mes)

  return (
    <>
      <div className="mes-nav">
        <button className="icon-btn" onClick={() => setMes(shiftMonth(mes, -1))} aria-label="Mes anterior"><Icon name="left" /></button>
        <strong>{monthLabel(mes)}</strong>
        <button className="icon-btn" onClick={() => setMes(shiftMonth(mes, 1))} aria-label="Mes siguiente"><Icon name="right" /></button>
      </div>

      <div className="tres">
        <div className="mini ing"><small>Ingresos</small><strong>{moneyShort(ingresos)}</strong></div>
        <div className="mini gas"><small>Egresos</small><strong>{moneyShort(egresos)}</strong></div>
        <div className="mini"><small>Balance</small><strong className={ingresos - egresos < 0 ? 'negativo' : ''}>{moneyShort(ingresos - egresos)}</strong></div>
      </div>

      <section className="card">
        <h2 style={{ marginBottom: 10 }}>Ventas y ganancia</h2>
        <div className="tres">
          <div className="mini"><small>Ventas</small><strong>{moneyShort(venta)}</strong></div>
          <div className="mini ing"><small>Ganancia</small><strong>{moneyShort(ganancia)}</strong></div>
          <div className="mini"><small>Margen</small><strong>{venta > 0 ? `${Math.round((ganancia / venta) * 100)}%` : '—'}</strong></div>
        </div>
        <p className="nota-chica">{cierresMes.length} {cierresMes.length === 1 ? 'cierre' : 'cierres'} del día en este mes.</p>
      </section>

      <section className="card">
        <h2>Egresos por categoría</h2>
        {cats.length ? (
          <>
            <Donut datos={cats} />
            <ul className="leyenda">
              {cats.map((c) => (
                <li key={c.id}>
                  <i style={{ background: c.color }} />
                  <span>{getCategoria(categorias, 'egreso', c.id).nombre}</span>
                  <em>{Math.round((c.total / egresos) * 100)}%</em>
                  <b>{moneyShort(c.total)}</b>
                </li>
              ))}
            </ul>
          </>
        ) : <p className="vacio">Sin egresos en este mes.</p>}
      </section>

      <section className="card">
        <h2>Ingresos vs egresos por semana</h2>
        <WeekBars semanas={semanas} />
        <div className="leyenda-bar"><span><i className="ing" /> Ingresos</span><span><i className="gas" /> Egresos</span></div>
      </section>

      <section className="card">
        <h2 style={{ marginBottom: 6 }}>Pagos al personal</h2>
        {personal.map((p) => (
          <div className="persona-fila" key={p.id}><span>{p.nombre}</span><b>{money(pagos[p.id] || 0)}</b></div>
        ))}
        {personal.length === 0 && <p className="vacio">Agrega personal en Ajustes.</p>}
      </section>
    </>
  )
}
