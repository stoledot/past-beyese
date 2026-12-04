
import { defineMiddleware } from 'astro:middleware';

import {
  authMiddleware
} from './features/auth/middleware';

export const onRequest = defineMiddleware(
  authMiddleware
);
