-- Foto de detalhe da página do produto (ao lado de "Sobre a imagem / Medidas…").
-- null = padrão (última foto, centralizada).
-- { "hidden": true }                       → não mostra a foto
-- { "path": "...", "x": 50, "y": 20, "zoom": 1.2 } → foto escolhida + enquadramento (x/y em %, zoom 1–3)
alter table public.products add column if not exists detail_photo jsonb;
