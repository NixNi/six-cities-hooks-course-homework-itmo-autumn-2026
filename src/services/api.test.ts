import MockAdapter from 'axios-mock-adapter';
import {afterEach, beforeEach, describe, expect, it} from 'vitest';
import {APIRoute} from '../const';
import {createAPI} from './api';
import {dropToken, saveToken} from './token';

describe('Service: createAPI', () => {
  beforeEach(() => {
    dropToken();
  });

  afterEach(() => {
    dropToken();
  });

  it('attaches X-Token header when token exists and omits it when empty', async () => {
    const api = createAPI();
    const mockApi = new MockAdapter(api);

    let capturedToken: unknown;
    mockApi.onGet(APIRoute.Offers).reply((config) => {
      capturedToken = config.headers?.['X-Token'];
      return [200, []];
    });

    await api.get(APIRoute.Offers);
    expect(capturedToken).toBeUndefined();

    saveToken('demo-token-xyz');
    await api.get(APIRoute.Offers);
    expect(capturedToken).toBe('demo-token-xyz');

    mockApi.restore();
  });
});
