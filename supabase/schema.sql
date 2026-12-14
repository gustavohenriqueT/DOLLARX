-- Cole este arquivo inteiro em Supabase > SQL Editor > Run.

create table if not exists public.products (
	id uuid primary key default gen_random_uuid(),
	name text not null,
	description text not null default '',
	category text not null,
	price numeric(10, 2) not null check (price >= 0),
	sizes text[] not null default '{}',
	images text[] not null default '{}',
	available boolean not null default true,
	is_new boolean not null default false,
	created_at timestamptz not null default now()
);

alter table public.products enable row level security;

-- Qualquer pessoa vê o catálogo.
create policy "catalogo publico" on public.products
	for select using (true);

-- Só o dono logado cria, edita e exclui.
create policy "dono escreve" on public.products
	for all to authenticated using (true) with check (true);

-- Pasta pública para as fotos.
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

create policy "fotos publicas" on storage.objects
	for select using (bucket_id = 'product-images');

create policy "dono envia fotos" on storage.objects
	for insert to authenticated with check (bucket_id = 'product-images');

create policy "dono apaga fotos" on storage.objects
	for delete to authenticated using (bucket_id = 'product-images');
