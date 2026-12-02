import { EQUIPO } from '../data/equipo'

export default function Footer() {
  return (
    <footer className="app-footer">
      <p className="f-title">{EQUIPO.proyecto} · Proyecto final</p>
      <p>{EQUIPO.materia}</p>
      <p>Profesor: {EQUIPO.profesor} · Calendario {EQUIPO.calendario}</p>
      <p>{EQUIPO.escuela}</p>
      <p className="f-int">{EQUIPO.integrantes.join(' · ')}</p>
    </footer>
  )
}
