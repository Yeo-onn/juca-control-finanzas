import { useEffect, useState } from 'react'
import useStore from './hooks/useStore'
import Header from './components/Header'
import BottomNav from './components/BottomNav'
import Footer from './components/Footer'
import Inicio from './screens/Inicio'
import Movimientos from './screens/Movimientos'
import Nuevo from './screens/Nuevo'
import Cierre from './screens/Cierre'
import Tarjetas from './screens/Tarjetas'
import Resumen from './screens/Resumen'
import Ajustes from './screens/Ajustes'
import Guia from './components/Guia'

const TITULOS = {
  inicio: ['Inicio', '¿Cuánto tengo ahorita?'],
  movimientos: ['Movimientos', 'Historial y calendario'],
  nuevo: ['Nuevo movimiento', 'Gasto, ingreso o transferencia'],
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
  const [guia, setGuia] = useState(() => {
    try { return !localStorage.getItem('juca-guia-vista') } catch (e) { return false }
  })
  const [tema, setTema] = useState(() => {
    try {
      const g = localStorage.getItem('juca-tema')
      if (g) return g
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro'
    } catch (e) { return 'claro' }
  })
  useEffect(() => {
    document.documentElement.dataset.tema = tema
    try { localStorage.setItem('juca-tema', tema) } catch (e) { /* sin almacenamiento */ }
  }, [tema])
  const cerrarGuia = () => {
    setGuia(false)
    try { localStorage.setItem('juca-guia-vista', '1') } catch (e) { /* sin almacenamiento */ }
  }

  const ir = (p, extra = {}) => {
    setInit(extra)
    setDetalleId(null)
    setFormKey((k) => k + 1)
    setPantalla(p)
    window.scrollTo({ top: 0 })
  }

  const abrirDetalle = (id) => { setDetalleId(id); setPantalla('movimientos') }


  const guardarMovimiento = (m, editId) => {
    if (editId) store.actualizarMovimiento(editId, m)
    else store.agregarMovimiento(m)
    ir('movimientos')
  }


  const [titulo, sub] = TITULOS[pantalla]

  return (
    <div className="app">
      <Header titulo={titulo} subtitulo={sub} onAjustes={() => ir('ajustes')} onAyuda={() => setGuia(true)} tema={tema} onTema={() => setTema(tema === 'oscuro' ? 'claro' : 'oscuro')} />
      <main className="contenido">
        {pantalla === 'inicio' && <Inicio state={state} onIr={ir} onAbrir={abrirDetalle} />}
        {pantalla === 'movimientos' && (
          <Movimientos
            state={state}
            detalleId={detalleId}
            onAbrir={setDetalleId}
            onCerrar={() => setDetalleId(null)}
            onEditar={(m) => ir('nuevo', { mov: m })}
            onEliminar={(id) => { store.eliminarMovimiento(id); setDetalleId(null) }}
          />
        )}
        {pantalla === 'nuevo' && <Nuevo key={formKey} state={state} init={init} onGuardar={guardarMovimiento} actions={store} />}
        {pantalla === 'cierre' && <Cierre state={state} onGuardar={store.agregarCierre} />}
        {pantalla === 'tarjetas' && <Tarjetas state={state} onIr={ir} actions={store} />}
        {pantalla === 'resumen' && <Resumen state={state} />}
        {pantalla === 'ajustes' && <Ajustes state={state} actions={store} />}
        <Footer />
      </main>
      <BottomNav actual={pantalla} onChange={ir} />
      {guia && <Guia onCerrar={cerrarGuia} />}
    </div>
  )
}
