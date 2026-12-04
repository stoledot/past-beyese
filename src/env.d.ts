
import type { AuthUser } from './features/auth/types';
/*interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}
*/
declare namespace App {
  interface Locals {
    user: AuthUser | null;
  }
}
