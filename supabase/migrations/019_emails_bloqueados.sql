-- Emails bloqueados: no pueden ingresar ni registrarse.
-- La lista se carga directamente en la base (no se escriben emails en el repositorio).
create table if not exists public.emails_bloqueados (
  email text primary key check (email = lower(trim(email))),
  creado_en timestamptz not null default now()
);
alter table public.emails_bloqueados enable row level security;
revoke all on public.emails_bloqueados from anon, authenticated;

create or replace function public.rechazar_email_bloqueado()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from public.emails_bloqueados b where b.email = lower(trim(new.email))) then
    raise exception 'Este email no está habilitado para ingresar a Sentir.';
  end if;
  return new;
end;
$$;
revoke execute on function public.rechazar_email_bloqueado() from public, anon, authenticated;

drop trigger if exists trg_email_bloqueado on public.miembros;
create trigger trg_email_bloqueado before insert or update of email on public.miembros
  for each row execute function public.rechazar_email_bloqueado();
drop trigger if exists trg_email_bloqueado on public.nomembros;
create trigger trg_email_bloqueado before insert or update of email on public.nomembros
  for each row execute function public.rechazar_email_bloqueado();

-- buscar_email_registrado: mismo cuerpo, con el control de bloqueo al principio
do $do$
declare d text; n text;
begin
  d := pg_get_functiondef('public.buscar_email_registrado(text)'::regprocedure);
  if d like '%emails_bloqueados%' then return; end if;
  n := regexp_replace(d, '\mbegin\M', $r$begin
  if exists (select 1 from public.emails_bloqueados b where b.email = lower(trim(p_email))) then
    return json_build_object('encontrado', false, 'bloqueado', true);
  end if;
$r$, 'i');
  if n = d then raise exception 'no se pudo modificar buscar_email_registrado'; end if;
  execute n;
end;
$do$;
