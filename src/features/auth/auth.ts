
import {
  getUserByEmail,
  createUser,
  toAuthUser
} from './db';

import {
  hashPassword,
  verifyPassword
} from './password';

import type {
  RegisterInput,
  LoginInput,
  AuthResult
} from './types';

export async function registerUser(
  input: RegisterInput
): Promise<AuthResult> {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();

  if (!name || name.length > 100) {
    return {
      success: false,
      error: 'Nombre inválido'
    };
  }

  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    email.length > 254
  ) {
    return {
      success: false,
      error: 'Correo electrónico inválido'
    };
  }

  if (input.password.length < 12) {
    return {
      success: false,
      error: 'La contraseña debe tener al menos 12 caracteres'
    };
  }

  try {
    const existing = await getUserByEmail(email);

    if (existing) {
      return {
        success: false,
        error: 'No se pudo completar el registro'
      };
    }

    const password_hash = await hashPassword(
      input.password
    );

    const id = await createUser({
      name,
      email,
      password_hash
    });

    const user = await getUserByEmail(email);

    if (!user || user.id !== id) {
      throw new Error('No se pudo recuperar el usuario');
    }

    return {
      success: true,
      user: toAuthUser(user)
    };

  } catch (error) {
    console.error('Register error:', error);

    return {
      success: false,
      error: 'No se pudo completar el registro'
    };
  }
}

export async function authenticateUser(
  input: LoginInput
): Promise<AuthResult> {
  const email = input.email.trim().toLowerCase();

  try {
    const user = await getUserByEmail(email);

    if (!user) {
      return {
        success: false,
        error: 'Correo o contraseña incorrectos'
      };
    }

    if (user.status !== 'active') {
      return {
        success: false,
        error: 'Correo o contraseña incorrectos'
      };
    }

    const valid = await verifyPassword(
      input.password,
      user.password_hash
    );

    if (!valid) {
      return {
        success: false,
        error: 'Correo o contraseña incorrectos'
      };
    }

    return {
      success: true,
      user: toAuthUser(user)
    };

  } catch (error) {
    console.error('Login error:', error);

    return {
      success: false,
      error: 'No se pudo iniciar sesión'
    };
  }
}
