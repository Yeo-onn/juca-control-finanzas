import { useState } from 'react'
import useStore from './hooks/useStore'
import Header from './components/Header'
import BottomNav from './components/BottomNav'
import Footer from './components/Footer'
import Pronto from './components/Pronto'
import Inicio from './screens/Inicio'

const TITULOS = {
  inicio: ['Inicio', '¿Cuánto tengo ahorita?'],
  movimientos: ['Movimientos', 'Historial y calendario'],
  nuevo: ['Nuevo movimiento', 'Egreso, ingreso o transferencia'],
  cierre: ['Cierre del día', 'Venta, ganancia y dinero separado'],
  tarjetas: ['Tarjetas de crédito', 'Crédito disponible y compras a meses'],
  resumen: ['Resumen', 'Gráficas del mes'],
  ajustes: ['Ajustes', 'Cuentas, categorías y personal'],
}

export default function App() {
  const store = useStore()
  const { state } = store
  const [pantalla, setPantalla] = useState('inicio')
  const [init, setInit] = useState({})
  const [detalleId, setDetalleId] = useState(null)
  const [formKey, setFormKey] = useState(0)

  const ir = (p, extra = {}) => {
    setInit(extra)
    setDetalleId(null)
    setFormKey((k) => k + 1)
    setPantalla(p)
    window.scrollTo({ top: 0 })
  }

  const abrirDetalle = (id) => { setDetalleId(id); setPantalla('movimientos') }


  const [titulo, sub] = TITULOS[pantalla]

  return (
    <div className="app">
      <Header titulo={titulo} subtitulo={sub} onAjustes={() => ir('ajustes')} />
      <main className="contenido">
        {pantalla === 'inicio' && <Inicio state={state} onIr={ir} onAbrir={abrirDetalle} />}
        {pantalla === 'movimientos' && <Pronto nombre={titulo} />}
        {pantalla === 'nuevo' && <Pronto nombre={titulo} />}
        {pantalla === 'cierre' && <Pronto nombre={titulo} />}
        {pantalla === 'tarjetas' && <Pronto nombre={titulo} />}
        {pantalla === 'resumen' && <Pronto nombre={titulo} />}
        {pantalla === 'ajustes' && <Pronto nombre={titulo} />}
        <Footer />
      </main>
      <BottomNav actual={pantalla} onChange={ir} />
    </div>
  )
}
