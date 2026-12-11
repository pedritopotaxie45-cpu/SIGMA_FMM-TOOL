-- SIGMA MODERATION · BETA 7.5
-- Ejecutar en Supabase Dashboard > SQL Editor después de habilitar Email/Password en Auth.
-- No pegues claves secretas en el sitio ni en GitHub.

begin;

create table if not exists public.sigma_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 2 and 24),
  role text not null default 'user' check (role in ('user','admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.sigma_sanctions (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  reason text not null check (char_length(btrim(reason)) between 3 and 240),
  starts_at timestamptz not null default now(),
  expires_at timestamptz,
  revoked_at timestamptz,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

alter table public.sigma_feedback add column if not exists user_id uuid references auth.users(id) on delete cascade;
alter table public.sigma_feedback add column if not exists autor text;
-- Limpieza autorizada: las publicaciones previas no están vinculadas a cuentas verificadas.
delete from public.sigma_feedback;
alter table public.sigma_feedback alter column user_id set not null;
alter table public.sigma_feedback alter column autor set not null;

create index if not exists sigma_sanctions_user_active_idx
  on public.sigma_sanctions(user_id, expires_at) where revoked_at is null;
create index if not exists sigma_feedback_user_created_idx
  on public.sigma_feedback(user_id, created_at desc);

create or replace function public.sigma_handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  chosen_name text;
begin
  chosen_name := coalesce(nullif(btrim(new.raw_user_meta_data->>'display_name'), ''), split_part(new.email, '@', 1));
  if char_length(btrim(chosen_name)) < 2 then chosen_name := 'Usuario'; end if;
  insert into public.sigma_profiles(id, display_name)
  values (new.id, left(chosen_name, 24))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists sigma_auth_user_created on auth.users;
create trigger sigma_auth_user_created
after insert on auth.users
for each row execute procedure public.sigma_handle_new_user();

create or replace function public.sigma_is_admin()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists(select 1 from public.sigma_profiles p where p.id = auth.uid() and p.role = 'admin');
$$;

create or replace function public.sigma_can_publish()
returns boolean language sql stable security definer set search_path = ''
as $$
  select auth.uid() is not null and not exists (
    select 1 from public.sigma_sanctions s
    where s.user_id = auth.uid() and s.revoked_at is null
      and (s.expires_at is null or s.expires_at > now())
  );
$$;

create or replace function public.sigma_admin_list_users(search_text text default '')
returns table(user_id uuid, email text, display_name text, created_at timestamptz, active_sanction boolean)
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.sigma_is_admin() then raise exception 'admin_required'; end if;
  return query
  select p.id, u.email::text, p.display_name, p.created_at,
    exists(select 1 from public.sigma_sanctions s where s.user_id=p.id and s.revoked_at is null and (s.expires_at is null or s.expires_at>now()))
  from public.sigma_profiles p join auth.users u on u.id=p.id
  where search_text='' or p.display_name ilike '%'||search_text||'%' or u.email ilike '%'||search_text||'%'
  order by p.created_at desc limit 100;
end;
$$;

create or replace function public.sigma_admin_sanction(target_user uuid, duration_hours integer, sanction_reason text)
returns bigint language plpgsql security definer set search_path = ''
as $$
declare new_id bigint;
begin
  if not public.sigma_is_admin() then raise exception 'admin_required'; end if;
  if target_user = auth.uid() then raise exception 'cannot_sanction_self'; end if;
  if duration_hours not in (1,24,168,720, -1) then raise exception 'invalid_duration'; end if;
  if char_length(btrim(sanction_reason)) not between 3 and 240 then raise exception 'invalid_reason'; end if;
  update public.sigma_sanctions set revoked_at=now()
   where user_id=target_user and revoked_at is null and (expires_at is null or expires_at>now());
  insert into public.sigma_sanctions(user_id,reason,expires_at,created_by)
   values(target_user,btrim(sanction_reason),
     case when duration_hours=-1 then null else now()+make_interval(hours=>duration_hours) end,
     auth.uid())
   returning id into new_id;
  return new_id;
end;
$$;


create or replace function public.sigma_admin_list_sanctions()
returns table(sanction_id bigint, user_id uuid, display_name text, reason text, expires_at timestamptz, created_at timestamptz)
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.sigma_is_admin() then raise exception 'admin_required'; end if;
  return query
  select s.id, s.user_id, p.display_name, s.reason, s.expires_at, s.created_at
  from public.sigma_sanctions s
  join public.sigma_profiles p on p.id=s.user_id
  where s.revoked_at is null and (s.expires_at is null or s.expires_at>now())
  order by s.created_at desc;
end;
$$;

create or replace function public.sigma_admin_revoke_sanction(target_sanction bigint)
returns boolean language plpgsql security definer set search_path = ''
as $$
begin
  if not public.sigma_is_admin() then raise exception 'admin_required'; end if;
  update public.sigma_sanctions set revoked_at=now()
   where id=target_sanction and revoked_at is null;
  return found;
end;
$$;

alter table public.sigma_profiles enable row level security;
alter table public.sigma_sanctions enable row level security;
alter table public.sigma_feedback enable row level security;

drop policy if exists sigma_profiles_read on public.sigma_profiles;
create policy sigma_profiles_read on public.sigma_profiles for select to authenticated
using (id=auth.uid() or public.sigma_is_admin());
drop policy if exists sigma_profiles_update_self on public.sigma_profiles;
create policy sigma_profiles_update_self on public.sigma_profiles for update to authenticated
using (id=auth.uid()) with check (id=auth.uid() and role='user');

drop policy if exists sigma_sanctions_read_admin on public.sigma_sanctions;
create policy sigma_sanctions_read_admin on public.sigma_sanctions for select to authenticated
using (public.sigma_is_admin());

drop policy if exists sigma_feedback_read_public on public.sigma_feedback;
create policy sigma_feedback_read_public on public.sigma_feedback for select to anon, authenticated using (true);
drop policy if exists sigma_feedback_insert_owner on public.sigma_feedback;
create policy sigma_feedback_insert_owner on public.sigma_feedback for insert to authenticated
with check (user_id=auth.uid() and public.sigma_can_publish() and char_length(btrim(autor)) between 2 and 24);
drop policy if exists sigma_feedback_delete_admin on public.sigma_feedback;
create policy sigma_feedback_delete_admin on public.sigma_feedback for delete to authenticated
using (public.sigma_is_admin());

grant execute on function public.sigma_is_admin() to authenticated;
grant execute on function public.sigma_can_publish() to authenticated;
grant execute on function public.sigma_admin_list_users(text) to authenticated;
grant execute on function public.sigma_admin_sanction(uuid,integer,text) to authenticated;
grant execute on function public.sigma_admin_list_sanctions() to authenticated;
grant execute on function public.sigma_admin_revoke_sanction(bigint) to authenticated;

grant select on public.sigma_feedback to anon, authenticated;
grant insert, delete on public.sigma_feedback to authenticated;
grant select, update on public.sigma_profiles to authenticated;
grant select on public.sigma_sanctions to authenticated;

commit;

-- PASO FINAL DE CONFIGURACIÓN ADMINISTRADOR:
-- 1) Registrá tu cuenta con tu correo en la página.
-- 2) Reemplazá el correo de abajo y ejecutá esta sentencia por separado:
-- update public.sigma_profiles p set role='admin'
-- from auth.users u where p.id=u.id and lower(u.email)=lower('TU_CORREO_ADMIN');
-- No compartas tu contraseña ni la clave service_role.
