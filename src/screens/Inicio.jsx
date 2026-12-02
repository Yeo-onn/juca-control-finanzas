import Icon from '../components/Icon'
import TxItem from '../components/TxItem'
import { creditoTotal, dineroDisponible, disponibleTarjeta, gastoTarjetasMes, restanteTope, saldoBolsa, totalesRango, usoTarjeta } from '../utils/finanzas'
import { daysAgoISO, money, moneyShort, monthKey, todayISO } from '../utils/format'

export default function Inicio({ state, onIr, onAbrir }) {
  const { cuentas, tarjetas, bolsas, movimientos, topeMensual, cierres } = state
  const hoy = todayISO()
  const mes = monthKey(hoy)

  const d = dineroDisponible(cuentas, movimientos)
  const cred = creditoTotal(tarjetas, movimientos)
  const comprometido = gastoTarjetasMes(movimientos, mes)
  const restante = restanteTope(topeMensual, movimientos, mes)
  const pctTope = topeMensual > 0 ? Math.min(100, Math.round((comprometido / topeMensual) * 100)) : 0
  const t = totalesRango(movimientos, daysAgoISO(29), hoy)
  const ultimos = [...movimientos].sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 4)

  return (
    <>
      <section className="hero-card">
        <p className="hero-label">Dinero disponible <span>(efectivo + débito)</span></p>
        <p className="hero-monto">{money(d.total)}</p>
        <div className="reparto" aria-hidden="true">
          <i className="ef" style={{ flexGrow: Math.max(d.efectivo, 0) || 0.001 }} />
          <i className="db" style={{ flexGrow: Math.max(d.debito, 0) || 0.001 }} />
        </div>
        <ul className="hero-lista">
          <li><span className="punto ef" />Efectivo<b>{money(d.efectivo)}</b></li>
          <li><span className="punto db" />Débito<b>{money(d.debito)}</b></li>
        </ul>
        <div className="hero-credito">
          <span>Crédito disponible<small>No suma al total: es lo que aún puedes gastar con tus tarjetas.</small></span>
          <b>{money(cred.disponible)}</b>
        </div>
      </section>

      {cierres.some((c) => c.fecha === hoy)
        ? <p className="paso-hoy ok-hoy">Ya cerraste el día de hoy. ¡Buen trabajo!</p>
        : (
          <button className="paso-hoy" onClick={() => onIr('cierre')}>
            <strong>Aún no cierras el día de hoy</strong>
            <span>Cuando termines de vender, captura tu venta aquí →</span>
          </button>
        )}

      <div className="quick3">
        <button className="btn egreso" onClick={() => onIr('nuevo', { tipo: 'egreso' })}><Icon name="up" size={20} />Gasto</button>
        <button className="btn ingreso" onClick={() => onIr('nuevo', { tipo: 'ingreso' })}><Icon name="down" size={20} />Ingreso</button>
        <button className="btn" onClick={() => onIr('nuevo', { tipo: 'transferencia' })}><Icon name="swap" size={20} />Transferir</button>
      </div>
      <button className="btn fucsia" onClick={() => onIr('cierre')}><Icon name="receipt" size={18} /> Cerrar el día</button>

      <section className="card">
        <div className="card-head">
          <h2>Crédito disponible</h2>
          <button className="link" onClick={() => onIr('tarjetas')}>Administrar</button>
        </div>
        <div className="cred-total">
          <strong>{money(cred.disponible)}</strong>
          <span>de {moneyShort(cred.limite)} en {tarjetas.length} {tarjetas.length === 1 ? 'tarjeta' : 'tarjetas'}</span>
        </div>
        <div className="progreso"><div style={{ width: `${cred.limite ? Math.min(100, (cred.usado / cred.limite) * 100) : 0}%` }} /></div>
        {tarjetas.map((t2) => (
          <div className="cred-fila" key={t2.id}>
            <span>{t2.nombre}<small>Usado {moneyShort(usoTarjeta(t2, movimientos))} de {moneyShort(t2.limite)}</small></span>
            <b>{money(disponibleTarjeta(t2, movimientos))}</b>
          </div>
        ))}
        {tarjetas.length === 0 && <p className="vacio">Aún no agregas tarjetas.</p>}
      </section>

      <section className="card">
        <div className="card-head"><h2>Tope mensual en tarjetas</h2><span className={restante < 0 ? 'alerta' : 'ok'}>{pctTope}%</span></div>
        <div className="progreso"><div className={restante < 0 ? 'rojo' : ''} style={{ width: `${pctTope}%` }} /></div>
        <p className="nota-chica">
          {restante < 0
            ? `Te pasaste ${money(-restante)} del tope de ${moneyShort(topeMensual)}.`
            : `Te quedan ${money(restante)} para gastar este mes (tope ${moneyShort(topeMensual)}). Ya incluye las mensualidades de compras a meses.`}
        </p>
      </section>

      <section className="card">
        <h2 style={{ marginBottom: 4 }}>Bolsas de dinero</h2>
        <p className="nota-chica" style={{ marginBottom: 10 }}>Tu dinero dividido por para qué es. Cada gasto sale de una bolsa.</p>
        <div className="bolsas">
          {bolsas.map((b) => {
            const s = saldoBolsa(b, movimientos, mes)
            return (
              <div className={`bolsa ${b.id}`} key={b.id}>
                <small>{b.nombre}</small>
                <strong className={s < 0 ? 'negativo' : ''}>{moneyShort(s)}</strong>
              </div>
            )
          })}
        </div>
      </section>

      <section className="card">
        <div className="card-head"><h2>Últimos 30 días</h2><button className="link" onClick={() => onIr('resumen')}>Ver resumen</button></div>
        <div className="tres">
          <div className="mini ing"><small>Ingresos</small><strong>{moneyShort(t.ingresos)}</strong></div>
          <div className="mini gas"><small>Gastos</small><strong>{moneyShort(t.egresos)}</strong></div>
          <div className="mini"><small>Balance</small><strong className={t.balance < 0 ? 'negativo' : ''}>{moneyShort(t.balance)}</strong></div>
        </div>
      </section>

      <section className="card">
        <div className="card-head"><h2>Últimos movimientos</h2><button className="link" onClick={() => onIr('movimientos')}>Ver todos</button></div>
        {ultimos.map((m) => <TxItem key={m.id} m={m} state={state} onClick={() => onAbrir(m.id)} />)}
        {ultimos.length === 0 && <p className="vacio">Aún no hay movimientos.</p>}
      </section>
    </>
  )
}
