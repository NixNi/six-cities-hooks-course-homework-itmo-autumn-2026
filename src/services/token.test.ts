import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {AUTH_TOKEN_KEY} from '../const';
import {dropToken, getToken, saveToken} from './token';

describe('Service: token', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('saves, reads, and removes auth token in localStorage', () => {
    expect(getToken()).toBe('');

    saveToken('secret-token-123');
    expect(window.localStorage.getItem(AUTH_TOKEN_KEY)).toBe('secret-token-123');
    expect(getToken()).toBe('secret-token-123');

    dropToken();
    expect(window.localStorage.getItem(AUTH_TOKEN_KEY)).toBeNull();
    expect(getToken()).toBe('');
  });

  it('fails gracefully when localStorage throws errors', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Quota exceeded');
    });
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('Blocked');
    });

    expect(getToken()).toBe('');
    expect(() => {
      saveToken('token');
    }).not.toThrow();
    expect(() => {
      dropToken();
    }).not.toThrow();
  });
});
