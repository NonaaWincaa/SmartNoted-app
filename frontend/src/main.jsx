import "remixicon/fonts/remixicon.css";
import "./styles/tokens.css";
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './styles/design-system.css'
import { getInitialLang } from './services/api'
import App from './App.jsx'

document.documentElement.lang = getInitialLang();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
