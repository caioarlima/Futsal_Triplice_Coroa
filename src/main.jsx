import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// A prévia da quadra também roda sem a configuração local do Supabase.
if (import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY) {
  import('./supabase.js')
    .then(({ obterSupabase }) => obterSupabase())
    .catch(() => console.error('Confira o .env.local com npm run test:supabase.'))
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
