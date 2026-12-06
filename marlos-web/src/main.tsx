import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/source-sans-3/400.css'
import '@fontsource/source-sans-3/500.css'
import '@fontsource/source-sans-3/600.css'
import '@fontsource/source-sans-3/700.css'
import '@fontsource/source-sans-3/400-italic.css'
import '@fontsource/source-sans-3/500-italic.css'
import './estilos/tokens.css'
import './estilos/base.css'
import { App } from './App'

const tema = new URLSearchParams(window.location.search).get('tema')
if (tema === 'oscuro' || tema === 'claro') document.documentElement.dataset.tema = tema

createRoot(document.getElementById('raiz')!).render(<StrictMode><App /></StrictMode>)
