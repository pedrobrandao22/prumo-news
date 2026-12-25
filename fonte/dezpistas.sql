-- Dez Pistas (prumonews.com.br/dezpistas): partidas, chat, ranking e cartas da turma, sem login.
-- Rodar uma vez no Supabase do Prumo: SQL Editor > New query > colar tudo > Run. Pode rodar de novo sem problema.
-- Não mexe em nenhuma tabela do Prumo: cria só a tabela dp_docs e duas funções com prefixo dp_.

create table if not exists public.dp_docs (
  path       text primary key
             check (path ~ '^(games|ranking|custom|reports)(/[A-Za-z0-9_.:-]{1,80}){1,3}$'),
  coll       text not null,
  data       jsonb not null default '{}'::jsonb
             check (jsonb_typeof(data) = 'object' and octet_length(data::text) < 400000),
  updated_at timestamptz not null default now()
);
create index if not exists dp_docs_coll on public.dp_docs (coll);
alter table public.dp_docs replica identity full;
alter table public.dp_docs enable row level security;

drop policy if exists dp_docs_select on public.dp_docs;
drop policy if exists dp_docs_insert on public.dp_docs;
drop policy if exists dp_docs_update on public.dp_docs;
drop policy if exists dp_docs_delete on public.dp_docs;
create policy dp_docs_select on public.dp_docs for select to anon, authenticated using (true);
create policy dp_docs_insert on public.dp_docs for insert to anon, authenticated with check (coll = regexp_replace(path, '/[^/]+$', ''));
create policy dp_docs_update on public.dp_docs for update to anon, authenticated using (true) with check (coll = regexp_replace(path, '/[^/]+$', ''));
create policy dp_docs_delete on public.dp_docs for delete to anon, authenticated using (path !~ '^ranking/');
grant select, insert, update, delete on public.dp_docs to anon, authenticated;

-- junta um pedaço novo no documento: objetos se misturam, null apaga o campo, o resto substitui
create or replace function public.dp_merge(a jsonb, b jsonb) returns jsonb
language plpgsql immutable as $$
declare k text; v jsonb; r jsonb := case when jsonb_typeof(a) = 'object' then a else '{}'::jsonb end;
begin
  for k, v in select * from jsonb_each(b) loop
    if v = 'null'::jsonb then
      r := r - k;
    elsif jsonb_typeof(v) = 'object' then
      r := jsonb_set(r, array[k], public.dp_merge(r -> k, v), true);
    else
      r := jsonb_set(r, array[k], v, true);
    end if;
  end loop;
  return r;
end $$;

-- atualiza um documento de uma vez só (sem perder jogadas que chegam juntas)
create or replace function public.dp_update(p_path text, p_patch jsonb) returns void
language sql security invoker as $$
  insert into public.dp_docs (path, coll, data)
  values (p_path, regexp_replace(p_path, '/[^/]+$', ''), public.dp_merge('{}'::jsonb, p_patch))
  on conflict (path) do update
    set data = public.dp_merge(public.dp_docs.data, p_patch), updated_at = now();
$$;
grant execute on function public.dp_merge(jsonb, jsonb) to anon, authenticated;
grant execute on function public.dp_update(text, jsonb) to anon, authenticated;

-- avisos ao vivo para os celulares
do $$ begin
  alter publication supabase_realtime add table public.dp_docs;
exception when duplicate_object then null;
end $$;

-- faxina: partidas paradas há mais de 30 dias saem sozinhas quando alguém cria uma partida nova
create or replace function public.dp_faxina() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.coll = 'games' then
    delete from public.dp_docs where path like 'games/%' and updated_at < now() - interval '30 days';
  end if;
  return new;
end $$;
drop trigger if exists dp_faxina on public.dp_docs;
create trigger dp_faxina after insert on public.dp_docs for each row execute function public.dp_faxina();
