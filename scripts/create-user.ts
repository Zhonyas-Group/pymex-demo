/**
 * Reemplaza el flujo "Supabase Dashboard -> Authentication -> Add user":
 * crea un usuario directo en auth.users, tabla propia provisionada por
 * docker/postgres/bootstrap.sql. Conecta como app_auth_admin, el único rol
 * de la aplicación con acceso a ese esquema.
 *
 * Uso:
 *   npx tsx scripts/create-user.ts correo@ejemplo.com "contraseña"
 *
 * Requiere el contenedor `db` levantado y accesible en localhost (el puerto
 * expuesto por docker-compose.yml, POSTGRES_PORT en docker/supabase/.env).
 *
 * La estructura exacta está versionada dentro de este repositorio, por lo que
 * no depende del esquema interno de un proveedor externo.
 */
import { config } from 'dotenv';
import { resolve } from 'node:path';
import bcrypt from 'bcryptjs';
import pg from 'pg';

config({ path: resolve(process.cwd(), 'docker/supabase/.env') });

const [, , email, password] = process.argv;

if (!email || !password) {
  console.error('Uso: npx tsx scripts/create-user.ts correo@ejemplo.com "contraseña"');
  process.exit(1);
}

const client = new pg.Client({
  host: 'localhost',
  port: Number(process.env.POSTGRES_PORT ?? 5432),
  database: process.env.POSTGRES_DB ?? 'postgres',
  user: 'app_auth_admin',
  password: process.env.AUTH_ADMIN_PASSWORD ?? process.env.POSTGRES_PASSWORD,
});

async function main() {
  await client.connect();
  const encrypted = await bcrypt.hash(password, 10);
  const { rows } = await client.query(
    `insert into auth.users (
       instance_id, id, aud, role, email, encrypted_password,
       confirmed_at, raw_app_meta_data, raw_user_meta_data,
       created_at, updated_at, confirmation_token, recovery_token,
       email_change_token, email_change
     ) values (
       '00000000-0000-0000-0000-000000000000', gen_random_uuid(), 'authenticated', 'authenticated',
       $1, $2, now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb,
       now(), now(), '', '', '', ''
     )
     returning id, email`,
    [email.trim().toLowerCase(), encrypted]
  );
  console.log('Usuario creado:', rows[0]);
  console.log(
    'Si debe ser super-admin, corre ahora:\n' +
      `  insert into super_administradores (usuario_id) values ('${rows[0].id}');`
  );
  await client.end();
}

main().catch(async (err) => {
  console.error('No se pudo crear el usuario:', err.message);
  await client.end();
  process.exit(1);
});
