import type { LoginInput, RegisterInput, User } from '../types/auth.ts';
import { ApiError, apiFetch } from './client.ts';

interface AuthResponse {
  user: User;
}

export async function registerUser(payload: RegisterInput): Promise<User> {
  const data = await apiFetch<AuthResponse>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.user;
}

export async function loginUser(payload: LoginInput): Promise<User> {
  const data = await apiFetch<AuthResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.user;
}

export async function logoutUser(): Promise<void> {
  await apiFetch<{ message: string }>('/api/auth/logout', {
    method: 'POST',
  });
}

export async function fetchCurrentUser(): Promise<User | null> {
  try {
    const data = await apiFetch<AuthResponse>('/api/auth/me');
    return data.user;
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      return null;
    }
    throw err;
  }
}
