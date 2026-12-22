import { createClient } from '@supabase/supabase-js'

let cliente

export function obterSupabase(ambiente = import.meta.env) {
  if (cliente) return cliente

  const url = ambiente.VITE_SUPABASE_URL?.trim()
  const chave = ambiente.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()
  if (!url || !chave) {
    throw new Error('Preencha as duas variáveis do Supabase em .env.local.')
  }
  if (!chave.startsWith('sb_publishable_')) {
    throw new Error('Use apenas a chave publicável do Supabase.')
  }

  cliente = createClient(url, chave)
  return cliente
}
