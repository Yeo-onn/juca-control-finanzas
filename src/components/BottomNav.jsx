import Icon from './Icon'

const ITEMS = [
  { id: 'inicio', label: 'Inicio', icon: 'home' },
  { id: 'movimientos', label: 'Movimientos', icon: 'list' },
  { id: 'nuevo', label: 'Nuevo', icon: 'plus', main: true },
  { id: 'cierre', label: 'Cierre', icon: 'receipt' },
  { id: 'tarjetas', label: 'Tarjetas', icon: 'card' },
]

export default function BottomNav({ actual, onChange }) {
  return (
    <nav className="bottom-nav" aria-label="Navegación principal">
      {ITEMS.map((it) => (
        <button
          key={it.id}
          className={`nav-btn ${actual === it.id ? 'activo' : ''} ${it.main ? 'principal' : ''}`}
          onClick={() => onChange(it.id)}
          aria-current={actual === it.id ? 'page' : undefined}
        >
          <Icon name={it.icon} size={it.main ? 26 : 22} />
          <span>{it.label}</span>
        </button>
      ))}
    </nav>
  )
}
