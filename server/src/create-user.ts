import bcrypt from 'bcryptjs';
import { withAuthAdmin } from './db.js';
import { validateCoreConfig } from './config.js';

validateCoreConfig();

const [, , rawEmail, password] = process.argv;

if (!rawEmail || !password || password.length < 8 || password.length > 128) {
  console.error('Uso: node dist/create-user.js correo@ejemplo.com "contraseña-de-8-a-128-caracteres"');
  process.exit(1);
}

const email = rawEmail.trim().toLowerCase();
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
  console.error('El correo no es válido.');
  process.exit(1);
}

try {
  const encrypted = await bcrypt.hash(password, 10);
  const usuario = await withAuthAdmin(async (client) => {
    const { rows } = await client.query(
      `insert into auth.users (
         instance_id, id, aud, role, email, encrypted_password,
         must_change_password,
         confirmed_at, raw_app_meta_data, raw_user_meta_data,
         created_at, updated_at, confirmation_token, recovery_token,
         email_change_token, email_change
       ) values (
         '00000000-0000-0000-0000-000000000000', gen_random_uuid(),
         'authenticated', 'authenticated', $1, $2, true, now(),
         '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb,
         now(), now(), '', '', '', ''
       ) returning id, email`,
      [email, encrypted]
    );
    return rows[0];
  });
  console.log(JSON.stringify(usuario));
  process.exit(0);
} catch (error: any) {
  console.error(error?.code === '23505' ? 'Ya existe un usuario con ese correo.' : 'No se pudo crear el usuario.');
  process.exit(1);
}
