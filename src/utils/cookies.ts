import type { AstroCookies, AstroCookieSetOptions } from 'astro';


/**
 * 
 * 
--- Ejemplos de uso ---
import { setCookie, getCookie, getJsonCookie } from '../utils/cookies';

// Escribir una cookie simple
setCookie(Astro.cookies, 'tema', 'oscuro', { httpOnly: false });

// Escribir un objeto
setCookie(Astro.cookies, 'sesion', { userId: 123, rol: 'admin' });

// Leer cookies
const tema = getCookie(Astro.cookies, 'tema');
const sesion = getJsonCookie<{ userId: number; rol: string }>(Astro.cookies, 'sesion');
---
<p>Tema actual: {tema}</p>

 */


// Opciones de seguridad recomendadas por defecto
const DEFAULT_OPTIONS: AstroCookieSetOptions = {
  path: '/',
  httpOnly: true, // Evita acceso desde JS en el cliente (protección XSS)
  secure: import.meta.env.PROD, // Solo HTTPS en producción
  sameSite: 'lax',
  maxAge: 60 * 60 * 24 * 7, // 7 días en segundos
};

/**
 * Guarda una cookie (soporta strings u objetos JSON)
 */
export function setCookie<T>(
  cookies: AstroCookies,
  name: string,
  value: T,
  options: AstroCookieSetOptions = {}
): void {
  const serializedValue = typeof value === 'string' ? value : JSON.stringify(value);
  
  cookies.set(name, serializedValue, {
    ...DEFAULT_OPTIONS,
    ...options,
  });
}

/**
 * Obtiene una cookie como texto plano
 */
export function getCookie(cookies: AstroCookies, name: string): string | undefined {
  return cookies.get(name)?.value;
}

/**
 * Obtiene y parsea una cookie que contiene un objeto JSON
 */
export function getJsonCookie<T>(cookies: AstroCookies, name: string): T | null {
  const cookie = cookies.get(name);
  if (!cookie) return null;

  try {
    return cookie.json() as T;
  } catch {
    return null;
  }
}

/**
 * Elimina una cookie
 */
export function deleteCookie(
  cookies: AstroCookies, 
  name: string, 
  options: AstroCookieSetOptions = { path: '/' }
): void {
  cookies.delete(name, options);
}

