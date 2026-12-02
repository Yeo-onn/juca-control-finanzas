import { useState } from 'react'
import Icon from './Icon'

const PASOS = [
  { icono: 'home', titulo: 'Bienvenida a JuCa', texto: 'JuCa te dice cuánto dinero tienes: en efectivo, en débito y cuánto crédito te queda en tus tarjetas. Todo se calcula solo con lo que registras.', extra: 'Esta guía son 5 pantallitas. Puedes volver a verla con el botón «?» de arriba.' },
  { icono: 'up', titulo: '1. Registra tus gastos', texto: 'Toca el botón rosa «Nuevo» y elige Gasto. Pon cuánto fue, para qué fue, con qué pagaste (efectivo, débito o tarjeta) y de qué bolsa sale.', extra: 'Si compraste a meses, activa «Compra a meses» y JuCa solo cuenta la mensualidad en tu tope del mes.' },
  { icono: 'receipt', titulo: '2. Cierra el día', texto: 'Al terminar de vender, entra a «Cierre» y captura cuánto vendiste, cuánta fue la ganancia y cuánto separas para resurtir. JuCa lo reparte en tus bolsas.', extra: 'Hazlo una vez al día, como tu cuaderno.' },
  { icono: 'wallet', titulo: '3. Las bolsas', texto: 'Las bolsas son tu dinero dividido por para qué es: resurtido, ganancias y fondo de caja. Cada gasto sale de una bolsa. Si te pasas de lo que hay, JuCa te avisa y te deja elegir qué hacer.', extra: 'Puedes crear más bolsas cuando quieras.' },
  { icono: 'card', titulo: '4. Tus tarjetas', texto: 'En «Tarjetas» agrega las que tengas con su límite, día de corte y día de pago. Cuando pagues una tarjeta, regístralo ahí para que se libere tu crédito.', extra: 'Todo lo demás (categorías, personal, cuentas) se cambia en Ajustes, con el engrane de arriba.' },
]

export default function Guia({ onCerrar }) {
  const [i, setI] = useState(0)
  const p = PASOS[i]
  const ultimo = i === PASOS.length - 1
  return (
    <div className="sheet-fondo guia-fondo" role="dialog" aria-modal="true" aria-label="Guía de uso">
      <div className="guia">
        <button className="guia-x" onClick={onCerrar} aria-label="Cerrar guía">×</button>
        <div className="guia-icono"><Icon name={p.icono} size={34} /></div>
        <h2>{p.titulo}</h2>
        <p>{p.texto}</p>
        <p className="guia-extra">{p.extra}</p>
        <div className="guia-puntos">{PASOS.map((_, k) => <i key={k} className={k === i ? 'on' : ''} />)}</div>
        <div className="acciones2">
          {i > 0 ? <button className="btn chico" onClick={() => setI(i - 1)}>Atrás</button> : <button className="btn chico" onClick={onCerrar}>Saltar</button>}
          <button className="btn chico ingreso" onClick={() => (ultimo ? onCerrar() : setI(i + 1))}>{ultimo ? 'Empezar' : 'Siguiente'}</button>
        </div>
      </div>
    </div>
  )
}
