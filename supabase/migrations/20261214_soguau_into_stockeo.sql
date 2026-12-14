-- Soguau -> stockeo-db (tablas con prefijo soguau_). Idempotente. No toca objetos de Stockeo.
create extension if not exists "pgcrypto";

create table if not exists public.soguau_store_settings (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  eslogan text,
  dominio text not null default 'https://soguau.com',
  logo_url text,
  theme_key text not null default 'so-guau',
  whatsapp text,
  pago_movil jsonb default '{}'::jsonb,
  binance jsonb default '{}'::jsonb,
  transferencia jsonb default '{}'::jsonb,
  prompt_bot text,
  email text,
  telefono text,
  direccion text,
  horario text,
  instagram_url text,
  tiktok_url text,
  facebook_url text,
  footer_descripcion text,
  created_at timestamptz not null default now()
);

create table if not exists public.soguau_departments (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  nombre text not null,
  subtitulo text,
  orden int not null default 0,
  activo boolean not null default true
);

create table if not exists public.soguau_product_formats (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  nombre text not null,
  display_mode text not null default 'rack' check (display_mode in ('rack','shelf')),
  orden int not null default 0,
  activo boolean not null default true
);

create table if not exists public.soguau_blank_stock (
  id uuid primary key default gen_random_uuid(),
  format_id uuid not null references public.soguau_product_formats(id) on delete cascade,
  color text not null,
  talla text,
  in_stock boolean not null default true,
  unique (format_id, color, talla)
);

create table if not exists public.soguau_products (
  id uuid primary key default gen_random_uuid(),
  department_id uuid references public.soguau_departments(id) on delete set null,
  format_id uuid references public.soguau_product_formats(id) on delete set null,
  nombre text not null,
  precio_usd numeric(10,2) not null check (precio_usd >= 0),
  badge text,
  foto_perfil_url text,
  foto_frente_url text,
  foto_espalda_url text,
  colores_json jsonb not null default '[]'::jsonb,
  es_personalizable boolean not null default false,
  activo boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists soguau_products_department_id_idx on public.soguau_products (department_id);
create index if not exists soguau_products_format_id_idx on public.soguau_products (format_id);
create index if not exists soguau_products_created_at_idx on public.soguau_products (created_at desc);

create table if not exists public.soguau_hero_slides (
  id uuid primary key default gen_random_uuid(),
  media_type text not null default 'image' check (media_type in ('image','video')),
  media_url text not null,
  titulo text,
  subtitulo text,
  cta_texto text,
  cta_link text,
  orden int not null default 0,
  activo boolean not null default true
);

create table if not exists public.soguau_custom_templates (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  modo text not null check (modo in ('gema','torre','editorial','libre')),
  imagen_referencia_url text,
  prompt_sistema text,
  max_fotos int not null default 1,
  activo boolean not null default true,
  slug text,
  descripcion text
);
create unique index if not exists soguau_custom_templates_slug_key on public.soguau_custom_templates (slug);

create table if not exists public.soguau_orders (
  id uuid primary key default gen_random_uuid(),
  cliente_nombre text not null,
  cliente_whatsapp text not null,
  cliente_email text,
  cliente_direccion text,
  items_json jsonb not null default '[]'::jsonb,
  total_usd numeric(10,2) not null,
  tasa_bcv numeric(14,4) not null,
  total_bs numeric(16,2) not null,
  metodo_pago text,
  referencia text,
  comprobante_url text,
  estado text not null default 'por_verificar' check (estado in ('por_verificar','confirmado','en_taller','enviado')),
  created_at timestamptz not null default now(),
  codigo text,
  metodo_entrega text,
  ciudad_estado text
);
create unique index if not exists soguau_orders_codigo_key on public.soguau_orders (codigo);
create index if not exists soguau_orders_created_at_idx on public.soguau_orders (created_at desc);

create table if not exists public.soguau_ai_leads (
  id uuid primary key default gen_random_uuid(),
  nombre text,
  whatsapp text,
  ip_hash text not null,
  generaciones_usadas int not null default 0,
  ultima_generacion_at timestamptz
);
create index if not exists soguau_ai_leads_ip_hash_idx on public.soguau_ai_leads (ip_hash);

-- RLS en todas las tablas
alter table public.soguau_store_settings enable row level security;
alter table public.soguau_departments enable row level security;
alter table public.soguau_product_formats enable row level security;
alter table public.soguau_blank_stock enable row level security;
alter table public.soguau_products enable row level security;
alter table public.soguau_hero_slides enable row level security;
alter table public.soguau_custom_templates enable row level security;
alter table public.soguau_orders enable row level security;
alter table public.soguau_ai_leads enable row level security;

-- Lectura publica solo en catalogo / configuracion publica
create policy "soguau public read store_settings" on public.soguau_store_settings for select to anon, authenticated using (true);
create policy "soguau public read departments" on public.soguau_departments for select to anon, authenticated using (activo);
create policy "soguau public read product_formats" on public.soguau_product_formats for select to anon, authenticated using (activo);
create policy "soguau public read blank_stock" on public.soguau_blank_stock for select to anon, authenticated using (true);
create policy "soguau public read products" on public.soguau_products for select to anon, authenticated using (activo);
create policy "soguau public read hero_slides" on public.soguau_hero_slides for select to anon, authenticated using (activo);
create policy "soguau public read custom_templates" on public.soguau_custom_templates for select to anon, authenticated using (activo);
-- soguau_orders y soguau_ai_leads: sin politicas => solo service_role. Escrituras solo via service_role (API routes).

-- Buckets (prefijo soguau-). media y studio-previews son publicos (getPublicUrl no requiere policy en storage.objects).
insert into storage.buckets (id, name, public) values ('soguau-comprobantes', 'soguau-comprobantes', false) on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('soguau-artes-personalizados', 'soguau-artes-personalizados', false) on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('soguau-media', 'soguau-media', true) on conflict (id) do nothing;
insert into storage.buckets (id, name, public, file_size_limit) values ('soguau-studio-previews', 'soguau-studio-previews', true, 2097152) on conflict (id) do nothing;

-- Seed
insert into public.soguau_store_settings (nombre, eslogan, dominio, theme_key, prompt_bot)
select 'So Guau', 'Moda que deja huellas', 'https://soguau.com', 'so-guau',
       'Eres el asistente de So Guau, tienda de moda para mascotas y sus dueños. Responde en español, cálido y breve.'
where not exists (select 1 from public.soguau_store_settings);

insert into public.soguau_departments (slug, nombre, subtitulo, orden) values
  ('frenchies', 'Frenchies', 'Para los dueños de bulldogs franceses', 1),
  ('perros', 'Perros', 'Moda para tu mejor amigo', 2),
  ('gatos', 'Gatos', 'Elegancia felina', 3),
  ('exoticos', 'Exóticos', 'Mascotas fuera de lo común', 4),
  ('navidad-peluda', 'Navidad Peluda', 'Edición festiva', 5)
on conflict (slug) do nothing;

insert into public.soguau_product_formats (slug, nombre, display_mode, orden) values
  ('franelas', 'Franelas', 'rack', 1),
  ('hoodies', 'Hoodies', 'rack', 2),
  ('gorras', 'Gorras', 'shelf', 3),
  ('tazas', 'Tazas', 'shelf', 4),
  ('coolers', 'Coolers', 'shelf', 5)
on conflict (slug) do nothing;

insert into public.soguau_custom_templates (slug, nombre, descripcion, modo, max_fotos, prompt_sistema) values
  ('estilo-gema', 'Estilo GEMA', 'Mitad nombre + mitad rostro', 'gema', 1,
   'Create a stylized split-portrait print: the left half of the pet face rendered as a clean illustration and the pet name in tall vertical uppercase letters merged with it. Keep the exact species, markings and colors of the pet in the photo.'),
  ('torre-de-mascotas', 'Torre de Mascotas', 'Less people, more dogs', 'torre', 3,
   'Create a clean illustrated vertical stack (tower) of the pets from the photos, one on top of another, in a modern flat illustration style. Keep the exact species, markings and colors of each pet. Optional short text above or below.'),
  ('editorial-pet-parent', 'Editorial Pet Parent', 'Cat Mom / Dog Dad en alto contraste', 'editorial', 1,
   'Create a high-contrast editorial graphic of the pet in the photo with large repeated background typography and the custom text prominently integrated. Keep the exact species and markings of the pet.'),
  ('diseno-libre', 'Diseño Libre DTF', 'Sube tu propia imagen o logo', 'libre', 1,
   'Clean up the uploaded image or logo for DTF printing: isolate the subject, sharpen edges and keep the original design and colors faithful without adding new elements.')
on conflict (slug) do nothing;
