import React, { useRef } from 'react'
import { Eye, EyeOff, Move, RotateCcw } from 'lucide-react'

// Foto de detalhe da página do produto (ao lado de "Sobre a imagem / Medidas e cuidados…").
// No site ela aparece em paisagem 4 × 3, então a foto retrato (4 × 5) é cortada: aqui a dona
// escolhe qual foto usar, arrasta para enquadrar (ex.: mostrar o rosto), aproxima com o zoom
// ou retira a foto da página.
//
// value (no formulário): { hidden, index, x, y, zoom }
//   index = posição na lista de fotos (-1 = a última, padrão); x/y = ponto focal em %; zoom 1–3.

export const DETAIL_DEFAULT = { hidden: false, index: -1, x: 50, y: 50, zoom: 1 }

// Mesmo cálculo do site (src/pages/Product.jsx): ponto focal + zoom a partir dele.
export const detailStyle = ({ x, y, zoom }) => ({
  objectPosition: `${x}% ${y}%`,
  transformOrigin: `${x}% ${y}%`,
  '--detail-zoom': zoom,
})

const clamp = (n, min, max) => Math.min(max, Math.max(min, n))
const srcOf = photo => photo?.preview || photo?.thumb_path || photo?.path

export default function DetailPhoto({ value, photos, onChange }) {
  const frame = useRef(null)
  const drag = useRef(null)
  const v = { ...DETAIL_DEFAULT, ...value }
  const set = patch => onChange({ ...v, ...patch })
  const index = v.index >= 0 && v.index < photos.length ? v.index : photos.length - 1
  const photo = photos[index]

  // Arrastar a foto: mover para cima mostra a parte de baixo e vice-versa (como num celular).
  const down = e => {
    if (!photo) return
    e.preventDefault()
    frame.current.setPointerCapture(e.pointerId)
    const box = frame.current.getBoundingClientRect()
    drag.current = { px: e.clientX, py: e.clientY, x: v.x, y: v.y, w: box.width, h: box.height }
  }
  const move = e => {
    const d = drag.current
    if (!d) return
    // Sensibilidade maior com zoom: cada pixel arrastado move menos da imagem.
    const k = 140 / v.zoom
    set({ x: Math.round(clamp(d.x - (e.clientX - d.px) / d.w * k, 0, 100)), y: Math.round(clamp(d.y - (e.clientY - d.py) / d.h * k, 0, 100)) })
  }
  const up = () => { drag.current = null }
  const key = e => {
    const step = e.shiftKey ? 10 : 2
    const map = { ArrowLeft: { x: v.x - step }, ArrowRight: { x: v.x + step }, ArrowUp: { y: v.y - step }, ArrowDown: { y: v.y + step } }
    if (!map[e.key]) return
    e.preventDefault()
    const p = map[e.key]
    set({ ...('x' in p ? { x: clamp(p.x, 0, 100) } : {}), ...('y' in p ? { y: clamp(p.y, 0, 100) } : {}) })
  }

  return (
    <div className="adm-detail-photo">
      <div className="adm-detail-photo-top">
        <div className="adm-segmented adm-seg-compact" role="radiogroup" aria-label="Foto de detalhe no site">
          <button type="button" role="radio" aria-checked={!v.hidden} className={!v.hidden ? 'active' : ''} onClick={() => set({ hidden: false })}><Eye /> Mostrar</button>
          <button type="button" role="radio" aria-checked={v.hidden} className={v.hidden ? 'active' : ''} onClick={() => set({ hidden: true })}><EyeOff /> Retirar</button>
        </div>
        {!v.hidden && photo && (
          <button type="button" className="adm-btn ghost small" onClick={() => set({ x: 50, y: 50, zoom: 1 })}><RotateCcw /> Centralizar</button>
        )}
      </div>

      {v.hidden ? (
        <p className="adm-hint">A página do produto mostra só as abas (Sobre a imagem, Medidas…), sem a foto ao lado.</p>
      ) : !photo ? (
        <p className="adm-hint">Adicione fotos ao produto para escolher a foto de detalhe.</p>
      ) : (
        <>
          <div
            ref={frame}
            className="adm-detail-frame"
            tabIndex={0}
            role="application"
            aria-label="Enquadramento da foto de detalhe. Arraste ou use as setas do teclado."
            onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
            onKeyDown={key}
          >
            <img src={srcOf(photo)} alt="" draggable={false} style={detailStyle(v)} />
            <span className="adm-detail-caption">Fé em cada detalhe</span>
            <span className="adm-detail-drag"><Move /> Arraste para enquadrar</span>
          </div>

          <label className="adm-detail-zoom">
            <span>Zoom</span>
            <input type="range" min="1" max="3" step="0.05" value={v.zoom} onChange={e => set({ zoom: Number(e.target.value) })} />
            <b>{Math.round(v.zoom * 100)}%</b>
          </label>

          {photos.length > 1 && (
            <div className="adm-detail-pick">
              <span>Qual foto usar</span>
              <div>
                {photos.map((p, i) => (
                  <button key={p.id || p.key || p.path || i} type="button" className={i === index ? 'active' : ''} aria-pressed={i === index}
                    onClick={() => set({ index: i === photos.length - 1 ? -1 : i, x: 50, y: 50, zoom: 1 })} aria-label={`Usar a foto ${i + 1}`}>
                    <img src={srcOf(p)} alt="" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
