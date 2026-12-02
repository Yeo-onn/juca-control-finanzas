import Icon from './Icon'
import { iconoDe } from '../data/categorias'

// Icono de una sola tinta sobre un fondo suave del mismo color
export default function CatDot({ cat, size = 40 }) {
  const color = cat.color || '#64748b'
  return (
    <span className="cat-dot" style={{ '--c': color, width: size, height: size, borderRadius: Math.round(size * 0.32) }}>
      <Icon name={iconoDe(cat)} size={Math.round(size * 0.5)} stroke={1.9} />
    </span>
  )
}
