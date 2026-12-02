import Icon, { ICONOS_CATEGORIA } from './Icon'

// Cuadrícula para elegir el icono de una categoría (todos de una sola tinta)
export default function SelectorIcono({ valor, color, onChange }) {
  return (
    <div className="iconos-grid" role="group" aria-label="Icono de la categoría">
      {ICONOS_CATEGORIA.map((n) => (
        <button type="button" key={n} className={`icono-op ${valor === n ? 'on' : ''}`} style={{ '--c': color }} onClick={() => onChange(n)} aria-label={`Icono ${n}`} aria-pressed={valor === n}>
          <Icon name={n} size={20} stroke={1.9} />
        </button>
      ))}
    </div>
  )
}
