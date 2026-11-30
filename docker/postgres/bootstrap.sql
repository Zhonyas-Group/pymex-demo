create extension if not exists pgcrypto;

do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then
    create role anon nologin noinherit;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then
    create role authenticated nologin noinherit;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticator') then
    create role authenticator login noinherit;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'app_auth_admin') then
    create role app_auth_admin login noinherit;
  end if;
end
$$;

alter role authenticator password :'app_password';
alter role app_auth_admin password :'app_password';
grant anon, authenticated to authenticator;

create schema if not exists auth;
revoke all on schema auth from public, anon, authenticated, authenticator;
grant usage on schema auth to app_auth_admin;

create table if not exists auth.users (
  instance_id uuid,
  id uuid primary key default gen_random_uuid(),
  aud text,
  role text,
  email text not null,
  encrypted_password text not null,
  confirmed_at timestamptz,
  raw_app_meta_data jsonb not null default '{}'::jsonb,
  raw_user_meta_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  confirmation_token text not null default '',
  recovery_token text not null default '',
  email_change_token text not null default '',
  email_change text not null default ''
);

create unique index if not exists users_email_unique on auth.users(lower(email));
grant select, insert, update, delete on auth.users to app_auth_admin;

create or replace function auth.uid()
returns uuid
language sql
stable
as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid;
$$;

create or replace function auth.role()
returns text
language sql
stable
as $$
  select nullif(current_setting('request.jwt.claim.role', true), '');
$$;

grant usage on schema auth to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;
grant execute on function auth.role() to anon, authenticated;
