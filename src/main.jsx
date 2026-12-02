import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles/base.css'
import './styles/layout.css'
import './styles/inicio.css'
import './styles/forms.css'
import './styles/tarjetas.css'
import './styles/movimientos.css'
import './styles/resumen.css'
import './styles/ajustes.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)
