import { defineConfig, loadEnv } from 'vite'

const SITE = 'https://artescomfe.com.br'
const PAGES = ['/', '/produtos', '/promocoes', '/colecao', '/sobre']

// Gera dist/sitemap.xml a cada build com as páginas fixas + uma página por produto ativo
// (lidos do Supabase com a chave pública; se o banco não responder, sai só com as páginas fixas).
function sitemap(env) {
  return {
    name: 'artescomfe-sitemap',
    apply: 'build',
    async generateBundle() {
      let slugs = []
      const url = env.VITE_SUPABASE_URL, key = env.VITE_SUPABASE_PUBLISHABLE_KEY
      if (url && key) {
        try {
          const res = await fetch(`${url}/rest/v1/products?select=slug&active=eq.true&order=sort_order,name`, { headers: { apikey: key, Authorization: `Bearer ${key}` } })
          if (res.ok) slugs = (await res.json()).map(r => r.slug).filter(Boolean)
          else this.warn(`sitemap: Supabase respondeu ${res.status}`)
        } catch (error) { this.warn(`sitemap: sem produtos (${error.message})`) }
      }
      const urls = [...PAGES, ...slugs.map(s => `/produto/${encodeURIComponent(s)}`)]
      const body = urls.map(path => `  <url><loc>${SITE}${path}</loc></url>`).join('\n')
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n` })
    },
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [sitemap(loadEnv(mode, process.cwd(), 'VITE_'))],
}))
