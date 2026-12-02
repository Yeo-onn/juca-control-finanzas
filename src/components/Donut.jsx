import { money } from '../utils/format'

export default function Donut({ datos, etiqueta = 'Gastos' }) {
  const total = datos.reduce((a, d) => a + d.total, 0)
  const R = 56
  const C = 2 * Math.PI * R
  let acum = 0
  return (
    <div className="donut-wrap">
      <svg viewBox="0 0 160 160" width="170" height="170" role="img" aria-label={`Distribución de ${etiqueta}`}>
        <circle cx="80" cy="80" r={R} fill="none" style={{ stroke: 'var(--gris-claro)' }} strokeWidth="22" />
        {total > 0 &&
          datos.map((d) => {
            const len = (d.total / total) * C
            const el = (
              <circle key={d.id} cx="80" cy="80" r={R} fill="none" stroke={d.color} strokeWidth="22"
                strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-acum} transform="rotate(-90 80 80)" />
            )
            acum += len
            return el
          })}
        <text x="80" y="76" textAnchor="middle" className="donut-t1">{etiqueta}</text>
        <text x="80" y="95" textAnchor="middle" className="donut-t2">{money(total).replace('.00', '')}</text>
      </svg>
    </div>
  )
}
