import { defineMiddleware } from 'astro:middleware';
import { getUserFromSession } from './features/auth/session';

export const onRequest = defineMiddleware(async (context, next) => {
  // 1. Inicializar usuario
  context.locals.user = null;

  // 2. Obtener usuario a partir de la cookie
  const user = await getUserFromSession(context);

  // 3. Establecer el usuario en locals
  context.locals.user = user;

  // 4. Continuar con la petición
  return next();
});