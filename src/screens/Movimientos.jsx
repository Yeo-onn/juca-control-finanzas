import { useMemo, useState } from 'react'
import TxItem, { nombreRef } from '../components/TxItem'
import CatDot from '../components/CatDot'
import Icon from '../components/Icon'
import { getCategoria } from '../data/categorias'
import { dayLabel, diasDelMes, moneyShort, money, monthKey, monthLabel, parseISO, shiftMonth, todayISO } from '../utils/format'

const TITULO_TRANSFER = { cuentas: 'Transferencia entre cuentas', pagoTarjeta: 'Pago de tarjeta', bolsas: 'Entre bolsas' }
const SEMANA = ['L', 'M', 'M', 'J', 'V', 'S', 'D']

export default function Movimientos({ state, detalleId, onAbrir, onCerrar, onEditar, onEliminar }) {
  const { movimientos, categorias, personal } = state
  const [q, setQ] = useState('')
  const [tipo, setTipo] = useState('todos')
  const [vista, setVista] = useState('lista')
  const [mes, setMes] = useState(monthKey(todayISO()))
  const [dia, setDia] = useState(todayISO())

  const filtrados = useMemo(() => {
    const t = q.trim().toLowerCase()
    return movimientos
      .filter((m) => tipo === 'todos' || m.tipo === tipo)
      .filter((m) => {
        if (!t) return true
        const cat = m.categoriaId ? getCategoria(categorias, m.tipo, m.categoriaId).nombre.toLowerCase() : ''
        return (m.nota || '').toLowerCase().includes(t) || cat.includes(t) || (m.sub || '').toLowerCase().includes(t)
      })
      .sort((a, b) => b.fecha.localeCompare(a.fecha))
  }, [movimientos, categorias, q, tipo])

  const grupos = useMemo(() => {
    const g = {}
    filtrados.forEach((m) => { (g[m.fecha] = g[m.fecha] || []).push(m) })
    return Object.entries(g)
  }, [filtrados])

  const porDia = useMemo(() => {
    const g = {}
    filtrados.forEach((m) => {
      const d = (g[m.fecha] = g[m.fecha] || { i: 0, e: 0 })
      if (m.tipo === 'ingreso') d.i += m.monto
      if (m.tipo === 'egreso') d.e += m.msi ? m.msi.mensualidad : m.monto
    })
    return g
  }, [filtrados])

  const detalle = movimientos.find((m) => m.id === detalleId)
  const detCat = detalle && detalle.categoriaId ? getCategoria(categorias, detalle.tipo, detalle.categoriaId) : null

  const primerDia = (parseISO(`${mes}-01`).getDay() + 6) % 7
  const celdas = [...Array(primerDia).fill(null), ...Array.from({ length: diasDelMes(mes) }, (_, i) => i + 1)]
  const isoDe = (n) => `${mes}-${String(n).padStart(2, '0')}`

  return (
    <>
      <div className="buscador">
        <Icon name="search" size={18} />
        <input type="search" placeholder="Buscar por nota, categoría o tienda" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar movimientos" />
      </div>
      <div className="segmentos">
        {[['todos', 'Todos'], ['egreso', 'Egresos'], ['ingreso', 'Ingresos'], ['transferencia', 'Transf.']].map(([id, label]) => (
          <button key={id} className={tipo === id ? 'on' : ''} onClick={() => setTipo(id)}>{label}</button>
        ))}
      </div>
      <div className="segmentos">
        <button className={vista === 'lista' ? 'on' : ''} onClick={() => setVista('lista')}><Icon name="list" size={14} /> Lista</button>
        <button className={vista === 'calendario' ? 'on' : ''} onClick={() => setVista('calendario')}><Icon name="calendar" size={14} /> Calendario</button>
      </div>

      {vista === 'calendario' && (
        <section className="card">
          <div className="mes-nav" style={{ marginBottom: 10 }}>
            <button className="icon-btn" onClick={() => setMes(shiftMonth(mes, -1))} aria-label="Mes anterior"><Icon name="left" /></button>
            <strong>{monthLabel(mes)}</strong>
            <button className="icon-btn" onClick={() => setMes(shiftMonth(mes, 1))} aria-label="Mes siguiente"><Icon name="right" /></button>
          </div>
          <div className="cal">
            {SEMANA.map((d, i) => <div className="cal-cab" key={i}>{d}</div>)}
            {celdas.map((n, i) => {
              if (!n) return <div key={i} className="cal-dia vacio" />
              const iso = isoDe(n)
              const d = porDia[iso]
              return (
                <button key={i} className={`cal-dia ${iso === dia ? 'sel' : ''} ${iso === todayISO() ? 'hoy' : ''}`} onClick={() => setDia(iso)}>
                  {n}
                  {d?.i > 0 && <small className="i">+{Math.round(d.i / 100) / 10}k</small>}
                  {d?.e > 0 && <small className="e">-{Math.round(d.e / 100) / 10}k</small>}
                </button>
              )
            })}
          </div>
        </section>
      )}

      {vista === 'calendario' ? (
        <section className="card">
          <h3 className="dia">{dayLabel(dia)}</h3>
          {(grupos.find(([f]) => f === dia)?.[1] || []).map((m) => <TxItem key={m.id} m={m} state={state} onClick={() => onAbrir(m.id)} />)}
          {!grupos.find(([f]) => f === dia) && <p className="vacio">Sin movimientos este día.</p>}
        </section>
      ) : (
        <>
          {grupos.length === 0 && <p className="vacio card">No hay movimientos con ese filtro.</p>}
          {grupos.map(([fecha, items]) => (
            <section className="card" key={fecha}>
              <h3 className="dia">{dayLabel(fecha)}</h3>
              {items.map((m) => <TxItem key={m.id} m={m} state={state} onClick={() => onAbrir(m.id)} />)}
            </section>
          ))}
        </>
      )}

      {detalle && (
        <div className="sheet-fondo" onClick={onCerrar}>
          <div className="sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Detalle del movimiento">
            <div className="sheet-head">
              <h2>Detalle</h2>
              <button className="icon-btn" onClick={onCerrar} aria-label="Cerrar"><Icon name="close" /></button>
            </div>
            <div className="detalle-top">
              {detCat
                ? <CatDot color={detCat.color} nombre={detCat.nombre} size={56} />
                : <span className="cat-dot" style={{ background: '#0e8f8a', width: 56, height: 56 }}><Icon name="swap" size={26} /></span>}
              <p className={`detalle-monto ${detalle.tipo}`}>{detalle.tipo === 'egreso' ? '-' : detalle.tipo === 'ingreso' ? '+' : ''}{money(detalle.monto)}</p>
            </div>
            <dl className="detalle-lista">
              <div><dt>Tipo</dt><dd>{detalle.tipo === 'transferencia' ? TITULO_TRANSFER[detalle.subtipo] : detalle.tipo === 'egreso' ? 'Egreso' : 'Ingreso'}</dd></div>
              {detCat && <div><dt>Categoría</dt><dd>{detCat.nombre}{detalle.sub ? ` · ${detalle.sub}` : ''}</dd></div>}
              {detalle.personalId && <div><dt>Pagado a</dt><dd>{personal.find((p) => p.id === detalle.personalId)?.nombre || '—'}</dd></div>}
              {detalle.medio && <div><dt>{detalle.tipo === 'egreso' ? 'Medio de pago' : 'Entró a'}</dt><dd>{nombreRef(detalle.medio, state)}</dd></div>}
              {detalle.origen && <div><dt>Sale de</dt><dd>{nombreRef(detalle.origen, state)}</dd></div>}
              {detalle.destino && <div><dt>Entra a</dt><dd>{nombreRef(detalle.destino, state)}</dd></div>}
              {detalle.msi && <div><dt>Compra a meses</dt><dd>{detalle.msi.meses} × {money(detalle.msi.mensualidad)}</dd></div>}
              {detalle.asig?.length > 0 && (
                <div><dt>Bolsa</dt><dd>{detalle.asig.map((a) => `${state.bolsas.find((b) => b.id === a.bolsa)?.nombre || a.bolsa} (${moneyShort(a.monto)})`).join(' + ')}</dd></div>
              )}
              <div><dt>Fecha</dt><dd>{parseISO(detalle.fecha).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })}</dd></div>
              <div><dt>Nota</dt><dd>{detalle.nota || 'Sin nota'}</dd></div>
            </dl>
            <div className="acciones2">
              <button className="btn" onClick={() => onEditar(detalle)}><Icon name="edit" size={18} /> Editar</button>
              <button className="btn peligro" onClick={() => onEliminar(detalle.id)}><Icon name="trash" size={18} /> Eliminar</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
