
import { env } from 'cloudflare:workers';
import type { User, AuthUser } from './types';

export function getDB() {
  return env.DB;
}

export async function getUserByEmail(
  email: string
): Promise<User | null> {
  return getDB()
    .prepare(`
      SELECT *
      FROM users
      WHERE email = ?
      LIMIT 1
    `)
    .bind(email.toLowerCase().trim())
    .first<User>();
}

export async function getUserById(
  id: number
): Promise<User | null> {
  return getDB()
    .prepare(`
      SELECT *
      FROM users
      WHERE id = ?
      LIMIT 1
    `)
    .bind(id)
    .first<User>();
}

export async function createUser(data: {
  name: string;
  email: string;
  password_hash: string;
}): Promise<number> {
  const result = await getDB()
    .prepare(`
      INSERT INTO users (
        name,
        email,
        password_hash,
        role,
        status,
        created_at
      )
      VALUES (?, ?, ?, 'user', 'active', ?)
    `)
    .bind(
      data.name,
      data.email.toLowerCase().trim(),
      data.password_hash,
      Math.floor(Date.now() / 1000)
    )
    .run();

  if (!result.success) {
    throw new Error('No se pudo crear el usuario');
  }

  return Number(result.meta.last_row_id);
}

export function toAuthUser(user: User): AuthUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status
  };
}
