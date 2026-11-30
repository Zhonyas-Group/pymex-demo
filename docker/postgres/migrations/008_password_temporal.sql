-- Las contraseñas creadas o restauradas por soporte son temporales.
-- El usuario debe reemplazarlas antes de acceder a cualquier dato operativo.

alter table auth.users
  add column if not exists must_change_password boolean not null default false;

comment on column auth.users.must_change_password is
  'True cuando soporte creó/restauró la contraseña y el usuario aún no la reemplazó.';
