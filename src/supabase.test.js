import { expect, test } from 'vitest'
import { obterSupabase } from './supabase.js'

test('orienta como configurar o projeto sem credenciais locais', () => {
  expect(() => obterSupabase({})).toThrow('.env.local')
})

test('recusa chaves de servidor antes de criar o cliente', () => {
  expect(() => obterSupabase({
    VITE_SUPABASE_URL: 'https://exemplo.supabase.co',
    VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_secret_exemplo',
  })).toThrow('chave publicável')
})
