import CatDot from './CatDot'
import Icon from './Icon'
import { getCategoria } from '../data/categorias'
import { money } from '../utils/format'

const nombreRef = (ref, state) => {
  if (!ref) return ''
  const [k, id] = ref.split(':')
  if (k === 'cuenta') return state.cuentas.find((c) => c.id === id)?.nombre || ''
  if (k === 'tarjeta') return state.tarjetas.find((t) => t.id === id)?.nombre || ''
  if (k === 'bolsa') return state.bolsas.find((b) => b.id === id)?.nombre || ''
  return ''
}
export { nombreRef }

const TITULO_TRANSFER = { cuentas: 'Transferencia entre cuentas', pagoTarjeta: 'Pago de tarjeta', bolsas: 'Entre bolsas' }

export default function TxItem({ m, state, onClick }) {
  if (m.tipo === 'transferencia') {
    return (
      <button className="tx" onClick={onClick}>
        <span className="cat-dot" style={{ background: '#0e8f8a', width: 40, height: 40 }}><Icon name="swap" size={20} /></span>
        <span className="tx-info">
          <strong>{m.nota || TITULO_TRANSFER[m.subtipo]}</strong>
          <small>{nombreRef(m.origen, state)} → {nombreRef(m.destino, state)}</small>
        </span>
        <span className="tx-monto transferencia">{money(m.monto)}</span>
      </button>
    )
  }
  const cat = getCategoria(state.categorias, m.tipo, m.categoriaId)
  const persona = m.personalId ? state.personal.find((p) => p.id === m.personalId)?.nombre : ''
  return (
    <button className="tx" onClick={onClick}>
      <CatDot color={cat.color} nombre={cat.nombre} />
      <span className="tx-info">
        <strong>
          {persona ? `${cat.nombre}: ${persona}` : m.nota || cat.nombre}
          {m.msi && <span className="etiqueta">{m.msi.meses} meses</span>}
        </strong>
        <small>{[persona || m.nota ? cat.nombre : '', m.sub, nombreRef(m.medio, state)].filter(Boolean).join(' · ')}</small>
      </span>
      <span className={`tx-monto ${m.tipo}`}>{m.tipo === 'egreso' ? '-' : '+'}{money(m.monto)}</span>
    </button>
  )
}
