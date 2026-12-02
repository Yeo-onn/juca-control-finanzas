import { useState } from 'react'
import Icon from '../components/Icon'
import AjustesCuentas from '../components/AjustesCuentas'
import AjustesCategorias from '../components/AjustesCategorias'
import AjustesPersonal from '../components/AjustesPersonal'
import { aCSV } from '../utils/finanzas'

const SECCIONES = [['cuentas', 'Cuentas'], ['categorias', 'Categorías'], ['personal', 'Personal'], ['datos', 'Datos']]

export default function Ajustes({ state, actions }) {
  const [sec, setSec] = useState('cuentas')

  const exportar = () => {
    const blob = new Blob([aCSV(state.movimientos)], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'movimientos-juca.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <div className="segmentos">
        {SECCIONES.map(([id, label]) => <button key={id} className={sec === id ? 'on' : ''} onClick={() => setSec(id)}>{label}</button>)}
      </div>
      {sec === 'cuentas' && <AjustesCuentas state={state} actions={actions} />}
      {sec === 'categorias' && <AjustesCategorias state={state} actions={actions} />}
      {sec === 'personal' && <AjustesPersonal state={state} actions={actions} />}
      {sec === 'datos' && (
        <section className="card">
          <h2 style={{ marginBottom: 10 }}>Datos</h2>
          <p className="ayuda" style={{ marginBottom: 12 }}>Tus datos se guardan solo en este navegador.</p>
          <div className="quick">
            <button className="btn" onClick={exportar}><Icon name="down" size={18} /> Exportar CSV</button>
            <button className="btn peligro" onClick={() => { if (window.confirm('Se borrarán tus datos y volverán los de ejemplo. ¿Continuar?')) actions.restaurar() }}>Restaurar demo</button>
          </div>
        </section>
      )}
    </>
  )
}
