import Icon from './Icon'
import { money } from '../utils/format'

// Aviso cuando un gasto se pasa de lo que hay en su bolsa. La persona decide qué hacer.
export default function AlertaBolsa({ bolsa, saldo, cargo, faltante, otras, onElegir, onCancelar }) {
  return (
    <div className="sheet-fondo" onClick={onCancelar}>
      <div className="sheet" onClick={(e) => e.stopPropagation()} role="alertdialog" aria-label="Te pasaste de lo separado">
        <div className="sheet-head">
          <h2>Te pasaste de lo separado</h2>
          <button className="icon-btn" onClick={onCancelar} aria-label="Cerrar"><Icon name="close" /></button>
        </div>
        <p className="aviso error">
          En <b>{bolsa.nombre}</b> hay {money(Math.max(saldo, 0))} y este gasto necesita {money(cargo)}. Faltan {money(faltante)}.
        </p>
        <p className="ayuda">¿Qué quieres hacer?</p>
        <div className="opciones">
          {otras.map((o) => (
            <button key={o.id} className="btn" onClick={() => onElegir(o.id)}>
              Descontar lo que falta de «{o.nombre}»
            </button>
          ))}
          <button className="btn peligro" onClick={() => onElegir('asi')}>
            Guardar tal cual (la bolsa queda en negativo)
          </button>
          <button className="btn" onClick={onCancelar}>Cancelar y revisar el monto</button>
        </div>
      </div>
    </div>
  )
}
