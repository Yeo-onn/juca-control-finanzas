import { moneyShort } from '../utils/format'

export default function WeekBars({ semanas }) {
  const max = Math.max(1, ...semanas.flatMap((s) => [s.ingresos, s.egresos]))
  return (
    <div className="bars" role="img" aria-label="Ingresos y egresos por semana">
      {semanas.map((s, i) => (
        <div className="bar-col" key={i}>
          <div className="bar-pair">
            <div className="bar ing" style={{ height: `${(s.ingresos / max) * 100}%` }} title={`Ingresos ${moneyShort(s.ingresos)}`} />
            <div className="bar gas" style={{ height: `${(s.egresos / max) * 100}%` }} title={`Egresos ${moneyShort(s.egresos)}`} />
          </div>
          <span className="bar-label">Sem {i + 1}</span>
        </div>
      ))}
    </div>
  )
}
