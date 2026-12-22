import {AUTH_TOKEN_KEY} from '../const';

export function getToken(): string {
  try {
    return window.localStorage.getItem(AUTH_TOKEN_KEY) ?? '';
  } catch {
    return '';
  }
}

export function saveToken(token: string): void {
  try {
    window.localStorage.setItem(AUTH_TOKEN_KEY, token);
  } catch {
    // Ignore storage quota or privacy mode errors.
  }
}

export function dropToken(): void {
  try {
    window.localStorage.removeItem(AUTH_TOKEN_KEY);
  } catch {
    // Ignore storage errors when clearing token.
  }
}
