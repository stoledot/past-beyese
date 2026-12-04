
export type UserRole = 'user' | 'admin';

export type UserStatus = 'active' | 'disabled';

export interface User {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  status: UserStatus;
  created_at: number;
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
}

export interface Session {
  id: string;
  user_id: number;
  expires_at: number;
  created_at: number;
}

export interface SessionWithUser {
  session_id: string;
  user_id: number;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  expires_at: number;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthResult {
  success: boolean;
  user?: AuthUser;
  error?: string;
}

declare global {
  namespace App {
    interface Locals {
      user: AuthUser | null;
    }
  }
}