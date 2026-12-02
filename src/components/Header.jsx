import Icon from './Icon'

export default function Header({ titulo, subtitulo, onAjustes, onAyuda, tema, onTema }) {
  return (
    <header className="app-header">
      <div className="header-top">
        <div>
          <p className="marca"><img className="logo-juca" src="/icon.svg" alt="" width="28" height="28" />JuCa<small>Control de finanzas</small></p>
          <h1>{titulo}</h1>
          {subtitulo && <p className="sub">{subtitulo}</p>}
        </div>
        <div className="header-botones">
          <button className="header-btn" onClick={onTema} aria-label={tema === 'oscuro' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}>
            {tema === 'oscuro'
              ? <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
              : <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>}
          </button>
          <button className="header-btn" onClick={onAyuda} aria-label="Cómo usar JuCa">?</button>
          <button className="header-btn" onClick={onAjustes} aria-label="Ajustes">
            <Icon name="gear" size={20} />
          </button>
        </div>
      </div>
    </header>
  )
}
