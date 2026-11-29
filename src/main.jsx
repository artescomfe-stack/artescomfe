import React, { Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import './styles.css'
import './pages.css'
import './theme.css'
import { ShopProvider } from './shop.jsx'
import Layout from './Layout.jsx'
import Home from './pages/Home.jsx'
import Catalog from './pages/Catalog.jsx'
import About from './pages/About.jsx'
import Promotions from './pages/Promotions.jsx'
import Collection from './pages/Collection.jsx'
import NotFound from './pages/NotFound.jsx'

// Painel da loja: só é baixado quando alguém abre /painel-loja.
const AdminApp = lazy(() => import('./admin/AdminApp.jsx'))
// Produto e Entrar/Conta usam o supabase-js (login, avaliações, favoritos): baixados ao abrir a página,
// para a página inicial e o catálogo carregarem sem ele.
const Product = lazy(() => import('./pages/Product.jsx'))
const Login = lazy(() => import('./pages/Login.jsx'))

// Páginas do site:
//   /                     Início (prévia de tudo)
//   /produtos             Catálogo completo (?categoria=, ?busca=, filtros)
//   /produto/:slug        Página individual de cada imagem
//   /promocoes            Promoções
//   /colecao              Coleção (nome, textos e produtos no painel → Coleção)
//   /sobre                Sobre nós (+ #como-comprar)
//   /entrar               Login / criar conta / Minha conta
//   /painel-loja          Painel de administração (só contas admin)
createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ShopProvider>
        <Routes>
          <Route path="/painel-loja/*" element={<Suspense fallback={null}><AdminApp /></Suspense>} />
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="produtos" element={<Catalog />} />
            <Route path="produto/:slug" element={<Suspense fallback={null}><Product /></Suspense>} />
            <Route path="promocoes" element={<Promotions />} />
            <Route path="colecao" element={<Collection />} />
            <Route path="sobre" element={<About />} />
            <Route path="entrar" element={<Suspense fallback={null}><Login /></Suspense>} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </ShopProvider>
    </BrowserRouter>
  </React.StrictMode>
)
