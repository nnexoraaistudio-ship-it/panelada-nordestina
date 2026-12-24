-- Panelada Nordestina: pedidos, cardápio do dia e painel. Rodar UMA vez no SQL Editor do Supabase.
create table if not exists public.produtos (
  id serial primary key,
  nome text not null,
  variante text not null,
  preco numeric(8,2) not null check (preco >= 0),
  categoria text not null,
  dia boolean not null default false,   -- prato que não sai todo dia
  hoje boolean not null default true,   -- tem hoje? (só vale se dia = true)
  ativo boolean not null default true,
  unique (nome, variante)
);
create table if not exists public.pedidos (
  id bigint generated always as identity primary key,
  dia date not null default (now() at time zone 'America/Sao_Paulo')::date,
  numero int not null,
  criado_em timestamptz not null default now(),
  nome text,
  entrega text not null default 'Retirada no local',
  endereco text,
  obs text,
  itens jsonb not null,
  total numeric(9,2) not null,
  status text not null default 'novo' check (status in ('novo','preparando','pronto','entregue','cancelado')),
  unique (dia, numero)
);
alter table public.produtos enable row level security;
alter table public.pedidos enable row level security;
-- Cardápio: qualquer visitante lê; só a equipe (usuário logado) altera.
drop policy if exists produtos_ler on public.produtos;
create policy produtos_ler on public.produtos for select using (true);
drop policy if exists produtos_equipe on public.produtos;
create policy produtos_equipe on public.produtos for update to authenticated using (true) with check (true);
-- Pedidos: visitante NÃO lê nem grava direto; só cria pelo RPC abaixo. Equipe lê e atualiza.
drop policy if exists pedidos_ler on public.pedidos;
create policy pedidos_ler on public.pedidos for select to authenticated using (true);
drop policy if exists pedidos_atualizar on public.pedidos;
create policy pedidos_atualizar on public.pedidos for update to authenticated using (true) with check (true);
revoke all on public.pedidos from anon;
revoke insert, delete on public.produtos from anon, authenticated;

-- Criar pedido (o preço vem SEMPRE do banco, nunca do navegador).
create or replace function public.criar_pedido(p_nome text, p_entrega text, p_endereco text, p_obs text, p_itens jsonb)
returns table(numero int, total numeric) language plpgsql security definer set search_path = public as $$
declare
  v_item jsonb; v_prod produtos; v_total numeric := 0; v_lista jsonb := '[]'::jsonb;
  v_qtd int; v_num int; v_dia date := (now() at time zone 'America/Sao_Paulo')::date;
begin
  if p_itens is null or jsonb_typeof(p_itens) <> 'array' or jsonb_array_length(p_itens) = 0 or jsonb_array_length(p_itens) > 30 then
    raise exception 'pedido vazio ou grande demais';
  end if;
  if p_entrega not in ('Retirada no local','Entrega') then raise exception 'entrega inválida'; end if;
  for v_item in select * from jsonb_array_elements(p_itens) loop
    v_qtd := (v_item->>'qtd')::int;
    if v_qtd is null or v_qtd < 1 or v_qtd > 20 then raise exception 'quantidade inválida'; end if;
    select * into v_prod from produtos where nome = v_item->>'nome' and variante = v_item->>'variante' and ativo;
    if not found then raise exception 'item inexistente: %', v_item->>'nome'; end if;
    if v_prod.dia and not v_prod.hoje then raise exception 'hoje não tem: %', v_prod.nome; end if;
    v_total := v_total + v_prod.preco * v_qtd;
    v_lista := v_lista || jsonb_build_object('nome', v_prod.nome, 'variante', v_prod.variante, 'qtd', v_qtd, 'preco', v_prod.preco);
  end loop;
  perform pg_advisory_xact_lock(7001);
  select coalesce(max(p.numero),0)+1 into v_num from pedidos p where p.dia = v_dia;
  insert into pedidos(dia, numero, nome, entrega, endereco, obs, itens, total)
  values (v_dia, v_num, left(p_nome,80), p_entrega, left(p_endereco,200), left(p_obs,200), v_lista, v_total);
  return query select v_num, v_total;
end $$;
revoke all on function public.criar_pedido(text,text,text,text,jsonb) from public;
grant execute on function public.criar_pedido(text,text,text,text,jsonb) to anon, authenticated;

insert into public.produtos (nome, variante, preco, categoria, dia, hoje) values
 ('Panelada','M',18,'Marmitas',false,true),('Panelada','G',23,'Marmitas',false,true),
 ('Assado de panela','M',22,'Marmitas',true,true),('Assado de panela','G',27,'Marmitas',true,true),
 ('Frango ao molho','M',20,'Marmitas',true,true),('Frango ao molho','G',25,'Marmitas',true,true),
 ('Frango frito','M',20,'Marmitas',true,false),('Frango frito','G',25,'Marmitas',true,false),
 ('Bife de frango','M',20,'Marmitas',true,false),('Bife de frango','G',25,'Marmitas',true,false),
 ('Panelada (porção)','350 ml',18,'Porções',false,true),('Panelada (porção)','500 ml',23,'Porções',false,true),('Panelada (porção)','750 ml',35,'Porções',false,true),
 ('Porção de arroz','Porção',8,'Porções',false,true)
on conflict (nome, variante) do nothing;
