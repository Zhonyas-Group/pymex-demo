-- Invalida los JWT emitidos antes de un restablecimiento de contrasena.
-- Aplicar manualmente como administrador de PostgreSQL antes de desplegar
-- la version del servidor que utiliza auth.users.session_version.

alter table auth.users
  add column if not exists session_version integer not null default 0;

comment on column auth.users.session_version is
  'Version de sesiones JWT; incrementarla revoca todos los tokens anteriores del usuario.';
