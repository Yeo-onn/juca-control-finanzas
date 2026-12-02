import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/dm-sans'
import './styles/base.css'
import './styles/layout.css'
import './styles/inicio.css'
import './styles/forms.css'
import './styles/tarjetas.css'
import './styles/movimientos.css'
import './styles/resumen.css'
import './styles/ajustes.css'
import './styles/tema.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)

// Permite instalar JuCa en el celular y abrirla sin internet
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => { /* sin soporte: la app sigue funcionando normal */ })
  })
}
