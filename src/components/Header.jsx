import Icon from './Icon'

export default function Header({ titulo, subtitulo, onAjustes, onAyuda }) {
  return (
    <header className="app-header">
      <div className="header-top">
        <div>
          <p className="marca">JuCa<small>Control de finanzas</small></p>
          <h1>{titulo}</h1>
          {subtitulo && <p className="sub">{subtitulo}</p>}
        </div>
        <div className="header-botones">
          <button className="header-btn" onClick={onAyuda} aria-label="Cómo usar JuCa">?</button>
          <button className="header-btn" onClick={onAjustes} aria-label="Ajustes">
            <Icon name="gear" size={20} />
          </button>
        </div>
      </div>
    </header>
  )
}
