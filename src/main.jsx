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
