import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles.css'

createRoot(document.getElementById('root')).render(<App />)

// Offline-App: Service Worker nur auf der echten Website registrieren (nicht in einer Vorschau)
try {
  if ('serviceWorker' in navigator && window.self === window.top && location.protocol === 'https:') {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}))
  }
} catch { /* ignorieren */ }
