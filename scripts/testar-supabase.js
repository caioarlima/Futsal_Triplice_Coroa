import { loadEnv } from 'vite'
import { obterSupabase } from '../src/supabase.js'

const ambiente = loadEnv('development', process.cwd(), 'VITE_SUPABASE_')

try {
  obterSupabase(ambiente)

  // O projeto ainda não tem tabelas. O Auth permite verificar a chave sem fazer login.
  const resposta = await fetch(new URL('/auth/v1/settings', ambiente.VITE_SUPABASE_URL), {
    headers: { apikey: ambiente.VITE_SUPABASE_PUBLISHABLE_KEY.trim() },
    signal: AbortSignal.timeout(15000),
    redirect: 'error',
  })
  if (!resposta.ok) throw new Error(`O Supabase respondeu com HTTP ${resposta.status}.`)
  const dados = await resposta.json()
  if (typeof dados.disable_signup !== 'boolean') throw new Error('Resposta inesperada do Auth.')

  console.log('Supabase conectado. O Auth aceitou a chave pública. Nenhum dado foi gravado.')
} catch (erro) {
  console.error('Falha ao verificar a conexão.', erro.message)
  process.exitCode = 1
}
