import { createClient } from '@supabase/supabase-js'
import { announceSupabase } from './supabaseLazy.js'

// Conexão com o Supabase (banco, login e fotos). Valores em /.env
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const supabase = url && key
  ? createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } })
  : null

if (!supabase) console.warn('Supabase não configurado: o site usa o catálogo local (src/products.js).')

// Avisa a loja (shop.jsx: login, favoritos) assim que o cliente existe, seja qual for a página que o baixou.
announceSupabase(supabase)
